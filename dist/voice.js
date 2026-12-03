let worker,requestId=0;
const pending=new Map();
export function warmupVoice(onProgress){
 return request('warmup',null,onProgress);
}
function request(type,audio,onProgress){
 if(!worker){
  worker=new Worker(new URL('./speech-worker.js',import.meta.url),{type:'module'});
  worker.onmessage=event=>{
   const data=event.data;
   if(data.type==='progress'){for(const p of pending.values())p.onProgress?.(data);return;}
   const p=pending.get(data.id);if(!p)return;pending.delete(data.id);
   if(data.type==='error')p.reject(new Error(data.message));else p.resolve(data.text||'');
  };
  worker.onerror=()=>{for(const p of pending.values())p.reject(new Error('This browser could not start on-device speech recognition.'));pending.clear();worker.terminate();worker=null;};
 }
 return new Promise((resolve,reject)=>{const id=++requestId;pending.set(id,{resolve,reject,onProgress});worker.postMessage({id,type,audio},audio?[audio.buffer]:[]);});
}
export async function transcribeAudio(blob,onProgress){
 const AudioContext=window.AudioContext||window.webkitAudioContext;
 if(!AudioContext)throw new Error('Audio is unavailable in this browser.');
 const context=new AudioContext();let decoded;
 try{decoded=await context.decodeAudioData(await blob.arrayBuffer());}finally{await context.close();}
 const length=Math.ceil(decoded.duration*16000);
 const offline=new OfflineAudioContext(1,length,16000);const source=offline.createBufferSource();source.buffer=decoded;source.connect(offline.destination);source.start();
 const rendered=await offline.startRendering();const samples=rendered.getChannelData(0).slice();
 let energy=0;for(const v of samples)energy+=v*v;
 if(samples.length<5600||Math.sqrt(energy/samples.length)<.004)return '';
 return request('transcribe',samples,onProgress);
}
export class VoiceRecorder{
 constructor(){this.stream=null;this.recorder=null;this.chunks=[];this.timer=null;this.promise=null;}
 async start(){
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('This browser cannot use the microphone. Ask your grown-up for help.');
  this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1},video:false});
  const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(type=>MediaRecorder.isTypeSupported(type));
  this.recorder=new MediaRecorder(this.stream,mime?{mimeType:mime}:{});this.chunks=[];
  this.promise=new Promise((resolve,reject)=>{
   this.recorder.ondataavailable=e=>{if(e.data.size)this.chunks.push(e.data);};
   this.recorder.onerror=()=>{this.cleanup();reject(new Error('The microphone stopped. Please try again.'));};
   this.recorder.onstop=()=>{const blob=new Blob(this.chunks,{type:this.recorder.mimeType});this.chunks=[];this.cleanup();resolve(blob);};
  });
  this.recorder.start(600);
 }
 snapshot(){return this.chunks.length?new Blob(this.chunks,{type:this.recorder?.mimeType||'audio/webm'}):null;}
 stop(){if(this.recorder?.state==='recording')this.recorder.stop();return this.promise;}
 cleanup(){clearTimeout(this.timer);this.stream?.getTracks().forEach(track=>track.stop());this.stream=null;}
 cancel(){if(this.recorder?.state==='recording')this.recorder.stop();this.chunks=[];this.cleanup();}
}
