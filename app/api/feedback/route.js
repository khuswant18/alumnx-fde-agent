
import {setFeedback} from '../../../lib/store.js';
export async function POST(req){
  const {id,feedback}=await req.json().catch(()=>({}));
  if(!['Happy','Neutral','Not happy'].includes(feedback)) return Response.json({error:'bad feedback'},{status:400});
  return Response.json({ok:setFeedback(id,feedback)});
}
