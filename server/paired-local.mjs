import http from 'node:http';
import {readFile,stat,lstat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {createPairApi,MemoryPairStore} from './pair-api.mjs';
import {createQuestionLabApi} from './question-lab-api.mjs';
import {createImageApi} from './image-api.mjs';
import {openBudget} from './budget.mjs';
import {openImageBudget} from './image-budget.mjs';
import {LocalImageAssets} from './image-assets.mjs';
import {LocalUsageStore,createUsageApi} from './usage-store.mjs';
import {openVoiceBudget} from './voice-budget.mjs';
import {createVoiceApi} from './voice-api.mjs';
import {createObjectApi} from './object-api.mjs';

const root=resolve(import.meta.dirname,'../dist');
const api=createPairApi(new MemoryPairStore());
const args=process.argv.slice(2),option=name=>{const i=args.indexOf(name);return i>=0?args[i+1]:'';};
const keyFile=option('--key-file'),budgetFile=option('--budget-file'),imageBudgetFile=option('--image-budget-file'),voiceKeyFile=option('--voice-key-file'),voiceBudgetFile=option('--voice-budget-file');
let apiKey=process.env.OPENAI_API_KEY||'',budget=null,imageBudget=null,imageAssets=null,voiceApiKey=process.env.ELEVENLABS_API_KEY||'',voiceId=process.env.ELEVENLABS_VOICE_ID||'',voiceBudget=null;
if(keyFile){
 const path=resolve(keyFile),info=await lstat(path);if(!info.isFile()||info.isSymbolicLink())throw new Error('Use the original regular environment file.');
 const content=await readFile(path,'utf8'),match=content.match(/^OPENAI_API_KEY\s*=\s*([^\r\n]+)$/m);
 apiKey=match?match[1].trim().replace(/^(['"])(.*)\1$/,'$2'):'';
}
if(budgetFile){
 const path=resolve(budgetFile),info=await lstat(path);if(!info.isFile()||info.isSymbolicLink())throw new Error('Select the existing text-question allowance file.');
 budget=await openBudget(path,{reservationUsd:.01,allowedReservations:[.01,.09]});
}
if(imageBudgetFile){
 const path=resolve(imageBudgetFile),info=await lstat(path);if(!info.isFile()||info.isSymbolicLink())throw new Error('Select the approved existing image-test budget file.');
 imageBudget=await openImageBudget(path);imageAssets=new LocalImageAssets(resolve(import.meta.dirname,'../.sites-runtime/generated-backgrounds'));await imageAssets.init();
}
if(voiceKeyFile){
 const path=resolve(voiceKeyFile),info=await lstat(path);if(!info.isFile()||info.isSymbolicLink())throw new Error('Use the original regular ElevenLabs environment file.');
 const content=await readFile(path,'utf8'),keyMatch=content.match(/^ELEVENLABS_API_KEY\s*=\s*([^\r\n]+)$/m),voiceMatch=content.match(/^ELEVENLABS_VOICE_ID\s*=\s*([^\r\n]+)$/m);
 voiceApiKey=keyMatch?keyMatch[1].trim().replace(/^(['"])(.*)\1$/,'$2'):'';voiceId=voiceMatch?voiceMatch[1].trim().replace(/^(['"])(.*)\1$/,'$2'):'';
}
if(voiceBudgetFile){const path=resolve(voiceBudgetFile),info=await lstat(path);if(!info.isFile()||info.isSymbolicLink())throw new Error('Select the approved existing voice-test allowance file.');voiceBudget=await openVoiceBudget(path);}
const usageStore=new LocalUsageStore(resolve(import.meta.dirname,'../.sites-runtime/api-usage.json'));await usageStore.init();
const usageApi=createUsageApi(usageStore);
const questions=createQuestionLabApi({apiKey,budget,usage:usageStore});
const images=createImageApi({apiKey,budget:imageBudget,assets:imageAssets,usage:usageStore});
const voice=createVoiceApi({apiKey:voiceApiKey,voiceId,budget:voiceBudget,usage:usageStore});
const objects=createObjectApi({apiKey,budget,usage:usageStore});
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.json':'application/json','.wasm':'application/wasm','.bin':'application/octet-stream','.txt':'text/plain; charset=utf-8'};
const port=Number(process.env.PORT)||4173;
const server=http.createServer(async(req,res)=>{
 try{
  const host=req.headers.host||`localhost:${port}`;
  const path=new URL(req.url,`http://${host}`).pathname;
  if(path.startsWith('/api/pair/')){
   let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>650000){res.writeHead(413);res.end('Message too large.');return;}chunks.push(chunk);}
   const request=new Request(`http://${host}${req.url}`,{method:req.method,headers:req.headers,...(!['GET','HEAD'].includes(req.method)?{body:Buffer.concat(chunks)}:{})});
   const result=await api(request);res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));return;
  }
  if(path==='/api/usage'&&req.method==='GET'){
   const request=new Request(`http://${host}${req.url}`,{method:req.method,headers:req.headers}),result=await usageApi(request);res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));return;
  }
  if(path.startsWith('/api/questions/')||path.startsWith('/api/images/')||path.startsWith('/api/voice/')||path.startsWith('/api/objects/')){
   const max=path.startsWith('/api/objects/')?1500000:30000;let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>max){res.writeHead(413);res.end('Message too large.');return;}chunks.push(chunk);}
   const request=new Request(`http://${host}${req.url}`,{method:req.method,headers:req.headers,...(!['GET','HEAD'].includes(req.method)?{body:Buffer.concat(chunks)}:{})});
   const result=path.startsWith('/api/questions/')?await questions(request):path.startsWith('/api/images/')?await images(request):path.startsWith('/api/objects/')?await objects(request):await voice(request);
   res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));return;
  }
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
  const aliases={'/':'/index.html','/tv':'/tv.html','/ipad':'/ipad.html','/solo':'/solo.html','/questions':'/questions.html','/usage':'/usage.html'};
  const file=resolve(root,'.'+decodeURIComponent(aliases[path]||path));
  if(!file.startsWith(root+sep)||file.includes(`${sep}server${sep}`)||file.includes(`${sep}.openai${sep}`)){res.writeHead(404);res.end();return;}
  const info=await stat(file);if(!info.isFile())throw new Error('Not a file.');
  const bytes=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':bytes.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:bytes);
 }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found.');}
});
server.listen(port,'127.0.0.1',()=>console.log(`Little Story Lab: http://127.0.0.1:${port}/ (TV: /tv, iPad: /ipad; contextual API ${apiKey&&budget?'available behind the switch':'off'}; image API ${apiKey&&imageBudget&&imageAssets?'available behind the switch':'off'}; voice API ${voiceApiKey&&voiceId&&voiceBudget?'available behind the switch':'off'}; no requests on startup)`));
