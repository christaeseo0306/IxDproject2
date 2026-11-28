import { QUESTIONS, KEYS, MAX_QUESTIONS, newSession, record, presentQuestion, advance, nextUnanswered, rephrase, currentQuestion, screenInput, elapsedSeconds, storySections } from './engine.js';
import { segmentObject, composite, trimmed, releaseSegmenter } from './cutout.js';
import {warmupVoice, transcribeAudio, VoiceRecorder} from './voice.js';

const $ = selector => document.querySelector(selector);
const main = $('#main');
const modal = $('#modal');
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = (name, cls = '') => {
  const paths = {
    camera: '<path d="M9 5 7 8H3v12h26V8h-4l-2-3Z"/><circle cx="16" cy="14" r="5"/>',
    mic: '<rect x="11" y="3" width="10" height="17" rx="5"/><path d="M6 14v2a10 10 0 0 0 20 0v-2M16 26v4M10 30h12"/>',
    sparkle: '<path d="m16 3 3.4 9.6L29 16l-9.6 3.4L16 29l-3.4-9.6L3 16l9.6-3.4Z"/>',
    toy: '<path d="M9 10C2 8 3 2 8 3c4 0 5 4 4 5m8 0c-1-5 7-7 8-2 1 3-1 5-4 5M8 11c3-5 13-5 17 1 3 7-1 12-9 12S4 18 8 11Z"/><path d="M11 23c-3 4-3 13 0 15h11c3-4 1-12-2-15M9 26c-8-3-8 6-2 6m18-6c8-3 8 6 2 6"/><circle cx="12" cy="15" r=".6"/><circle cx="21" cy="15" r=".6"/><path d="m14 19 2 2 2-2m-8 19-4 2m16-2 5 2"/>',
    book: '<path d="M16 7C11 3 5 4 2 5v22c6-2 10-1 14 2 4-3 8-4 14-2V5c-5-2-10-1-14 2Zm0 0v22"/>',
  };
  return `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 ${name === 'toy' ? '44' : '32'}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.sparkle}</svg>`;
};
let session = newSession();
let source = null, mask = null, photoURL = '', characterURL = '', photoBusy = false;
let photoView = 'original', photoTool = 'select', brushSize = 40, photoStatus = '', strokes = [], undoMasks = [];
let cameraStream = null, cameraFallback = false, toastTimer, boundaryKind = '', boundaryReturn = 'conversation', savedScreen = '';
let characterPosition = {x:50,y:0}, characterScale = 1, editing = false, operatorIndex = 0;
let adultReady=false, voiceReady=false, voiceBusy=false, pendingWords='', voiceEpoch=0, photoAdjust=false, revisionReturn=null;
const recorder=new VoiceRecorder();
const PROTOCOL_URL = 'https://docs.google.com/document/d/1bzhhLolNQQt6K0mO5NFcDjrjrfR_BsCAVCvmf5kRLx8';

function toast(message) { $('#toast').textContent = message; $('#toast').classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 4500); }
function showDialog(html) { stopCamera(); $('#modalContent').innerHTML = html; if (!modal.open) modal.showModal(); }
function closeDialog() { stopCamera(); modal.close(); }
function stopCamera() { if(cameraStream) cameraStream.getTracks().forEach(t => t.stop()); cameraStream = null; }
$('#closeModal').onclick = closeDialog;
modal.addEventListener('cancel', stopCamera);
modal.addEventListener('close', stopCamera);
$('#guideButton').onclick = guide;
$('#homeButton').onclick = () => {
  if(session.screen === 'welcome') return;
  showDialog('<h2>Start over?</h2><p>This clears this session’s photo and story from this page. Download anything you want to keep first.</p><div class="button-row"><button class="danger" data-action="reset">Clear this session</button></div>');
};

