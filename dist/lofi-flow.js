export const LIMIT = 8;
export const PROMPTS = {
 character: ['What is your character’s personality like?', 'How does your character usually act?'],
 ability: ['What can your character do?', 'What does your character do with that power?'],
 goal: ['What does your character want to do?', 'What does your character want?'],
 place: ['Where does your story happen?', 'Where is your character?'],
 problem: ['What happens there one day?', 'What happens at the start of your story?'],
 action: ['What does your character do?', 'What does your character try?'],
 detail: ['How does your character do that?', 'How does your character do it?'],
 reason: ['Why does your character try that?', 'Why do they do that?'],
 consequence: ['What happens next?', 'What happens after that?'],
 ending: ['How does your story end?', 'What happens at the end?'],
};
export const ORDER = ['character','ability','goal','place','problem','action','detail','reason','consequence','ending'];
export function freshStory() { return {facts:{},name:'',key:'character',count:0,retries:{},history:[],worldDone:false,complete:false,events:[]}; }
export function explicitEnding(text) {return /\b(the end|happily ever after|everyone (?:is |was |are |were )?(?:saved|safe|happy)|they (?:all )?(?:lived happily|are safe|were safe|go home|went home))\b/i.test(text);}
export function firstQuestion(s) {s.key='character';s.count=1;return s.key;}
export function question(s) {const text=PROMPTS[s.key][s.retries[s.key]?1:0];return s.name?text.replace(/your character’s/g,s.name+'’s').replace(/your character/g,s.name):text;}
export function nextKey(s) {
 const f=s.facts,k=s.key;
 if(s.count>=LIMIT)return null;
 if(s.count===LIMIT-1 && !f.ending)return 'ending';
 if(k==='character')return /\b(powers?|superpowers?|magic|fly|flies|flying|superhero)\b/i.test(f.character||'')?'ability':'goal';
 if(k==='ability'||k==='goal')return 'place';
 if(k==='place')return 'problem';
 if(k==='problem')return 'action';
 if(k==='action')return (f.action||'').trim().split(/\s+/).length<6?'detail':'reason';
 if(k==='detail'||k==='reason')return 'consequence';
 if(k==='consequence')return f.ending?null:'ending';
 return null;
}
export function accept(s,text) {
 const words=String(text).trim();if(!words)return false;
 s.facts[s.key]=words;s.history.push({key:s.key,question:question(s),answer:words});
 if(s.key==='ending'||s.key==='consequence'&&explicitEnding(words)){s.facts.ending=words;s.complete=true;}
 return true;
}
export function advanceStory(s) {const next=nextKey(s);if(!next)return 'review';if(next==='problem'&&!s.worldDone)return 'world-ready';s.key=next;s.count++;return 'conversation';}
export function startStory(s) {s.worldDone=true;if(s.count>=LIMIT)return 'review';s.key=s.count===LIMIT-1?'ending':'problem';s.count++;return 'conversation';}
export function unsureStory(s) {if(!s.retries[s.key]&&s.count<LIMIT-1){s.retries[s.key]=true;s.count++;return 'retry';}return advanceStory(s);}
export function storyPages(s) {
 const f=s.facts;return [
  {title:s.name||'My character',text:[f.character,f.ability||f.goal].filter(Boolean).join('\n'),key:'character',scene:0},
  {title:'Where it begins',text:f.place||'',key:'place',scene:1},
  {title:'One day…',text:f.problem||'',key:'problem',scene:2},
  {title:'What my character does',text:[f.action,f.detail,f.reason].filter(Boolean).join('\n'),key:'action',scene:3},
  {title:f.ending?'The ending':'The story so far',text:[f.consequence,f.ending===f.consequence?'':f.ending].filter(Boolean).join('\n'),key:'ending',scene:4},
 ].filter(p=>p.text);
}
