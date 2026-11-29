# Little Story Lab — Handoff for Claude

Updated: November 28, 2026  
Purpose: Continue this project across AI platforms without losing the owner's decisions or confusing implemented features with future plans.

This file is self-contained context, not application source. It contains no API keys or participant data. The conversation examples are an adult pretending to be a child, not findings from a child study.

## 1. Start here

We are designing **Little Story Lab**, a child-led storytelling experience for an approximately seven-year-old child. The child turns a photographed physical object into a character and develops a story through a conversation.

**The central requirement is contextual questioning:** each question should respond meaningfully to the child's previous answers while remembering the whole conversation. The owner rejected a rigid sequence of disconnected template questions. The AI facilitates thinking; the child authors the story.

The latest priority is to evaluate this conversation in a **separate text-only prototype** before integrating adaptive questions into the full iPad/TV experience. After that, test generated backgrounds once an art style has been selected.

The owner often discusses the project in Korean and English. The child's experience and questions are in English. Keep explanations to the owner plain and practical. Rough, functional prototypes are preferred over unnecessary visual polish or architectural rewrites.

## 2. Project links and source of truth

| Resource | Location |
| --- | --- |
| Source code | https://github.com/christaeseo0306/IxDproject2 |
| Current question principles | https://github.com/christaeseo0306/IxDproject2/blob/main/CONVERSATION_PRINCIPLES.md |
| Text lab instructions | https://github.com/christaeseo0306/IxDproject2/blob/main/QUESTION_LAB.md |
| App overview and commands | https://github.com/christaeseo0306/IxDproject2/blob/main/README.md |
| Paired test walkthrough | https://github.com/christaeseo0306/IxDproject2/blob/main/PAIRED_TEST_GUIDE.md |
| Owner's Figma sketch | https://www.figma.com/design/wKPbHi7pDBayw9DTtTrcrm/Sketches?node-id=19-2877 |
| Private hosted prototype | https://little-story-lab-ixd.zippycup4096.chatgpt.site |
| Hosted free text example | https://little-story-lab-ixd.zippycup4096.chatgpt.site/questions |

The private website may require the owner's sign-in. Claude may not be able to access it. Do not change sharing to make it accessible without the owner's instruction.

Source baseline at handoff: `bb7d1adc1bd9f8748cf91a3fe25de8edb1b00f88` on `main`, already pushed. This new handoff file is being delivered locally; do not assume it has been committed or pushed.

For intended question behavior, use `CONVERSATION_PRINCIPLES.md`. For current implementation, inspect the code and `QUESTION_LAB.md`. The older `PROJECT_HANDOFF.md` contains historical single-screen descriptions and superseded statements about question-back handling and hosting. Do not treat those as the latest status where they conflict with this file.

## 3. Intended test and near-term goal

- Intended audience: approximately age seven.
- Child-facing language: English.
- Intended session: approximately five minutes.
- First usability question: can the child complete both stages and reach an ending?
- Demo day: December 10, 2026. The owner expects a few simple tests beforehand.
- Current API evaluation: **adults using fictional answers**, before any real child-data test.
- No completed child study or demonstrated learning/critical-thinking improvement is documented.

The research question and claim were discussed but not finalized. Do not invent a settled research statement or present design assumptions as evidence.

## 4. Two stages, not a fixed questionnaire

| Stage | Areas to explore |
| --- | --- |
| **Build the World** | Character personality, abilities or wishes, and setting |
| **Make the Story** | Event/problem, action, how or why it works, consequences, and ending |

Setting belongs in **Build the World**. Show an explicit transition before entering **Make the Story**. Follow relevant details, accept multiple details in one answer, and skip topics already answered. These categories guide the conversation; they must not become mandatory slots that trap the child.

Overall experience: capture object → remove background → draw on character → name character → build world → make story → review → simple book preview/ready state.

A full animated/narrated **Story Playback** mode remains outside the current implementation. The existing book preview is not evidence of completed generative animation.

## 5. Agreed conversation principles

### Listen before choosing the next question