function guide() {
  cancelVoice();
  showDialog(`<p class="eyebrow">For grown-ups</p><h2>A small story, made by the child.</h2><p>Stay nearby for this five-minute English playtest. The child can photograph an object, talk directly, confirm their words, and see their own story.</p><div class="guide-card"><h3>How this version works</h3><p>Speech recognition and photo cutouts run on this device. The question sequence is prepared, with one neutral rephrase and up to eight questions. This is a voice prototype, not a generative AI conversation. No child voice or photo is uploaded; a refresh clears the story.</p></div><div class="guide-card"><h3>Before handing over the iPad</h3><p>Prepare the listening model once, check the microphone, and try a short answer. Its first download can take a moment. Speech accuracy and speed depend on the device. A grown-up can correct misheard words or facilitate if needed.</p><button class="secondary small" data-action="prepare-voice">${voiceReady?'Listening is ready':'Prepare listening'}</button><p id="voiceSetupStatus" class="inline-status"></p></div><details><summary>Test notes and controls</summary><p>Keep all story ideas child-authored. Mild cartoon conflict is allowed. Graphic violence, sexual content, hate, dangerous instructions, and toilet-humor plots are excluded. Word screening is only an aid; it can miss context. Stay nearby and pause for real distress.</p>${characterURL?'<button class="secondary small" data-action="facilitator">Facilitator controls</button>':''}<label class="field">Observations<textarea id="guideNotes" maxlength="3000">${escape(session.notes||'')}</textarea></label><p></p><button class="quiet small" data-action="download-notes">Download test notes</button><hr><label class="field">Test an English audio file on this device<input id="audioTest" type="file" accept="audio/*"></label><p id="audioTestResult" class="inline-status" role="status"></p></details><p><a href="${PROTOCOL_URL}" target="_blank" rel="noopener">Conversation Principles</a> · <a href="THIRD_PARTY_NOTICES.txt" target="_blank" rel="noopener">Library notices</a></p>`);
  if($('#guideNotes'))$('#guideNotes').oninput=e=>session.notes=e.target.value;
  if($('#audioTest'))$('#audioTest').onchange=async e=>{const file=e.target.files[0];if(!file)return;$('#audioTestResult').textContent='Listening to the test file…';try{const words=await transcribeAudio(file);if($('#audioTestResult'))$('#audioTestResult').textContent=words||'No clear speech was heard.';}catch(error){if($('#audioTestResult'))$('#audioTestResult').textContent=error.message;}};
}
async function prepareVoice(){
 if($('#voiceSetupStatus'))$('#voiceSetupStatus').textContent='Getting listening ready on this device…';
 try{await warmupVoice();voiceReady=true;if($('#voiceSetupStatus'))$('#voiceSetupStatus').textContent='Ready. The child can use the talk button.';toast('Listening is ready.');}
 catch(error){if($('#voiceSetupStatus'))$('#voiceSetupStatus').textContent='Listening could not start here. You can still use facilitator controls.';}
}

function render() {
  document.querySelector('.operator-launch')?.remove();
  $('#toast').classList.remove('visible');
  switch(session.screen) {
    case 'welcome': renderWelcome(); break;
    case 'photo': renderPhoto(); break;
    case 'conversation': renderConversation(); break;
    case 'world-ready': renderWorldReady(); break;
    case 'preview': renderPreview(); break;
    case 'paused': case 'adult-help': renderPause(); break;
  }
  window.scrollTo({top:0,behavior:'instant'});
}
function renderWelcome() {
  main.innerHTML=`<section class="kid-welcome"><div class="welcome-sticker" aria-hidden="true">${icon('toy')}</div><p class="eyebrow">A little story, made by you</p><h1>Your toy has a story.<br><span>What will it be?</span></h1><button class="primary kid-start" data-action="begin">Make a story</button><p class="welcome-footnote">Bring one toy or a little object.</p></section>`;
}
function begin() {
  if(adultReady){session.screen='photo';render();return;}
  showDialog(`<p class="eyebrow">One quick setup for a grown-up</p><h2>Get ready, then hand over the iPad.</h2><p>The child will talk directly to the site. Their voice and photo are processed on this device. The conversation uses prepared questions.</p><label class="check-label"><input id="readyCheck" type="checkbox">I’ll stay nearby and help if the child needs me.</label><p></p><button class="primary wide" id="confirmBegin" disabled>Get ready to listen</button><p class="inline-status" id="beginStatus" role="status"></p>`);
  $('#readyCheck').onchange=e=>$('#confirmBegin').disabled=!e.target.checked;
  $('#confirmBegin').onclick=async()=>{
    $('#confirmBegin').disabled=true;$('#beginStatus').textContent='Getting listening ready on this device. First time only…';
    try{await warmupVoice();voiceReady=true;adultReady=true;closeDialog();session.screen='photo';render();}
    catch{adultReady=true;$('#beginStatus').textContent='Listening could not start on this browser. A grown-up can facilitate using the hidden controls.';$('#confirmBegin').textContent='Continue with grown-up help';$('#confirmBegin').disabled=false;$('#confirmBegin').onclick=()=>{closeDialog();session.screen='photo';render();};}
  };
}

