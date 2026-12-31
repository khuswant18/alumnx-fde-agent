
const IN=+(process.env.GEMINI_INPUT_USD_PER_1M||0.10), OUT=+(process.env.GEMINI_OUTPUT_USD_PER_1M||0.40);
export const estTokens=t=>Math.max(1,Math.ceil((t||'').length/4));
export function costOf(stages){ let i=0,o=0; for(const v of Object.values(stages)){i+=v.inputTokens||0;o+=v.outputTokens||0;}
  return {inputTokens:i,outputTokens:o,totalTokens:i+o,usd:+((i*IN+o*OUT)/1e6).toFixed(6)}; }
