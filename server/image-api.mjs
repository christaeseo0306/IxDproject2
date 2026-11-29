import {AiError} from './story-ai.mjs';
import {buildImageScene} from './image-scene.mjs';
import {buildImagePlan} from './image-prompt.mjs';
import {generateBackground} from './image-provider.mjs';
import {estimateImageCost} from './usage-cost.mjs';

const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function bodyOf(request){
 if(!request.headers.get('content-type')?.startsWith('application/json'))throw new AiError('Use a JSON request.',415);
 const text=await request.text();if(new TextEncoder().encode(text).length>30000)throw new AiError('The image plan is too large.',413);
 try{return JSON.parse(text||'{}');}catch{throw new AiError('The image plan could not be read.');}
}
export function createImageApi({apiKey='',budget=null,assets=null,generate=generateBackground,usage=null}={}){
 const providerConfigured=!!apiKey,generationEnabled=providerConfigured&&!!budget&&!!assets;
 const requests=new Map();
 const track=event=>usage?.add(event).catch(()=>{});
 return async request=>{
  const url=new URL(request.url);
  if(!url.pathname.startsWith('/api/images/'))return null;
  if(request.headers.get('origin')&&request.headers.get('origin')!==url.origin)return reply({error:'Use the Little Story Lab prototype.'},403);
  try{
   if(url.pathname==='/api/images/status'&&request.method==='GET')return reply({available:true,dryRun:true,providerConfigured,generationEnabled,styleId:'soft-pastel-storyworld-v1',paidCallsOnPlan:false,...(budget?budget.status():{remainingCalls:0}),reason:generationEnabled?'Adult image testing is enabled with a separate call limit.':'Image planning is connected. Paid image generation remains disabled until a separate test budget is approved.'});
   const assetMatch=url.pathname.match(/^\/api\/images\/assets\/([a-zA-Z0-9-]{8,80})$/);
   if(assetMatch&&request.method==='GET'){
    if(!assets)return reply({error:'Generated image storage is not connected.'},404);
    const item=await assets.get(assetMatch[1]);if(!item)return reply({error:'Background not found.'},404);
    return new Response(item.bytes,{headers:{'Content-Type':item.type,'Cache-Control':'private, max-age=300','X-Content-Type-Options':'nosniff'}});
   }
   if(url.pathname==='/api/images/plan'&&request.method==='POST'){
    const plan=buildImagePlan(buildImageScene(await bodyOf(request)));
    return reply({plan:{...plan,referenceFiles:undefined}});
   }
   if(url.pathname==='/api/images/generate'&&request.method==='POST'){
    if(!generationEnabled)return reply({error:'Paid image generation is not enabled. Review the dry-run plan and approve a separate image-test budget first.'},403);
    const body=await bodyOf(request);
    if(body.allowPaid!==true)throw new AiError('Confirm paid image API use for this adult test.',403);
    const requestId=String(body.requestId||'');if(!/^[a-zA-Z0-9-]{8,80}$/.test(requestId))throw new AiError('The image request needs an identifier.');
    if(requests.has(requestId))return reply(await requests.get(requestId));
    const pending=(async()=>{const plan=buildImagePlan(buildImageScene(body));try{const result=await generate(plan,{apiKey,reserve:budget.reserve}),estimatedUsd=estimateImageCost(result.usage,plan.model);await track({sessionId:body.usageSessionId,kind:'image',model:plan.model,status:'success',estimatedUsd,inputTokens:result.usage?.input_tokens,outputTokens:result.usage?.output_tokens});const asset=await assets.put(result.bytes,result.format);return {assetId:asset.id,sceneId:plan.scene.scene_id,cameraMode:plan.scene.composition.camera_mode,usage:result.usage,estimatedUsd,allowance:budget.status()};}catch(error){await track({sessionId:body.usageSessionId,kind:'image',model:plan.model,status:'failed'});throw error;}})();
    requests.set(requestId,pending);
    try{return reply(await pending);}catch(error){requests.delete(requestId);throw error;}
   }
   return reply({error:'Not found.'},404);
  }catch(error){return reply({error:error instanceof AiError?error.message:'The image request could not be prepared.'},error instanceof AiError?error.status:500);}
 };
}