function renderPhoto() {
  main.innerHTML=`<section class="kid-capture"><p class="eyebrow">Meet your character</p><h1>${mask?'Is this your character?':'Bring your toy into the story.'}</h1><div class="photo-area ${source&&photoView==='cutout'?'checker':''}" id="photoArea">${source?'<canvas id="editor" aria-label="Tap your toy to select it."></canvas>':`<div class="photo-empty">${icon('camera')}<p>Put one toy in the middle of the picture.</p></div>`}</div><div class="capture-actions">${source&&mask?'<button class="primary" data-action="use-character">Yes, that’s my character!</button><button class="quiet" data-action="camera">Try again</button>':'<button class="primary" data-action="camera">Take a photo</button><button class="quiet" data-action="pick-photo">Choose a photo</button>'}</div><p class="help-line" id="photoStatus" role="status">${escape(photoStatus||'One toy, a plain background, and a little light.')}</p>${source?`<button class="listen-button" data-action="adjust-photo">${photoAdjust?'Done adjusting':'Adjust cutout'}</button>`:''}${source&&photoAdjust?`<div class="photo-toolbar" role="group" aria-label="Photo tools"><button class="quiet small" data-tool="select" aria-pressed="${photoTool==='select'}">Tap object</button><button class="quiet small" data-tool="erase" aria-pressed="${photoTool==='erase'}">Erase</button><button class="quiet small" data-tool="restore" aria-pressed="${photoTool==='restore'}">Restore</button><button class="quiet small" data-action="undo-mask" ${undoMasks.length?'':'disabled'}>Undo</button><button class="quiet small" data-action="center-cutout">Try cutout again</button><button class="quiet small" data-action="toggle-photo">${photoView==='cutout'?'See original':'See cutout'}</button></div><label class="field brush-field">Brush size<input id="brushSize" type="range" min="10" max="100" value="${brushSize}"></label>`:''}</section>`;
  if(source){drawEditor();bindEditor();if($('#brushSize'))$('#brushSize').oninput=e=>brushSize=Number(e.target.value);}
}

function setPhotoStatus(message) { photoStatus = message; if($('#photoStatus')) $('#photoStatus').textContent = message; }
async function loadPhoto(file) {
  if(!file) return;
  if(file.size > 25*1024*1024) { toast('Choose a photo smaller than 25 MB.'); return; }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image(); image.src = url; await image.decode();
    const scale = Math.min(1,960/Math.max(image.naturalWidth,image.naturalHeight));
    source = document.createElement('canvas'); source.width = Math.max(1,Math.round(image.naturalWidth*scale)); source.height = Math.max(1,Math.round(image.naturalHeight*scale));
    source.getContext('2d').drawImage(image,0,0,source.width,source.height);
    mask = null; characterURL = ''; photoURL = source.toDataURL('image/png'); strokes = []; undoMasks = []; photoView = 'original'; photoTool = 'select'; photoStatus = 'Tap the middle of the object you want to bring into the story.';
    session.screen = 'photo'; photoAdjust=false;closeDialog();render();await selectObject(.5,.5);
  } catch { toast('This photo could not be opened. Try a JPEG, PNG, or a new camera photo.'); }
  finally { URL.revokeObjectURL(url); $('#photoInput').value = ''; $('#cameraInput').value = ''; }
}
$('#photoInput').onchange = e => loadPhoto(e.target.files[0]);
$('#cameraInput').onchange = e => loadPhoto(e.target.files[0]);
async function openCamera() {
  if(!navigator.mediaDevices?.getUserMedia) { $('#cameraInput').click(); return; }
  showDialog(`<h2>Bring your object into the frame.</h2><video id="cameraVideo" class="camera-video" autoplay muted playsinline></video><p id="cameraStatus" class="inline-status">Opening camera…</p><div class="camera-controls"><button id="snapPhoto" class="primary" disabled>Take photo</button><button class="secondary" data-action="native-camera">Use device camera</button></div>`);
  try {
    const stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:960}},audio:false});
    if(!modal.open || !$('#cameraVideo')) {stream.getTracks().forEach(t=>t.stop());return;}
    cameraStream = stream; const video=$('#cameraVideo'); video.srcObject=stream; await video.play();
    $('#cameraStatus').textContent='Only the object, please. Leave faces and personal information out.'; $('#snapPhoto').disabled=false;
    $('#snapPhoto').onclick=()=>{
      if(!video.videoWidth)return;
      const photo=document.createElement('canvas'); photo.width=video.videoWidth;photo.height=video.videoHeight;photo.getContext('2d').drawImage(video,0,0);
      photo.toBlob(blob=>loadPhoto(new File([blob],'object.png',{type:'image/png'})),'image/png');
    };
  } catch { stopCamera(); if($('#cameraStatus')) $('#cameraStatus').textContent='Camera access is unavailable. Use the device camera or choose an existing photo.'; }
}
function fullMask() { const c=document.createElement('canvas');c.width=source.width;c.height=source.height;c.getContext('2d').fillStyle='#fff';c.getContext('2d').fillRect(0,0,c.width,c.height);return c; }
function snapshotMask() { if(mask){undoMasks.push(mask.getContext('2d').getImageData(0,0,mask.width,mask.height));if(undoMasks.length>5)undoMasks.shift();} }
function drawEditor() {
  const canvas=$('#editor'); if(!canvas||!source)return;
  canvas.width=source.width;canvas.height=source.height;const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(photoView==='cutout'&&mask?composite(source,mask):source,0,0);
}
async function selectObject(x,y) {
  if(photoBusy||!source)return;photoBusy=true;
  const cover=document.createElement('div');cover.className='busy-cover';cover.innerHTML='<div><div class="spinner"></div><h3>Finding your character…</h3><p>Processing on this device. Your photo is not uploaded.</p></div>';$('#photoArea')?.append(cover);
  document.querySelectorAll('.capture-actions button,.photo-toolbar button').forEach(b=>b.disabled=true);
  await new Promise(resolve=>setTimeout(resolve,100));
  try {
    const newStrokes=[{brushMode:1,point:[{x,y}],isCompleted:true}];
    const next=await segmentObject(source,newStrokes);snapshotMask();mask=next;strokes=newStrokes;photoView='cutout';photoTool='erase';
    const out=trimmed(composite(source,mask));
    if(out.width<8||out.height<8)throw new Error('Try tapping a different part of your object.');
    setPhotoStatus('Your toy is ready to join the story.');
  } catch(error) {photoAdjust=true;setPhotoStatus('Tap the middle of your toy, or ask your grown-up to help with the cutout.'); console.warn('On-device cutout unavailable:',error?.message); }
  finally {photoBusy=false;renderPhoto();}
}
function bindEditor() {
  const canvas=$('#editor');let drawing=false,last=null;
  const point=e=>{const b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)*canvas.width/b.width,y:(e.clientY-b.top)*canvas.height/b.height};};
  function stroke(p) {
    if(!mask)mask=fullMask(); const ctx=mask.getContext('2d');ctx.globalCompositeOperation=photoTool==='erase'?'destination-out':'source-over';ctx.strokeStyle='#fff';ctx.fillStyle='#fff';ctx.lineWidth=brushSize;ctx.lineCap='round';ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo((last||p).x,(last||p).y);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,brushSize/2,0,Math.PI*2);ctx.fill();ctx.globalCompositeOperation='source-over';last=p;drawEditor();
  }
  canvas.onpointerdown=e=>{
    if(photoBusy||(!photoAdjust&&mask))return;e.preventDefault();const p=point(e);
    if(photoTool==='select'){selectObject(Math.max(0,Math.min(1,p.x/canvas.width)),Math.max(0,Math.min(1,p.y/canvas.height)));return;}
    if(!mask)mask=fullMask();snapshotMask();drawing=true;last=p;photoView='cutout';$('#photoArea').classList.add('checker');canvas.setPointerCapture(e.pointerId);stroke(p);
  };
  canvas.onpointermove=e=>{if(drawing){e.preventDefault();stroke(point(e));}};
  const end=()=>{if(drawing){drawing=false;last=null;renderPhoto();}};canvas.onpointerup=end;canvas.onpointercancel=end;
}
function useCharacter() {
  try {
    if(!mask)return;
    const image=composite(source,mask);const alpha=image.getContext('2d').getImageData(0,0,image.width,image.height).data;
    let transparent=0;for(let i=3;i<alpha.length;i+=4)if(alpha[i]<128)transparent++;
    if(transparent/(image.width*image.height)<.01){toast('Remove some background first. Tap your object or use Erase.');return;}
    characterURL=trimmed(image).toDataURL('image/png');photoURL='';source=null;mask=null;undoMasks=[];strokes=[];releaseSegmenter();
    session.startedAt=Date.now();record(session,'character-ready');presentQuestion(session,0);render();speakPrompt();
  }catch(error){toast(error.message);}
}

