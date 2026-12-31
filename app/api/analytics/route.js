
import {events} from '../../../lib/store.js';
import {costOf} from '../../../lib/cost.js';
export async function GET(){
  const ev=events();
  const by=(f)=>ev.reduce((a,e)=>{const k=f(e);if(k)a[k]=(a[k]||0)+1;return a;},{});
  let totalUsd=0,totalTokens=0; const stageCost={};
  for(const e of ev){const c=costOf(e.stages||{});totalUsd+=c.usd;totalTokens+=c.totalTokens;
    for(const [k,v] of Object.entries(e.stages||{})){stageCost[k]=(stageCost[k]||0)+(v.inputTokens||0)+(v.outputTokens||0);}}
  return Response.json({conversations:ev.length,questionTypes:by(e=>e.type),
    humanFeedback:by(e=>e.feedback),aiSentiment:by(e=>e.sentiment),
    totalTokens,totalUsd:+totalUsd.toFixed(6),stageTokens:stageCost,
    recent:ev.slice(-12).reverse().map(e=>({id:e.id,ts:e.ts,type:e.type,feedback:e.feedback,sentiment:e.sentiment,demo:!!e.demo,...costOf(e.stages||{})}))});
}
