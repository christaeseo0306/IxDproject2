import {aiStatus,requestAiTurn,contextualStatus,startContextualSession,requestContextualTurn,endContextualSession,imageStatus,previewImagePlan,generateImageBackground,voiceStatus,objectStatus,recognizeObject} from './ai-client.js';
import {screenInput} from './engine.js';
import {segmentObject,findObjectCandidates,composite,trimmed,releaseSegmenter} from './cutout.js';
import {warmupVoice,transcribeAudio,VoiceRecorder} from './voice.js';
import {freshStory,firstQuestion,question,accept,advanceStory,finishDraw,startStory,unsureStory,storyPages,ORDER,PROMPTS,LIMIT} from './lofi-flow.js';
import {SCENES} from './sketch-scenes.js';

const pair=window.storyPair||null;
let pairFeedback=null,pairImage='',pairImageSource='';

const $=s=>document.querySelector(s),main=$('#main'),modal=$('#modal');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asset=file=>'sketch-assets/'+file;
const sprite=(type='character')=>`<span class="sketch-sprite sprite-${type}" aria-hidden="true"><img src="${asset({character:'97839.svg',guide:'4df8c.svg',object:'b1a02.svg'}[type])}" alt=""></span>`;
let story=freshStory(),screen='welcome',introStep=0,demo=false,allowTyping=false,adultReady=false;
let animateScene=false;
let aiMode=false,aiPrompt='',aiTranscript=[],aiQueued=null,aiAfterDraw=null,aiRetried=false,aiFailure='',aiEpoch=0,aiAbort=null,aiAdultConfirmed=false;
let questionToken='',usageSessionId=crypto.randomUUID(),aiModel='gpt-6-luna',aiClarifications=0,aiAllowance=null;
let imageMode=false,imagePlan=null,backgroundState=null,imageAllowance=null;
let voiceMode=false,voiceAllowance=null;
let objectMode=false,objectAllowance=null,objectGuess=null,confirmedObject=null;
let initialSetupActive=false;
function currentPrompt(){return aiPrompt||question(story);}
async function showInitialAiSetup(){
 if(!pair)return;
 initialSetupActive=true;$('#closeModal').hidden=true;
 dialog('<h2>Choose your AI settings</h2><p class="pair-help">A grown-up chooses what this test will use. You can change these later.</p><div class="guide-card" role="status">Checking API availability…</div>');
 const [questionStatus,imageStatusData,voiceStatusData,objectStatusData]=await Promise.all([contextualStatus().catch(()=>({available:false,reason:'Question API is unavailable.'})),imageStatus().catch(()=>({generationEnabled:false,reason:'Image API is unavailable.'})),voiceStatus(),objectStatus().catch(()=>({available:false,reason:'Object Recognition AI is unavailable.'}))]);
 const questionAvailable=questionStatus.available&&questionStatus.remainingCalls>0,imageAvailable=imageStatusData.generationEnabled&&imageStatusData.remainingCalls>0,voiceAvailable=voiceStatusData.available&&voiceStatusData.remainingCharacters>0,objectAvailable=objectStatusData.available&&objectStatusData.remainingCalls>0;
 const imageAvailability=imageAvailable?imageStatusData.remainingCalls+' image call(s) available':imageStatusData.generationEnabled&&imageStatusData.remainingCalls<1?'0 image calls remaining':imageStatusData.reason||'Not available';
 dialog(`<h2>Choose your AI settings</h2><p class="pair-help">A grown-up chooses what this test will use. Off uses prepared questions, sketch backgrounds, and the device voice.</p><div class="ai-setup-grid"><label class="guide-card ai-setup-choice"><span><strong>Contextual Question AI</strong><small>${questionAvailable?questionStatus.remainingCalls+' test call(s) available':esc(questionStatus.reason||'Not available')}</small></span><input type="checkbox" id="initialQuestionAi" ${questionAvailable?'':'disabled'}></label><label class="guide-card ai-setup-choice"><span><strong>Object Recognition AI</strong><small>${objectAvailable?objectStatusData.remainingCalls+' recognition call(s) available':esc(objectStatusData.reason||'Not available')}</small></span><input type="checkbox" id="initialObjectAi" ${objectAvailable?'':'disabled'}></label><label class="guide-card ai-setup-choice"><span><strong>AI Image Generation</strong><small>${esc(imageAvailability)}</small></span><input type="checkbox" id="initialImageAi" ${imageAvailable?'':'disabled'}></label><label class="guide-card ai-setup-choice"><span><strong>Natural Voice AI</strong><small>${voiceAvailable?voiceStatusData.remainingCharacters+' characters available':esc(voiceStatusData.reason||'Not available')}</small></span><input type="checkbox" id="initialVoiceAi" ${voiceAvailable?'':'disabled'}></label></div><label class="field">Question model<select id="initialAiModel"><option value="gpt-6-luna">Economy · GPT-6 Luna</option><option value="gpt-6.2-sol">Compare quality · GPT-6.2 Sol</option></select></label><label class="check-label"><input type="checkbox" id="initialAdultCheck"><span>I am an adult using fictional answers and approve paid API use for the options selected above.</span></label><p class="inline-status" id="initialSetupStatus">All APIs are Off. Starting this way makes no paid calls.</p><button class="primary" id="initialSetupStart">Start with these settings</button>`);
 const q=$('#initialQuestionAi'),o=$('#initialObjectAi'),i=$('#initialImageAi'),v=$('#initialVoiceAi'),consent=$('#initialAdultCheck'),button=$('#initialSetupStart'),status=$('#initialSetupStatus'),model=$('#initialAiModel');
 const update=()=>{const paid=q.checked||o.checked||i.checked||v.checked;consent.disabled=!paid;if(!paid)consent.checked=false;button.disabled=paid&&!consent.checked;model.disabled=!q.checked;status.textContent=!paid?'All APIs are Off. Starting this way makes no paid calls.':`${q.checked?'Contextual questions On':'Prepared questions'} · ${o.checked?'Object recognition On':'Child names object'} · ${i.checked?'AI backgrounds On':'Sketch backgrounds'} · ${v.checked?'Natural voice On':'Device voice'}`;};
 q.onchange=o.onchange=i.onchange=v.onchange=consent.onchange=update;update();
 button.onclick=async()=>{button.disabled=true;button.textContent='Applying settings…';try{if(q.checked){aiModel=model.value;const data=await startContextualSession({adultRoleplay:true,allowPaid:true});questionToken=data.token;usageSessionId=data.usageSessionId||usageSessionId;aiAllowance=data;aiMode=true;aiAdultConfirmed=true;aiTranscript=[];aiPrompt='';log('question-ai-on');}if(o.checked){objectMode=true;objectAllowance=objectStatusData;log('object-ai-on');}if(i.checked){imageMode=true;imageAllowance=imageStatusData;log('image-ai-on');}if(v.checked){voiceMode=true;voiceAllowance=voiceStatusData;log('voice-ai-on');}adultReady=true;initialSetupActive=false;$('#closeModal').hidden=false;closeDialog();render();}catch(error){status.textContent=error.message;button.disabled=false;button.textContent='Start with these settings';}};
}
async function setupPairedAi(){
 if(!pair||busy||listening)return;
 const status=await contextualStatus();
 if(!status.available){dialog(`<h2>Question AI is not connected.</h2><p>${esc(status.reason||'Start the paired server with the existing approved key and text-question allowance.')}</p><p>The prepared-question mode still works without API calls.</p>`);return;}
 dialog(`<h2>Turn on contextual questions?</h2><p>After each confirmed answer, the OpenAI API will generate the next connected question. Only fictional confirmed text is sent; the photo, drawing, and recording stay on the iPad.</p><label class="field">Test model<select id="pairedAiModel"><option value="gpt-6-luna">Economy · GPT-6 Luna</option><option value="gpt-6.2-sol">Compare quality · GPT-6.2 Sol</option></select></label><label class="check-label"><input type="checkbox" id="pairedAiCheck">I am an adult using fictional answers and understand that confirmed answers use the existing paid test allowance.</label><p></p><button class="primary" id="pairedAiStart" disabled>Turn Question AI on</button>`);
 $('#pairedAiCheck').onchange=e=>$('#pairedAiStart').disabled=!e.target.checked||status.remainingCalls<1;
 $('#pairedAiStart').onclick=async()=>{
  const button=$('#pairedAiStart');button.disabled=true;button.textContent='Connecting…';
  try{
   aiModel=$('#pairedAiModel').value;
   const data=await startContextualSession({adultRoleplay:true,allowPaid:true});
   questionToken=data.token;usageSessionId=data.usageSessionId||usageSessionId;aiAllowance=data;aiMode=true;aiAdultConfirmed=true;aiFailure='';aiQueued=null;aiRetried=false;aiClarifications=0;
   aiTranscript=story.history.flatMap(t=>[{role:'assistant',content:t.question},{role:'user',content:t.answer}]);
   aiPrompt=currentPrompt();adultReady=true;log('question-ai-on');closeDialog();render();
  }catch(error){button.disabled=false;button.textContent='Turn Question AI on';toast(error.message);}
 };
}
async function toggleAi(){
 if(busy||listening)return;
 if(aiMode){cancelVoice();if(questionToken)endContextualSession(questionToken);questionToken='';aiMode=false;aiPrompt='';aiFailure='';aiQueued=null;aiClarifications=0;log('question-ai-off');render();return;}
 if(pair){await setupPairedAi();return;}
 const status=await aiStatus();
 if(!status.available){dialog('<h2>AI server is not connected here yet.</h2><p>AI: Off keeps the sketch walkthrough available. The live conversation test currently runs in <a href="http://127.0.0.1:4173/">the local AI preview</a> on this computer.</p>');return;}
 const enable=()=>{cancelVoice();aiMode=true;demo=false;aiRetried=false;aiFailure='';aiTranscript=story.history.flatMap(t=>[{role:'assistant',content:t.question},{role:'user',content:t.answer}]);if(screen==='conversation')aiPrompt=aiPrompt||question(story);adultReady=true;log('ai-on');closeDialog();render();};
 if(aiAdultConfirmed){enable();return;}
 dialog(`<h2>Turn on connected AI questions?</h2><p>This test sends confirmed story text to OpenAI. Photos and recordings stay on this device. Up to ${status.remainingCalls} calls remain in the $1 total allowance.</p><label class="check-label"><input type="checkbox" id="toggleAiCheck">I am an adult using fictional story answers.</label><p></p><button class="primary" id="confirmAiToggle" disabled>Turn AI on</button>`);
 $('#toggleAiCheck').onchange=e=>$('#confirmAiToggle').disabled=!e.target.checked||status.remainingCalls<1;
 $('#confirmAiToggle').onclick=()=>{aiAdultConfirmed=true;enable();};
}
async function toggleImage(){
 if(imageMode){imageMode=false;imagePlan=null;log('image-ai-off');render();return;}
 const status=await imageStatus();
 if(!status.generationEnabled){dialog(`<h2>Image AI is off.</h2><p>${esc(status.reason||'Paid image generation is not enabled.')}</p><p>You can preview the exact prompt and references without making an image request under For grown-ups.</p>`);return;}
 dialog('<h2>Turn on generated backgrounds?</h2><p>Confirmed story facts will be sent to the image API. The child’s character remains a separate layer.</p><label class="check-label"><input type="checkbox" id="imageAiCheck">I am an adult and approve image API use for this test.</label><p></p><button class="primary" id="imageAiStart" disabled>Turn Image AI on</button>');
 $('#imageAiCheck').onchange=e=>$('#imageAiStart').disabled=!e.target.checked;
 $('#imageAiStart').onclick=()=>{imageMode=true;imageAllowance=status;log('image-ai-on');closeDialog();render();};
}
async function toggleVoice(){
 if(voiceMode){voiceMode=false;voiceAllowance=null;log('voice-ai-off');render();return;}
 const status=await voiceStatus();
 if(!status.available||status.remainingCharacters<1){dialog(`<h2>Natural Voice AI is off.</h2><p>${esc(status.reason||'No approved voice-test characters remain.')}</p><p>The TV will keep using the device voice.</p>`);return;}
 dialog(`<h2>Turn on the selected natural voice?</h2><p>Each TV question will be sent as text to ElevenLabs. Photos, recordings, and the child’s answers are not sent for voice generation.</p><p>${status.remainingCharacters} approved characters remain.</p><label class="check-label"><input type="checkbox" id="voiceAiCheck">I am an adult and approve paid voice API use for this test.</label><p></p><button class="primary" id="voiceAiStart" disabled>Turn Voice AI on</button>`);
 $('#voiceAiCheck').onchange=e=>$('#voiceAiStart').disabled=!e.target.checked;
 $('#voiceAiStart').onclick=()=>{voiceMode=true;voiceAllowance=status;log('voice-ai-on');closeDialog();render();};
}
async function toggleObject(){
 if(objectMode){objectMode=false;objectAllowance=null;log('object-ai-off');header();return;}
 const status=await objectStatus();if(!status.available||status.remainingCalls<1){dialog(`<h2>Object Recognition AI is off.</h2><p>${esc(status.reason||'No approved recognition calls remain.')}</p><p>The child can still create the character without object recognition.</p>`);return;}
 dialog(`<h2>Turn on object recognition?</h2><p>After the child selects an object, only the resized cutout will be sent to OpenAI. The child must confirm or correct the result.</p><label class="check-label"><input type="checkbox" id="objectAiCheck">I am an adult and approve one paid recognition call when a cutout is confirmed.</label><p></p><button class="primary" id="objectAiStart" disabled>Turn Object AI on</button>`);
 $('#objectAiCheck').onchange=e=>$('#objectAiStart').disabled=!e.target.checked;$('#objectAiStart').onclick=()=>{objectMode=true;objectAllowance=status;log('object-ai-on');closeDialog();header();};
}
async function setupAi(){
 if(pair){dialog('<h2>Prepared-question test</h2><p>Connected AI questions remain in the original single-screen adult preview. This two-screen test makes no paid AI calls.</p>');return;}
 const status=await aiStatus();
 if(!status.available){dialog('<h2>Open the AI server preview</h2><p>The hosted sketch has no AI server key yet. The local AI preview connects to your saved key without putting it in the browser.</p><p>Open <a href="http://127.0.0.1:4173/">the local AI preview</a> on this computer.</p>');return;}
 dialog(`<h2>Try a connected AI conversation</h2><p>For an adult pretending to be the child, using fictional story answers. Confirmed text is sent to OpenAI; photos and recordings stay here.</p><p>Up to ${status.remainingCalls} AI calls remain in the $1 total test allowance. Each attempt reserves $0.09 conservatively; this is a limit, not a measured charge.</p><label class="check-label"><input type="checkbox" id="aiAdultCheck">I am an adult using fictional story answers.</label><p></p><button class="primary" id="startAiTest" disabled>Start AI conversation</button>`);
 $('#aiAdultCheck').onchange=e=>$('#startAiTest').disabled=!e.target.checked||status.remainingCalls<1;
 $('#startAiTest').onclick=async()=>{reset();adultReady=true;aiAdultConfirmed=true;aiMode=true;allowTyping=true;character=(await sketchObject()).toDataURL();screen='name';render();};
}
async function aiFollow(text,event){
 if(busy)return;aiFailure='';const epoch=++aiEpoch;aiAbort=new AbortController();
 const history=[...aiTranscript,{role:'assistant',content:currentPrompt()},...(event==='answer'?[{role:'user',content:text}]:[])];
 busy='Thinking about your story…';render();
 try{
  let result;
  if(pair){
   if(!questionToken)throw new Error('Turn Question AI on again from the grown-up controls.');
   const data=await requestContextualTurn(questionToken,{requestId:crypto.randomUUID(),adultRoleplay:true,history,event,currentQuestion:currentPrompt(),currentFocus:story.key,characterName:story.name,objectContext:confirmedObject,phase:story.worldDone?'story':'world',questionCount:story.count,retried:aiRetried,clarificationCount:aiClarifications,causeQuestionsAsked:story.history.filter(turn=>turn.key==='reason').length,facts:story.facts,model:aiModel},aiAbort.signal);
   result=data.turn;aiAllowance=data.allowance||aiAllowance;
  }else result=await requestAiTurn({adultRoleplay:true,history,event,currentQuestion:currentPrompt(),phase:story.worldDone?'story':'world',questionCount:story.count,retried:aiRetried},aiAbort.signal);
  if(epoch!==aiEpoch||screen!=='conversation')return;
  busy='';pending='';
  if(['boundary','adult-help','break'].includes(result.action)){boundary(result.action==='boundary'?'boundary':result.action);return;}
  aiTranscript=history;
  if(result.action==='clarify'){
   if(result.reply)aiTranscript.push({role:'assistant',content:result.reply});
   aiClarifications++;await feedback(result.reply||'Let’s keep the same story question.',null,true);
   if(epoch!==aiEpoch)return;
   screen='conversation';render();speakCurrent();return;
  }
  aiClarifications=0;
  if(event==='answer'){story.history.push({key:story.key,question:currentPrompt(),answer:text});log('ai-answer-confirmed');}
  const oldFacts=story.facts,oldPlace=oldFacts.place;story.facts={...oldFacts,...Object.fromEntries(Object.entries(result.facts).filter(([,value])=>value.trim()))};
  if(story.facts.ending)story.complete=true;
  await feedback(result.acknowledgment||'I heard you.',event==='answer'?text:null,true);
  if(epoch!==aiEpoch)return;
  if(result.action==='review'||story.count>=8){screen='review';}
   else if(!story.drawn&&story.key==='character'&&result.focus!=='character'){aiAfterDraw=result;toDraw();return;}
  else if(!story.worldDone&&(result.action==='world-ready'||result.phase==='story')){aiQueued=result;screen='world-ready';aiRetried=false;}
  else{aiPrompt=result.question;story.key=result.focus;story.count++;aiRetried=event==='unsure'&&!aiRetried;screen='conversation';}
  animateScene=true;render();maybeGenerateSettingBackground(oldPlace);if(screen==='conversation')speakCurrent();
 }catch(error){if(epoch!==aiEpoch)return;busy='';aiFailure=error.message||'The AI could not respond. Your answer is still here.';pending=text;render();}
}
let character='',photoSource=null,photoMask=null,photoOriginal='',photoError='',photoEpoch=0,photoAdjust=false,photoTool='erase';
let camera=null,cameraError='',cameraEpoch=0,scanFrame=null,scanCandidates=[],scanBusy=false,pending='',listening=false,busy='',voiceReady=false,voiceEpoch=0,liveTranscript='',liveTranscriptTimer=0,liveTranscriptBusy=false;
let returnScreen='conversation',revisionKey='',reviewPending=false,bookPage=0,notes='',events=[];
let baseCanvas=null,inkCanvas=null,drawColor='#ff7a00',eraser=false,drawUndo=[],drawRedo=[],drawCount=0,feedbackEpoch=0,toastTimer;
const recorder=new VoiceRecorder();
const DEMO={character:"He's playful, kind, and has super power!",ability:'He saves people in danger like fire.',goal:'He wants to help the villagers.',place:'In a small village in the forest!',problem:"Someone's cooking, and there is a fire.",action:'He saves villagers!',detail:'He flies in the sky and saves the people from the fire!',reason:'He can fly to reach them.',consequence:'Everyone is saved and happy.',ending:'Everyone is saved and happy.'};
const log=type=>events.push({type,at:Date.now(),key:story.key});
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),5000);}
function stopCamera(){cameraEpoch++;camera?.getTracks().forEach(t=>t.stop());camera=null;}
function clearScan(){scanFrame=null;scanCandidates=[];scanBusy=false;}
function stopLiveTranscript(){clearInterval(liveTranscriptTimer);liveTranscriptTimer=0;liveTranscriptBusy=false;}
function startLiveTranscript(epoch){stopLiveTranscript();liveTranscript='';liveTranscriptTimer=setInterval(async()=>{if(liveTranscriptBusy||!listening||epoch!==voiceEpoch)return;const clip=recorder.snapshot();if(!clip||clip.size<1500)return;liveTranscriptBusy=true;try{const words=(await transcribeAudio(clip)).trim();if(words&&listening&&epoch===voiceEpoch&&words!==liveTranscript){liveTranscript=words.slice(0,260);render();}}catch{}finally{liveTranscriptBusy=false;}},1800);}
function cancelVoice(){aiEpoch++;aiAbort?.abort();voiceEpoch++;stopLiveTranscript();recorder.cancel();listening=false;liveTranscript='';busy='';window.speechSynthesis?.cancel();pair?.silence();}
function closeDialog(){modal.close();if(pairFeedback){pairFeedback=null;pair?.sync();}}
function dialog(html){$('#modalContent').innerHTML=html;if(!modal.open)modal.showModal();}
$('#closeModal').onclick=()=>{if(!initialSetupActive)closeDialog();};
modal.addEventListener('cancel',event=>{if(initialSetupActive)event.preventDefault();});
$('#guideButton').onclick=guide;
$('#modeButton').onclick=toggleAi;
if($('#imageModeButton'))$('#imageModeButton').onclick=toggleImage;
if($('#objectModeButton'))$('#objectModeButton').onclick=toggleObject;
if($('#voiceModeButton'))$('#voiceModeButton').onclick=toggleVoice;
if($('#startOverButton'))$('#startOverButton').onclick=()=>dialog('<h2>Start completely over?</h2><p>This clears the current character, story, generated background, and AI settings. The TV pairing stays connected.</p><div class="button-row"><button class="danger" data-action="start-over">Clear and start over</button><button class="secondary" data-action="close">Keep my story</button></div>');
$('#pauseButton').onclick=()=>pause();
$('#homeButton').onclick=()=>{if(screen==='welcome')return;dialog('<h2>Start again?</h2><p>The current photo and story will be cleared from this page.</p><div class="button-row"><button class="primary" data-action="reset">Start again</button><button class="secondary" data-action="close">Keep my story</button></div>');};
function reset(showSetup=false){aiEpoch++;aiAbort?.abort();if(questionToken)endContextualSession(questionToken);questionToken='';usageSessionId=crypto.randomUUID();aiMode=false;aiTranscript=[];aiPrompt='';aiQueued=null;aiAfterDraw=null;aiFailure='';aiClarifications=0;imageMode=false;imagePlan=null;backgroundState=null;imageAllowance=null;voiceMode=false;voiceAllowance=null;objectMode=false;objectAllowance=null;objectGuess=null;confirmedObject=null;stopCamera();clearScan();cancelVoice();photoEpoch++;feedbackEpoch++;$('.feedback')?.remove();closeDialog();story=freshStory();screen='welcome';introStep=0;demo=false;character='';photoSource=null;photoMask=null;pending='';revisionKey='';reviewPending=false;events=[];bookPage=0;drawCount=0;render();if(showSetup)setTimeout(showInitialAiSetup,0);}
function header(){$('#modeButton').textContent=aiMode?'Question AI: On':'Question AI: Off';$('#modeButton').setAttribute('aria-pressed',String(aiMode));$('#modeButton').disabled=!!busy||listening;const objectButton=$('#objectModeButton');if(objectButton){objectButton.textContent=objectMode?'Object AI: On':'Object AI: Off';objectButton.setAttribute('aria-pressed',String(objectMode));objectButton.disabled=!!busy||listening;}const imageButton=$('#imageModeButton');if(imageButton){imageButton.textContent=imageMode?'Image AI: On':'Image AI: Off';imageButton.setAttribute('aria-pressed',String(imageMode));imageButton.disabled=!!busy||listening;}const voiceButton=$('#voiceModeButton');if(voiceButton){voiceButton.textContent=voiceMode?'Voice AI: On':'Voice AI: Off';voiceButton.setAttribute('aria-pressed',String(voiceMode));voiceButton.disabled=!!busy||listening;}const active=['conversation','world-ready','review','ready','book'].includes(screen);$('#phaseIndicator').innerHTML=active?`<${story.worldDone?'span':'strong'}>Build the world</${story.worldDone?'span':'strong'}><${story.worldDone?'strong':'span'}>Make the story</${story.worldDone?'strong':'span'}>`:'';$('#pauseButton').hidden=!['conversation','world-ready','review'].includes(screen);}
function render(){header();$('#toast').classList.remove('visible');main.innerHTML='';
 document.body.classList.toggle('character-voice-screen',screen==='conversation'&&!story.worldDone&&['character','ability','goal'].includes(story.key));
 document.body.classList.toggle('character-name-screen',screen==='name');
 document.body.classList.toggle('story-builder-screen',screen==='conversation'&&story.drawn&&(story.worldDone||story.key!=='character')&&!reviewPending);
 document.body.classList.toggle('drawing-pad-screen',screen==='draw');
 const renders={welcome:renderWelcome,intro:renderIntro,capture:renderCapture,'photo-busy':renderPhotoBusy,confirm:renderConfirm,'object-confirm':renderObjectConfirm,draw:renderDrawing,name:renderName,conversation:renderConversation,'world-ready':renderWorldReady,review:renderReview,ready:renderReady,book:renderBook,paused:renderPause};
 (renders[screen]||renderWelcome)();requestAnimationFrame(fitScenes);window.scrollTo({top:0,behavior:'instant'});pair?.sync();
 if(pair){const button=document.querySelector('[data-action="talk"]');if(button)button.disabled=!pair.connected||!pair.peerConnected||pair.sound?.status==='speaking'||!!(pair.speech.text&&pair.sound?.id!==pair.speech.id);}
}
function characterHTML(cls=''){return character?`<img class="real-character ${cls}" src="${character}" alt="${esc(story.name||'Your character')}" draggable="false">`:sprite();}
function renderWelcome(){main.innerHTML=`<section class="center-screen">${sprite('guide')}<h1>Let’s make a story together.</h1><button class="primary" data-action="begin">Start</button></section>`;}
function renderIntro(){const text=["First, we need a character.","Take a photo of a toy or an object."][introStep];main.innerHTML=`<section class="center-screen">${introStep===0?sprite('guide'):''}<h1>${text}</h1><button class="primary" data-action="intro-next">${introStep?'Take a photo':'Next'}</button></section>`;}
function begin(){if(adultReady){screen='intro';introStep=0;render();speak('First, we need a character.');return;}
 dialog(`<h2>One quick setup for a grown-up</h2><p>Stay nearby for this five-minute English playtest. The photo, drawing, and recorded voice stay on this device.</p><p>The regular sketch walkthrough uses prepared questions. Live AI questions are available in the grown-up adult-test mode. New AI illustrations are not generated. The optional sketch demo uses your sample conversation and drawings.</p><label class="check-label"><input type="checkbox" id="adultCheck">I’ll stay nearby to help.</label><p></p><button class="primary" id="handoff" disabled>Start</button>`);
 $('#adultCheck').onchange=e=>$('#handoff').disabled=!e.target.checked;$('#handoff').onclick=()=>{adultReady=true;closeDialog();begin();};
}
function renderCapture(){const candidates=scanCandidates.map((candidate,index)=>{const b=candidate.bounds;return `<button class="object-candidate ${index===0?'recommended':''}" data-candidate="${index}" style="left:${b.left/scanFrame.width*100}%;top:${b.top/scanFrame.height*100}%;width:${b.width/scanFrame.width*100}%;height:${b.height/scanFrame.height*100}%" aria-label="Choose object ${index+1}">${index===0?'<span>Maybe we should bring this object to life!</span>':''}</button>`;}).join('');main.innerHTML=`<section class="capture-screen"><div class="camera-stage">${demo?`<div class="camera-placeholder">${sprite('object')}</div>`:scanFrame?`<canvas id="scanCanvas" class="scan-canvas" width="${scanFrame.width}" height="${scanFrame.height}" aria-label="Detected objects"></canvas><div class="object-candidates">${candidates}</div>`:'<video id="cameraVideo" autoplay muted playsinline></video><div class="camera-framing" aria-hidden="true"></div>'}<div class="photo-status" id="cameraStatus">${demo?'Your sketch object is in the frame.':scanBusy?'Looking for objects…':scanCandidates.length?'Tap an outlined object you like.':scanFrame?'No clear objects yet. Try another view.':esc(cameraError||'Walk around and find something you like!')}</div></div><div class="capture-side-lofi">${!demo&&!scanFrame?'<button class="primary scan-button" data-action="scan-objects">Find objects</button>':''}${scanFrame?'<button class="secondary" data-action="scan-again">Try again</button>':`<button class="shutter" data-action="snap" aria-label="Take photo"><img src="${asset('8092d.svg')}" alt=""></button>`}<button class="text-button" data-action="choose-photo">Choose photo</button>${!demo&&!scanFrame?'<button class="text-button" data-action="device-camera">Device camera</button>':''}<button class="text-button" data-action="back-intro">Back</button></div></section>`;
 if(!demo&&!scanFrame)openLiveCamera();if(scanFrame)requestAnimationFrame(drawScanFrame);
}
async function openLiveCamera(){if(camera){const v=$('#cameraVideo');v.srcObject=camera;v.play().catch(()=>{});return;}const epoch=++cameraEpoch;
 try{const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:960}},audio:false});if(epoch!==cameraEpoch||screen!=='capture'){stream.getTracks().forEach(t=>t.stop());return;}camera=stream;const v=$('#cameraVideo');v.srcObject=stream;await v.play();}
 catch{if(epoch!==cameraEpoch||screen!=='capture')return;cameraError='Ask your grown-up to allow the camera, or choose a photo.';if($('#cameraStatus'))$('#cameraStatus').textContent=cameraError;}
}
function imageFrom(url){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=url;});}
async function sketchObject(){const img=await imageFrom(asset('b1a02.svg'));const c=document.createElement('canvas');c.width=320;c.height=280;const ctx=c.getContext('2d');ctx.translate(c.width/2,c.height/2);ctx.rotate(Math.PI/2);ctx.drawImage(img,-128,-150,256,300);return c;}
function cameraFrame(){const v=$('#cameraVideo');if(!v?.videoWidth)return null;const c=document.createElement('canvas'),scale=Math.min(1,960/Math.max(v.videoWidth,v.videoHeight));c.width=Math.round(v.videoWidth*scale);c.height=Math.round(v.videoHeight*scale);c.getContext('2d').drawImage(v,0,0,c.width,c.height);return c;}
function drawScanFrame(){const canvas=$('#scanCanvas');if(!canvas||!scanFrame)return;const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(scanFrame,0,0);for(const candidate of scanCandidates){const mask=candidate.mask,color=document.createElement('canvas'),outline=document.createElement('canvas');color.width=outline.width=canvas.width;color.height=outline.height=canvas.height;const c=color.getContext('2d'),o=outline.getContext('2d');c.drawImage(mask,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#d9ff18';c.fillRect(0,0,color.width,color.height);for(const [x,y] of [[-5,0],[5,0],[0,-5],[0,5],[-4,-4],[4,-4],[-4,4],[4,4]])o.drawImage(color,x,y);o.globalCompositeOperation='destination-out';o.drawImage(mask,0,0);ctx.drawImage(outline,0,0);} }
async function scanObjects(){const frame=cameraFrame();if(!frame){toast('Wait for the camera, then try again.');return;}stopCamera();scanFrame=frame;scanBusy=true;scanCandidates=[];render();try{scanCandidates=await findObjectCandidates(frame,{limit:3});log('objects-scanned');}catch{cameraError='Object scan could not finish. Take a photo or try again.';}finally{scanBusy=false;render();}}
function chooseCandidate(index){const candidate=scanCandidates[index];if(!candidate||!scanFrame)return;photoSource=scanFrame;photoMask=candidate.mask;photoOriginal=scanFrame.toDataURL();photoError='';photoAdjust=false;character=trimmed(composite(photoSource,photoMask)).toDataURL();clearScan();screen='confirm';log('object-selected');render();}
async function snap(){if(demo){photoSource=await sketchObject();photoMask=null;character=photoSource.toDataURL();screen='confirm';render();return;}const v=$('#cameraVideo');if(!v?.videoWidth){$('#cameraInput').click();return;}const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);stopCamera();await processPhoto(c);}
async function loadPhoto(file){if(!file)return;const url=URL.createObjectURL(file);try{if(file.size>25*1024*1024)throw new Error('Please choose a smaller photo.');const img=await imageFrom(url);const c=document.createElement('canvas'),scale=Math.min(1,960/Math.max(img.naturalWidth,img.naturalHeight));c.width=Math.round(img.naturalWidth*scale);c.height=Math.round(img.naturalHeight*scale);c.getContext('2d').drawImage(img,0,0,c.width,c.height);stopCamera();clearScan();await processPhoto(c);}catch(error){toast(error.message||'That photo could not open. Try another one.');}finally{URL.revokeObjectURL(url);$('#photoInput').value='';$('#cameraInput').value='';}}
$('#photoInput').onchange=e=>loadPhoto(e.target.files[0]);$('#cameraInput').onchange=e=>loadPhoto(e.target.files[0]);
async function processPhoto(source,x=.5,y=.5){const epoch=++photoEpoch;photoSource=source;photoOriginal=source.toDataURL();photoMask=null;photoError='';photoAdjust=false;screen='photo-busy';render();
 try{const mask=await segmentObject(source,[{brushMode:1,point:[{x,y}],isCompleted:true}]);if(epoch!==photoEpoch)return;photoMask=mask;const result=trimmed(composite(source,mask));if(result.width<8||result.height<8)throw new Error();character=result.toDataURL();}
 catch{if(epoch!==photoEpoch)return;photoMask=document.createElement('canvas');photoMask.width=source.width;photoMask.height=source.height;const ctx=photoMask.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,source.width,source.height);character=photoOriginal;photoError='Ask your grown-up to erase the background or try another photo.';photoAdjust=true;}
 if(epoch!==photoEpoch)return;screen='confirm';render();
}
function bars(){return '<div class="loader-bars" aria-hidden="true"><i></i><i></i><i></i></div>';}
function renderPhotoBusy(){main.innerHTML=`<section class="center-screen" role="status">${bars()}<h1>Finding your character…</h1><p class="bottom-helper">Your photo stays on this device.</p></section>`;}
function renderConfirm(){main.innerHTML=`<section class="center-screen"><div class="cutout-preview character-pop">${photoAdjust?'<canvas id="maskEditor" class="photo-editor"></canvas>':characterHTML()}</div><h1>${pair?'Your character':'Is this your character?'}</h1>${photoError?`<p class="bottom-helper">${esc(photoError)}</p>`:''}<div class="intro-controls"><button class="secondary" data-action="retake">Take again</button><button class="primary" data-action="confirm-character">Yes</button></div>${!demo?`<button class="text-button" data-action="adjust-cutout">${photoAdjust?'Done adjusting':'Adjust cutout'}</button>`:''}${photoAdjust?'<div class="cutout-tools"><button class="secondary small" data-action="mask-erase">Erase</button><button class="secondary small" data-action="mask-restore">Restore</button><button class="secondary small" data-action="mask-tap">Tap object</button></div>':''}</section>`;if(photoAdjust)bindMask();}
function canvasPoint(canvas,e){const b=canvas.getBoundingClientRect();const scale=Math.min(b.width/canvas.width,b.height/canvas.height),offx=(b.width-canvas.width*scale)/2,offy=(b.height-canvas.height*scale)/2;return{x:(e.clientX-b.left-offx)/scale,y:(e.clientY-b.top-offy)/scale};}
function bindMask(){const c=$('#maskEditor');c.width=photoSource.width;c.height=photoSource.height;const draw=()=>{c.getContext('2d').clearRect(0,0,c.width,c.height);c.getContext('2d').drawImage(composite(photoSource,photoMask),0,0);};draw();let last=null;
 function paint(p){const ctx=photoMask.getContext('2d');ctx.globalCompositeOperation=photoTool==='restore'?'source-over':'destination-out';ctx.strokeStyle='white';ctx.fillStyle='white';ctx.lineWidth=45;ctx.lineCap='round';ctx.beginPath();ctx.moveTo((last||p).x,(last||p).y);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,22,0,Math.PI*2);ctx.fill();ctx.globalCompositeOperation='source-over';last=p;draw();}
 c.onpointerdown=e=>{e.preventDefault();const p=canvasPoint(c,e);if(photoTool==='select'){processPhoto(photoSource,p.x/c.width,p.y/c.height);return;}c.setPointerCapture(e.pointerId);last=p;paint(p);};c.onpointermove=e=>{if(last)paint(canvasPoint(c,e));};c.onpointerup=c.onpointercancel=()=>{last=null;character=trimmed(composite(photoSource,photoMask)).toDataURL();};
}
async function recognitionImage(){const img=await imageFrom(character),scale=Math.min(1,512/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/webp',.82);}
async function confirmCharacter(){if(!demo&&photoMask){const c=composite(photoSource,photoMask),data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let transparent=0,visible=0;for(let i=3;i<data.length;i+=4){if(data[i]<128)transparent++;else visible++;}if(transparent<10||visible<20){toast('Ask your grown-up to help with the cutout, or take another photo.');return;}character=trimmed(c).toDataURL();}photoSource=null;photoMask=null;releaseSegmenter();resetDrawing();if(objectMode&&!demo){screen='photo-busy';render();main.querySelector('h1').textContent='Looking at your object…';try{const data=await recognizeObject({requestId:crypto.randomUUID(),usageSessionId,adultRoleplay:true,allowPaid:true,imageData:await recognitionImage()});objectGuess=data.object;objectAllowance=data.allowance;screen='object-confirm';log('object-recognized');render();speak(`This looks like ${article(objectGuess.primaryLabel)}. Did I get that right?`);return;}catch(error){objectGuess=null;toast(error.message);}}goToName();}
const article=word=>`${/^[aeiou]/i.test(word)?'an':'a'} ${word}`;
function goToName(){screen='name';render();speak('What is your character’s name?');}
function startCharacterQuestions(){firstQuestion(story);if(aiMode)aiPrompt=confirmedObject?.label?`This ${confirmedObject.label} is becoming ${story.name||'your character'}. What are they like?`:'What is your character like?';screen='conversation';render();speakCurrent();}
function renderObjectConfirm(){const label=objectGuess?.primaryLabel||'object',features=objectGuess?.visibleFeatures||[];main.innerHTML=`<section class="center-screen object-confirm-screen"><div class="cutout-preview character-pop">${characterHTML()}</div><h1>This looks like ${esc(article(label))}.</h1>${features.length?`<p class="bottom-helper">I noticed ${esc(features.join(', '))}.</p>`:''}<p>Did I get that right?</p><div class="intro-controls"><button class="secondary" data-action="object-correct">No, I’ll name it</button><button class="primary" data-action="object-yes">Yes</button></div></section>`;}
function correctObject(){dialog(`<h2>What should we call this object?</h2><form id="objectCorrectionForm" class="typing-form"><label class="sr-only" for="objectCorrection">Object name</label><input id="objectCorrection" maxlength="32" autocomplete="off" placeholder="Your word"><button class="primary" type="submit">Done</button></form>`);$('#objectCorrectionForm').onsubmit=e=>{e.preventDefault();const label=$('#objectCorrection').value.trim();if(!label||screenInput(label)!=='review'){toast('Ask your grown-up to help with a simple object name.');return;}confirmedObject={label,features:[],confirmedByChild:true,source:'child'};closeDialog();goToName();};$('#objectCorrection').focus();}
function resetDrawing(){baseCanvas=null;inkCanvas=null;drawUndo=[];drawRedo=[];drawCount=0;}
function drawLine(){return `Now draw on ${story.name||'your character'}. Tap Finish when you’re done.`;}
function toDraw(){resetDrawing();screen='draw';render();speak(drawLine());}
function renderDrawing(){const name=story.name||'your character',description=story.facts.character||`Make ${name} your own!`,colors=[['#eb3a82','Pink','hue-rotate(294deg) saturate(.95) brightness(1.02)'],['#fa3030','Red','hue-rotate(325deg) saturate(1.2) brightness(.98)'],['#ff7a00','Orange','none'],['#ffd20a','Yellow','hue-rotate(28deg) saturate(1.08) brightness(1.08)']];main.innerHTML=`<section class="hifi-drawing-screen"><header class="drawing-banner"><h1>Draw ${esc(name)}</h1><p>${esc(description)}</p></header><div class="drawing-pad"><canvas id="drawing" width="1024" height="640" aria-label="Draw on ${esc(name)} with your finger"></canvas></div><div class="drawing-undo-redo"><button data-action="undo-draw" aria-label="Undo" ${drawUndo.length?'':'disabled'}><img src="hifi-assets/drawing-pad/undo.svg" alt=""></button><button data-action="redo-draw" aria-label="Redo" ${drawRedo.length?'':'disabled'}><img src="hifi-assets/drawing-pad/redo.svg" alt=""></button></div><div class="drawing-tool-tray" role="group" aria-label="Drawing tools"><button class="drawing-eraser" data-action="eraser" aria-label="Eraser" aria-pressed="${eraser}"><span><img src="hifi-assets/drawing-pad/pencil-eraser.svg" alt=""></span></button>${colors.map(([c,label,filter],index)=>`<button class="crayon-tool crayon-${index}" data-color="${c}" aria-label="${label} crayon" aria-pressed="${!eraser&&drawColor===c}" style="--crayon-filter:${filter}"><img src="hifi-assets/drawing-pad/crayola.svg" alt=""></button>`).join('')}</div><button class="drawing-done" data-action="finish-drawing" aria-label="Done drawing" ${drawCount?'':'disabled'}><img src="hifi-assets/drawing-pad/next.svg" alt=""></button></section>`;bindDrawing();}
async function bindDrawing(){const c=$('#drawing');if(!baseCanvas){baseCanvas=document.createElement('canvas');baseCanvas.width=1024;baseCanvas.height=640;inkCanvas=document.createElement('canvas');inkCanvas.width=1024;inkCanvas.height=640;const ctx=baseCanvas.getContext('2d'),img=await imageFrom(character);if(screen!=='draw')return;const scale=Math.min(450/img.naturalWidth,400/img.naturalHeight);ctx.drawImage(img,(1024-img.naturalWidth*scale)/2,(640-img.naturalHeight*scale)/2,img.naturalWidth*scale,img.naturalHeight*scale);}if(screen!=='draw'||!$('#drawing'))return;const waxImage=await imageFrom('hifi-assets/drawing-pad/wax-crayon-stroke.png');if(screen!=='draw'||!$('#drawing'))return;let waxTint;function tintWax(){const tint=document.createElement('canvas');tint.width=240;tint.height=90;const ctx=tint.getContext('2d');ctx.drawImage(waxImage,280,52,240,90,0,0,240,90);ctx.globalCompositeOperation='source-in';ctx.fillStyle=drawColor;ctx.fillRect(0,0,tint.width,tint.height);return tint;}waxTint=tintWax();drawDrawing();let last=null;
 c.onpointerdown=e=>{e.preventDefault();if(!eraser)waxTint=tintWax();drawUndo.push(inkCanvas.getContext('2d').getImageData(0,0,1024,640));if(drawUndo.length>12)drawUndo.shift();drawRedo=[];last=canvasPoint(c,e);c.setPointerCapture(e.pointerId);paint(last);};
 function paint(p){const ctx=inkCanvas.getContext('2d');if(eraser){ctx.globalCompositeOperation='destination-out';ctx.lineWidth=38;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,19,0,Math.PI*2);ctx.fill();}else{ctx.globalCompositeOperation='source-over';const dx=p.x-last.x,dy=p.y-last.y,distance=Math.hypot(dx,dy),steps=Math.max(1,Math.ceil(distance/14)),angle=distance?Math.atan2(dy,dx):0;ctx.save();for(let i=1;i<=steps;i++){const t=i/steps,x=last.x+dx*t,y=last.y+dy*t,jitter=Math.sin((x+y)*.31)*1.5;ctx.save();ctx.translate(x-Math.sin(angle)*jitter,y+Math.cos(angle)*jitter);ctx.rotate(angle+Math.sin((x-y)*.17)*.035);ctx.globalAlpha=.42+Math.sin((x+y)*.13)*.08;ctx.drawImage(waxTint,-36,-15,72,30);ctx.restore();}ctx.restore();}last=p;drawDrawing();}
 c.onpointermove=e=>{if(last){e.preventDefault();for(const p of e.getCoalescedEvents?.()||[e])paint(canvasPoint(c,p));}};c.onpointerup=c.onpointercancel=()=>{if(last){last=null;drawCount++;const undo=document.querySelector('[data-action="undo-draw"]'),done=document.querySelector('[data-action="finish-drawing"]');if(undo)undo.disabled=false;if(done)done.disabled=false;}};
}
function drawDrawing(){const c=$('#drawing');if(!c||!baseCanvas||!inkCanvas)return;const ctx=c.getContext('2d');ctx.clearRect(0,0,1024,640);ctx.drawImage(baseCanvas,0,0);ctx.drawImage(inkCanvas,0,0);}
async function finishDrawing(){if(!baseCanvas)return;const c=document.createElement('canvas');c.width=1024;c.height=640;c.getContext('2d').drawImage(baseCanvas,0,0);c.getContext('2d').drawImage(inkCanvas,0,0);character=trimmed(c).toDataURL();await feedback(story.name?`${story.name} is ready!`:'Your character is ready!',null,true);
 if(aiMode&&aiAfterDraw){const r=aiAfterDraw;aiAfterDraw=null;story.drawn=true;if(r.action==='world-ready'){aiQueued=r;screen='world-ready';}else{aiPrompt=r.question;story.key=r.focus;story.count++;screen='conversation';}}
 else screen=finishDraw(story);
 render();if(screen==='conversation')speakCurrent();else if(screen==='world-ready')speak('Now, let’s make the story.');else if(screen==='review')speak('Is there anything you’d like to change?');}
function renderName(){main.innerHTML=`<section class="character-name-layout" aria-labelledby="nameQuestion"><header class="name-question-bubble"><h1 id="nameQuestion">Let’s give it a name!</h1></header><div class="name-character-cutout">${characterHTML('character-image')}</div><form class="name-entry" id="nameForm"><label class="name-visually-hidden" for="nameInput">Your character’s name</label><div class="name-input-paper"><input id="nameInput" autocomplete="off" maxlength="24" value="${esc(story.name)}" placeholder="Type a name..." enterkeyhint="done" spellcheck="false"></div><button class="name-next" type="submit" aria-label="Next" ${story.name.trim()?'':'disabled'}><img src="hifi-assets/voice-next-arrow.svg" alt=""></button></form></section>`;const input=$('#nameInput'),next=$('.name-next');input.oninput=()=>{next.disabled=!input.value.trim();};$('#nameForm').onsubmit=e=>{e.preventDefault();if(input.value.trim())saveName(input.value);};requestAnimationFrame(()=>input?.focus());}
async function saveName(name){name=name.trim();if(name&&screenInput(name)!=='review'){toast('Let’s choose a story name without private details.');return;}story.name=name;$('#nameInput')?.blur();if(character){firstQuestion(story);if(aiMode)aiPrompt='What is your character like?';screen='conversation';render();speakCurrent();return;}screen='intro';introStep=0;render();speak(`Let’s find ${story.name||'your character'}.`);}
function sceneStage(){if(story.facts.ending)return 4;if(story.facts.action||story.facts.detail)return 3;if(story.facts.problem)return 2;if(story.facts.place)return 1;return 0;}
function sceneMarkup(stage=sceneStage()){if(demo&&stage>0){const id=({1:'19:1943',2:'19:2052',3:'19:2528',4:'19:2592'})[stage];return `<div class="figma-scene-holder"><div class="figma-viewport"><div class="figma-rotated">${SCENES[id].map(l=>`<div class="figma-layer" data-node-id="${l.node}" style="left:${l.x}px;top:${l.y}px;width:${l.w}px;height:${l.h}px"><div style="inset:${l.inset}"><img src="${asset(l.file)}" alt=""></div></div>`).join('')}</div></div></div><span class="sample-label">Sketch demo</span>`;}
 const f=story.facts;return `<div class="scene-words">${stage>0&&f.place?`<div class="word-note">${esc(f.place)}</div>`:''}${stage>1&&f.problem?`<div class="word-note">${esc(f.problem)}</div>`:''}</div><div class="scene-character ${stage===3&&/\b(fl(y|ies|ying)|flew)\b/i.test((f.action||'')+' '+(f.detail||''))?'character-fly':''}" id="sceneCharacter">${characterHTML()}</div>${stage>2?`<p class="scene-bottom">${esc(stage===4?f.ending||f.consequence:f.detail||f.action||'')}</p>`:!f.place?'<p class="empty-scene-label">Your story will appear here.</p>':''}`;
}
function fitScenes(){document.querySelectorAll('.figma-viewport').forEach(v=>{const b=v.parentElement.getBoundingClientRect();v.style.transform=`scale(${Math.min(b.width/1194,b.height/578)})`;});}
window.addEventListener('resize',fitScenes);
function voiceMarkup(){return `<div class="voice-area">${busy?`<button class="mic-button thinking" disabled aria-label="Processing your words"><span class="thinking-dots" aria-hidden="true"><i></i><i></i><i></i></span></button><button class="text-button" data-action="cancel-listening">Cancel</button>`:`<button class="mic-button ${listening?'listening':''}" data-action="talk" aria-label="${listening?'Done talking':'Tap to talk'}" aria-pressed="${listening}"><img src="hifi-assets/voice-mic.svg" alt=""></button>${aiFailure?`<div class="ai-error" role="alert">${esc(aiFailure)}</div>`:''}<p class="voice-caption ${pending||liveTranscript?'heard':''}" aria-live="polite">${esc(pending||(listening?(liveTranscript||'I’m listening…'):aiFailure?'Say it again':'Your turn!'))}</p>${pending?'<div class="voice-actions"><button class="primary" data-action="keep-answer">Keep it</button><button class="secondary" data-action="say-again">Say it again</button></div>':''}`}</div>${!busy&&!pending&&!listening?`<div class="voice-small"><button class="text-button" data-action="hear">Hear again</button><button class="text-button" data-action="unsure">I don’t know yet</button>${allowTyping?'<button class="text-button" data-action="type">Type instead</button>':''}</div>${demo?'<div class="voice-small"><button class="demo-answer" data-action="sample-answer">Use sample answer</button></div>':''}`:''}`;}
function renderCharacterVoice(prompt){
 const state=busy?'thinking':listening?'listening':pending||aiFailure?'try-again':'idle';
 const transcript=pending||(listening?(liveTranscript||'I’m listening…'):'');
 const micIcon=`<img class="character-voice-mic-icon" src="hifi-assets/voice-mic.svg" alt="">`;
 const buttonInner=state==='thinking'?'<span class="thinking-dots" aria-hidden="true"><i></i><i></i><i></i></span>':micIcon;
 const buttonLabel={idle:'Your turn!',listening:'Listening...',thinking:'','try-again':'Say it again'}[state];
 const canContinue=state==='try-again'&&!!pending;
 main.innerHTML=`<section class="character-voice-layout is-${state}" aria-labelledby="questionText">
  <div class="character-question-bubble"><h1 id="questionText">${esc(prompt)}</h1></div>
  <div class="character-voice-cutout">${characterHTML('character-image')}</div>
  ${transcript?`<div class="character-transcript" aria-live="polite"><p>${esc(transcript)}</p></div>`:''}
  ${aiFailure?`<p class="character-voice-error" role="alert">I didn’t catch that. Let’s try once more.</p>`:''}
  ${state==='try-again'?`<div class="character-answer-actions">
   <button class="character-try-again" data-action="talk"><span><img src="hifi-assets/voice-mic.svg" alt=""></span><strong>Say it again</strong></button>
   <button class="character-next-cta" data-action="${canContinue?'keep-answer':'talk'}" ${canContinue?'':'disabled'}>Next</button>
  </div>`:`<div class="character-voice-control">
   <span class="voice-pulse pulse-outer" aria-hidden="true"></span><span class="voice-pulse pulse-inner" aria-hidden="true"></span>
   <button class="character-mic-button" data-action="talk" aria-label="${state==='listening'?'Done talking':'Tap to talk'}" aria-pressed="${listening}" ${state==='thinking'?'disabled':''}>${buttonInner}</button>
   ${buttonLabel?`<p>${buttonLabel}</p>`:''}
  </div>
  ${state==='idle'?'<button class="character-type-instead" data-action="type">Type instead</button>':''}
  <button class="character-next" aria-label="Next" disabled><img src="hifi-assets/voice-next-arrow.svg" alt=""></button>`}
  ${demo&&state==='idle'?'<button class="character-sample-answer" data-action="sample-answer">Use sample answer</button>':''}
 </section>`;
}
function renderConversation(){const world=!story.worldDone,prompt=reviewPending?'Is there anything you’d like to change?':currentPrompt(),kicker=world?`Tell me about ${story.name||'your character'}`:`Let’s build ${story.name?story.name+'’s':'your'} story`;
 if(world&&story.key==='character'){renderCharacterVoice(prompt);return;}
 if(story.drawn&&!reviewPending){renderStoryBuilderQuestion(prompt);return;}
 main.innerHTML=world?`<section class="conversation character-conversation"><div class="character-spot">${characterHTML('character-image')}</div><div class="question-area"><p class="question-kicker">${esc(kicker)}${aiMode?' · AI':''}</p><h1 id="questionText">${esc(prompt)}</h1>${voiceMarkup()}</div></section>`:`<section class="conversation story-conversation"><div class="story-scene" aria-label="Your story scene">${sceneMarkup()}</div><div class="story-question"><div><p class="question-kicker">${esc(kicker)}${aiMode?' · AI':''}</p><h1 id="questionText">${esc(prompt)}</h1></div><div>${voiceMarkup()}</div></div></section>`;
 if(animateScene){document.querySelector('.story-scene')?.classList.add('scene-enter');animateScene=false;}
 bindCharacterDrag();
}
function storyPathStep(){if(story.facts.ending||story.complete)return 4;if(story.facts.action||story.facts.detail||story.facts.reason||story.facts.consequence)return 2;if(story.facts.problem)return 1;return 0;}
function renderStoryBuilderQuestion(prompt){const step=storyPathStep(),labels=['Place','Uh-oh!','Then...','The end','My book'],icons=['place','problem','turn','ending','book'],heard=pending||liveTranscript;main.innerHTML=`<section class="story-builder-layout" aria-labelledby="questionText"><nav class="story-path progress-${step+1}" aria-label="Story progress"><div class="story-path-track"><i></i></div>${labels.map((label,index)=>{const state=index<step?'done':index===step?'active':'upcoming',icon=state==='done'?'check':icons[index];return `<div class="story-path-step ${state} step-${index}"><span class="story-path-node"><img class="story-node-circle" src="hifi-assets/story-path/${state==='done'?'done-circle':index===4&&state==='active'?'book-circle':'current-circle'}.png" alt=""><img class="story-node-icon" src="hifi-assets/story-path/${state==='upcoming'?icons[index]+'-upcoming':icon}.svg" alt="">${state==='active'?'<img class="sparkle sparkle-a" src="hifi-assets/story-path/sparkle-lime.svg" alt=""><img class="sparkle sparkle-b" src="hifi-assets/story-path/sparkle-orange.svg" alt=""><img class="sparkle sparkle-c" src="hifi-assets/story-path/sparkle-orange.svg" alt=""><img class="sparkle sparkle-d" src="hifi-assets/story-path/sparkle-lime.svg" alt="">':''}</span><small>${label}</small></div>`;}).join('')}</nav><header class="story-builder-question"><h1 id="questionText">${esc(prompt)}</h1></header>${heard?`<div class="story-builder-transcript ${listening?'is-live':''}" aria-live="polite">“${esc(heard)}”</div>`:'<div class="story-builder-transcript is-empty" aria-hidden="true"></div>'}<div class="story-builder-voice">${voiceMarkup()}</div></section>`;}
function bindCharacterDrag(){const el=$('#sceneCharacter');if(!el)return;let start=null;el.onpointerdown=e=>{start={x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId);};el.onpointermove=e=>{if(!start)return;const b=el.parentElement.getBoundingClientRect();const x=Math.max(-b.width*.3,Math.min(b.width*.3,e.clientX-start.x)),y=Math.max(-b.height*.2,Math.min(b.height*.2,e.clientY-start.y));el.style.transform=`translate(${x}px,${y}px)`;};el.onpointerup=el.onpointercancel=()=>start=null;}
async function toggleTalk(){if(busy)return;if(pending){pending='';render();}
 if(listening){const epoch=voiceEpoch;listening=false;stopLiveTranscript();busy='Listening to your words…';render();try{const blob=await recorder.stop(),text=await transcribeAudio(blob);if(epoch!==voiceEpoch||screen!=='conversation')return;busy='';liveTranscript='';receive(text);}catch{if(epoch!==voiceEpoch)return;busy='';liveTranscript='';aiFailure='I didn’t catch that.';render();toast('I didn’t catch that. Can you say it again?');}return;}
 const epoch=++voiceEpoch;window.speechSynthesis?.cancel();aiFailure='';busy=voiceReady?'Opening the microphone…':'Getting ready to listen…';render();
 try{if(!voiceReady){await warmupVoice();voiceReady=true;}if(epoch!==voiceEpoch||screen!=='conversation')return;await recorder.start();if(epoch!==voiceEpoch||screen!=='conversation'){recorder.cancel();return;}busy='';listening=true;startLiveTranscript(epoch);render();recorder.timer=setTimeout(()=>{if(listening)toggleTalk();},20000);log('listening');}
 catch{if(epoch!==voiceEpoch)return;recorder.cancel();busy='';aiFailure='The microphone could not hear you.';render();toast('Ask your grown-up to allow the microphone or help you answer.');}
}
function receive(raw){const text=String(raw||'').trim();if(!text||/^\s*(\[.*\]|thank you for watching[.!]?|you[.!]?)\s*$/i.test(text)){render();toast('I didn’t catch that. Can you say it again?');return;}
 if(/^(stop|take a break|i want to stop|i need a break)[.!]?$/i.test(text)){pause();return;}
 if(/^(i (don.t|do not) know|not sure|i.m not sure|skip)[.!]?$/i.test(text)){unsure();return;}
 if(reviewPending&&/^(no|nope|nothing|no thanks|it.s done|i.m done|done|no changes)[.!]?$/i.test(text)){screen='ready';reviewPending=false;render();return;}
 const route=screenInput(text);if(route!=='review'){boundary(route);return;}aiFailure='';pending=text.slice(0,260);render();
}
async function keepAnswer(){if(!pending)return;if(aiMode&&!reviewPending&&!revisionKey){await aiFollow(pending,'answer');return;}const text=pending;pending='';log('answer-confirmed');if(reviewPending){story.facts.addition=text;await feedback('Your words are in the story.',text);reviewPending=false;screen='ready';render();return;}
 if(revisionKey){if(revisionKey==='ending'&&story.facts.consequence===story.facts.ending)story.facts.consequence=text;story.facts[revisionKey]=text;if(demo&&text!==DEMO[revisionKey])demo=false;revisionKey='';await feedback('You changed that part.',text);screen='review';render();return;}
 const answeredPrompt=currentPrompt(),oldPlace=story.facts.place;accept(story,text);if(story.history.length)story.history[story.history.length-1].question=answeredPrompt;aiPrompt='';await feedback('I heard you.',text,true);screen=advanceStory(story);if(screen==='draw'){toDraw();return;}animateScene=true;render();maybeGenerateSettingBackground(oldPlace);if(screen==='conversation')speakCurrent();else if(screen==='world-ready')speak('Now, let’s make the story.');else if(screen==='review')speak('Is there anything you’d like to change?');
}
function feedback(title,text,showCharacter=false){if(pair){pairFeedback={title,text:text||''};pair.sync();}const epoch=++feedbackEpoch;return new Promise(resolve=>{const el=document.createElement('section');let finished=false,timer;el.className='feedback';el.setAttribute('role','status');el.innerHTML=`${showCharacter?`<div class="feedback-image">${characterHTML()}</div>`:'<span class="feedback-symbol" aria-hidden="true">✓</span>'}<h2>${esc(title)}</h2>${text?`<p>${esc(text)}</p>`:''}<button class="primary" id="feedbackContinue">Continue</button>`;document.body.append(el);const done=()=>{if(finished||epoch!==feedbackEpoch)return;finished=true;clearTimeout(timer);el.remove();pairFeedback=null;pair?.sync();resolve();};$('#feedbackContinue').onclick=done;timer=setTimeout(done,Math.min(5000,Math.max(2300,(text||title).length*45)));});}
function unsure(){cancelVoice();pending='';if(reviewPending){reviewPending=false;screen='ready';render();return;}if(revisionKey){revisionKey='';screen='review';render();return;}if(aiMode){aiFollow('', 'unsure');return;}const result=unsureStory(story);if(result==='draw'){toDraw();return;}screen=result==='retry'?'conversation':result;render();if(screen==='conversation')speakCurrent();}
function boundary(route){cancelVoice();pending='';if(pair){pairFeedback={title:'Let’s leave that part out.',text:'You can change that part in your own way.'};pair.sync();}if(route==='break'){pause();return;}if(route==='adult-help'){pause(true);return;}dialog(`<div class="boundary-screen"><h2>Let’s leave that part out.</h2><p>${route==='personal'?'We don’t need private details for our story.':'You can change that part in your own way.'}</p><div class="button-row"><button class="primary" data-action="boundary-retry">Try again</button><button class="secondary" data-action="pause">Take a break</button></div></div>`);}
function speak(text){if(pair){pair.speak(text);const button=$('[data-action="talk"]');if(button)button.disabled=true;return;}if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text),voices=speechSynthesis.getVoices();u.voice=voices.find(v=>v.localService&&/^en[-_]/i.test(v.lang))||(!aiMode?voices.find(v=>/^en[-_]/i.test(v.lang)):null)||null;if(aiMode&&!u.voice)return;u.lang='en-US';u.rate=.85;speechSynthesis.speak(u);}
function speakCurrent(){speak(reviewPending?'Is there anything you’d like to change?':currentPrompt());}
function renderWorldReady(){main.innerHTML=`<section class="center-screen"><div class="cutout-preview character-pop">${characterHTML()}</div><h1>Now, let’s make the story.</h1><button class="primary" data-action="start-story">Let’s start</button></section>`;}
function renderReview(){main.innerHTML=`<section class="center-screen review-screen"><div class="story-scene" aria-label="Your story so far">${sceneMarkup()}</div><h1>Is there anything you’d like to change?</h1><div class="review-actions"><button class="secondary" data-action="change-part">Change a part</button><button class="primary" data-action="story-ready">Keep my story</button></div><button class="text-button" data-action="add-more">Add something</button></section>`;}
function renderReady(){main.innerHTML=`<section class="center-screen"><div class="cutout-preview character-pop">${characterHTML()}</div><p>${esc(story.name?story.name+'’s':'Your')} ${story.facts.ending?'story is ready.':'story so far.'}</p><h1>${pair?'Look at your TV.':'Shall we look at your story?'}</h1><button class="primary" data-action="open-book">See my story</button></section>`;}
function renderBook(){const pages=storyPages(story);if(story.facts.addition)pages.push({title:'One more thing',text:story.facts.addition,key:'addition',scene:4});bookPage=Math.max(0,Math.min(bookPage,pages.length));const page=pages[bookPage-1];main.innerHTML=`<section class="book-screen"><div class="book-spread ${bookPage===0?'book-cover':''}"><article class="book-leaf">${bookPage===0?'<p>Made by you</p>':`<span class="page-number">Page ${bookPage}</span><div class="story-scene" aria-label="Story illustration">${sceneMarkup(page.scene)}</div>`}</article><article class="book-leaf">${bookPage===0?`<div class="character-preview">${characterHTML()}</div><h1>${esc(story.name?story.name+'’s':'My')} Story</h1><p>Made by you</p>`:`<h2>${esc(page.title)}</h2><p>${esc(page.text)}</p>`}</article></div><div class="book-navigation">${bookPage>0?'<button class="secondary" data-action="book-back">Back</button>':''}<button class="primary" data-action="${bookPage<pages.length?'book-next':'book-done'}">${bookPage<pages.length?'Next':'Done'}</button><button class="text-button" data-action="download">Keep a copy</button><button class="text-button" data-action="review-story">Change my story</button></div></section>`;}
function pause(real=false){stopCamera();cancelVoice();pending='';returnScreen=screen;screen='paused';reviewPending=reviewPending&&returnScreen==='conversation';renderPause(real);header();closeDialog();log('paused');}
function renderPause(real=false){pair?.sync();main.innerHTML=`<section class="center-screen"><h1>${real?'Thank you for telling me.':'Take your time.'}</h1><p>${real?'Let’s pause and get a trusted grown-up to help.':'Your story can wait.'}</p><div class="intro-controls">${real?'':'<button class="primary" data-action="resume">Back to my story</button>'}<button class="secondary" data-action="finish-now">Finish for now</button></div></section>`;}
function typeAnswer(){dialog(`<h2>${esc(pair?'Your answer':reviewPending?'What would you like to add?':currentPrompt())}</h2><form id="typingForm" class="typing-form"><label class="sr-only" for="typedWords">Your words</label><textarea id="typedWords" maxlength="260" placeholder="Your words…"></textarea><button class="primary" type="submit">Done</button></form>`);$('#typingForm').onsubmit=e=>{e.preventDefault();const v=$('#typedWords').value;closeDialog();receive(v);};$('#typedWords').focus();}
function changePart(){const keys=ORDER.filter(k=>story.facts[k]);dialog(`<h2>${pair?'Choose a part':'Which part would you like to change?'}</h2><div class="review-list">${keys.map(k=>`<button data-revise="${k}"><strong>${esc(pair?({character:'Character',ability:'Power',goal:'Goal',place:'Place',problem:'Problem',action:'Action',detail:'How',reason:'Why',consequence:'What happened',ending:'Ending'})[k]:PROMPTS[k][0])}</strong>${esc(story.facts[k])}</button>`).join('')}</div>`);}
function guide(){if(pair){pairedGuide();return;}cancelVoice();stopCamera();dialog(`<h2>For grown-ups</h2><div class="guide-card"><h3>Live AI conversation — adult test</h3><p>Try connected questions with fictional answers. Only confirmed text goes to OpenAI. Photos, drawings, and recordings stay on this device. The local AI preview has a persistent $1 total test limit.</p><p></p><button class="secondary small" data-action="ai-setup">Start AI test</button><p class="inline-status">Hosted setup is pending; use the local AI preview for this test.</p></div><div class="guide-card"><h3>Before handing over the iPad</h3><p>Stay nearby. Camera cutouts and English speech recognition run on this device. Voice recognition may take a moment on iPad. Prepare it once before testing.</p><p></p><button class="secondary small" data-action="prepare">${voiceReady?'Listening is ready':'Prepare listening'}</button><p id="prepareStatus" class="speech-status" role="status"></p></div><label class="check-label"><input type="checkbox" id="typingToggle" ${allowTyping?'checked':''}>Show “Type instead” as a fallback</label><p></p><div class="guide-card"><h3>Try the Figma sketch</h3><p>Starts a separate sample session using the sketch object, the answers from our role-play, and your illustrated scenes. New child stories show their own photo and words; no AI images are generated.</p><p></p><button class="secondary small" data-action="demo">Start sketch demo</button></div><div class="guide-card"><h3>Test controls</h3><p>The child supplies every story idea. Up to eight story questions, including one rephrase per question. Unsure twice means skip. Mild fantasy conflict is allowed. Word screening is only an aid; pause for real distress.</p><p></p><button class="secondary small" data-action="facilitate">Enter the child’s words</button><button class="quiet small" data-action="finish-now">Finish for now</button></div><label class="field">Private test notes<textarea id="testNotes" maxlength="3000">${esc(notes)}</textarea></label><p></p><button class="secondary small" data-action="download-notes">Download notes</button><p class="guide-detail">A refresh clears the current photo, voice, and story. Regular sketch sessions stay local. In adult AI-test mode, confirmed conversation text is sent to OpenAI to generate each next question. It is not saved by this app. AI images are not generated.</p>`);
 $('#typingToggle').onchange=e=>{allowTyping=e.target.checked;if(screen==='conversation')render();};$('#testNotes').oninput=e=>notes=e.target.value;
}
async function showImagePlan(){
 if(!story.facts.place){toast('Confirm the story setting before previewing a background request.');return;}
 try{
  const data=await previewImagePlan({adultRoleplay:true,facts:story.facts,cameraMode:'auto',trigger:story.facts.ending?'ending':story.facts.problem?'major-event':'setting-confirmed'});
  imagePlan=data.plan;log('image-plan-preview');
  const p=imagePlan;
  dialog(`<h2>Background request preview</h2><p><strong>No image API call was made.</strong></p><div class="guide-card"><p><strong>Style</strong><br>${esc(p.version)}</p><p><strong>Camera</strong><br>${esc(p.scene.composition.camera_mode)}</p><p><strong>References</strong><br>${p.references.map(r=>esc(r.id+' · '+r.role)).join('<br>')}</p><p><strong>Confirmed location</strong><br>${esc(p.scene.confirmed_story.location)}</p><p><strong>Confirmed visible events</strong><br>${esc(p.scene.confirmed_story.confirmed_events.join(' · ')||'None yet')}</p></div><details><summary>Exact assembled prompt</summary><pre class="prompt-preview">${esc(p.prompt)}</pre></details><p></p><button class="secondary" data-action="close">Done</button>`);
 }catch(error){toast(error.message);}
}
function maybeGenerateSettingBackground(previousPlace=''){
 if(!imageMode||!story.facts.place||story.facts.place===previousPlace||backgroundState?.status==='ready'||backgroundState?.status==='generating')return;
 if(imageAllowance&&Number.isFinite(imageAllowance.remainingCalls)&&imageAllowance.remainingCalls<1){dialog('<h2>Background generation is unavailable</h2><p>The approved image-test calls have been used. Your story can continue with the sketch background.</p>');return;}
 setTimeout(()=>generateCurrentBackground(true),0);
}
async function generateCurrentBackground(automatic=false){
 if(!imageMode){toast('Turn Image AI on first.');return;}
 if(!story.facts.place){toast('Confirm the story setting first.');return;}
 closeDialog();backgroundState={sceneId:backgroundState?.sceneId||'setting-pending',assetId:'',revision:backgroundState?.revision||0,status:'generating',cameraMode:'ground-view'};busy='Painting your story background…';render();
 try{
  const data=await generateImageBackground({requestId:crypto.randomUUID(),usageSessionId,adultRoleplay:true,allowPaid:true,facts:story.facts,cameraMode:'auto',trigger:story.facts.ending?'ending':story.facts.problem?'major-event':'setting-confirmed'});
  backgroundState={sceneId:data.sceneId,assetId:data.assetId,revision:(backgroundState?.revision||0)+1,status:'ready',cameraMode:data.cameraMode};
  imageAllowance=data.allowance||imageAllowance;log('image-generated');toast('The new background is ready on the TV.');
 }catch(error){backgroundState={...backgroundState,status:'failed'};log('image-failed');dialog(`<h2>Background wasn’t created</h2><p>${esc(error.message)}</p><p>${automatic?'This happened automatically when the setting was confirmed.':'The manual background request failed.'} Your story is still safe and can continue.</p>`);}
 finally{busy='';render();}
}
async function prepare(){const el=$('#prepareStatus');if(el)el.textContent='Getting listening ready on this device…';try{await warmupVoice();voiceReady=true;if($('#prepareStatus'))$('#prepareStatus').textContent='Ready. Try a short answer before handing over the iPad.';}catch{if($('#prepareStatus'))$('#prepareStatus').textContent='Listening could not start here. Enable the typing fallback or enter the child’s words.';}}
function downloadFile(content,name,type){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}
function downloadStory(){downloadFile(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My Story</title><style>body{font:22px/1.5 Arial;max-width:800px;margin:40px auto;padding:24px}img{max-width:300px;max-height:300px}section{border-top:1px solid #ddd;padding:20px 0}p{white-space:pre-wrap}</style><h1>${esc(story.name?story.name+'’s':'My')} Story</h1><img src="${character}" alt="My character">${storyPages(story).map(p=>`<section><h2>${esc(p.title)}</h2><p>${esc(p.text)}</p></section>`).join('')}${story.facts.addition?`<section><h2>One more thing</h2><p>${esc(story.facts.addition)}</p></section>`:''}</html>`,'my-story.html','text/html');}
document.addEventListener('click',async e=>{
 const candidate=e.target.closest('[data-candidate]');if(candidate){chooseCandidate(Number(candidate.dataset.candidate));return;}
 const color=e.target.closest('[data-color]');if(color){drawColor=color.dataset.color;eraser=false;document.querySelectorAll('.crayon-tool').forEach(button=>button.setAttribute('aria-pressed',String(button===color)));document.querySelector('.drawing-eraser')?.setAttribute('aria-pressed','false');return;}
 const revise=e.target.closest('[data-revise]');if(revise){revisionKey=revise.dataset.revise;story.key=revisionKey;if(aiMode)aiPrompt=PROMPTS[revisionKey][0];closeDialog();pending='';screen='conversation';render();speakCurrent();return;}
 const action=e.target.closest('[data-action]')?.dataset.action;if(!action)return;
 switch(action){
 case 'close':closeDialog();if(screen==='capture')openLiveCamera();break;
 case 'end-pair':if(pair){await pair.end();location.href='/';}break;
 case 'reset':reset();break;
 case 'start-over':reset(true);break;
 case 'ai-setup':setupAi();break;
 case 'paired-ai-setup':await setupPairedAi();break;
 case 'image-plan':await showImagePlan();break;
 case 'image-generate':await generateCurrentBackground();break;
 case 'ai-retry':if(pending)aiFollow(pending,'answer');else aiFollow('','unsure');break;
 case 'begin':begin();break;
 case 'intro-next':if(introStep===0){introStep=1;render();speak('Take a photo of a toy or an object.');}else{screen='capture';render();}break;
 case 'back-intro':stopCamera();clearScan();screen='intro';introStep=1;render();break;
 case 'scan-objects':await scanObjects();break;
 case 'scan-again':clearScan();cameraError='';render();break;
 case 'snap':await snap();break;
 case 'choose-photo':$('#photoInput').click();break;
 case 'device-camera':stopCamera();$('#cameraInput').click();break;
 case 'retake':photoEpoch++;character='';photoSource=null;photoMask=null;clearScan();screen='capture';render();break;
 case 'adjust-cutout':photoAdjust=!photoAdjust;renderConfirm();break;
 case 'mask-erase':photoTool='erase';break;
 case 'mask-restore':photoTool='restore';break;
 case 'mask-tap':photoTool='select';toast('Tap the middle of your object.');break;
 case 'confirm-character':confirmCharacter();break;
 case 'object-yes':confirmedObject={label:objectGuess.primaryLabel,features:objectGuess.visibleFeatures||[],confirmedByChild:true,source:'vision'};goToName();break;
 case 'object-correct':correctObject();break;
 case 'finish-drawing':await finishDrawing();break;
 case 'eraser':eraser=true;document.querySelector('.drawing-eraser')?.setAttribute('aria-pressed','true');document.querySelectorAll('.crayon-tool').forEach(button=>button.setAttribute('aria-pressed','false'));break;
 case 'undo-draw':if(drawUndo.length){drawRedo.push(inkCanvas.getContext('2d').getImageData(0,0,1024,640));inkCanvas.getContext('2d').putImageData(drawUndo.pop(),0,0);drawCount=Math.max(0,drawCount-1);renderDrawing();}break;
 case 'redo-draw':if(drawRedo.length){drawUndo.push(inkCanvas.getContext('2d').getImageData(0,0,1024,640));inkCanvas.getContext('2d').putImageData(drawRedo.pop(),0,0);drawCount++;renderDrawing();}break;
 case 'skip-name':saveName('');break;
 case 'start-story':if(aiMode&&aiQueued){story.worldDone=true;aiPrompt=aiQueued.question;story.key=aiQueued.focus;story.count++;aiQueued=null;screen='conversation';}else screen=startStory(story);render();speakCurrent();break;
 case 'talk':await toggleTalk();break;
 case 'cancel-listening':cancelVoice();render();break;
 case 'hear':speakCurrent();break;
 case 'unsure':unsure();break;
 case 'type':typeAnswer();break;
 case 'keep-answer':await keepAnswer();break;
 case 'say-again':pending='';render();break;
 case 'sample-answer':receive(reviewPending?'Nothing else.':DEMO[story.key]||'Everyone is happy.');break;
 case 'boundary-retry':closeDialog();if(reviewPending||revisionKey){render();break;}unsure();break;
 case 'story-ready':reviewPending=false;screen='ready';render();break;
 case 'add-more':reviewPending=true;story.worldDone=true;screen='conversation';render();speakCurrent();break;
 case 'change-part':changePart();break;
 case 'open-book':bookPage=0;screen='book';render();break;
 case 'book-next':bookPage++;render();break;
 case 'book-back':bookPage--;render();break;
 case 'book-done':screen='ready';render();break;
 case 'review-story':screen='review';render();break;
 case 'pause':pause();break;
 case 'resume':screen=returnScreen;render();if(screen==='conversation')speakCurrent();break;
 case 'finish-now':stopCamera();cancelVoice();closeDialog();screen='review';render();break;
 case 'download':downloadStory();break;
 case 'prepare':prepare();break;
 case 'facilitate':closeDialog();if(screen!=='conversation'){toast('Start the conversation first.');break;}typeAnswer();break;
 case 'demo':reset();demo=true;adultReady=true;screen='intro';introStep=0;render();toast('Sketch demo: choose the object, check its cutout, then name the character.');break;
 case 'download-notes':downloadFile(JSON.stringify({prototype:'Figma sketch playtest',maxQuestions:LIMIT,questionsUsed:story.count,sampleSession:demo,observations:notes,events},null,2),'story-test-notes.json','application/json');break;
 }
});
function pairedGuide(){
 cancelVoice();stopCamera();
 dialog(`<h2>For grown-ups</h2><p class="pair-help">TV code: <strong>${pair.code}</strong>. The TV asks and speaks. The iPad captures every action. Keep the laptop’s TV view open and enable its sound before starting.</p><div class="guide-card"><h3>Question API · ${aiMode?'On':'Off'}</h3><p>${aiMode?'Confirmed fictional answers use the existing OpenAI text-test allowance.':'Off uses the prepared question flow and makes no question API calls.'}</p><button class="secondary" data-action="paired-ai-setup" ${aiMode?'disabled':''}>Turn Question AI on</button><p class="inline-status">${aiAllowance&&Number.isFinite(aiAllowance.reservedUsd)?'App allowance left: $'+Math.max(0,1-aiAllowance.reservedUsd).toFixed(3):'Use the top switch to turn it off without clearing confirmed story facts.'}</p></div><div class="guide-card"><h3>Image API · ${imageMode?'On':'Off'}</h3><p>Preview the exact Soft Pastel Storyworld request for $0. Turning Image AI on requires the separately approved image-call file.</p><button class="secondary" data-action="image-plan" ${story.facts.place?'':'disabled'}>Preview background request</button> ${imageMode?`<button class="primary" data-action="image-generate" ${story.facts.place?'':'disabled'}>Generate background now</button>`:''}<p class="inline-status">${imageAllowance&&Number.isFinite(imageAllowance.remainingCalls)?imageAllowance.remainingCalls+' approved image call(s) left.':'No image calls are enabled in the current server.'}</p></div><button class="secondary" data-action="prepare">Prepare listening</button><p id="prepareStatus" role="status"></p><label class="check-label"><input type="checkbox" id="typingToggle" ${allowTyping?'checked':''}>Show “Type instead”</label><p></p><button class="secondary" data-action="demo">Start sketch demo with sample answers</button><p>Uses the fictional forest-village story and sketch object. Try the actual camera through the regular Start button.</p><button class="quiet" data-action="finish-now">Finish for now</button><p></p><p class="pair-help">The cutout and confirmed words are shared with the paired TV through a temporary session. Original photos and recordings stay on this iPad. End the session to delete it, or it expires after one hour.</p><button class="secondary" data-action="end-pair">End session and delete shared story</button>`);
 $('#typingToggle').onchange=e=>{allowTyping=e.target.checked;if(screen==='conversation')render();};
}
function pairSnapshot(){
 if(character&&character!==pairImageSource&&!(photoError&&['confirm','photo-busy'].includes(screen))){
  const source=character;pairImageSource=source;
  imageFrom(source).then(img=>{if(character!==source)return;const c=document.createElement('canvas'),scale=Math.min(1,384/img.naturalWidth,384/img.naturalHeight);c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));c.getContext('2d').drawImage(img,0,0,c.width,c.height);pairImage=c.toDataURL('image/webp',.8);pair.sync();}).catch(()=>{});
 }
 if(!character){pairImage='';pairImageSource='';}
 return {screen,introStep,demo,character:pairImage,story:JSON.parse(JSON.stringify(story)),prompt:reviewPending?'Is there anything you’d like to change?':currentPrompt(),pending:pending?'Checking your words':'',listening,busy,feedback:pairFeedback,speech:pair.speech,bookPage,reviewPending,revisionKey,returnScreen,questionAi:aiMode,objectAi:objectMode,imageAi:imageMode,voiceAi:voiceMode,usageSessionId,background:backgroundState||(imagePlan?{sceneId:imagePlan.scene.scene_id,assetId:'',revision:0,status:'planned',cameraMode:imagePlan.scene.composition.camera_mode}:null)};
}
if(pair){
 const saved=pair.initialState;
 if(saved){story={...freshStory(),...saved.story};character=saved.character;pairImage=character;pairImageSource=character;demo=saved.demo;introStep=saved.introStep;screen=saved.screen==='photo-busy'?'capture':saved.screen;pending='';bookPage=saved.bookPage;reviewPending=saved.reviewPending||false;revisionKey=saved.revisionKey||'';returnScreen=saved.returnScreen||'conversation';}
 adultReady=true;allowTyping=true;
 pair.setSnapshotSource(pairSnapshot);
 pair.onConnectionLost=()=>{if(listening||busy){cancelVoice();render();}};
 if(!saved||saved.screen==='welcome')setTimeout(showInitialAiSetup,0);
}
const designPreview=new URLSearchParams(location.search).get('preview');
if(!pair&&['name','draw','conversation','book'].includes(designPreview)){
 const sample=freshStory();story={...sample,name:'Squishy',drawn:true,worldDone:true,key:'character',facts:{...sample.facts,character:'playful, kind, and has a superpower',ability:'flies to help people',place:'a small village in the forest',goal:'save villagers in danger',problem:'a cooking fire spreads through the village',action:'flies through the sky and carries people to safety',reason:'everyone needs help getting away from the fire',consequence:'everyone is safe',ending:'the villagers are happy and celebrate together'}};
 character=asset('b1a02.svg');demo=true;adultReady=true;allowTyping=true;aiPrompt='What is Squishy like?';bookPage=0;screen=designPreview;
}
window.addEventListener('pagehide',()=>{stopCamera();cancelVoice();pair?.close();});
render();
