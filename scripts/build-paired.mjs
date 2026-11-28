// Prepare a Worker + static-asset archive without bundling the local AI server.
import {readFile,mkdir,writeFile,cp,readdir,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..'),dist=resolve(root,'dist');
await rm(resolve(dist,'client'),{recursive:true,force:true});
await mkdir(resolve(dist,'client'),{recursive:true});
for(const entry of await readdir(dist,{withFileTypes:true})){
 if(['client','server','.openai'].includes(entry.name))continue;
 await cp(resolve(dist,entry.name),resolve(dist,'client',entry.name),{recursive:true});
}
const shared=(await readFile(resolve(root,'server/pair-api.mjs'),'utf8')).replace(/^export /gm,'');
const worker=(await readFile(resolve(root,'worker/paired.js'),'utf8')).replace(/^import .*\n/,'');
await mkdir(resolve(dist,'server'),{recursive:true});
await mkdir(resolve(dist,'.openai'),{recursive:true});
await writeFile(resolve(dist,'server/index.js'),shared+'\n'+worker);
const source=JSON.parse(await readFile(resolve(root,'.openai/hosting.json'),'utf8'));
const manifest={...source,d1:'DB',r2:null};delete manifest.static;
await writeFile(resolve(dist,'.openai/hosting.json'),JSON.stringify(manifest,null,2)+'\n');
await writeFile(resolve(dist,'server/wrangler.json'),JSON.stringify({name:'little-story-lab-paired',main:'index.js',compatibility_date:'2026-05-15',assets:{directory:'../client',binding:'ASSETS',run_worker_first:['/api/*','/tv','/ipad','/solo','/questions','/api/questions/*','/']},d1_databases:[{binding:'DB',database_name:'site-creator-d1',database_id:'00000000-0000-4000-8000-000000000000'}]},null,2)+'\n');
console.log('Prepared paired Worker and static assets. No deployment or paid AI calls were made.');
