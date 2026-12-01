import {joinIPad,resumePair,escapeHTML as esc} from './pair-client.js';
const gate=document.querySelector('#pairGate');
const params=new URLSearchParams(location.search);
function gateHTML(error=''){
 gate.classList.add('hifi-pair-gate');
 gate.innerHTML=`<div class="hifi-start hifi-ipad-start"><div class="hifi-status" aria-hidden="true"><span>9:41 AM&nbsp;&nbsp; Sun Sep 25</span><span class="hifi-multitask"><img src="hifi-assets/status-dot.svg" alt=""><img src="hifi-assets/status-dot.svg" alt=""><img src="hifi-assets/status-dot.svg" alt=""></span><img class="hifi-status-right" src="hifi-assets/curio-logo-c.svg" alt=""></div><div class="curio-logo" aria-label="Curio"><div class="curio-logo-art"><img src="hifi-assets/curio-logo-a.svg" alt=""><img src="hifi-assets/curio-logo-b.svg" alt=""></div></div><form id="joinForm" class="hifi-pair-form"><h1>Connect to your TV</h1><label class="sr-only" for="roomCode">TV code</label><div class="hifi-code-field"><input id="roomCode" class="code-input" name="code" maxlength="6" placeholder="TV CODE" autocomplete="off" autocapitalize="characters" spellcheck="false" pattern="[A-Za-z2-9]{6}" required value="${esc(params.get('room')||'')}"></div><p class="pair-error" id="joinError" role="alert">${esc(error)}</p><button class="hifi-green-button" type="submit">Connect</button><label class="setup-check hifi-privacy"><input id="stayNearby" type="checkbox" required><span>I’m a grown-up and I’ll stay nearby during this temporary paired session.</span></label></form><div class="hifi-home-indicator" aria-hidden="true"></div><a class="hifi-back-link" href="/">Back</a></div>`;
 document.querySelector('#joinForm').onsubmit=async event=>{event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;button.textContent='Connecting…';try{await launch(await joinIPad(document.querySelector('#roomCode').value));}catch(error){document.querySelector('#joinError').textContent=error.message;button.disabled=false;button.textContent='Connect';}};
}
async function launch(pair){
 window.storyPair=pair;document.body.classList.add('paired-controller');gate.remove();
 const status=document.querySelector('#pairStatus');
 let wasUsable=false;
 const update=({connected,peer,sound,error})=>{
  const usable=connected&&peer;const speaking=sound?.status==='speaking'||!!(pair.speech.text&&sound?.id!==pair.speech.id);
  status.textContent=!connected?'Reconnecting. Keep this page open.':!peer?'Waiting for the TV. Your story is still here.':speaking?'Listen to the TV.':'Connected to TV · '+pair.code;
  status.classList.toggle('connection-warning',!usable);document.body.classList.toggle('pair-disconnected',!usable);document.body.classList.toggle('tv-speaking',usable&&speaking);
  if(!usable&&wasUsable)pair.onConnectionLost?.();wasUsable=usable;
  document.querySelectorAll('[data-action="talk"]').forEach(button=>{button.disabled=!usable||speaking;});
 };
 pair.onStatus=update;
 pair.onEnded=message=>{document.body.classList.add('pair-ended');document.querySelector('#sessionEnded').hidden=false;document.querySelector('#endedMessage').textContent=message;pair.onConnectionLost?.();};
 update({connected:true,peer:pair.initialState?true:false});
 await import('./lofi-app.js');
 await pair.start();
}
try{const saved=await resumePair('ipad');if(saved)await launch(saved);else gateHTML();}catch(error){gateHTML(error.message);}
