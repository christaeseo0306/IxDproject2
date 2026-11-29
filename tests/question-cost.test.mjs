import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateTextCost} from '../dist/question-cost.js';
test('the cost panel converts model-specific input and output tokens to dollars',()=>{const u={input_tokens:2500,output_tokens:350};assert.equal(estimateTextCost(u,'gpt-6-luna'),.0002125);assert.equal(estimateTextCost(u,'gpt-6.2-sol'),.0085);});
test('reported cached text uses the cached rate and does not double-count input',()=>{assert.equal(estimateTextCost({input_tokens:2500,output_tokens:350,input_tokens_details:{cached_tokens:1000}},'gpt-6-luna'),.0001675);});
test('missing or invalid usage is unknown rather than a false zero charge',()=>{for(const u of [null,{}, {input_tokens:-1,output_tokens:3},{input_tokens:3,output_tokens:NaN}])assert.equal(estimateTextCost(u,'gpt-6-luna'),null);assert.equal(estimateTextCost({input_tokens:1,output_tokens:1},'unknown'),null);assert.equal(estimateTextCost({input_tokens:0,output_tokens:0},'gpt-6-luna'),0);});
