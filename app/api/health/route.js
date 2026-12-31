export async function GET(){return Response.json({ok:true,gemini:!!process.env.GEMINI_API_KEY,jobs:process.env.JOBS_MCP_URL?'mcp':'mock'});}
