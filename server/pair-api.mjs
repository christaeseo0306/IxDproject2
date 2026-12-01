const TTL = 60 * 60 * 1000;
const CODE = /^[A-HJ-NP-Z2-9]{6}$/;
const TOKEN = /^[a-f0-9]{64}$/;
const SCREENS = new Set(['welcome','intro','capture','photo-busy','confirm','object-confirm','draw','name','conversation','world-ready','review','ready','book','paused']);
const FACTS = ['character','ability','goal','place','problem','action','detail','reason','consequence','ending','addition'];
const json = (data, status = 200) => Response.json(data, {status, headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const randomToken = () => [...crypto.getRandomValues(new Uint8Array(32))].map(x => x.toString(16).padStart(2,'0')).join('');
const digest = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(x => x.toString(16).padStart(2,'0')).join('');
function roomCode() {const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return [...crypto.getRandomValues(new Uint8Array(6))].map(x=>alphabet[x%32]).join('');}
function cleanText(value, max=300) {return typeof value==='string'?value.slice(0,max):'';}
export function cleanSnapshot(input) {
 if(!input||!SCREENS.has(input.screen))throw new Error('Unknown story screen.');
 const s=input.story||{},facts={};
 for(const key of FACTS)if(typeof s.facts?.[key]==='string')facts[key]=cleanText(s.facts[key]);
 const character=cleanText(input.character,550000);
 if(character&&!/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(character))throw new Error('The character must be a small image.');
 const b=input.background||{},assetId=cleanText(b.assetId,80),sceneId=cleanText(b.sceneId,80);
 if(assetId&&!/^[a-zA-Z0-9-]{8,80}$/.test(assetId))throw new Error('The background asset is invalid.');
 return {
  screen:input.screen,character,demo:input.demo===true,introStep:input.introStep===1?1:0,
  story:{name:cleanText(s.name,24),facts,key:FACTS.includes(s.key)?s.key:'character',count:Math.min(8,Math.max(0,Math.trunc(s.count)||0)),worldDone:s.worldDone===true,drawn:s.drawn===true,complete:s.complete===true,retries:Object.fromEntries(FACTS.filter(k=>s.retries?.[k]).map(k=>[k,true]))},
  prompt:cleanText(input.prompt),pending:cleanText(input.pending),listening:input.listening===true,busy:cleanText(input.busy),
  feedback:input.feedback?{title:cleanText(input.feedback.title),text:cleanText(input.feedback.text)}:null,
  speech:{id:cleanText(input.speech?.id,80),text:cleanText(input.speech?.text)},
  bookPage:Math.max(0,Math.min(6,Math.trunc(input.bookPage)||0)),
  reviewPending:input.reviewPending===true,revisionKey:FACTS.includes(input.revisionKey)?input.revisionKey:'',returnScreen:SCREENS.has(input.returnScreen)?input.returnScreen:'conversation',
  questionAi:input.questionAi===true,objectAi:input.objectAi===true,imageAi:input.imageAi===true,voiceAi:input.voiceAi===true,usageSessionId:cleanText(input.usageSessionId,80),
  background:sceneId?{sceneId,assetId,revision:Math.max(0,Math.trunc(b.revision)||0),status:['planned','generating','review','ready','failed'].includes(b.status)?b.status:'planned',cameraMode:['ground-view','sky-view'].includes(b.cameraMode)?b.cameraMode:'ground-view'}:null,
 };
}
async function readBody(request) {
 if(!request.headers.get('content-type')?.startsWith('application/json'))throw new Error('Use JSON.');
 if(Number(request.headers.get('content-length'))>650000)throw new Error('The character image is too large.');
 const reader=request.body?.getReader();let bytes=0;const parts=[];
 if(reader)while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>650000){await reader.cancel();throw new Error('The character image is too large.');}parts.push(value);}
 const all=new Uint8Array(bytes);let offset=0;for(const part of parts){all.set(part,offset);offset+=part.length;}
 return JSON.parse(new TextDecoder().decode(all)||'{}');
}
function metadata(row,now){return {code:row.code,revision:row.revision,expiresAt:row.expires_at,tvConnected:now-row.tv_seen<12000,ipadConnected:!!row.ipad_hash&&now-row.ipad_seen<12000,sound:row.sound||{id:'',status:'ready'}};}
export function createPairApi(store,{now=()=>Date.now()}={}) {
 return async function handle(request) {
  const url=new URL(request.url),path=url.pathname;
  if(!path.startsWith('/api/pair/'))return null;
  if(request.headers.get('origin')&&request.headers.get('origin')!==url.origin)return json({error:'Open the controller on this website.'},403);
  try {
   const time=now();
   if(path==='/api/pair/status')return json({available:true,mode:'prepared',paidCalls:false});
   if(path==='/api/pair/create'&&request.method==='POST'){
    await store.cleanup(time);
    const limitKey='create:'+await digest(request.headers.get('cf-connecting-ip')||'local');
    if(!await store.allow(limitKey,time,30))return json({error:'Too many sessions. Please wait a few minutes.'},429);
    const token=randomToken();
    for(let attempt=0;attempt<8;attempt++){
     const code=roomCode();const row={code,tv_hash:await digest(token),ipad_hash:null,revision:0,state:null,tv_seen:time,ipad_seen:0,expires_at:time+TTL,sound:{id:'',status:'ready'}};
     if(await store.insert(row))return json({...metadata(row,time),token,role:'tv',state:null},201);
    }
    return json({error:'Could not make a room. Please try again.'},503);
   }
   if(path==='/api/pair/join'&&request.method==='POST'){
    const body=await readBody(request),code=String(body.code||'').toUpperCase().replace(/\s/g,''),token=body.token;
    if(!CODE.test(code)||!TOKEN.test(token||''))return json({error:'Enter the six-character code on the TV.'},400);
    const limitKey='join:'+await digest(request.headers.get('cf-connecting-ip')||'local');
    if(!await store.allow(limitKey,time,30))return json({error:'Too many attempts. Please wait a few minutes.'},429);
    const row=await store.get(code);
    if(!row||row.expires_at<=time)return json({error:'That session has ended. Start a new one on the TV.'},410);
    if(!await store.claim(code,await digest(token),time))return json({error:'An iPad is already connected to this TV.'},409);
    const joined=await store.get(code);return json({...metadata(joined,time),token,role:'ipad',state:joined.state});
   }
   const match=path.match(/^\/api\/pair\/([A-HJ-NP-Z2-9]{6})(\/sound)?$/);
   if(!match)return json({error:'Not found.'},404);
   const code=match[1],token=request.headers.get('authorization')?.replace(/^Bearer /,'');
   if(!TOKEN.test(token||''))return json({error:'Pair this device first.'},401);
   let row=await store.get(code);
   if(!row||row.expires_at<=time){if(row)await store.delete(code);return json({error:'This session has ended.'},410);}
   const hash=await digest(token),role=hash===row.tv_hash?'tv':hash===row.ipad_hash?'ipad':null;
   if(!role)return json({error:'This device is not paired.'},403);
   if(match[2]){
    if(request.method!=='POST'||role!=='tv')return json({error:'Only the TV can report its sound.'},403);
    const body=await readBody(request);if(row.state?.speech?.id&&body.id!==row.state.speech.id)return json({ok:true,ignored:true});await store.sound(code,{id:cleanText(body.id,80),status:body.status==='speaking'?'speaking':'ready'});return json({ok:true});
   }
   if(request.method==='DELETE'){await store.delete(code);return json({ended:true});}
   if(request.method==='GET'){
    await store.touch(code,role,time);row={...row,[role==='tv'?'tv_seen':'ipad_seen']:time};
    const unchanged=url.searchParams.has('since')&&Number(url.searchParams.get('since'))===row.revision;
    return json({...metadata(row,time),...(unchanged?{}:{state:row.state})});
   }
   if(request.method==='PUT'){
    if(role!=='ipad')return json({error:'Use the iPad to change the story.'},403);
    const body=await readBody(request),state=cleanSnapshot(body.state);
    if(!Number.isInteger(body.revision)||!await store.update(code,body.revision,state,time))return json({error:'The story changed. Reconnect before continuing.'},409);
    return json({revision:body.revision+1});
   }
   return json({error:'Method unavailable.'},405);
  }catch(error){return json({error:error instanceof SyntaxError?'That message could not be read.':error.message||'Could not connect.'},400);}
 };
}

