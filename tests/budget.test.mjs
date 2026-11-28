import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openBudget} from '../server/budget.mjs';
test('parallel requests cannot exceed the approved dollar and restarting retains reservations',async()=>{const folder=await mkdtemp(join(tmpdir(),'story-budget-test-'));try{const file=join(folder,'ledger.json'),budget=await openBudget(file);const results=await Promise.allSettled(Array.from({length:14},()=>budget.reserve(.09)));assert.equal(results.filter(r=>r.status==='fulfilled').length,11);assert.equal(budget.status().reservedUsd,.99);const reopened=await openBudget(file);await assert.rejects(()=>reopened.reserve(.09),/limit/);assert.equal(reopened.status().calls,11);}finally{await rm(folder,{recursive:true,force:true});}});
test('a damaged ledger fails closed rather than resetting the spending allowance',async()=>{const folder=await mkdtemp(join(tmpdir(),'story-budget-test-'));try{const file=join(folder,'ledger.json');await writeFile(file,'broken JSON');await assert.rejects(()=>openBudget(file),/disabled/);await writeFile(file,JSON.stringify({reservedUsd:-1,calls:0}));await assert.rejects(()=>openBudget(file),/disabled/);}finally{await rm(folder,{recursive:true,force:true});}});
