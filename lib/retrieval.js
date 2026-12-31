
import kb from './kb.json';
const stop=new Set('the a an is are what how do does can i to of in on for and or me my you your it this that with from'.split(' '));
const tok=t=>(t.toLowerCase().match(/[a-z0-9+#.]+/g)||[]).filter(x=>!stop.has(x)&&x.length>1);
const docs=kb.map(d=>({...d,tokens:tok(d.title+' '+d.tags.join(' ')+' '+d.text)}));
const df={}; docs.forEach(d=>new Set(d.tokens).forEach(t=>df[t]=(df[t]||0)+1));
const idf=t=>Math.log(1+docs.length/(1+(df[t]||0)));
function vec(tokens){const v={};tokens.forEach(t=>v[t]=(v[t]||0)+idf(t));return v;}
const docVecs=docs.map(d=>vec(d.tokens));
export function retrieve(query,k=3){
  const q=vec(tok(query)); const qn=Math.hypot(...Object.values(q))||1;
  return docs.map((d,i)=>{const dv=docVecs[i];const dn=Math.hypot(...Object.values(dv))||1;
    let dot=0; for(const t in q) dot+=q[t]*(dv[t]||0);
    return {...d,score:+(dot/(qn*dn)).toFixed(3)};}).sort((a,b)=>b.score-a.score).slice(0,k);
}
export const DECLINE_THRESHOLD=0.08;
