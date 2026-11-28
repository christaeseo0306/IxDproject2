import {readFile,writeFile,rename,mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';
import {AiError,RESERVATION_USD} from './story-ai.mjs';
export async function openBudget(path,{reservationUsd=RESERVATION_USD,allowedReservations=[reservationUsd]}={}){
 if(!Number.isFinite(reservationUsd)||reservationUsd<=0||allowedReservations.some(v=>!Number.isFinite(v)||v<=0||v>RESERVATION_USD)||!allowedReservations.includes(reservationUsd))throw new Error('Invalid request reservation. Paid calls remain disabled.');
 await mkdir(dirname(path),{recursive:true});let data;
 try{data=JSON.parse(await readFile(path,'utf8'));}
 catch(error){if(error.code!=='ENOENT')throw new Error('The saved AI test budget could not be read. Paid calls remain disabled.');data={reservedUsd:0,calls:0};}
 if(!Number.isFinite(data.reservedUsd)||data.reservedUsd<0||data.reservedUsd>1||!Number.isInteger(data.calls)||data.calls<0)throw new Error('The saved AI test budget is invalid. Paid calls remain disabled.');
 let queue=Promise.resolve();
 const status=(amount=reservationUsd)=>({limitUsd:1,reservedUsd:data.reservedUsd,calls:data.calls,remainingCalls:allowedReservations.includes(amount)?Math.max(0,Math.floor((1-data.reservedUsd+.0000001)/amount)):0});
 function reserve(amount){const result=queue.then(async()=>{
  if(!allowedReservations.includes(amount)||data.reservedUsd+amount>1.0000001)throw new AiError('The $1 test limit has been reached. Paid calls are stopped.',429);
  const next={limitUsd:1,reservedUsd:Math.round((data.reservedUsd+amount)*1000000)/1000000,calls:data.calls+1};
  await writeFile(path+'.pending',JSON.stringify(next),{mode:0o600});await rename(path+'.pending',path);data=next;
 });queue=result.catch(()=>{});return result;}
 return {status,reserve};
}
