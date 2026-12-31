
// Jobs MCP adapter. READ-ONLY by design: search only, post_job is never called/exposed.
// Set JOBS_MCP_URL to the real Alumnx Jobs MCP endpoint; otherwise mock catalogue is used.
const MOCK=[
 {id:'j1',title:'AI Engineer Intern',company:'Ubisar',location:'Remote, India',type:'Internship',salary:'₹25,000/mo',skills:['python','llm','rag','rest api','prompt engineering','langchain'],minYears:0,desc:'Build and deploy AI features, LLM APIs, prompt and retrieval pipelines.'},
 {id:'j2',title:'AI Engineering Intern',company:'Vahini',location:'Bengaluru, India',type:'Internship',salary:'₹25,000/mo',skills:['python','llm','rag','agents','rest api','evaluation'],minYears:0,desc:'LLM-powered features and agents, retrieval pipelines, model evaluation.'},
 {id:'j3',title:'Full Stack Developer',company:'WebSutras',location:'Remote, India',type:'Full-time',salary:'₹6-10 LPA',skills:['next.js','react','node.js','typescript','postgresql','rest api'],minYears:1,desc:'Production web apps with Next.js, React and Node.js.'},
 {id:'j4',title:'Forward Deployed Engineer',company:'Alumnx',location:'Hyderabad, India',type:'Internship',salary:'Paid, 2 months',skills:['python','llm','rag','agents','typescript','customer'],minYears:0,desc:'Build AI agents with customers, own deployment end to end.'},
 {id:'j5',title:'Backend Engineer',company:'FinEdge',location:'Mumbai, India',type:'Full-time',salary:'₹10-16 LPA',skills:['node.js','postgresql','redis','docker','aws','rest api'],minYears:2,desc:'APIs, workers and cloud infrastructure at scale.'},
 {id:'j6',title:'ML Engineer',company:'VisionAI',location:'Remote, India',type:'Full-time',salary:'₹12-20 LPA',skills:['python','pytorch','computer vision','docker','aws'],minYears:2,desc:'Train and serve vision models in production.'},
 {id:'j7',title:'Frontend Developer Intern',company:'Designly',location:'Remote, India',type:'Internship',salary:'₹20,000/mo',skills:['react','typescript','tailwind','next.js'],minYears:0,desc:'Responsive product UI with React and Tailwind.'},
 {id:'j8',title:'DevOps / Platform Intern',company:'CloudNative Co',location:'Remote, India',type:'Internship',salary:'₹30,000/mo',skills:['kubernetes','docker','helm','go','prometheus','ci/cd'],minYears:0,desc:'Kubernetes, Helm charts, observability and CI.'},
];
export async function searchJobs({keyword='',skills=[]}={}){
  if(process.env.JOBS_MCP_URL){
    try{
      const r=await fetch(process.env.JOBS_MCP_URL,{method:'POST',headers:{'content-type':'application/json',
        ...(process.env.JOBS_MCP_TOKEN?{authorization:`Bearer ${process.env.JOBS_MCP_TOKEN}`}:{})},
        body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',
          params:{name:'search_jobs',arguments:{keyword,skills}}})});
      const j=await r.json();
      const jobs=j?.result?.structuredContent?.jobs||j?.result?.jobs;
      if(Array.isArray(jobs)&&jobs.length) return {source:'jobs-mcp',jobs};
    }catch(e){/* fall through to mock, demo must not break */}
  }
  return {source:'mock-jobs-mcp',jobs:MOCK};
}