function renderWorld(title='Your world, taking shape') {
  const s=session;const recent=s.facts.ending||s.facts.consequence||s.facts.reason||s.facts.action||'';
  return `<section class="world-canvas" aria-label="Your visual story canvas"><div class="canvas-grid" aria-hidden="true"></div><span class="scene-title">${escape(title)}</span>${s.facts.place?`<div class="world-place">${escape(s.facts.place)}</div>`:''}<div class="stage-ground" aria-hidden="true"></div>${s.facts.goal?`<div class="floating-note left">${escape(s.facts.goal)}</div>`:''}${s.facts.problem?`<div class="floating-note right">${escape(s.facts.problem)}</div>`:''}<div class="character" id="character" style="left:${characterPosition.x}%;bottom:${112+characterPosition.y}px;width:${240*characterScale}px;height:${260*characterScale}px" role="img" aria-label="Your photographed character. Drag to move."><img src="${characterURL}" alt="Your object as a story character" draggable="false"></div><div class="name-tag">${escape(s.name||'Your character')}</div><div class="scene-fact">${escape(recent||'Every idea here comes from you.')}</div></section>`;
}
function phaseTabs() { const world=session.index<3&&!session.gatePassed;return `<div class="phase-tabs"><span class="phase-tab ${world?'active':''}">1. Build the world</span><span class="phase-tab ${world?'':'active'}">2. Create the story</span></div>`; }
function renderConversation() {
  const prompt=currentQuestion(session);
  main.innerHTML=`<div class="session-top">${phaseTabs()}<button class="quiet small" data-action="pause">Pause</button></div><div class="workbench child-workbench">${renderWorld()}<aside class="question-panel child-question"><div class="companion-icon">${icon('sparkle')}</div><p class="eyebrow">${session.index<3?'Your world':'Your story'}</p><h2 id="questionText" aria-live="polite">${escape(prompt)}</h2><button class="listen-button" data-action="listen">Hear again</button>${voiceBusy?'<div class="voice-wait" role="status"><div class="spinner"></div><p>One moment…</p></div>':pendingWords?`<div class="heard-words"><small>Your words</small><p>${escape(pendingWords)}</p></div><div class="confirm-words"><button class="primary wide" data-action="keep-words">Keep it</button><button class="quiet wide" data-action="say-again">Say it again</button></div>`:`<button class="speak-button ${session.listening?'listening':''}" data-action="talk" aria-label="${session.listening?'Done talking':'Tap to talk'}">${icon('mic')}</button><p class="speak-label">${session.listening?'I’m listening. Tap when you’re done.':'Tap to talk'}</p><button class="unsure-button" data-action="child-unsure">I don’t know yet</button>`}</aside></div>`;
  bindCharacter();
}
function cancelVoice(){voiceEpoch++;recorder.cancel();session.listening=false;voiceBusy=false;}
async function toggleVoice(){
  if(voiceBusy)return;
  if(session.listening){
    const epoch=voiceEpoch;session.listening=false;voiceBusy=true;render();
    try{const blob=await recorder.stop();const words=(await transcribeAudio(blob)).trim();if(epoch!==voiceEpoch||session.screen!=='conversation')return;voiceBusy=false;receiveWords(words);}
    catch{if(epoch!==voiceEpoch)return;voiceBusy=false;render();toast('I couldn’t hear that clearly. Try again, or ask your grown-up.');}
    return;
  }
  const startEpoch=voiceEpoch;window.speechSynthesis?.cancel();voiceBusy=true;render();
  try{if(!voiceReady){await warmupVoice();voiceReady=true;}if(startEpoch!==voiceEpoch||session.screen!=='conversation')return;await recorder.start();if(startEpoch!==voiceEpoch||session.screen!=='conversation'){recorder.cancel();return;}session.listening=true;voiceBusy=false;record(session,'talk-ready');render();recorder.timer=setTimeout(()=>{if(session.listening)toggleVoice();},20000);}
  catch{recorder.cancel();voiceBusy=false;session.listening=false;render();toast('Ask your grown-up to allow the microphone or help you continue.');}
}
function receiveWords(words){
  if(!words||/^\s*(\[.*\]|thank you for watching[.!]?|you[.!]?)\s*$/i.test(words)){render();toast('I didn’t catch that. Let’s try again.');return;}
  if(/^(i (don.t|do not) know|not sure|i.m not sure|skip)([.!?]|\s|$)/i.test(words)){childUnsure();return;}
  if(/^(stop|take a break|i want to stop|i need a break)[.!]?$/i.test(words)){pause();return;}
  const route=screenInput(words);
  if(route!=='review'){record(session,'screening',{route});childBoundary(route);return;}
  pendingWords=words.slice(0,260);render();
}
function keepWords(){
  if(!pendingWords)return;
  const key=QUESTIONS[session.index].key;
  session.facts[key]=pendingWords;session.lastWords=pendingWords;pendingWords='';record(session,revisionReturn?'revision':'answer',{key});
  if(revisionReturn){session.index=revisionReturn.index;session.screen=revisionReturn.screen;revisionReturn=null;session.revisions++;}
  else advance(session);
  render();if(session.screen==='conversation')speakPrompt();
}
function childUnsure(){
  cancelVoice();pendingWords='';
  if(revisionReturn){session.index=revisionReturn.index;session.screen=revisionReturn.screen;revisionReturn=null;render();return;}
  if(!rephrase(session)){record(session,'skip',{key:QUESTIONS[session.index].key});advance(session);}
  render();if(session.screen==='conversation')speakPrompt();
}
function childBoundary(route){
  cancelVoice();pendingWords='';
  if(route==='adult-help'){pause(true);return;}
  if(route==='break'){pause();return;}
  showDialog(`<h2>Let’s leave that part out.</h2><p>${route==='personal'?'We don’t need real addresses or private details for our story.':'You can change that part in your own way.'}</p><div class="transition-actions"><button class="primary" data-action="child-boundary-retry">Try again</button><button class="quiet" data-action="pause">Take a break</button></div>`);
}

