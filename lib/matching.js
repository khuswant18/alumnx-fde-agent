
const SKILLS=['python','javascript','typescript','react','next.js','node.js','llm','rag','langchain','langgraph','agents','prompt engineering','rest api','postgresql','mysql','mongodb','docker','kubernetes','helm','go','aws','gcp','azure','pytorch','tensorflow','computer vision','nlp','ocr','redis','tailwind','fastapi','flask','evaluation','ci/cd','prometheus','sql','java','c++','machine learning','deep learning'];
export function extractSkills(text){const t=' '+text.toLowerCase()+' ';
  return SKILLS.filter(s=>t.includes(s));}
export function extractYears(text){const m=text.match(/(\d+)\+?\s*(?:years|yrs)/i);return m?+m[1]:0;}
export function rankJobs(jobs,skills,years,location=''){
  return jobs.map(j=>{
    const matched=j.skills.filter(s=>skills.includes(s));
    const missing=j.skills.filter(s=>!skills.includes(s));
    const skillScore=j.skills.length?matched.length/j.skills.length:0;
    const expScore=years>=j.minYears?1:Math.max(0,1-(j.minYears-years)*0.4);
    const locScore=!location?0.5:(j.location.toLowerCase().includes(location.toLowerCase())||j.location.toLowerCase().includes('remote')?1:0.2);
    const score=Math.round(100*(0.7*skillScore+0.2*expScore+0.1*locScore));
    return {...j,score,matched,missing,
      why:`${matched.length}/${j.skills.length} skills matched (${matched.join(', ')||'none'}); experience ${years}y vs ${j.minYears}y required; location ${j.location}.`};
  }).sort((a,b)=>b.score-a.score);
}
