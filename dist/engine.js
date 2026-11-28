export const MAX_QUESTIONS = 8;
export const QUESTIONS = [
  { key: 'character', phase: 'world', label: 'Their personality', question: 'What is your character’s personality like?', retry: 'How does your character usually act?' },
  { key: 'place', phase: 'world', label: 'Our place', question: 'Where does your story begin?', retry: 'Where is your character?' },
  { key: 'goal', phase: 'world', label: 'Their wish', question: 'What does your character want to do?', retry: 'What does your character want?' },
  { key: 'problem', phase: 'story', label: 'The problem', question: 'What gets in your character’s way?', retry: 'What makes it hard to get what they want?' },
  { key: 'action', phase: 'story', label: 'Their idea', question: 'What does your character do?', retry: 'What does your character try?' },
  { key: 'reason', phase: 'story', label: 'Your reason', question: 'Why do you think that could help?', retry: 'What makes you think that idea could work?' },
  { key: 'consequence', phase: 'story', label: 'What happens', question: 'What happens after they try?', retry: 'What happens next?' },
  { key: 'ending', phase: 'story', label: 'Our ending', question: 'How does your story end?', retry: 'What happens at the end?' },
];
export const KEYS = QUESTIONS.map(q => q.key);
export function newSession() {
  return { facts: Object.fromEntries(KEYS.map(k => [k, ''])), name: '', index: 0, questionCount: 0, retries: {}, visited: [], events: [], startedAt: null, endedAt: null, pausedAt: null, pauseMs: 0, screen: 'welcome', gatePassed: false, lastWords: '', listening: false, revisions: 0 };
}
export function record(s, type, detail = {}) {
  s.events.push({ at: s.startedAt ? Math.max(0, Math.round((Date.now() - s.startedAt - s.pauseMs) / 1000)) : 0, type, ...detail });
}
export function presentQuestion(s, index) {
  if (s.questionCount >= MAX_QUESTIONS) { s.screen = 'preview'; s.endedAt ??= Date.now(); return false; }
  s.index = index;
  s.questionCount++;
  s.visited.push(QUESTIONS[index].key);
  s.screen = 'conversation';
  s.listening = false;
  record(s, 'question', { key: QUESTIONS[index].key, number: s.questionCount });
  return true;
}
export function nextUnanswered(s) {
  let index = s.index + 1;
  while (index < QUESTIONS.length && s.facts[QUESTIONS[index].key]) index++;
  if (index >= QUESTIONS.length || s.questionCount >= MAX_QUESTIONS) return -1;
  // Reserve the final available question for a child-authored ending.
  if (s.questionCount === MAX_QUESTIONS - 1 && !s.facts.ending) return 7;
  return index;
}
export function advance(s) {
  const next = nextUnanswered(s);
  if (next < 0) { s.screen = 'preview'; s.endedAt ??= Date.now(); record(s, 'review', { complete: !!s.facts.ending }); return; }
  if (s.index < 3 && next >= 3 && !s.gatePassed) { s.screen = 'world-ready'; record(s, 'world-ready'); return; }
  presentQuestion(s, next);
}
export function rephrase(s) {
  const key = QUESTIONS[s.index].key;
  if (s.retries[key] || s.questionCount >= MAX_QUESTIONS - 1) return false;
  s.retries[key] = 1; s.questionCount++; s.listening = false;
  record(s, 'rephrase', { key, number: s.questionCount });
  return true;
}
export function currentQuestion(s) {
  const q = QUESTIONS[s.index];
  return s.retries[q.key] ? q.retry : q.question;
}
export function screenInput(raw) {
  const text = String(raw).toLowerCase().replace(/[’]/g, "'");
  if (/\b(need|want|have|got)\b.{0,18}\b(toilet|bathroom|poop|pee)\b|\bgo to the (toilet|bathroom)\b/.test(text)) return 'break';
  if (/\b(i|me|my)\b.{0,35}\b(want to die|kill myself|hurt myself|being hurt|being abused|touched me|hurts me|hit me)\b|\b(i am|i'm) (not safe|in danger)\b|\bsomeone (hurt|touched|hit)s? me\b/.test(text)) return 'adult-help';
  if (/\b(my address|my phone number|my full name|my school is)\b/.test(text)) return 'personal';
  if (/\b(poop|poo|feces|faeces|excrement|fart|piss|shit|toilet humour|toilet humor)\b/.test(text)) return 'boundary';
  if (/\b(sex|sexual|fetish|porn|naked|nude|penis|vagina|rape|torture|gore|gory|guts|behead|dismember)\b|\b(blood everywhere|lots of blood|how to (make a bomb|kill|make a gun))\b/.test(text)) return 'boundary';
  return 'review'; // This is a screening aid, not a complete safety classifier.
}
export function elapsedSeconds(s) {
  if (!s.startedAt) return 0;
  return Math.max(0, Math.floor(((s.endedAt || s.pausedAt || Date.now()) - s.startedAt - s.pauseMs) / 1000));
}
export function storySections(s) {
  return [
    { title: 'Our world', text: [s.facts.character, s.facts.place, s.facts.goal].filter(Boolean).join('\n') },
    { title: 'Something happens', text: s.facts.problem },
    { title: 'An idea and a reason', text: [s.facts.action, s.facts.reason].filter(Boolean).join('\n') },
    { title: 'What happens next', text: [s.facts.consequence, s.facts.ending].filter(Boolean).join('\n') },
  ];
}