export class MemoryPairStore {
 constructor(){this.rooms=new Map();this.rates=new Map();}
 async get(code){return structuredClone(this.rooms.get(code));}
 async insert(row){if(this.rooms.has(row.code))return false;this.rooms.set(row.code,structuredClone(row));return true;}
 async claim(code,hash,time){const r=this.rooms.get(code);if(!r||r.ipad_hash&&r.ipad_hash!==hash)return false;r.ipad_hash=hash;r.ipad_seen=time;return true;}
 async touch(code,role,time){const r=this.rooms.get(code);if(r)r[role==='tv'?'tv_seen':'ipad_seen']=time;}
 async update(code,revision,state,time){const r=this.rooms.get(code);if(!r||r.revision!==revision)return false;r.state=structuredClone(state);r.revision++;r.ipad_seen=time;return true;}
 async sound(code,value){const r=this.rooms.get(code);if(r)r.sound=value;}
 async delete(code){this.rooms.delete(code);}
 async cleanup(time){for(const [k,r] of this.rooms)if(r.expires_at<=time)this.rooms.delete(k);for(const [k,r]of this.rates)if(time-r.start>600000)this.rates.delete(k);}
 async allow(key,time,limit){let r=this.rates.get(key);if(!r||time-r.start>600000){r={start:time,count:0};this.rates.set(key,r);}return ++r.count<=limit;}
}

