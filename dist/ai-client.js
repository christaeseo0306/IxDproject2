export async function aiStatus(){try{const r=await fetch('/api/ai/status',{cache:'no-store'});if(!r.ok)return {available:false};return await r.json();}catch{return {available:false};}}
export async function requestAiTurn(body,signal){const r=await fetch('/api/ai/turn',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal});let data;try{data=await r.json();}catch{throw new Error('The AI server could not be reached. Your answer is still here.');}if(!r.ok)throw new Error(data.error||'The AI could not respond. Your answer is still here.');return data;}

async function questionRequest(path,{token='',body,signal}={}){
 const r=await fetch('/api/questions/'+path,{method:body?'POST':'GET',cache:'no-store',signal,headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
 let data;try{data=await r.json();}catch{throw new Error('The contextual-question server could not be reached.');}
 if(!r.ok)throw new Error(data.error||'The contextual-question API could not respond.');
 return data;
}
export const contextualStatus=()=>questionRequest('status');
export const startContextualSession=body=>questionRequest('start',{body});
export const requestContextualTurn=(token,body,signal)=>questionRequest('turn',{token,body,signal});
export const endContextualSession=token=>token?questionRequest('end',{token,body:{}}).catch(()=>{}):Promise.resolve();

async function imageRequest(path,{body,signal}={}){
 const r=await fetch('/api/images/'+path,{method:body?'POST':'GET',cache:'no-store',signal,headers:body?{'Content-Type':'application/json'}:{},...(body?{body:JSON.stringify(body)}:{})});
 let data;try{data=await r.json();}catch{throw new Error('The image-planning server could not be reached.');}
 if(!r.ok)throw new Error(data.error||'The image request could not be prepared.');
 return data;
}
export const imageStatus=()=>imageRequest('status');
export const previewImagePlan=body=>imageRequest('plan',{body});
export const generateImageBackground=body=>imageRequest('generate',{body});

export async function voiceStatus(){try{const r=await fetch('/api/voice/status',{cache:'no-store'});return r.ok?await r.json():{available:false};}catch{return {available:false,reason:'Voice API is unavailable.'};}}
export async function requestVoice(body,signal){const r=await fetch('/api/voice/speak',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal});if(!r.ok){let data={};try{data=await r.json();}catch{}throw new Error(data.error||'The voice could not be generated.');}return {blob:await r.blob(),characters:Number(r.headers.get('X-Voice-Characters'))||0,estimatedUsd:Number(r.headers.get('X-Estimated-USD'))||0,cache:r.headers.get('X-Voice-Cache')||''};}

async function objectRequest(path,{body,signal}={}){const r=await fetch('/api/objects/'+path,{method:body?'POST':'GET',cache:'no-store',signal,headers:body?{'Content-Type':'application/json'}:{},...(body?{body:JSON.stringify(body)}:{})});let data;try{data=await r.json();}catch{throw new Error('The object-recognition server could not be reached.');}if(!r.ok)throw new Error(data.error||'The object could not be recognized.');return data;}
export const objectStatus=()=>objectRequest('status');
export const recognizeObject=body=>objectRequest('recognize',{body});
