import {readFile,writeFile,rename,mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';

const clean=value=>String(value||'').replace(/[^a-zA-Z0-9._-]/g,'').slice(0,80);
export class LocalUsageStore{
 constructor(path,{now=()=>Date.now()}={}){this.path=path;this.now=now;this.records=[];this.queue=Promise.resolve();}
 async init(){await mkdir(dirname(this.path),{recursive:true,mode:0o700});try{const parsed=JSON.parse(await readFile(this.path,'utf8'));this.records=Array.isArray(parsed.records)?parsed.records:[];}catch(error){if(error.code!=='ENOENT')throw error;}}
 async add(event){
  const record={id:crypto.randomUUID(),at:this.now(),sessionId:clean(event.sessionId)||crypto.randomUUID(),kind:['image','voice','object'].includes(event.kind)?event.kind:'question',model:clean(event.model),status:event.status==='failed'?'failed':'success',estimatedUsd:Number.isFinite(event.estimatedUsd)?Math.max(0,event.estimatedUsd):null,inputTokens:Number.isInteger(event.inputTokens)?Math.max(0,event.inputTokens):null,outputTokens:Number.isInteger(event.outputTokens)?Math.max(0,event.outputTokens):null,characters:Number.isInteger(event.characters)?Math.max(0,event.characters):null};
  this.queue=this.queue.then(async()=>{this.records.push(record);const next={version:1,records:this.records.slice(-5000)};await writeFile(this.path+'.pending',JSON.stringify(next),{mode:0o600});await rename(this.path+'.pending',this.path);this.records=next.records;});await this.queue;return record;
 }
 async list(){await this.queue;return this.records.map(record=>({...record}));}
}

export function createUsageApi(store){
 return async request=>{
  const url=new URL(request.url);if(url.pathname!=='/api/usage'||request.method!=='GET')return null;
  const records=await store.list();
  return Response.json({records,timezone:'America/New_York',currency:'USD',estimatedOnly:true,pricingCheckedAt:'2026-11-29'},{headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 };
}