Read the whole conversation, especially the latest contribution. Ground the next question in something the child supplied or a relevant unresolved thread. Preserve meaning, accept corrections, and do not ask for information already given. Stay with an action while the child is explaining it.

### Ask one specific connected question

Use familiar English and short, concrete sentences, ideally fewer than 16 words. Ask one thing at a time. Keep spoken and written wording aligned. Be warm and respectful; avoid baby talk, grading, and excessive praise.

The first question is **“What’s [name] like?”** or, when no name is available, **“What’s your character like?”** This replaces the more formal “What is [name]’s personality like?” wording. Comprehension still needs to be tested with children.

### Encourage thinking while preserving authorship

Explore how something works, why a character chooses it, what the character knows, or what happens because of an action when relevant. Do not mechanically ask “why” after every answer.

**Do not suggest plot ideas, multiple-choice options, examples of what should happen, solutions, new characters, powers, obstacles, feelings, morals, or endings.** Do not smuggle an unspoken story fact into a question's assumptions. Reflecting a detail the child already supplied is allowed.

The instruction that AI should “suggest nothing” means preserving creative ownership. It does not prohibit generating responsive questions.

### Handle conversation naturally

Accept corrections such as “Actually, she can't fly”; update the contradicted fact and preserve the rest. Briefly explain a word or the current question, without adding a plot example. Keep the same story moment open and do not record the child's question or the AI's explanation as a new story fact.

If asked to invent or decide the story, return authorship through a neutral question. Broad factual questions and ambiguous requests still need evaluation; the current implementation is not a proven general conversational tutor.

### Keep it manageable

- Provisional maximum: **eight new or rephrased story questions**, including the opening question.
- This is a short-prototype assumption, not an established age-based recommendation.
- “I don't know”: rephrase neutrally once; if still difficult, skip without hints or options.
- Replaying a question does not add a slot. An explanation with no question does not add a slot.
- Accept pause, stop, revision, and incomplete stories.
- Leave space for an ending; accept one already supplied.
- Do not mistake a general character ability during world building for a story ending.
- At the limit, review what exists and leave missing details empty.

The text-lab engine currently limits clarification replies to 40 words and ends after two prior clarifications. These are implementation limits to evaluate, not additional research-backed principles.

### Apply content boundaries without shaming

Allow mild fantasy chases, monsters, and non-graphic cartoon fights. Restrict sexual/fetish content, excessive violence, gore, torture, hate, dangerous real-world instructions, and poop/toilet-humor storylines.

The owner's earlier “fetus content” wording was clarified to mean **poop**. Do not infer a blanket ban on pregnancy-related topics from that typo.

For an inappropriate story contribution, use a brief neutral boundary, e.g. “Let's leave that part out. You can change it in your own way.” Do not repeat details, shame the child, or invent a replacement plot.

A real bathroom need means a break. Real distress, abuse, harm, or danger means pause and involve a trusted grown-up, without investigating through story questions or converting the disclosure into fiction. Do not ask for real identifying information. Keyword filtering is only an aid; safety effectiveness has not been established.

## 6. Four UX principles

1. **Speak in language children understand.** Familiar words, concrete instructions, large readable text, and matching spoken/written wording. Short text alone does not guarantee comprehension.
2. **Make the next action obvious.** One main task and one prominent primary action at a time. Secondary replay, back, pause, and help can remain available. Complete adult setup before handoff.
3. **Make feedback big, expressive, and dynamic.** The owner specifically wants almost exaggerated visual/motion feedback so the child acknowledges their action, its result, and the transition. “Clear and prominent” alone misses the intended quality. Reflect cause and effect rather than grade the child's ideas; include readable cues and respect reduced-motion settings.
4. **Keep controls consistent and forgiving.** Generous touch targets and spacing, predictable positions, simple progress, and easy replay, revision, skipping, and pausing.

Keep the visual story canvas prominent. Rough grayscale/sketch styling is intentional. Avoid turning the child interface into a settings dashboard.

## 7. Current device split

One website provides two synchronized views; a separate native TV app is not required.

