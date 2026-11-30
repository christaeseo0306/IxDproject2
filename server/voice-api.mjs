import {createHash} from 'node:crypto';
import {synthesizeVoice,voiceModel,voiceUsdPerCharacter} from './voice-provider.mjs';

const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const clean=value=>typeof value==='string'?value.trim():'';
export function createVoiceApi({apiKey='',voiceId='',budget=null,usage=null,provider=synthesizeVoice}={}){
 const configured=!!(apiKey&&voiceId&&budget),cache=new Map(),requests=new Map();
 const make=async(text,sessionId)=>{
  const key=createHash('sha256').update(`${voiceId}\0${voiceModel}\0${text}`).digest('hex');
  if(cache.has(key))return {...cache.get(key),cache:'hit'};
  await budget.reserve(text.length);
  const result=await provider(text,{apiKey,voiceId});
  const value={...result,characters:text.length,estimatedUsd:text.length*voiceUsdPerCharacter};cache.set(key,value);if(cache.size>100)cache.delete(cache.keys().next().value);
  await usage?.add({sessionId,kind:'voice',model:voiceModel,status:'success',estimatedUsd:value.estimatedUsd,characters:text.length});
  return {...value,cache:'miss'};
 };
 return async request=>{
  const url=new URL(request.url);if(!url.pathname.startsWith('/api/voice/'))return null;
  if(url.pathname==='/api/voice/status'&&request.method==='GET')return json({available:configured,model:voiceModel,voiceId:voiceId?voiceId.slice(0,5)+'…':'',...(budget?budget.status():{remainingCharacters:0}),reason:configured?'':'Voice API or local allowance is not configured.',paidCallsOnPageLoad:false});
  if(url.pathname!=='/api/voice/speak'||request.method!=='POST')return json({error:'Not found.'},404);
  let body;try{body=await request.json();}catch{return json({error:'Use a valid voice request.'},400);}
  const text=clean(body.text),requestId=clean(body.requestId),sessionId=clean(body.usageSessionId);
  if(!configured)return json({error:'Voice AI is off.'},503);
  if(body.adultRoleplay!==true||body.allowPaid!==true)return json({error:'A grown-up must approve this paid voice test.'},403);
  if(!/^[a-f0-9-]{20,80}$/i.test(requestId)||!text||text.length>300)return json({error:'The voice request is invalid.'},400);
  try{
   if(!requests.has(requestId))requests.set(requestId,make(text,sessionId).catch(async error=>{await usage?.add({sessionId,kind:'voice',model:voiceModel,status:'failed',estimatedUsd:null,characters:text.length});throw error;}));
   const result=await requests.get(requestId);
   return new Response(result.bytes,{headers:{'Content-Type':result.contentType,'Cache-Control':'private, max-age=86400','X-Voice-Characters':String(result.characters),'X-Estimated-USD':result.estimatedUsd.toFixed(6),'X-Voice-Cache':result.cache}});
  }catch(error){return json({error:error.message||'Voice generation failed.'},502);}
 };
}
