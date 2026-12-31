
// In-memory analytics store (per server instance). Swap for Postgres/Supabase in production.
globalThis.__alumnxStore ??= { events: [], seeded: false };
const s = globalThis.__alumnxStore;
if (!s.seeded) {
  s.seeded = true;
  const demo = [
    ["kb_question","Happy","positive",182,64],["kb_question","Happy","positive",205,71],
    ["kb_question","Neutral","neutral",160,40],["resume_match","Happy","positive",420,180],
    ["kb_question","Not happy","negative",140,28],["declined","Neutral","neutral",96,22],
    ["resume_match","Happy","positive",455,196],["kb_question","Happy","positive",190,66],
  ];
  demo.forEach(([type,feedback,sentiment,inTok,outTok],i)=>{
    s.events.push({id:`demo-${i}`,demo:true,ts:Date.now()-(demo.length-i)*36e5,type,feedback,sentiment,
      stages:{router:{inputTokens:24,outputTokens:6},retrieval:{inputTokens:0,outputTokens:0},
      generation:{inputTokens:inTok,outputTokens:outTok}}});
  });
}
export function logEvent(e){ s.events.push({id:crypto.randomUUID(),ts:Date.now(),...e}); }
export function events(){ return s.events; }
export function setFeedback(id,feedback){ const e=s.events.find(x=>x.id===id); if(e)e.feedback=feedback; return !!e; }
