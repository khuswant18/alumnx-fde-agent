
import {extractSkills,extractYears,rankJobs} from '../../../lib/matching.js';
import {searchJobs} from '../../../lib/jobs.js';
import {estTokens,costOf} from '../../../lib/cost.js';
import {logEvent} from '../../../lib/store.js';
import {inflateSync} from 'node:zlib';
// Minimal PDF text extraction (uncompressed Tj strings) + plain text. No file is stored.
function pdfText(buf){
  const raw=buf.toString('latin1'); let s='';
  // Inflate FlateDecode streams only (most real PDFs compress text); parse inflated text, not binary
  for(const m of raw.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)){
    try{ const t=inflateSync(Buffer.from(m[1],'latin1')).toString('latin1');
         if(t.includes('TJ')||t.includes('Tj')) s+='\n'+t; }catch{}
  }
  if(!s) s=raw;
  const out=[];
  const unesc=t=>t.replace(/\\([()\\])/g,'$1').replace(/\\n/g,' ');
  // TJ arrays: fragments of one line, join with no space to reassemble words
  for(const m of s.matchAll(/\[((?:\((?:\\.|[^\\()])*\)|[^\[\]])*)\]\s*TJ/g)){
    const parts=[...m[1].matchAll(/\((?:\\.|[^\\()])*\)/g)].map(t=>unesc(t[0].slice(1,-1)));
    if(parts.length) out.push(parts.join(''));
  }
  for(const m of s.matchAll(/\((?:\\.|[^\\()])*\)\s*Tj/g)) out.push(unesc(m[0].slice(1,m[0].lastIndexOf(')'))));
  return out.join(' ');
}
export async function POST(req){
  const form=await req.formData().catch(()=>null);
  let text='',name='pasted-text';
  if(form){
    const f=form.get('resume'); text=String(form.get('text')||'');
    if(f&&typeof f==='object'&&f.size){name=f.name;const buf=Buffer.from(await f.arrayBuffer());
      text=/pdf/i.test(f.type)||/\.pdf$/i.test(f.name)?pdfText(buf):buf.toString('utf8');}
  }
  text=text.slice(0,60000);
  if(text.trim().length<30) return Response.json({error:'Could not extract enough text. Paste resume text instead, or upload a text-based PDF.'},{status:422});
  const skills=extractSkills(text), years=extractYears(text);
  const {source,jobs}=await searchJobs({skills});
  const ranked=rankJobs(jobs,skills,years).slice(0,5);
  const stages={parse:{inputTokens:estTokens(text),outputTokens:estTokens(skills.join(' '))},
    jobs_search:{inputTokens:estTokens(skills.join(' ')),outputTokens:estTokens(JSON.stringify(jobs.map(j=>j.title)))},
    ranking:{inputTokens:estTokens(JSON.stringify(ranked.map(r=>r.why))),outputTokens:40}};
  const cost=costOf(stages); const id=crypto.randomUUID();
  logEvent({id,type:'resume_match',sentiment:'neutral',feedback:null,stages});
  return Response.json({id,file:name,skills,years,source,jobs:ranked,stages,cost});
}
