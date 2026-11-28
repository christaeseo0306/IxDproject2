import {readFileSync,writeFileSync,readdirSync,statSync,mkdirSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root='dist/vendor/transformers';
const keep=new Set(['LICENSE','README.md','dist/transformers.min.js','dist/ort-wasm-simd-threaded.jsep.mjs','dist/ort-wasm-simd-threaded.jsep.wasm']);
function prune(dir,relative=''){
 for(const name of readdirSync(dir)){
  const path=dir+'/'+name,rel=relative?relative+'/'+name:name;
  if(statSync(path).isDirectory()){
   if([...keep].some(k=>k.startsWith(rel+'/')))prune(path,rel);else rmSync(path,{recursive:true});
  }else if(!keep.has(rel))rmSync(path);
 }
}
prune(root);
const base='dist/speech-models/whisper-tiny.en/onnx';
const filename='decoder_model_merged_quantized.onnx';const data=readFileSync(base+'/'+filename);const parts=[];
for(let offset=0,n=0;offset<data.length;offset+=8*1024*1024,n++){
 const name='decoder-'+n+'.bin';writeFileSync(base+'/'+name,data.subarray(offset,offset+8*1024*1024));parts.push(name);
}
if(!Buffer.concat(parts.map(name=>readFileSync(base+'/'+name))).equals(data))throw new Error('Speech model parts mismatch');
writeFileSync(base+'/manifest.json',JSON.stringify({filename,parts,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')},null,2)+'\n');
rmSync(base+'/'+filename);
console.log('Prepared browser speech assets and verified model parts.');