| Activity | iPad — all child actions | TV — presentation |
| --- | --- | --- |
| Setup | Enter six-character pairing code | Display code; grown-up enables sound once |
| Character creation | Photograph, cutout, draw, name | Instruction and character preview |
| Conversation | Record/stop, confirm, replay, skip, type | One question, spoken prompt, scene canvas |
| Feedback | Look-at-TV cue and Continue | Large expressive acknowledgment and movement |
| Review/book | Edit and page controls | Story text and full-size scene |

Open `/tv` on a laptop connected to the TV through HDMI and `/ipad` on the iPad. `/` is the chooser; `/solo` retains the original single-screen UI.

Story audio comes from the TV view. Recording is disabled while the TV reports speaking. The controller stops recording if the TV connection is lost.

## 8. What exists, and what remains unverified

| Area | Current status |
| --- | --- |
| Paired iPad/TV flow | Implemented; desktop two-tab walkthrough tested through both stages and book preview |
| Pairing, refresh restoration, expiry | Implemented; mocked/storage checks and desktop tests completed |
| Photo/cutout/drawing/name | Included; cutout uses local MediaPipe segmentation, not established semantic object recognition |
| Speech recognition | Bundled local Whisper Tiny English; actual child/iPad accuracy and speed unverified |
| AI voice | Browser speech synthesis currently; paid AI voice not integrated |
| Paired story questions | Prepared flow; **no paid OpenAI calls** |
| Separate contextual text lab | Implemented at `/questions`; independent from paired mode |
| Live contextual question quality | **Unverified**; no successful generated exchange is documented |
| Hosted site | Latest paired + free-lab deployment reported succeeded November 28; owner-private |
| Hosted paid AI | No API secret or live question generation configured |
| Backgrounds | Bundled Figma sample illustrations; no image-generation API connected |
| Full playback | Not implemented; simple book preview only |
| Real iPad + TV hardware test | Pending |
| Child-data readiness and usability findings | Not established |

The previously documented real API request returned `insufficient_quota`. A configured key or a successful session start does not prove available credits, model access, or working live generation. Do not claim the free written example demonstrates adaptive model quality.

## 9. Separate text-only question lab

Purpose: evaluate whether questions connect, remain understandable, avoid leading, and let the child finish a story. No camera, microphone, TV pairing, drawings, or background generation are involved.

- Local page: `http://127.0.0.1:4176/questions` **while its server is running**.
- Hosted `/questions`: free written example only; not a hosted live-AI test.
- **Review written example · free** steps through a seven-question forest-village example, with the two-stage transition and ending. It is explicitly labeled as written, not generated.
- Local API mode requires adult fictional-role-play consent. Starting a session and displaying its initial question makes no paid model request. Sending an answer, an uncertainty event, or a skip can request a model response.
- The first question is prepared; subsequent API questions are generated from supplied context.
- Ratings: **Fits / Too general / Leading / Already answered**.
- Review notes and JSON export include the conversation, ratings, extracted facts, token usage, and estimates. No API/session credentials are exported.
- Transcript is tab-local; refresh loses it. Export before ending or refreshing.

The application sends the current question, history, facts, stage, focus, question count, and retry/clarification state. OpenAI does not automatically inspect Figma or understand a screen unless the app supplies relevant context. The app controls rendering, stage transitions, navigation, and validation.

The engine uses Responses API with strict structured output. Actions: `ask`, `world-ready`, `clarify`, `review`, `boundary`, `adult-help`, `break`. Story facts: `character`, `ability`, `goal`, `place`, `problem`, `action`, `detail`, `reason`, `consequence`, `ending`.

Grounding validation checks an exact quote and fact excerpts; this is not proof that every question is semantically appropriate or non-leading. Live evaluation remains necessary. Errors preserve the typed answer; there is no silent prepared-question fallback or automatic model retry.

## 10. Budget, credentials, and cost display

The owner approved reuse of the existing project key and **up to $1 for adult fictional-role-play testing**. Do not expand this allowance, purchase credits, reset it, or create a separate ledger to bypass it. Receiving this handoff is not a request to run a paid test immediately. Start by inspecting the source and confirming the next task with the owner.

