
import {estTokens} from './cost.js';
// Optional grounded generation. Returns null without a key -> caller uses extractive answer.
export async function groundedAnswer(question,chunks){
  const key=process.env.GEMINI_API_KEY; if(!key) return null;
  const model=process.env.GEMINI_MODEL||'gemini-2.0-flash';
  const context=chunks.map(c=>`[${c.title}] ${c.text}`).join('\n\n');
  const prompt=`Answer ONLY from the Alumnx Knowledge Base below. If it does not cover the question, reply exactly: I don't have that in the Alumnx Knowledge Base yet.\n\nKB:\n${context}\n\nQuestion: ${question}`;
  try{
    const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
      {method:'POST',headers:{'content-type':'application/json'},
       body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.2,maxOutputTokens:400}})});
    if(!r.ok) return null;
    const j=await r.json();
    const text=j.candidates?.[0]?.content?.parts?.map(p=>p.text).join('')||'';
    if(!text) return null;
    return {text,inputTokens:j.usageMetadata?.promptTokenCount||estTokens(prompt),
            outputTokens:j.usageMetadata?.candidatesTokenCount||estTokens(text),model};
  }catch{return null;}
}
