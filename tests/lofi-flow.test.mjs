import test from 'node:test';
import assert from 'node:assert/strict';
import {freshStory,firstQuestion,accept,advanceStory,finishDraw,startStory,unsureStory,storyPages,question,LIMIT} from '../dist/lofi-flow.js';
test('the role-play reaches an explicit world transition and a child-authored ending in seven questions',()=>{
 const s=freshStory();firstQuestion(s);
 for(const answer of ['He is kind and has a super power','He saves people from fire','A forest village']){accept(s,answer);let state=advanceStory(s);if(state==='draw')state=finishDraw(s);if(s.key==='place')assert.equal(state,answer==='A forest village'?'world-ready':'conversation');}
 assert.equal(s.count,3);assert.equal(s.worldDone,false);assert.equal(startStory(s),'conversation');assert.equal(s.key,'problem');
 for(const [key,answer] of [['problem','A fire starts'],['action','He saves villagers'],['detail','He flies and saves people from the fire'],['consequence','Everyone is saved and happy']]){assert.equal(s.key,key);accept(s,answer);const state=advanceStory(s);if(key==='consequence')assert.equal(state,'review');}
 assert.equal(s.count,7);assert.equal(s.facts.ending,'Everyone is saved and happy');assert.equal(storyPages(s).length,5);
});
test('a child who does not mention a power gets an open goal question',()=>{const s=freshStory();firstQuestion(s);accept(s,'She is quiet and kind');assert.equal(advanceStory(s),'draw');assert.equal(finishDraw(s),'conversation');assert.equal(s.key,'goal');});
test('a detailed action receives reasoning without inventing a suggested solution',()=>{const s=freshStory();s.count=5;s.key='action';s.worldDone=true;accept(s,'He flies over the trees and carries them home');advanceStory(s);assert.equal(s.key,'reason');});
test('rephrases and skips stay within eight story questions and reserve an ending',()=>{const s=freshStory();firstQuestion(s);for(let i=0;i<20;i++){let state=unsureStory(s);if(state==='draw')state=finishDraw(s);if(state==='world-ready')startStory(s);if(state==='review')break;}assert.ok(s.count<=LIMIT);assert.equal(s.key,'ending');assert.equal(s.facts.ending,undefined);});
test('a rescue answer is not prematurely treated as the ending before consequences',()=>{const s=freshStory();s.key='ability';accept(s,'Everyone is saved and happy');assert.equal(s.facts.ending,undefined);});
test('the child draws right after the personality question, then Build the World continues',()=>{
 const s=freshStory();s.name='Mimi';firstQuestion(s);
 assert.equal(question(s),'What is Mimi like?');
 accept(s,'She is funny');assert.equal(advanceStory(s),'draw');assert.equal(s.key,'character');assert.equal(s.count,1);
 assert.equal(finishDraw(s),'conversation');assert.equal(s.drawn,true);assert.equal(s.count,2);assert.notEqual(s.key,'character');
 accept(s,'She wants a friend');assert.notEqual(advanceStory(s),'draw');
});
test('I don\'t know narrows the opening question once, then moves on to drawing',()=>{
 const s=freshStory();s.name='Mimi';firstQuestion(s);
 assert.equal(unsureStory(s),'retry');assert.equal(question(s),'What does Mimi like to do?');assert.equal(s.count,2);
 assert.equal(unsureStory(s),'draw');assert.equal(s.facts.character,undefined);
});
