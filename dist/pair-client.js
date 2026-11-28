export const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const freshToken=()=>[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,'0')).join('');
export async function pairRequest(path,{token,method='GET',body,signal}={}){
 const response=await fetch('/api/pair/'+path,{method,signal,cache:'no-store',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 let data;try{data=await response.json();}catch{throw new Error('The pairing server is not running here. Open this prototype through its server.');}
 if(!response.ok){const error=new Error(data.error||'Could not connect.');error.status=response.status;throw error;}
 return data;
}
const load=role=>{try{return JSON.parse(sessionStorage.getItem('story-pair-'+role));}catch{return null;}};
const save=(role,value)=>sessionStorage.setItem('story-pair-'+role,JSON.stringify(value));
export function clearPair(role){sessionStorage.removeItem('story-pair-'+role);}

export class PairConnection {
 constructor(role,data){this.role=role;this.code=data.code;this.token=data.token;this.revision=data.revision;this.initialState=data.state;this.connected=false;this.peerConnected=false;this.sound={id:'',status:'ready'};this.stopped=false;this.dirty=null;this.sending=false;this.speech=data.state?.speech||{id:'',text:''};save(role,{code:this.code,token:this.token});}
 headers(){return {token:this.token};}
 async start(){await this.poll();}
 async poll(){
  if(this.stopped)return;
  try{
   const data=await pairRequest(this.code+'?since='+this.revision,this.headers());
   this.connected=true;this.peerConnected=this.role==='tv'?data.ipadConnected:data.tvConnected;this.sound=data.sound;
   if('state'in data&&data.revision>=this.revision){this.revision=data.revision;this.onState?.(data.state);}
   this.onStatus?.({connected:true,peer:this.peerConnected,sound:this.sound});
   if(this.dirty&&!this.sending)this.flush();
  }catch(error){
   this.connected=false;this.onStatus?.({connected:false,peer:false,error:error.message});
   if([401,403,410].includes(error.status)){this.stopped=true;clearPair(this.role);this.onEnded?.(error.message);return;}
  }
  this.timer=setTimeout(()=>this.poll(),750);
 }
 publish(state){this.dirty=state;clearTimeout(this.publishTimer);this.publishTimer=setTimeout(()=>this.flush(),35);}
 async flush(){
  if(this.sending||!this.dirty||this.stopped)return;
  this.sending=true;const state=this.dirty;this.dirty=null;
  try{const data=await pairRequest(this.code,{...this.headers(),method:'PUT',body:{revision:this.revision,state}});this.revision=data.revision;this.connected=true;}
  catch(error){this.dirty=this.dirty||state;this.connected=false;this.onStatus?.({connected:false,peer:false,error:error.message});if(error.status===409){this.stopped=true;this.onEnded?.('This session was changed in another tab. Reload to reconnect.');}}
  finally{this.sending=false;if(this.dirty&&this.connected&&!this.stopped)this.flush();}
 }
 setSnapshotSource(callback){this.snapshot=callback;this.publish(callback());}
 sync(){if(this.snapshot)this.publish(this.snapshot());}
 speak(text){this.speech={id:crypto.randomUUID(),text};this.sync();}
 silence(){this.speech={id:crypto.randomUUID(),text:''};this.sync();}
 async reportSound(id,status){try{await pairRequest(this.code+'/sound',{...this.headers(),method:'POST',body:{id,status}});}catch{}}
 async end(){await pairRequest(this.code,{...this.headers(),method:'DELETE'});this.close();clearPair(this.role);}
 close(){this.stopped=true;clearTimeout(this.timer);clearTimeout(this.publishTimer);}
}

export async function resumePair(role){
 const saved=load(role);if(!saved?.token)return null;
 try{const data=await pairRequest(saved.code,{token:saved.token});return new PairConnection(role,{...data,token:saved.token});}
 catch(error){if([401,403,410].includes(error.status))clearPair(role);else throw error;return null;}
}
export async function newTV(){const data=await pairRequest('create',{method:'POST',body:{}});return new PairConnection('tv',data);}
export async function joinIPad(code){
 code=code.toUpperCase().replace(/\s/g,'');
 let saved=load('ipad');if(saved?.code!==code){saved={code,token:freshToken()};save('ipad',saved);}
 const data=await pairRequest('join',{method:'POST',body:saved});return new PairConnection('ipad',data);
}