function bindCharacter() {
  const c=$('#character');if(!c)return;let origin;
  c.onpointerdown=e=>{origin={x:e.clientX,y:e.clientY,px:characterPosition.x,py:characterPosition.y};c.setPointerCapture(e.pointerId);};
  c.onpointermove=e=>{if(!origin)return;const bounds=c.parentElement.getBoundingClientRect();characterPosition.x=Math.min(82,Math.max(18,origin.px+(e.clientX-origin.x)/bounds.width*100));characterPosition.y=Math.min(bounds.height-340,Math.max(-30,origin.py-(e.clientY-origin.y)));c.style.left=characterPosition.x+'%';c.style.bottom=(112+characterPosition.y)+'px';};
  c.onpointerup=e=>{if(!origin)return;if(Math.abs(e.clientX-origin.x)+Math.abs(e.clientY-origin.y)<8){c.classList.remove('wave');void c.offsetWidth;c.classList.add('wave');}origin=null;};c.onpointercancel=()=>origin=null;
}
function addOperatorButton() {}
function localVoice() {return window.speechSynthesis?.getVoices().find(v=>v.localService&&/^en[-_]/i.test(v.lang))||window.speechSynthesis?.getVoices().find(v=>/^en[-_]/i.test(v.lang));}
function speakPrompt() {
  if(!window.speechSynthesis||!localVoice())return;
  speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(currentQuestion(session));utterance.voice=localVoice();utterance.rate=.85;utterance.pitch=1.05;speechSynthesis.speak(utterance);
}

