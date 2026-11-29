import test from 'node:test';
import assert from 'node:assert/strict';
import {createImageApi} from '../server/image-api.mjs';

const request=(path,{method='GET',body}={})=>new Request('http://127.0.0.1:4173'+path,{method,headers:body?{'content-type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
const facts={place:'A small village in the forest',problem:'A cooking fire started',action:'The hero saves the villagers'};

test('image API offers a free plan while paid generation remains disabled',async()=>{
 const api=createImageApi();
 const status=await (await api(request('/api/images/status'))).json();
 assert.equal(status.generationEnabled,false);
 const planned=await (await api(request('/api/images/plan',{method:'POST',body:{adultRoleplay:true,trigger:'major-event',facts}}))).json();
 assert.equal(planned.plan.scene.confirmed_story.location,facts.place);
 assert.equal(planned.plan.referenceFiles,undefined);
 const generated=await api(request('/api/images/generate',{method:'POST',body:{requestId:'request-123',adultRoleplay:true,allowPaid:true,facts}}));
 assert.equal(generated.status,403);
});

test('enabled image API is idempotent and stores only one generated asset',async()=>{
 let calls=0,reservations=0,puts=0;const records=[];
 const budget={status:()=>({maxCalls:2,calls:reservations,remainingCalls:2-reservations}),reserve:async()=>{reservations++;}};
 const assets={put:async()=>{puts++;return {id:'asset-12345678'};},get:async()=>null};
 const generate=async(plan,{reserve})=>{calls++;await reserve();return {bytes:Buffer.from('image'),format:'webp',usage:{input_tokens:150,input_tokens_details:{text_tokens:50,image_tokens:100},output_tokens:800}};};
 const api=createImageApi({apiKey:'test-only',budget,assets,generate,usage:{add:async event=>records.push(event)}});
 const body={requestId:'request-123',adultRoleplay:true,allowPaid:true,trigger:'major-event',facts};
 const first=await (await api(request('/api/images/generate',{method:'POST',body}))).json();
 const second=await (await api(request('/api/images/generate',{method:'POST',body}))).json();
 assert.equal(first.assetId,'asset-12345678');
 assert.deepEqual(second,first);
 assert.equal(calls,1);
 assert.equal(reservations,1);
 assert.equal(puts,1);
 assert.equal(records.length,1);
 assert.equal(records[0].estimatedUsd,.02505);
});
