import http from 'node:http';
import {spawn} from 'node:child_process';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {generateTurn,AiError,MODEL,RESERVATION_USD} from './story-ai.mjs';
import {openBudget} from './budget.mjs';
const root=resolve(import.meta.dirname,'../dist'),runtime=resolve(import.meta.dirname,'../.sites-runtime'),ledgerPath=resolve(runtime,'ai-budget.json');
const budget=await openBudget(ledgerPath);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.json':'application/json','.wasm':'application/wasm','.bin':'application/octet-stream','.tflite':'application/octet-stream','.txt':'text/plain; charset=utf-8'};
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
const server=http.createServer(async(req,res)=>{try{if(!['127.0.0.1:4173','localhost:4173'].includes(req.headers.host))return json(res,403,{error:'Use the local prototype address.'});const url=new URL(req.url,'http://127.0.0.1:4173');
 if(url.pathname==='/api/ai/status'){return json(res,200,{available:!!process.env.OPENAI_API_KEY,model:MODEL,adultRoleplayOnly:true,...budget.status()});}
 if(url.pathname==='/api/ai/turn'){
  if(req.method!=='POST')return json(res,405,{error:'Use POST.'});
  if(req.headers.origin&&req.headers.origin!==`http://${req.headers.host}`)return json(res,403,{error:'Use this prototype page to talk to the AI.'});
  if(!String(req.headers['content-type']).startsWith('application/json'))return json(res,415,{error:'Use JSON.'});
  let text='';for await(const chunk of req){text+=chunk.toString();if(Buffer.byteLength(text)>24000)throw new AiError('Conversation request too large.',413);}
  let body;try{body=JSON.parse(text);}catch{throw new AiError('Invalid conversation request.');}
  const result=await generateTurn(body,{apiKey:process.env.OPENAI_API_KEY,reserve:budget.reserve});return json(res,200,result);
 }
 if(!['GET','HEAD'].includes(req.method))return json(res,405,{error:'Method unavailable.'});
 const path=resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));if(path!==root&&!path.startsWith(root+sep))return json(res,404,{error:'Not found.'});
 const info=await stat(path);if(!info.isFile())return json(res,404,{error:'Not found.'});const bytes=await readFile(path);res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Content-Length':bytes.length,'Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:bytes);
 }catch(error){json(res,error instanceof AiError?error.status:error.code==='ENOENT'?404:500,{error:error instanceof AiError?error.message:'This request could not be completed.'});}});
server.listen(4173,'127.0.0.1',()=>{console.log('Little Story Lab AI preview: http://127.0.0.1:4173 (adult role-play only; $1 total test limit)');if(process.argv.includes('--open'))spawn('open',['http://127.0.0.1:4173/'],{stdio:'ignore'}).unref();});