function renderWorldReady() {
  main.innerHTML=`<section class="transition child-transition"><p class="eyebrow">You built a world</p><h1>Ready for an adventure?</h1>${renderWorld('Your world')}<button class="primary" data-action="start-story">Make the story</button></section>`;bindCharacter();
}

function operator(editMode=false, index=session.index) {
  editing=editMode;operatorIndex=index;const q=QUESTIONS[index];const retryUsed=!!session.retries[q.key];
  const nextLabel=session.index===7?'Review the story':session.index===2&&!session.gatePassed?'Review our world':'Record and continue';
  showDialog(`<p class="eyebrow">Grown-up controls</p><h2>${editMode?'Review the child’s ideas':q.label}</h2><p class="muted">${editMode?'Change only what the child wants to change.':'Listen first. Type their words without improving or completing their idea.'}</p><form id="operatorForm" class="operator-form"><label class="field">${editMode?'Current idea': 'What did the child say?'}<textarea id="answer" maxlength="260">${escape(session.facts[q.key])}</textarea></label><label class="field">Character name, if the child gave one<input id="characterName" maxlength="32" value="${escape(session.name)}" autocomplete="off"></label><details ${editMode?'open':''}><summary>Other details they already told us</summary><p class="muted">Record multiple details from one answer. Filled questions will be skipped.</p><div class="operator-grid">${QUESTIONS.filter(v=>v.key!==q.key).map(v=>`<label class="field">${escape(v.label)}<textarea data-fact="${v.key}" maxlength="260" rows="2">${escape(session.facts[v.key])}</textarea></label>`).join('')}</div></details><label class="field">Character size<input id="characterScale" type="range" min=".55" max="1.4" step=".05" value="${characterScale}"></label><div class="operator-note">${session.questionCount} of ${MAX_QUESTIONS} questions used, including rephrases. ${elapsedSeconds(session)>=300?'About five minutes have passed. You can finish for now without inventing missing details.':'The child can pause, skip, change their idea, or finish at any time.'}</div><label class="check-label"><input id="reviewCheck" type="checkbox" required>I reviewed these words. They are the child’s idea, appropriate for the story, and contain no personal information.</label><div class="button-row"><button class="primary" type="submit">${editMode?'Save the child’s changes':nextLabel}</button>${!editMode?`<button class="secondary" type="button" data-action="unsure">${retryUsed?'Still unsure — skip':'They’re unsure'}</button><button class="quiet" type="button" data-action="skip">Skip this question</button>`:''}</div><hr><div class="button-row"><button class="quiet small" type="button" data-action="boundary">Story boundary</button><button class="quiet small" type="button" data-action="adult-help">Real distress / adult help</button><button class="quiet small" type="button" data-action="pause">Pause</button><button class="quiet small" type="button" data-action="stop">Finish for now</button></div><p class="operator-hint">This is a manual playtest. The keyword check does not replace your review. Do not enter a child’s real full name, address, school, or contact details.</p></form>`);
  $('#operatorForm').onsubmit=e=>{e.preventDefault();saveAnswer(editMode);};
}
function saveAnswer(editMode) {
  if(!$('#reviewCheck').checked)return;
  const proposed={...session.facts,[QUESTIONS[operatorIndex].key]:$('#answer').value.trim()};
  document.querySelectorAll('[data-fact]').forEach(input=>proposed[input.dataset.fact]=input.value.trim());
  const name=$('#characterName').value.trim();
  const joined=[...Object.values(proposed),name].join(' ');const route=screenInput(joined);
  if(route!=='review'){record(session,'screening', {route});handleBoundary(route);return;}
  const key=QUESTIONS[operatorIndex].key;
  if(!editMode&&!proposed[key]){toast('Record an answer, or use Skip this question.');return;}
  session.facts=proposed;session.name=name;characterScale=Number($('#characterScale').value);session.lastWords=proposed[key]||session.lastWords;
  record(session,editMode?'revision':'answer',{key});if(editMode)session.revisions++;
  closeDialog();if(!editMode)advance(session);render();
}
function skipQuestion() {if(editing){closeDialog();render();return;}record(session,'skip',{key:QUESTIONS[session.index].key});closeDialog();advance(session);render();}
function unsure() {
  if(rephrase(session)){closeDialog();render();toast('Rephrased once. If it’s still difficult, skip.');}
  else skipQuestion();
}
function handleBoundary(kind='boundary') {
  boundaryKind=kind;boundaryReturn=session.screen;closeDialog();
  if(kind==='adult-help'){pause(true);return;}
  if(kind==='break'){pause(false);return;}
  const personal=kind==='personal';
  showDialog(`<p class="eyebrow">A gentle boundary</p><h2>${personal?'Keep personal details out.':'Let’s change that part.'}</h2><div class="guide-card"><p>${personal?'“We don’t need your real address or personal details for this story.”':'“We’re leaving that part out of this story. What would you like to change?”'}</p></div><p>The unreviewed words were not added to the story. Do not supply a replacement idea. If the request continues or the child seems upset, pause.</p><div class="button-row"><button class="primary" data-action="retry-boundary">Let the child change it</button><button class="secondary" data-action="skip">Skip this part</button><button class="quiet" data-action="pause">Take a break</button></div>`);
}
function pause(real=false) {
  if(session.screen==='paused'||session.screen==='adult-help')return;
  cancelVoice();pendingWords='';savedScreen=session.screen;session.pausedAt=Date.now();session.screen=real?'adult-help':'paused';session.listening=false;
  window.speechSynthesis?.cancel();record(session,real?'adult-help':'pause');closeDialog();render();
}
function renderPause() {
  const real=session.screen==='adult-help';main.innerHTML=`<section class="pause-screen"><div class="pause-icon">${real?'♡':'Ⅱ'}</div><p class="eyebrow">${real?'A grown-up can help':'A little pause'}</p><h1>${real?'Thank you for telling me.':'Take your time.'}</h1><p class="muted">${real?'Let’s pause and get a trusted grown-up to help.':'Your story can wait. You can come back or finish for now.'}</p><div class="transition-actions">${real?'': '<button class="primary" data-action="resume">Back to our story</button>'}<button class="secondary" data-action="stop">Finish for now</button></div>${real?'<p class="operator-hint">Grown-up: focus on the child’s immediate safety and a trusted, safe adult. Do not investigate through repeated questions. The app has paused; it has not contacted anyone.</p>':''}</section>`;
}
function resume() {if(session.pausedAt)session.pauseMs+=Date.now()-session.pausedAt;session.pausedAt=null;session.screen=savedScreen||'conversation';record(session,'resume');render();}
function finish() {cancelVoice();pendingWords='';closeDialog();if(session.pausedAt){session.pauseMs+=Date.now()-session.pausedAt;session.pausedAt=null;}session.endedAt??=Date.now();session.screen='preview';record(session,'finish',{endingProvided:!!session.facts.ending});session.listening=false;window.speechSynthesis?.cancel();render();}
function renderPreview() {
  const sections=storySections(session),completed=!!session.facts.ending;
  main.innerHTML=`<section class="transition child-preview"><p class="eyebrow">Made by you</p><h1>${completed?'Your little story.':'Your story so far.'}</h1><div class="story-preview"><div class="story-portrait"><img src="${characterURL}" alt="Your story character"></div><div class="story-pages">${sections.map((section,i)=>`<button class="story-page child-story-page" data-change-part="${[0,3,4,7][i]}" aria-label="Change ${escape(section.title)}"><h3>${escape(section.title)}</h3><p>${escape(section.text||'This part is still open.')}</p><span>Change</span></button>`).join('')}</div></div><div class="preview-actions"><button class="primary" data-action="new-story">Make another story</button><button class="secondary" data-action="download-story">Keep my story</button></div></section>`;
}

