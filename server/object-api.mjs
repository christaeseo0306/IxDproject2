import {AiError} from './story-ai.mjs';
import {recognizeObject,OBJECT_MODEL,OBJECT_RESERVATION_USD} from './object-recognition.mjs';
import {estimateTextCost} from './usage-cost.mjs';

const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function bodyOf(request){
 if(!request.headers.get('content-type')?.startsWith('application/json'))throw new AiError('Use a JSON request.',415);
 const bytes=new Uint8Array(await request.arrayBuffer());if(bytes.length>1500000)throw new AiError('The selected cutout is too large.',413);
 try{return JSON.parse(new TextDecoder().decode(bytes)||'{}');}catch{throw new AiError('That recognition request could not be read.');}
}
export function createObjectApi({apiKey='',budget=null,recognize=recognizeObject,usage=null}={}){
 const requests=new Map(),available=()=>!!apiKey&&!!budget;
 const status=()=>({available:available(),model:OBJECT_MODEL,adultApprovalRequired:true,paidCallsOnPageLoad:false,...(budget?budget.status(OBJECT_RESERVATION_USD):{remainingCalls:0}),reason:available()?'Ready for an adult-approved cutout recognition test.':'Object Recognition AI is not available in this server.'});
 return async request=>{const url=new URL(request.url);if(!url.pathname.startsWith('/api/objects/'))return null;if(request.headers.get('origin')&&request.headers.get('origin')!==url.origin)return reply({error:'Use the paired prototype.'},403);
  try{if(url.pathname==='/api/objects/status'&&request.method==='GET')return reply(status());if(url.pathname!=='/api/objects/recognize'||request.method!=='POST')return reply({error:'Not found.'},404);if(!available())throw new AiError(status().reason,503);
   const body=await bodyOf(request),requestId=String(body.requestId||'');if(!/^[a-zA-Z0-9-]{8,80}$/.test(requestId))throw new AiError('This recognition needs a request identifier.');
   if(requests.has(requestId))return reply(await requests.get(requestId));
   const task=Promise.resolve().then(async()=>{try{const object=await recognize(body,{apiKey,reserve:budget.reserve}),estimatedUsd=estimateTextCost(object.usage,OBJECT_MODEL);await usage?.add({sessionId:body.usageSessionId,kind:'object',model:OBJECT_MODEL,status:'success',estimatedUsd,inputTokens:object.usage?.input_tokens,outputTokens:object.usage?.output_tokens});return {object,allowance:budget.status(OBJECT_RESERVATION_USD)};}catch(error){await usage?.add({sessionId:body.usageSessionId,kind:'object',model:OBJECT_MODEL,status:'failed'});throw error;}});requests.set(requestId,task);try{return reply(await task);}catch(error){requests.delete(requestId);throw error;}
  }catch(error){return reply({error:error instanceof AiError?error.message:'Object recognition could not finish.',allowance:budget?.status(OBJECT_RESERVATION_USD)},error instanceof AiError?error.status:500);}}
}