- The key remains in the owner's original private local environment file. It has not been copied into the hosted runtime or repository.
- Never ask the owner to paste a key into chat. Never expose it in logs, browser code, screenshots, or exports.
- Use the **same existing budget ledger** across local tests. The separate text lab can read the approved original key and ledger by file path.
- Last recorded ledger snapshot: `reservedUsd: 0.09`, `calls: 1`; remaining conservative allowance: `$0.91`. This is historical state; read the existing ledger before testing. It is not the API account's balance or actual bill.
- No new paid model or image calls were made while building/testing the text lab.
- Run only one live AI preview process against this ledger. Its queue is process-local, not a robust shared-account spending limit.

The text-lab UI currently defaults to **`gpt-6-luna`**, with **`gpt-6.2-sol`** as a comparison option. Those are code/configuration facts at handoff; verify actual supported models and official prices before paid use. Do not silently change a model or assume access.

The UI estimates input/output token cost, cached input where reported, last response, and accumulated conversation cost. Missing usage is marked unknown/partial. Billing remains authoritative; estimates can differ because of other adjustments.

The app conservatively reserves `$0.01` per attempted Luna request or `$0.09` per Sol request, including failures. These reservations differ from token estimates. There are no automatic retries. Request identifiers prevent the same submission from generating twice within a session.

Current request settings include `store:false`, Standard processing, no tools, a 24,000-byte request limit, and a 1,600-output-token limit. `store:false` is not Zero Data Retention or proof of child-data suitability.

## 11. Source map and running it

Stack: plain HTML/CSS/ES modules, a small Node.js local server, and a Worker + D1 backend for hosted paired sessions. No framework migration is needed. Use Node.js 22.13 or newer.

```sh
git clone https://github.com/christaeseo0306/IxDproject2.git
cd IxDproject2

# Offline checks: mocked responses, no paid generation.
npm test

# Paired desktop rehearsal on port 4173.
npm start

# Text-only lab on port 4176; free example works without credentials.
npm run start:questions

# Hosted paired build output; does not deploy or generate AI content.
npm run build:paired
```

Open `http://127.0.0.1:4173/tv` and `http://127.0.0.1:4173/ipad` for the two-tab rehearsal. Actual cross-device camera/microphone use needs an appropriate HTTPS deployment; `localhost` on an iPad points to that iPad.

For approved local live testing, use the original files rather than creating new ones:

```sh
npm run start:questions -- \
  --key-file /absolute/path/to/existing/.env.local \
  --budget-file /absolute/path/to/existing/.sites-runtime/ai-budget.json
```

Paths above are placeholders, not supplied secrets. These files are intentionally absent from the public repository. If Claude is operating in the same workspace, locate the original `story-conversation-prototype` folder without printing its secret contents. If working elsewhere, do not manufacture a fresh budget or assume credentials were transferred.

| Path | Responsibility |
| --- | --- |
| `CONVERSATION_PRINCIPLES.md` | Intended conversation behavior |
| `QUESTION_LAB.md` | Lab usage, evaluation, cost assumptions |
| `dist/questions.html`, `questions.css`, `questions.js` | Separate text lab, ratings, export, stage controls |
| `dist/question-cost.js` | Pure token-cost estimation |
| `server/contextual-questions.mjs` | Current text-lab instructions, schema, validation, model call |
| `server/question-lab-api.mjs` | Adult consent/session endpoints, duplicate request protection |
| `server/question-lab-local.mjs` | Loopback server, existing key/ledger loading |
| `server/budget.mjs` | Persistent conservative allowance reservations |
| `tests/contextual-questions.test.mjs`, `question-cost.test.mjs` | Offline behavior and cost checks |
| `dist/tv-app.js`, `pair-controller.js`, `pair-client.js` | TV rendering, iPad handoff, paired synchronization |
| `dist/lofi-app.js`, `lofi-flow.js` | Shared character tools and prepared story flow |
| `server/pair-api.mjs`, `paired-local.mjs` | Paired backend and local server |
| `worker/paired.js`, `scripts/build-paired.mjs`, `drizzle/` | Hosted paired backend, build, session schema |
| `server/story-ai.mjs`, `server/local.mjs` | Older single-screen AI path; separate from the new text-lab engine |

