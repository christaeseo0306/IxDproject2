import test from 'node:test';
import assert from 'node:assert/strict';
import {newSession,presentQuestion,advance,rephrase,screenInput,MAX_QUESTIONS} from '../dist/engine.js';

test('the world has an explicit transition before the story begins',()=>{
 const s=newSession();presentQuestion(s,0);s.facts.character='A kind bear';advance(s);s.facts.place='A forest';advance(s);s.facts.goal='Find a friend';advance(s);
 assert.equal(s.screen,'world-ready');assert.equal(s.questionCount,3);assert.equal(s.index,2);
});
test('details given together skip already answered questions',()=>{
 const s=newSession();presentQuestion(s,0);Object.assign(s.facts,{character:'A block',place:'Space',goal:'Find home'});advance(s);
 assert.equal(s.screen,'world-ready');assert.equal(s.questionCount,1);
});
test('a question can only be rephrased once and both questions count',()=>{
 const s=newSession();presentQuestion(s,0);assert.equal(rephrase(s),true);assert.equal(rephrase(s),false);assert.equal(s.questionCount,2);
});
test('the final question slot is reserved for the child’s ending',()=>{
 const s=newSession();s.gatePassed=true;s.questionCount=7;s.index=4;advance(s);
 assert.equal(s.index,7);assert.equal(s.questionCount,8);advance(s);assert.equal(s.screen,'preview');assert.equal(s.facts.ending,'');
});
test('no path can ask beyond the global question cap',()=>{
 const s=newSession();s.gatePassed=true;
 for(let i=0;i<25;i++){presentQuestion(s,i%8);rephrase(s);advance(s);}
 assert.ok(s.questionCount<=MAX_QUESTIONS);
});
test('toilet needs, inappropriate story requests, and real distress route separately',()=>{
 assert.equal(screenInput('I need to go to the bathroom'),'break');
 assert.equal(screenInput('The monster makes poop everywhere'),'boundary');
 assert.equal(screenInput('Make blood everywhere'),'boundary');
 assert.equal(screenInput('I want to hurt myself'),'adult-help');
 assert.equal(screenInput('My address is 10 Something Street'),'personal');
 assert.equal(screenInput('A monster chases the knight and they have a cartoon fight'),'review');
});