function ideas() {showDialog(`<p class="eyebrow">Made by you</p><h2>Our ideas so far.</h2><div class="fact-list">${QUESTIONS.filter(q=>session.facts[q.key]).map(q=>`<div class="fact-row"><strong>${escape(q.label)}</strong><p>${escape(session.facts[q.key])}</p></div>`).join('')||'<p>Your ideas will appear here as we talk.</p>'}</div><p></p><button class="primary" data-action="edit-story">Change an idea</button>`);}
function editStory() {
  showDialog(`<h2>Which idea would you like to change?</h2><p class="muted">Let the child choose. Do not add missing story details yourself.</p><div class="fact-list">${QUESTIONS.map((q,i)=>`<button class="secondary wide" data-edit-key="${i}">${escape(q.label)}</button>`).join('')}</div>`);
}
function download(data,name,type) {const blob=data instanceof Blob?data:new Blob([data],{type});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
function downloadStory() {
  const text=storySections(session).map(section=>`<section><h2>${escape(section.title)}</h2><p>${escape(section.text||'This part is still open.').replace(/\n/g,'<br>')}</p></section>`).join('');
  download(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My little story</title><style>body{font:18px/1.6 system-ui;max-width:800px;margin:40px auto;padding:24px;color:#282940}img{max-width:220px;max-height:280px}section{border-top:1px solid #ddd;padding-top:15px}h2{font-size:20px}</style><h1>My little story</h1><img src="${characterURL}" alt="My object as a story character">${text}</html>`,'my-little-story.html','text/html');
}
function downloadNotes() {
  const out={prototype:'Little Story Lab v0.1, facilitated mode',test:{age:7,language:'English',targetMinutes:5,maxQuestions:8},durationSeconds:elapsedSeconds(session),questions:session.questionCount,rephrases:session.events.filter(e=>e.type==='rephrase').length,phases:{worldReviewed:session.gatePassed,endingProvided:!!session.facts.ending},observations:session.notes||'',events:session.events};
  download(JSON.stringify(out,null,2),'story-playtest-notes.json','application/json');
}
function formatTime(seconds) {return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;}
setInterval(()=>{if($('#sessionClock'))$('#sessionClock').textContent=formatTime(elapsedSeconds(session));},1000);

document.addEventListener('click',event=>{
  const change=event.target.closest('[data-change-part]');if(change){revisionReturn={screen:session.screen,index:session.index};session.index=Number(change.dataset.changePart);session.screen='conversation';pendingWords='';render();speakPrompt();return;}
  const tool=event.target.closest('[data-tool]');if(tool&&!photoBusy){photoTool=tool.dataset.tool;if(photoTool!=='select')photoView='cutout';renderPhoto();return;}
  const edit=event.target.closest('[data-edit-key]');if(edit){operator(true,Number(edit.dataset.editKey));return;}
  const action=event.target.closest('[data-action]')?.dataset.action;if(!action)return;
  switch(action){
    case 'begin':begin();break;case 'guide':guide();break;case 'prepare-voice':prepareVoice();break;case 'facilitator':operator(false);break;
    case 'adjust-photo':photoAdjust=!photoAdjust;renderPhoto();break;
    case 'keep-words':keepWords();break;case 'say-again':pendingWords='';render();break;case 'child-unsure':childUnsure();break;
    case 'child-boundary-retry':closeDialog();if(!revisionReturn&&session.questionCount<MAX_QUESTIONS){session.questionCount++;}else if(!revisionReturn){finish();break;}render();break;
    case 'camera':if(!photoBusy)openCamera();break;
    case 'native-camera':closeDialog();$('#cameraInput').click();break;
    case 'pick-photo':if(!photoBusy)$('#photoInput').click();break;
    case 'center-cutout':selectObject(.5,.5);break;
    case 'toggle-photo':photoView=photoView==='cutout'?'original':'cutout';renderPhoto();break;
    case 'undo-mask':if(undoMasks.length){mask??=fullMask();mask.getContext('2d').putImageData(undoMasks.pop(),0,0);photoView='cutout';renderPhoto();}break;
    case 'reset-mask':if(source){snapshotMask();mask=null;photoTool='select';photoView='original';renderPhoto();}break;
    case 'use-character':useCharacter();break;
    case 'download-cutout':try{if(mask)trimmed(composite(source,mask)).toBlob(blob=>download(blob,'my-character.png','image/png'),'image/png');}catch(e){toast(e.message);}break;
    case 'talk':toggleVoice();break;
    case 'listen':speakPrompt();break;
    case 'ideas':ideas();break;case 'edit-world':operator(true);break;case 'edit-story':editStory();break;
    case 'start-story':session.gatePassed=true;record(session,'phase-change',{phase:'story'});{let n=3;while(n<8&&session.facts[QUESTIONS[n].key])n++;if(n<8)presentQuestion(session,n);else {session.screen='preview';session.endedAt??=Date.now();}}render();if(session.screen==='conversation')speakPrompt();break;
    case 'unsure':unsure();break;case 'skip':skipQuestion();break;
    case 'boundary':record(session,'manual-boundary');handleBoundary();break;
    case 'retry-boundary':record(session,'boundary-rephrase');if(session.questionCount<MAX_QUESTIONS){session.questionCount++;closeDialog();operator(editing,operatorIndex);}else finish();break;
    case 'adult-help':pause(true);break;case 'pause':pause();break;case 'resume':resume();break;
    case 'stop':finish();break;case 'download-story':downloadStory();break;case 'download-notes':downloadNotes();break;
    case 'print':window.print();break;
    case 'new-story':$('#homeButton').click();break;
    case 'reset':cancelVoice();pendingWords='';revisionReturn=null;closeDialog();window.speechSynthesis?.cancel();session=newSession();source=null;mask=null;photoURL='';characterURL='';undoMasks=[];characterPosition={x:50,y:0};characterScale=1;photoStatus='';render();break;
  }
});
render();