The new text-lab instructions are not automatically wired into the paired flow or the older AI path. Change the correct engine when refining the questions.

The last completed verification reported **58 passing offline checks**, a successful paired build, and browser review of the free example through ending, ratings, and export. The adult API session-start gate was tested without sending a paid generation request. Those checks do not establish actual model quality, account billing, or physical iPad behavior.

Paired sessions share the small cutout and confirmed story text through the relay. Original photos, raw audio, and unconfirmed transcription stay on the controller. Sessions expire after an hour; explicit ending deletes shared session state. This differs from the text lab, which sends confirmed fictional text to the API only in live mode.

## 12. Background illustration direction

The visual foundation is now **Soft Pastel Storyworld v1**. The approved prompt package and reference images are stored in `image-system/`, and the reviewed architecture is documented in `IMAGE_GENERATION_INTEGRATION.md`. Use the original bird-and-stream reference for medium, texture and color relationships; use the generated Ground/Sky references for layout. Repetitive embossed grain and oversized corner leaves in some generated references are known flaws, not style requirements.

The child's photo/drawing character remains a separate composited layer. Generated backgrounds use confirmed setting and scene facts, Ground View or Sky View, and an optional previous approved scene for continuity. Do not add narrative events, characters, dangers or solutions as if the child supplied them. Generation timing and paid test budget still require decisions.

Image generation remains unimplemented and untested in this repository. No fine-tuning or training is required for the first test; use versioned prompts, approved references and controlled evaluation first. Do not initiate image generation merely from receiving this handoff.

## 13. Suggested next work

1. Read the current principles and run the free text example. Ask the owner which part they want to continue before starting a new task.
2. If continuing contextual questioning, plan a small adult role-play within the existing allowance once quota/model access is confirmed. Evaluate continuity, comprehension, non-leading wording, and ending rather than just whether the API returns JSON.
3. Include uncertainty, a word question, a correction, several facts in one answer, and an early ending. Rate/export the responses. Improve instructions using concrete failures, without converting the flow back into templates.
4. After question behavior is acceptable, connect that engine to the paired flow, preserving TV question/voice presentation and iPad confirmation/stage control. This integration is still future work.
5. Test real iPad/TV pairing, permission prompts, audio overlap, latency, reconnects, and whether expressive feedback is noticed.
6. Implement the no-cost image prompt-builder dry run from `IMAGE_GENERATION_INTEGRATION.md`, then test backgrounds only after the owner approves the image-test scope and budget.

Do not deploy changes, alter sharing, send real child data, or initiate image generation merely to demonstrate progress on a documentation handoff. Keep technical choices proportional to the rough prototype and the near-term test.

## 14. Written example for discussion

These are possible connected questions, not a mandatory script or a measured AI result.

| Question | Owner's adult role-play answer |
| --- | --- |
| What’s your character like? | He's playful, kind, and has a superpower! |
| What can he do with his superpower? | He saves people in danger, like fires. |
| Where does he help people? | In a small village in a forest! |
| After the stage transition: What happens in the village one day? | Someone's cooking, and there is a fire. |
| What does he do when the fire starts? | He saves villagers! |
| How does he get the villagers out of the fire? | He flies in the sky and saves the people from the fire! |
| What happens after he saves them? | Everyone is saved and happy. |

Accept the supplied ending. Different answers should lead to different questions.

## 15. Starter message for Claude

> Please read this handoff and help me continue Little Story Lab. Our immediate focus is testing contextual questioning in the separate text-only prototype, then refining the questions before connecting them to the iPad/TV experience. Preserve child authorship: no plot suggestions or rigid question sequence. Distinguish implemented features from unverified outcomes, inspect the current source before changing code, and keep the existing API allowance and credential constraints. Begin with a brief recap and help me select the next concrete task. Do not initiate paid API calls just from receiving this document.
