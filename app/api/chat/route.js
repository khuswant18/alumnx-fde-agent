
import {retrieve,DECLINE_THRESHOLD} from '../../../lib/retrieval.js';
import {groundedAnswer} from '../../../lib/gemini.js';
import {estTokens,costOf} from '../../../lib/cost.js';
import {logEvent} from '../../../lib/store.js';
const sentiment=q=>/great|thanks|love|awesome|good/i.test(q)?'positive':/bad|wrong|useless|angry|not working|fail/i.test(q)?'negative':'neutral';
export async function POST(req){
  const {message=''} = await req.json().catch(()=>({}));
  const q=String(message).slice(0,2000).trim();
  if(!q) return Response.json({error:'message required'},{status:400});
  const stages={router:{inputTokens:estTokens(q),outputTokens:6},retrieval:{inputTokens:0,outputTokens:0},generation:{inputTokens:0,outputTokens:0}};
  const hits=retrieve(q);
  let answer,declined=false,sources=[];
  if(!hits.length||hits[0].score<DECLINE_THRESHOLD){
    declined=true;
    answer="I don't have that in the Alumnx Knowledge Base yet, so I won't guess. Ask me about Alumnx, the FDE Talent Hunt, jobs, mentorship, pricing or support — or upload your resume and I'll match jobs.";
    stages.generation={inputTokens:estTokens(q),outputTokens:estTokens(answer)};
  }else{
    const top=hits.filter(h=>h.score>=DECLINE_THRESHOLD);
    sources=top.map(h=>({title:h.title,score:h.score}));
    const gen=await groundedAnswer(q,top);
    if(gen){answer=gen.text;stages.generation={inputTokens:gen.inputTokens,outputTokens:gen.outputTokens};}
    else{answer=top[0].text;stages.generation={inputTokens:estTokens(top.map(h=>h.text).join(' ')+q),outputTokens:estTokens(answer)};}
  }
  const cost=costOf(stages);
  const id=crypto.randomUUID();
  logEvent({id,type:declined?'declined':'kb_question',sentiment:sentiment(q),feedback:null,stages,question:q.slice(0,120)});
  return Response.json({id,answer,declined,sources,stages,cost,mode:process.env.GEMINI_API_KEY?'gemini':'local-retrieval'});
}
