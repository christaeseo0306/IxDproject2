import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {estimateImageCost} from '../server/usage-cost.mjs';
import {LocalUsageStore,createUsageApi} from '../server/usage-store.mjs';

test('image estimates separate text, reference-image and output tokens',()=>{assert.equal(estimateImageCost({input_tokens:150,input_tokens_details:{text_tokens:50,image_tokens:100},output_tokens:800},'gpt-image-2.6-sunburst'),.02505);assert.equal(estimateImageCost(null,'gpt-image-2.6-sunburst'),null);});

test('usage records persist only operational metadata and can be read by the dashboard API',async()=>{const root=await mkdtemp(join(tmpdir(),'story-usage-'));try{const path=join(root,'usage.json'),store=new LocalUsageStore(path,{now:()=>123456789});await store.init();await store.add({sessionId:'session-123',kind:'question',model:'gpt-6-luna',status:'success',estimatedUsd:.001,inputTokens:10,outputTokens:5,story:'must not persist'});const restored=new LocalUsageStore(path);await restored.init();const api=createUsageApi(restored),response=await api(new Request('http://local/api/usage')),data=await response.json();assert.equal(data.records.length,1);assert.equal(data.records[0].estimatedUsd,.001);assert.equal('story' in data.records[0],false);assert.equal(data.timezone,'America/New_York');}finally{await rm(root,{recursive:true,force:true});}});
