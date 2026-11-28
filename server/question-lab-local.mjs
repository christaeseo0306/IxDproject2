import http from 'node:http';
import {readFile,stat,lstat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {createQuestionLabApi} from './question-lab-api.mjs';
import {openBudget} from './budget.mjs';

const root=resolve(import.meta.dirname,'../dist');
const args=process.argv.slice(2);const option=name=>{const i=args.indexOf(name);return i>=0?args[i+1]:'';};
const keyFile=option('--key-file'),budgetFile=option('--budget-file');
let apiKey=process.env.OPENAI_API_KEY||'',budget=null;
if(keyFile){
 const path=resolve(keyFile);if((await lstat(path)).isSymbolicLink())throw new Error('Use the original regular environment file.');
 const content=await readFile(path,'utf8'),match=content.match(/^OPENAI_API_KEY\s*=\s*([^\r\n]+)$/m);
 apiKey=match?match[1].trim().replace(/^(['"])(.*)\1$/,'$2'):'';
}
if(budgetFile){const path=resolve(budgetFile);const info=await lstat(path);if(!info.isFile()||info.isSymbolicLink())throw new Error('Select the existing test allowance file. A new allowance will not be created.');budget=await openBudget(path,{reservationUsd:.01,allowedReservations:[.01,.09]});}
const api=createQuestionLabApi({apiKey,budget});
const port=Number(option('--port'))||4176;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.md':'text/plain; charset=utf-8','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer(async(req,res)=>{
 try{
  if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)){res.writeHead(403);res.end('Use the local question lab address.');return;}
  const url=new URL(req.url,'http://'+req.headers.host);
  if(url.pathname.startsWith('/api/questions/')){
   let size=0;const chunks=[];for await(const c of req){size+=c.length;if(size>30000){res.writeHead(413);res.end();return;}chunks.push(c);}
   const request=new Request(url,{method:req.method,headers:req.headers,...(!['GET','HEAD'].includes(req.method)?{body:Buffer.concat(chunks)}:{})});
   const response=await api(request);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));return;
  }
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
  const pathname=['/','/questions'].includes(url.pathname)?'/questions.html':url.pathname;
  const file=pathname==='/conversation-principles.md'?resolve(import.meta.dirname,'../CONVERSATION_PRINCIPLES.md'):resolve(root,'.'+decodeURIComponent(pathname));
  if(pathname!=='/conversation-principles.md'&&(!file.startsWith(root+sep)||file.includes(`${sep}server${sep}`)||file.includes(`${sep}.openai${sep}`))){res.writeHead(404);res.end();return;}
  const info=await stat(file);if(!info.isFile())throw new Error();const bytes=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:bytes);
 }catch{res.writeHead(404);res.end('Not found.');}
});
server.listen(port,'127.0.0.1',()=>console.log(`Text-only question lab: http://127.0.0.1:${port}/questions · API ${apiKey&&budget?'configured; explicit adult consent required':'not connected'} · no requests on startup`));
