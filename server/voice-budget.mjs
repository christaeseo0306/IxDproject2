import {readFile,writeFile,rename} from 'node:fs/promises';

export async function openVoiceBudget(path){
 let state=JSON.parse(await readFile(path,'utf8'));
 if(!Number.isInteger(state.maxCharacters)||state.maxCharacters<0||!Number.isInteger(state.characters)||state.characters<0)throw new Error('The voice allowance file is invalid.');
 let queue=Promise.resolve();
 const save=async next=>{await writeFile(path+'.pending',JSON.stringify(next,null,2),{mode:0o600});await rename(path+'.pending',path);state=next;};
 return {
  status:()=>({maxCharacters:state.maxCharacters,characters:state.characters,remainingCharacters:Math.max(0,state.maxCharacters-state.characters)}),
  reserve(amount){
   const run=queue.then(async()=>{if(!Number.isInteger(amount)||amount<1)throw new Error('Voice text is empty.');if(state.characters+amount>state.maxCharacters)throw new Error('The approved voice-test allowance is used up.');await save({...state,characters:state.characters+amount});return this.status();});
   queue=run.catch(()=>{});return run;
  }
 };
}
