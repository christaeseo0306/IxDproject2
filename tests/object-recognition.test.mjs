import test from 'node:test';
import assert from 'node:assert/strict';
import {objectRequest,recognizeObject,validateObject,OBJECT_RESERVATION_USD} from '../server/object-recognition.mjs';
import {questionContext,validateQuestionTurn} from '../server/contextual-questions.mjs';

const image='data:image/webp;base64,AAAA';
test('object recognition requires adult approval and sends only the selected cutout',()=>{
 assert.throws(()=>objectRequest({imageData:image}),/grown-up/);
 const request=objectRequest({adultRoleplay:true,allowPaid:true,imageData:image});
 const content=request.input[1].content;
 assert.equal(content.find(item=>item.type==='input_image').image_url,image);
 assert.equal(request.store,false);
 assert.equal(JSON.stringify(request).includes('personality'),true);
});

test('recognition returns a tentative child-friendly label and reserves before calling',async()=>{
 let reserved=0,calls=0;
 const fetchImpl=async(_url,options)=>{calls++;const body=JSON.parse(options.body);assert.equal(body.input[1].content[1].detail,'low');return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({primaryLabel:'cup',alternativeLabels:['mug'],confidence:'high',visibleFeatures:['black','round','handle'],safeToUse:true})}]}],usage:{input_tokens:20,output_tokens:8}});};
 const result=await recognizeObject({adultRoleplay:true,allowPaid:true,imageData:image},{apiKey:'not-a-real-key',reserve:async amount=>{reserved=amount;},fetchImpl});
 assert.equal(reserved,OBJECT_RESERVATION_USD);assert.equal(calls,1);assert.equal(result.primaryLabel,'cup');assert.equal(result.needsConfirmation,true);
});

test('unsafe or malformed recognition is rejected',()=>{
 assert.throws(()=>validateObject({primaryLabel:'address 123',alternativeLabels:[],confidence:'high',visibleFeatures:[],safeToUse:false}),/grown-up/);
});

test('confirmed object can anchor a question but cannot become a child-authored fact',()=>{
 const body={adultRoleplay:true,event:'answer',phase:'world',questionCount:1,currentQuestion:'What is Kylie like?',currentFocus:'character',characterName:'Kylie',objectContext:{label:'cup',features:['black','handle'],confirmedByChild:true},history:[{role:'assistant',content:'What is Kylie like?'},{role:'user',content:'Kylie is brave.'}],facts:{},drawn:true};
 const context=questionContext(body),blank={character:'',ability:'',goal:'',place:'',problem:'',action:'',detail:'',reason:'',consequence:'',ending:''};
 const valid={action:'ask',phase:'world',question:'What does this brave cup do?',reply:'',acknowledgment:'Kylie is brave.',focus:'character',anchor:'cup',facts:{...blank,character:'Kylie is brave.'}};
 assert.equal(validateQuestionTurn(valid,context).question,valid.question);
 assert.throws(()=>validateQuestionTurn({...valid,facts:{...blank,character:'cup'}},context),/story detail/);
});
