import {newTV,resumePair,escapeHTML as esc,clearPair} from './pair-client.js';
import {SCENES} from './sketch-scenes.js';
import {storyPages} from './lofi-flow.js';
import {requestVoice} from './ai-client.js';

const main=document.querySelector('#tvMain'),connection=document.querySelector('#tvConnection');
let pair,state=null,soundEnabled=false,lastSpeech='',renderKey='',soundUnavailable=false,currentAudio=null,currentAudioUrl='',voiceAbort=null;
const mic='<svg viewBox="0 0 32 40" aria-hidden="true"><rect x="10" y="2" width="12" height="23" rx="6"/><path d="M4 17v3a12 12 0 0 0 24 0v-3M16 32v6M9 38h14"/></svg>';
const instructions={welcome:'Let’s make a story together.',intro:'Take a photo of a toy or an object.',capture:'Take a photo of your character.','photo-busy':'Finding your character…',confirm:'Is this your character?',draw:'Draw on your character.',name:'What is your character’s name?','world-ready':'Your world is ready. Let’s make the story.',review:'Is there anything you’d like to change?',ready:'Your story is ready to see.',paused:'Take your time. Your story can wait.'};
function character(s,extra=''){return s?.character?`<img class="tv-character ${extra}" src="${esc(s.character)}" alt="${esc(s.story?.name||'Your character')}">`:'<span class="tv-default-character"><img src="sketch-assets/97839.svg" alt="Your character"></span>';}
function stage(s){const f=s.story?.facts||{};return f.ending?4:f.action||f.detail?3:f.problem?2:f.place?1:0;}
function previewCaption(s,n){const f=s.story?.facts||{},name=s.story?.name||'Your character';if(n===0)return `${name} is ready!`;if(n===1)return f.place||'';if(n===2)return f.problem||'';if(n===3)return f.detail||f.action||f.reason||'';return f.ending||f.consequence||'';}
function scene(s,forced){
 const n=forced??stage(s),f=s.story?.facts||{};
 if(s.demo&&n>0){const key={1:'19:1943',2:'19:2052',3:'19:2528',4:'19:2592'}[n];return `<div class="tv-scene sketch-scene"><div class="figma-scene-holder"><div class="figma-viewport"><div class="figma-rotated">${SCENES[key].map(l=>`<div class="figma-layer" style="left:${l.x}px;top:${l.y}px;width:${l.w}px;height:${l.h}px"><div style="inset:${l.inset}"><img src="sketch-assets/${l.file}" alt=""></div></div>`).join('')}</div></div></div><span class="tv-sample">Sample scene</span></div>`;}
 const fly=n===3&&/\b(fly|flies|flying|flew)\b/i.test([f.action,f.detail].join(' '));
 const generated=s.background?.status==='ready'&&s.background.assetId?`<img class="tv-generated-background" src="/api/images/assets/${encodeURIComponent(s.background.assetId)}" alt="AI-generated story environment">`:'';
 const previewStatus=n>0&&!generated?`<div class="tv-ai-preview ${s.background?.status==='generating'?'is-generating':''}"><span></span><p>${s.background?.status==='generating'?'AI is painting this scene…':s.imageAi?'The AI scene preview will appear here.':'Turn on Image AI to create the scene preview.'}</p></div>`:'';
 return `<div class="tv-scene tv-illustration ${n>0?'has-world':''}">${generated}${previewStatus}<div class="tv-character-wrap ${fly?'tv-flying':n===4?'tv-celebrate':''}">${character(s)}</div><p class="tv-story-caption">${esc(previewCaption(s,n))}</p></div>`;
}
function fit(){document.querySelectorAll('.figma-viewport').forEach(v=>{const b=v.parentElement.getBoundingClientRect();v.style.transform=`scale(${Math.min(b.width/1194,b.height/578)})`;});}
window.addEventListener('resize',fit);
function soundSetup(){return `<div class="sound-setup"><p>For a grown-up</p><button class="primary" id="enableSound">Enable TV sound</button><span>Then use the iPad for every action.</span></div>`;}
function renderWaiting(){
 main.innerHTML=`<section class="hifi-start hifi-tv-start"><div class="curio-logo" aria-label="Curio"><div class="curio-logo-art"><img src="hifi-assets/curio-logo-a.svg" alt=""><img src="hifi-assets/curio-logo-b.svg" alt=""></div></div><div class="hifi-tv-copy"><h1>Type your code on iPad</h1><div class="hifi-code-display" aria-label="Pairing code ${pair.code.split('').join(' ')}">${pair.code}</div>${!soundEnabled?'<button class="hifi-green-button" id="enableSound">Enable TV sound</button>':'<p class="hifi-sound-ready">TV sound is ready</p>'}</div></section>`;
 bindSound();
}
function renderStory(next){
 state=next;if(!state){renderWaiting();return;}
 const key=JSON.stringify([state.screen,state.introStep,state.prompt,state.story,state.character,state.feedback,state.bookPage,state.voiceAi,state.imageAi,state.background]);
 if(key!==renderKey){
  renderKey=key;
  const s=state,world=!s.story.worldDone,book=s.screen==='book';
  let content;
  const characterReady=!!(s.story?.drawn&&s.story?.facts?.character);
  if(s.feedback)content=`<section class="tv-feedback">${characterReady?`<div class="tv-ack-character">${character(s)}</div>`:''}<h1>${esc(s.feedback.title)}</h1>${s.feedback.text?`<p class="tv-answer">“${esc(s.feedback.text)}”</p>`:''}<p class="tv-helper">${characterReady?'Your words are part of the story.':'Keep going on the iPad.'}</p></section>`;
  else if(book){const pages=storyPages(s.story),page=pages[s.bookPage-1];content=s.bookPage===0?`<section class="tv-book-cover">${character(s)}<p>Made by you</p><h1>${esc(s.story.name?s.story.name+'’s':'My')} Story</h1></section>`:`<section class="tv-book-page">${scene(s,page?.scene??4)}<div><p class="device-label">Page ${s.bookPage} of ${pages.length}</p><h1>${esc(page?.title||'Your story')}</h1><p class="tv-page-words">${esc(page?.text||'')}</p></div></section>`;}
  else if(characterReady)content=`<section class="tv-preview-stage ${s.screen==='paused'?'tv-paused':''}">${scene(s)}</section>`;
  else content=`<section class="tv-before-stage"><p>Keep creating on your iPad</p><h1>${esc(s.screen==='draw'?'Finish drawing your character.':s.screen==='conversation'?'Tell us about your character.':(instructions[s.screen]||'Your character will appear here soon.'))}</h1><div class="tv-response-status" id="tvResponseStatus"></div></section>`;
  main.innerHTML=`${characterReady?'':`<header class="tv-header"><span>little story lab</span><div class="tv-progress" aria-label="Story stage"><span class="${world?'active':''}">Build the world</span><span class="${!world?'active':''}">Make the story</span></div><span class="tv-room">TV · ${pair.code}</span></header>`}${content}${!soundEnabled?soundSetup():''}`;
  bindSound();requestAnimationFrame(fit);
 }
 updateResponseStatus();
 const shouldSilence=s=>s.listening||s.screen==='paused'||s.busy;
 if(shouldSilence(state)){stopSound();pair.reportSound(state.speech?.id||'','ready');}
 else if(state.speech?.id&&state.speech.id!==lastSpeech){lastSpeech=state.speech.id;if(state.speech.text)say(state.speech.text,state.speech.id);else{speechSynthesis?.cancel();pair.reportSound(lastSpeech,'ready');}}
}
function updateResponseStatus(){
 const el=document.querySelector('#tvResponseStatus');if(!el||!state)return;
 const text=state.listening?'I’m listening…':state.busy?'Getting your words…':state.pending?'Check your words on the iPad.':soundUnavailable?'Read the question, or tap Hear again on your iPad.':state.screen==='draw'?'Use your finger to draw on the iPad.':state.screen==='conversation'?'Tap your iPad to answer.':'Continue on your iPad.';
 el.classList.toggle('tv-listening',state.listening);el.innerHTML=`<span class="tv-mic-status">${mic}</span><p>${esc(text)}</p>`;
}
function bindSound(){const b=document.querySelector('#enableSound');if(b)b.onclick=()=>{soundEnabled=true;if(window.speechSynthesis){const prime=new SpeechSynthesisUtterance('Ready when you are.');prime.lang='en-US';prime.rate=.85;speechSynthesis.speak(prime);}else soundUnavailable=true;renderKey='';if(state){lastSpeech='';renderStory(state);}else renderWaiting();};}
function stopSound(){speechSynthesis?.cancel();voiceAbort?.abort();voiceAbort=null;if(currentAudio){currentAudio.pause();currentAudio.src='';currentAudio=null;}if(currentAudioUrl){URL.revokeObjectURL(currentAudioUrl);currentAudioUrl='';}}
function sayBrowser(text,id){
 if(!soundEnabled)return;
 if(!window.speechSynthesis){soundUnavailable=true;pair.reportSound(id,'ready');updateResponseStatus();return;}
 speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-US';utterance.rate=.85;
 const voice=speechSynthesis.getVoices().find(v=>v.localService&&/^en[-_]/i.test(v.lang));if(voice)utterance.voice=voice;
 let timer,started=false;const done=()=>{clearTimeout(timer);if(!started){soundUnavailable=true;updateResponseStatus();}pair.reportSound(id,'ready');};
 pair.reportSound(id,'speaking');timer=setTimeout(done,Math.max(7000,text.length*130));
 utterance.onstart=()=>{started=true;soundUnavailable=false;clearTimeout(timer);pair.reportSound(id,'speaking');timer=setTimeout(done,Math.max(7000,text.length*130));};utterance.onend=done;utterance.onerror=()=>{soundUnavailable=true;done();};speechSynthesis.speak(utterance);
}
async function say(text,id){
 if(!soundEnabled)return;
 stopSound();
 if(!state?.voiceAi){sayBrowser(text,id);return;}
 pair.reportSound(id,'speaking');voiceAbort=new AbortController();
 try{
  const result=await requestVoice({requestId:id,adultRoleplay:true,allowPaid:true,text,usageSessionId:state.usageSessionId},voiceAbort.signal);
  if(id!==lastSpeech)return;
  currentAudioUrl=URL.createObjectURL(result.blob);currentAudio=new Audio(currentAudioUrl);
  const done=()=>{if(id===lastSpeech)pair.reportSound(id,'ready');stopSound();};currentAudio.onended=done;currentAudio.onerror=()=>{stopSound();sayBrowser(text,id);};
  soundUnavailable=false;await currentAudio.play();
 }catch(error){if(error.name!=='AbortError'&&id===lastSpeech){stopSound();sayBrowser(text,id);}}
}
async function boot(){
 try{
  pair=await resumePair('tv')||await newTV();
  pair.onState=renderStory;
  pair.onStatus=({connected,peer,error})=>{connection.textContent=!connected?'Reconnecting. Keep both pages open.':!peer&&state?'Waiting for the iPad to reconnect.':'';connection.hidden=connected&&(peer||!state);if(!connected||!peer&&state){stopSound();pair.reportSound(lastSpeech,'ready');}};
  pair.onEnded=message=>{stopSound();main.innerHTML=`<section class="tv-connect"><h1>See you next story.</h1><p>${esc(message)}</p><a class="primary" href="/tv">Start a new session</a></section>`;connection.hidden=true;};
  renderStory(pair.initialState);await pair.start();
 }catch(error){main.innerHTML=`<section class="tv-connect"><h1>Let’s reconnect.</h1><p>${esc(error.message)}</p><button class="primary" id="retryTV">Try again</button><a class="quiet-link" href="/">Back to setup</a></section>`;document.querySelector('#retryTV').onclick=()=>{clearPair('tv');boot();};}
}
window.addEventListener('pagehide',()=>{pair?.close();stopSound();});
await boot();
