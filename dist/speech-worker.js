import {pipeline,env} from './vendor/transformers/dist/transformers.min.js';
env.allowRemoteModels=false;
env.allowLocalModels=true;
env.localModelPath=new URL('./speech-models/',import.meta.url).href;
env.useBrowserCache=false;
env.useFSCache=false;
env.backends.onnx.wasm.numThreads=1;
env.backends.onnx.wasm.proxy=false;
env.backends.onnx.wasm.wasmPaths=new URL('./vendor/transformers/dist/',import.meta.url).href;
env.useCustomCache=true;
env.customCache={
 async match(request){
  if(!String(request).endsWith('/decoder_model_merged_quantized.onnx'))return undefined;
  const base=new URL('./speech-models/whisper-tiny.en/onnx/',import.meta.url);
  const response=await fetch(new URL('manifest.json',base));if(!response.ok)throw new Error('Speech model is unavailable.');
  const manifest=await response.json();
  const chunks=await Promise.all(manifest.parts.map(async name=>{const r=await fetch(new URL(name,base));if(!r.ok)throw new Error('Speech model download failed.');return new Uint8Array(await r.arrayBuffer());}));
  const bytes=new Uint8Array(manifest.bytes);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
  return new Response(bytes,{status:200,headers:{'Content-Type':'application/octet-stream','Content-Length':String(bytes.length)}});
 },
 async put(){},
};
let recognizer;
async function ready(){
 if(!recognizer)recognizer=pipeline('automatic-speech-recognition','whisper-tiny.en',{
  device:'wasm',dtype:'q8',local_files_only:true,
  progress_callback:p=>{if(p.status==='progress')self.postMessage({type:'progress',file:p.file,progress:p.progress});},
 }).catch(e=>{recognizer=null;throw e;});
 return recognizer;
}
self.onmessage=async event=>{
 const {id,type,audio}=event.data;
 try{
  const model=await ready();
  if(type==='warmup'){self.postMessage({id,type:'ready'});return;}
  const result=await model(audio,{return_timestamps:false,max_new_tokens:100,chunk_length_s:20});
  self.postMessage({id,type:'result',text:result.text});
 }catch(error){self.postMessage({id,type:'error',message:error.message||'Speech recognition is unavailable.'});}
};
