import {AiError} from './story-ai.mjs';
import {generateQuestion,QUESTION_MODEL,QUESTION_MODELS} from './contextual-questions.mjs';
import {estimateTextCost} from './usage-cost.mjs';

const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function bodyOf(request){
 if(!request.headers.get('content-type')?.startsWith('application/json'))throw new AiError('Use a JSON request.',415);
 const reader=request.body?.getReader();let size=0;const chunks=[];
 if(reader)while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>30000){await reader.cancel();throw new AiError('The conversation is too long.',413);}chunks.push(value);}
 const bytes=new Uint8Array(size);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.length;}
 try{return JSON.parse(new TextDecoder().decode(bytes)||'{}');}catch{throw new AiError('That request could not be read.');}
}
export function createQuestionLabApi({apiKey='',budget=null,generate=generateQuestion,usage=null,now=()=>Date.now()}={}){
 const sessions=new Map();
 const track=event=>usage?.add(event).catch(()=>{});
 const available=()=>!!apiKey&&!!budget;
 const status=()=>({available:available(),model:QUESTION_MODEL,models:QUESTION_MODELS,adultRoleplayOnly:true,paidCallsOnPageLoad:false,...(budget?budget.status():{remainingCalls:0}),reason:available()?'A key is configured. Credits and live generation remain unverified.':'Live API testing is available in the local question lab using your existing project setup.'});
 return async request=>{
  const url=new URL(request.url);if(!url.pathname.startsWith('/api/questions/'))return null;
  if(request.headers.get('origin')&&request.headers.get('origin')!==url.origin)return reply({error:'Use this question lab page.'},403);
  for(const [id,s]of sessions)if(s.expires<=now())sessions.delete(id);
  try{
   if(url.pathname==='/api/questions/status'&&request.method==='GET')return reply(status());
   if(url.pathname==='/api/questions/start'&&request.method==='POST'){
    const body=await bodyOf(request);
    if(body.adultRoleplay!==true||body.allowPaid!==true)throw new AiError('Confirm adult fictional role-play and paid API use before starting.',403);
    if(!available())throw new AiError(status().reason,503);
    if(budget.status().remainingCalls<1)throw new AiError('The existing test allowance is exhausted.',429);
    if(sessions.size>=20)throw new AiError('End an existing question test before starting another.',429);
    const token=crypto.randomUUID(),usageSessionId=crypto.randomUUID();sessions.set(token,{expires:now()+3600000,requests:new Map(),calls:0,usageSessionId});return reply({token,usageSessionId,...status()},201);
   }
   const token=request.headers.get('authorization')?.replace(/^Bearer /,'');const session=sessions.get(token);
   if(!session)throw new AiError('Start an adult API test first. The session may have expired.',401);
   if(url.pathname==='/api/questions/end'&&request.method==='POST'){sessions.delete(token);return reply({ended:true});}
   if(url.pathname!=='/api/questions/turn'||request.method!=='POST')return reply({error:'Not found.'},404);
   const body=await bodyOf(request),requestId=body.requestId;
   if(typeof requestId!=='string'||!/^[a-zA-Z0-9-]{8,80}$/.test(requestId))throw new AiError('This answer needs a request identifier.');
   const signature=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(body))))].map(v=>v.toString(16).padStart(2,'0')).join('');
   const previous=session.requests.get(requestId);
   if(previous){if(previous.signature!==signature)throw new AiError('That request identifier belongs to another answer.',409);const cached=await previous.result;return reply(cached.body,cached.status);}
   if(session.calls>=12)throw new AiError('This short test has reached its request limit. Review what you have.',429);
   session.calls++;
   const result=Promise.resolve().then(async()=>{
    try{const turn=await generate(body,{apiKey,reserve:budget.reserve}),estimatedUsd=estimateTextCost(turn.usage,body.model||QUESTION_MODEL);await track({sessionId:session.usageSessionId,kind:'question',model:body.model||QUESTION_MODEL,status:'success',estimatedUsd,inputTokens:turn.usage?.input_tokens,outputTokens:turn.usage?.output_tokens});return {status:200,body:{turn,allowance:budget.status()}};}
    catch(error){await track({sessionId:session.usageSessionId,kind:'question',model:body.model||QUESTION_MODEL,status:'failed'});return {status:error instanceof AiError?error.status:502,body:{error:error instanceof AiError?error.message:'The request could not finish. Your answer is still here.',allowance:budget.status()}};}
   });
   session.requests.set(requestId,{signature,result});const outcome=await result;return reply(outcome.body,outcome.status);
  }catch(error){return reply({error:error instanceof AiError?error.message:'This request could not be completed.'},error instanceof AiError?error.status:500);}
 };
}
