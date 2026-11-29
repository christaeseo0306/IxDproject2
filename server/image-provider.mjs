import {readFile} from 'node:fs/promises';
import {basename} from 'node:path';
import {AiError} from './story-ai.mjs';

const mime=path=>path.endsWith('.jpg')?'image/jpeg':'image/png';
export async function generateBackground(plan,{apiKey,reserve,fetchImpl=fetch}={}){
 if(!apiKey||typeof reserve!=='function')throw new AiError('The image API test is not configured.',503);
 await reserve();
 const form=new FormData();
 for(const [key,value] of Object.entries(plan.parameters))form.set(key,String(value));
 form.set('model',plan.model);form.set('prompt',plan.prompt);
 const safety=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('little-story-lab-adult-fictional-test'));
 form.set('safety_identifier',[...new Uint8Array(safety)].map(v=>v.toString(16).padStart(2,'0')).join(''));
 for(const path of plan.referenceFiles)form.append('image[]',new Blob([await readFile(path)],{type:mime(path)}),basename(path));
 let response,result;
 try{response=await fetchImpl('https://api.openai.com/v1/images/edits',{method:'POST',headers:{Authorization:'Bearer '+apiKey},body:form,signal:AbortSignal.timeout(120000)});result=await response.json();}
 catch{throw new AiError('The image request could not finish. No automatic retry was made.',502);}
 if(!response.ok){
  const code=result.error?.code||result.error?.type||'unknown_error';
  const detail=String(result.error?.message||'').replace(/\s+/g,' ').trim().slice(0,280);
  console.error('Image API request failed',JSON.stringify({status:response.status,code,detail}));
  if(['insufficient_quota','credit_balance_exhausted'].includes(code))throw new AiError('The API project has insufficient image credits or reached its limit.',502);
  if(code==='moderation_blocked')throw new AiError('The image request or result was blocked by the provider safety check.',422);
  if(response.status===401)throw new AiError('The saved API key could not be accepted for image generation.',502);
  throw new AiError(`The image service rejected this background (${code})${detail?`: ${detail}`:'.'}`,502);
 }
 const encoded=result.data?.[0]?.b64_json;
 if(!encoded)throw new AiError('The image service returned no background.',502);
 return {bytes:Buffer.from(encoded,'base64'),format:result.output_format||'webp',usage:result.usage||null};
}
