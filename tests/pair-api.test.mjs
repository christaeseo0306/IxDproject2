import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createPairApi,MemoryPairStore,D1PairStore} from '../server/pair-api.mjs';

class LocalD1 {
 constructor(){this.db=new DatabaseSync(':memory:');this.db.exec(readFileSync(new URL('../drizzle/0000_paired_sessions.sql',import.meta.url),'utf8'));}
 prepare(sql){const s=this.db.prepare(sql);return {bind:(...args)=>({first:async()=>s.get(...args)||null,run:async()=>({meta:{changes:Number(s.run(...args).changes)}})})};}
 async batch(statements){for(const statement of statements)await statement.run();}
}
const token=char=>char.repeat(64);
const snapshot={screen:'conversation',story:{name:'Squishy',key:'character',count:1,facts:{},worldDone:false},character:'data:image/png;base64,AAAA',prompt:'What is Squishy like?',speech:{id:'q1',text:'What is Squishy like?'}};
for(const kind of ['memory','D1']){
 const setup=()=>{let time=1000000;const store=kind==='memory'?new MemoryPairStore():new D1PairStore(new LocalD1());const handle=createPairApi(store,{now:()=>time});return {tick:ms=>time+=ms,call:async(path,{method='GET',body,auth,origin}={})=>{const r=await handle(new Request('https://story.test/api/pair/'+path,{method,headers:{...(auth?{Authorization:'Bearer '+auth}:{}),...(origin?{Origin:origin}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}));return {status:r.status,data:await r.json()};}};};
 const paired=async c=>{const tv=(await c.call('create',{method:'POST',body:{}})).data;const ipad=(await c.call('join',{method:'POST',body:{code:tv.code,token:token('a')}})).data;return {tv,ipad};};
 test(kind+': independent clients pair and share a story; unchanged polling omits media',async()=>{const c=setup(),{tv,ipad}=await paired(c);assert.equal(tv.code.length,6);assert.equal(ipad.tvConnected,true);const saved=await c.call(tv.code,{method:'PUT',auth:ipad.token,body:{revision:0,state:snapshot}});assert.equal(saved.status,200);const read=await c.call(tv.code+'?since=0',{auth:tv.token});assert.equal(read.data.state.prompt,snapshot.prompt);assert.equal(read.data.state.character,snapshot.character);assert.equal(read.data.ipadConnected,true);const unchanged=await c.call(tv.code+'?since=1',{auth:tv.token});assert.equal('state'in unchanged.data,false);});
 test(kind+': a room code cannot read a story and the TV cannot mutate it',async()=>{const c=setup(),{tv}=await paired(c);assert.equal((await c.call(tv.code)).status,401);assert.equal((await c.call(tv.code,{auth:token('b')})).status,403);assert.equal((await c.call(tv.code,{method:'PUT',auth:tv.token,body:{revision:0,state:snapshot}})).status,403);});
 test(kind+': repeat join reconnects the same iPad and rejects another controller',async()=>{const c=setup(),{tv,ipad}=await paired(c);assert.equal((await c.call('join',{method:'POST',body:{code:tv.code,token:ipad.token}})).status,200);assert.equal((await c.call('join',{method:'POST',body:{code:tv.code,token:token('b')}})).status,409);});
 test(kind+': stale concurrent writes cannot replace the latest answer',async()=>{const c=setup(),{tv,ipad}=await paired(c);await c.call(tv.code,{method:'PUT',auth:ipad.token,body:{revision:0,state:snapshot}});assert.equal((await c.call(tv.code,{method:'PUT',auth:ipad.token,body:{revision:0,state:{...snapshot,prompt:'Stale question'}}})).status,409);assert.equal((await c.call(tv.code,{auth:tv.token})).data.state.prompt,snapshot.prompt);});
 test(kind+': peer presence times out independently and reconnects without losing state',async()=>{const c=setup(),{tv,ipad}=await paired(c);await c.call(tv.code,{method:'PUT',auth:ipad.token,body:{revision:0,state:snapshot}});c.tick(15000);assert.equal((await c.call(tv.code,{auth:tv.token})).data.ipadConnected,false);await c.call(tv.code,{auth:ipad.token});const r=await c.call(tv.code,{auth:tv.token});assert.equal(r.data.ipadConnected,true);assert.equal(r.data.state.prompt,snapshot.prompt);});
 test(kind+': sound state comes from TV only and does not generate a story revision',async()=>{const c=setup(),{tv,ipad}=await paired(c);assert.equal((await c.call(tv.code+'/sound',{method:'POST',auth:ipad.token,body:{id:'q1',status:'speaking'}})).status,403);await c.call(tv.code+'/sound',{method:'POST',auth:tv.token,body:{id:'q1',status:'speaking'}});const r=await c.call(tv.code,{auth:ipad.token});assert.equal(r.data.sound.status,'speaking');assert.equal(r.data.revision,0);});
 test(kind+': an old audio completion cannot unlock the microphone during a new question',async()=>{const c=setup(),{tv,ipad}=await paired(c);await c.call(tv.code,{method:'PUT',auth:ipad.token,body:{revision:0,state:snapshot}});await c.call(tv.code+'/sound',{method:'POST',auth:tv.token,body:{id:'q1',status:'speaking'}});await c.call(tv.code+'/sound',{method:'POST',auth:tv.token,body:{id:'old-question',status:'ready'}});const r=await c.call(tv.code,{auth:ipad.token});assert.equal(r.data.sound.status,'speaking');assert.equal(r.data.sound.id,'q1');});
 test(kind+': ending deletes shared content and expired rooms deny access',async()=>{const c=setup();let p=await paired(c);await c.call(p.tv.code,{method:'DELETE',auth:p.ipad.token});assert.equal((await c.call(p.tv.code,{auth:p.tv.token})).status,410);p=await paired(c);c.tick(3600001);assert.equal((await c.call(p.tv.code,{auth:p.tv.token})).status,410);});
 test(kind+': untrusted origins, external image URLs and unknown screens are rejected',async()=>{const c=setup(),{tv,ipad}=await paired(c);assert.equal((await c.call('create',{method:'POST',origin:'https://other.test',body:{}})).status,403);for(const state of [{...snapshot,character:'https://other.test/tracker.png'},{...snapshot,screen:'unknown'}])assert.equal((await c.call(tv.code,{method:'PUT',auth:ipad.token,body:{revision:0,state}})).status,400);});
}
test('a paired refresh remembers whether the character has been drawn',async()=>{
 const {cleanSnapshot}=await import('../server/pair-api.mjs');
 const drawn=cleanSnapshot({screen:'conversation',story:{name:'Mimi',key:'goal',count:2,drawn:true,facts:{character:'She is funny'}}});
 assert.equal(drawn.story.drawn,true);
 assert.equal(cleanSnapshot({screen:'draw',story:{key:'character',count:1}}).story.drawn,false);
});
