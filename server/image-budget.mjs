import {readFile,writeFile,rename} from 'node:fs/promises';
import {AiError} from './story-ai.mjs';

export async function openImageBudget(path){
 let data;
 try{data=JSON.parse(await readFile(path,'utf8'));}catch{throw new Error('The existing image-test budget file could not be read. Paid image calls remain disabled.');}
 if(!Number.isInteger(data.maxCalls)||data.maxCalls<1||data.maxCalls>20||!Number.isInteger(data.calls)||data.calls<0||data.calls>data.maxCalls)throw new Error('The image-test budget file is invalid. Paid image calls remain disabled.');
 let queue=Promise.resolve();
 const status=()=>({maxCalls:data.maxCalls,calls:data.calls,remainingCalls:Math.max(0,data.maxCalls-data.calls)});
 function reserve(){const next=queue.then(async()=>{if(data.calls>=data.maxCalls)throw new AiError('The approved image-test call limit has been reached.',429);const updated={...data,calls:data.calls+1};await writeFile(path+'.pending',JSON.stringify(updated),{mode:0o600});await rename(path+'.pending',path);data=updated;});queue=next.catch(()=>{});return next;}
 return {status,reserve};
}