export class D1PairStore {
 constructor(db){this.db=db;}
 async get(code){const row=await this.db.prepare('SELECT * FROM story_pair_rooms WHERE code = ?').bind(code).first();return row?{...row,state:row.state?JSON.parse(row.state):null,sound:JSON.parse(row.sound)}:null;}
 async insert(r){const v=await this.db.prepare('INSERT OR IGNORE INTO story_pair_rooms (code,tv_hash,ipad_hash,revision,state,tv_seen,ipad_seen,expires_at,sound) VALUES (?,?,NULL,0,NULL,?,0,?,?)').bind(r.code,r.tv_hash,r.tv_seen,r.expires_at,JSON.stringify(r.sound)).run();return v.meta.changes===1;}
 async claim(code,hash,time){const v=await this.db.prepare('UPDATE story_pair_rooms SET ipad_hash = ?, ipad_seen = ? WHERE code = ? AND (ipad_hash IS NULL OR ipad_hash = ?)').bind(hash,time,code,hash).run();return v.meta.changes===1;}
 async touch(code,role,time){await this.db.prepare(`UPDATE story_pair_rooms SET ${role==='tv'?'tv_seen':'ipad_seen'} = ? WHERE code = ?`).bind(time,code).run();}
 async update(code,revision,state,time){const v=await this.db.prepare('UPDATE story_pair_rooms SET state = ?, revision = revision + 1, ipad_seen = ? WHERE code = ? AND revision = ?').bind(JSON.stringify(state),time,code,revision).run();return v.meta.changes===1;}
 async sound(code,value){await this.db.prepare('UPDATE story_pair_rooms SET sound = ? WHERE code = ?').bind(JSON.stringify(value),code).run();}
 async delete(code){await this.db.prepare('DELETE FROM story_pair_rooms WHERE code = ?').bind(code).run();}
 async cleanup(time){await this.db.batch([this.db.prepare('DELETE FROM story_pair_rooms WHERE expires_at <= ?').bind(time),this.db.prepare('DELETE FROM story_pair_rates WHERE start <= ?').bind(time-600000)]);}
 async allow(key,time,limit){await this.db.prepare('INSERT INTO story_pair_rates (key,start,count) VALUES (?,?,1) ON CONFLICT(key) DO UPDATE SET count = CASE WHEN start < ? THEN 1 ELSE count + 1 END, start = CASE WHEN start < ? THEN excluded.start ELSE start END').bind(key,time,time-600000,time-600000).run();const r=await this.db.prepare('SELECT count FROM story_pair_rates WHERE key = ?').bind(key).first();return r.count<=limit;}
}
