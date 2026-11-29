> **Question lab update:** Contextual questioning is being evaluated in a separate text-only page at `/questions`; it does not change the paired child flow. See CONVERSATION_PRINCIPLES.md and QUESTION_LAB.md. Live tests use the existing local API key and the existing shared $1 allowance. No background-generation test will run until the art style is chosen.

> **Latest direction — November 28, 2026:** The experience now uses two synchronized website views: `/ipad` handles every child action; `/tv` shows questions, voice, story scenes and motion through a laptop/HDMI display. `/` is a screen chooser; `/solo` preserves the original interface. The paired implementation is in this GitHub checkout and has been verified in two desktop browser tabs, including drawing, naming, both stages, refresh restoration and the book preview. The setting belongs in Build the World; Make the Story starts with the problem. Paired mode uses prepared questions and makes no paid AI calls. It shares the small cutout and confirmed story words through an expiring session; original photos and recorded voice stay on the controller. The paired Worker + D1 version has been published privately; physical iPad/TV testing remains pending. See README.md and PAIRED_TEST_GUIDE.md for current commands and status. Earlier single-device descriptions below are historical where they conflict with this update. Next priorities are contextual questioning first, then a generated background from confirmed setting facts in an approved style. Live AI quality and child-data readiness remain unverified.

# Little Story Lab — Public Project Handoff

Updated: November 28, 2026
Purpose: Carry this project into another chat or AI platform without losing its design intent, decisions, constraints, or implementation status.

This is a public-safe project handoff, not a verbatim chat transcript. Private account setup details, machine paths, and operational identifiers are omitted. It includes a few adult role-play examples, not observations from a child study. Items labeled **proposed**, **draft**, or **unverified** have not been established through testing.

## 1. Read this first

**The central experience is a child-led storytelling conversation. Each AI question should respond meaningfully to what the child has just said, while remembering the whole story.**

The project is not primarily a sequence of predefined story questions. The owner specifically rejected the disconnected, template-like feeling of the initial implementation.

The AI should help the child explore ideas, explain choices, and consider consequences. The child supplies the characters, events, solutions, and ending. The AI facilitates through questions; it does not author the plot.

Current status:

- A rough, interactive iPad-oriented website exists.
- The shared website has photo/cutout/drawing tools, a prepared-question walkthrough, and an AI On/Off control.
- Adaptive AI conversation code exists in the local project, with a server that keeps the API key out of the browser.
- The hosted website is still a static deployment. It has **no deployed AI backend or hosted API secret**.
- One real request reached OpenAI and returned `insufficient_quota`. **No successful live AI-generated conversation has been verified.**
- Further live testing requires a working API allowance; no later successful request is documented.
- Responding to a child's questions back to the AI was discussed most recently. It is a **proposed conversation behavior, not a completed implementation**.

Do not describe the prototype as a fully working cloud AI storyteller, or the sample illustrations as live AI-generated images.

## 2. Project concept and audience

Working name: **Little Story Lab**. The name is provisional.

A child photographs a physical object or toy, removes its background, draws on it, and gives it a name. That object becomes the character in a story the child creates through a conversation. A large visual canvas helps the child see their developing story.

Primary device: **iPad in landscape orientation**. Reference frames are 1194 × 834; use responsive layouts rather than assuming that every iPad has these dimensions.

First intended child test:

| Item | Decision |
| --- | --- |
| Intended age | Around seven years old |
| Conversation language | English |
| Approximate duration | Five minutes |
| Main question for the first test | Can the child get through both stages and reach an ending? |
| Facilitation | A grown-up stays nearby |
| Before sending child data to an external AI service | Validate the setup and applicable child-data requirements; currently use adult role-play with fictional answers |

The first child test has not been documented as completed. Do not invent participant findings or claim learning gains.

## 3. Experience structure

There are two broad conversational stages:

1. **Build the World** — get to know the character and the child's ideas about their personality, abilities, wishes, and setting as appropriate.
2. **Make the Story / Create the Story** — develop the child's own event or problem, action, reasoning, consequences, and ending.

These stages provide direction without fixing the wording or exact order of every question. A child may provide several story details in one answer. A relevant follow-up should take priority over mechanically moving to the next topic.

Current overall screen flow:

1. Brief introduction.
2. Photograph or choose an object image.
3. Remove the background and confirm the character.
4. Draw on the character with a finger; finish drawing.
5. Name the character.
6. Begin the conversational world-building stage.
7. Show a clear transition into story creation.
8. Continue the connected conversation with a prominent story canvas.
9. Review, change a part, or add something.
10. Show a ready state and a simple book-style preview.

The original scope excluded a full **Play Mode**. The owner described Play Mode as **Story Playback**. A simple page-by-page book preview now exists, but animated/narrated story playback has not been implemented.

### How the AI relates to the screens

The API does not automatically inspect the Figma file or know which screen the child sees. The application explicitly supplies the current question, confirmed answers, conversation history, stage, and relevant limits.

- The **application** controls the screen, microphone, answer confirmation, navigation, feedback, and which stage layout is shown.
- The **AI** interprets the conversation and proposes the next relevant question and extracted story facts.
- The application validates the response before displaying it.

Reuse screen layouts while replacing their question, answer, character, and scene content. There does not need to be a separate hardcoded screen for every possible question.

## 4. Core conversation principles

### Follow the child's ideas

- Read the whole conversation and pay particular attention to the latest answer.
- Ask a follow-up that clearly relates to a detail the child actually supplied.
- Maintain the story's continuity and the child's intended meaning.
- Do not ask for information the child has already given.
- Do not force every story category to be filled.
- Do not introduce a new event while the child is still explaining a relevant action.

### Preserve child authorship

- No suggested plot ideas, multiple-choice story options, examples of what should happen, solutions, or invented endings.
- Do not smuggle new story facts into a question through assumptions.
- The AI may reflect or clarify an idea the child already supplied.
- Generating a relevant question is allowed. The earlier instruction that AI should “suggest nothing” means preserving the child's creative ownership; it does not prohibit adaptive AI questions.

### Encourage thinking through conversation

When it fits the child's answer, ask about how something works, why a character chooses an action, what the character knows, or what follows from an action.

Do not mechanically ask “why” after every answer. Keep the tone conversational, not like a test of right and wrong answers.

### Keep the language accessible

- Use familiar English words and short, concrete sentences.
- Ask one question at a time.
- Keep spoken and on-screen question wording aligned.
- Prefer a warm, respectful tone over baby talk or exaggerated evaluative praise.
- The current opening question is **“What’s [name] like?”**, or **“What’s your character like?”** when no name is available. If the child is unsure, the neutral rephrase remains **“How does your character usually act?”**
- “Usually” may itself need clarification; test actual comprehension rather than assuming a short sentence is automatically easy.

### Handle uncertainty and stopping

- If the child is unsure, rephrase the current question neutrally once.
- If they are still unsure, skip that topic and continue or finish without supplying an idea.
- Let the child pause, stop, revise, or finish with an incomplete story.
- Accept an ending that the child has already supplied. Do not demand another ending merely to fill a slot.

### Provisional length limits

The current prototype has an eight-question maximum, including rephrases, and tries to reserve a final prompt for an ending if needed. This is a **prototype assumption for a short test**, not an established developmental recommendation.

The exact interaction between that limit and child-initiated clarification questions is still unresolved. Avoid silently changing the agreed limit; discuss or test changes.

## 5. If the child asks the AI a question

**Proposed behavior discussed after the current implementation; not yet fully designed or coded.**

Allow the child to take a conversational turn that is a question, rather than treating every utterance as a story answer.

| Child's intent | Example | Proposed response |
| --- | --- | --- |
| Clarify wording | “What does ‘usually’ mean?” | “It means most of the time. How does your character act most days?” |
| Ask for factual information | “What does a firefighter do?” | Give a brief, age-appropriate factual answer. |
| Ask the AI to make a creative decision | “Should my character fly?” | “You get to decide. What would you like your character to do?” |
| Ask for help getting unstuck | “What should happen next?” | Reflect an existing child-authored goal, then ask one neutral question. Example: “You said he wants to help the villagers. What could he try?” |
| Ask to revise something | “Can I change his power?” | “Yes. What would you like to change it to?” |

Proposed interaction rules:

- Answer clarification and factual questions directly and briefly.
- Keep the current story moment open; do not advance the story merely because the child asked a question.
- Do not save the child's question as if it were a confirmed new story fact.
- Return gently to storytelling when appropriate, with at most one follow-up.
- Return creative decisions to the child while still providing actual help with comprehension and facts.
- Observe whether questions back indicate confusing wording, a need for information, or a desire for a more collaborative experience.

The current backend schema does not explicitly distinguish a story answer from a child-initiated question, or provide a dedicated explanatory-answer field. That will need design and implementation work.

## 6. Story safety boundaries

Agreed boundaries for this storytelling experience:

- Allow mild fantasy chases, monsters, and non-graphic cartoon fights.
- Restrict excessive/graphic violence, gore, torture, sexual/fetish content, hate, and dangerous real-world instructions.
- Restrict poop/excrement/toilet-humor storylines.
- The owner's earlier phrase “fetus content” was a mistake; they clarified that they meant **poop**. Do not treat it as a request to ban pregnancy or fetal topics.

For an inappropriate story request:

- Set a short, neutral boundary, such as “Let’s leave that part out.”
- Let the child change it in their own way.
- Do not shame them or invent a replacement storyline.

Distinguish a bathroom need from toilet humor. A child who needs the bathroom should be offered a break.

Real distress, abuse disclosures, self-harm, or actual danger should pause the story and involve a trusted, safe grown-up. Do not turn such disclosures into plot material, promise secrecy, or repeatedly investigate through questions. The app does not contact anyone automatically.

Current keyword screening is only an aid. It does not establish that the system is safe for independent use by children. No completed safety evaluation is documented.

## 7. Four UX design principles

These emerged from the owner's Osmo iPad reference screenshots and subsequent discussion:

1. **Speak in language children understand.** Use familiar words, concrete questions, large readable text, and matching spoken/on-screen wording.
2. **Make the next action obvious.** One clear task and one prominent primary action at a time. Back, pause, replay, and help can remain available with less emphasis. Finish adult setup before handing over the iPad.
3. **Make feedback big, expressive, and dynamic.** The owner emphasized that feedback should be almost exaggerated in movement and visual response, so the child notices the connection between their action, the result, and the next screen. This is more specific than simply making feedback “clear and prominent.”
4. **Keep interaction consistent and forgiving.** Predictable control positions, generous touch targets and spacing, simple two-stage progress, and easy repetition, revision, skipping, and pausing.

Feedback should make cause and effect tangible, rather than judge the quality of a child's idea. Examples include a background disappearing after a photo, the cutout popping onto the canvas, a visibly responsive microphone, and a large acknowledgment after confirmed words. Respect reduced-motion preferences and provide readable state cues as well as movement.

### Visual direction

- Rough, low-fidelity sketches are intentional. The owner explicitly said the prototype does not need to look polished.
- White/grayscale surfaces, simple dark controls, generous whitespace, and the owner's hand-drawn artwork.
- Keep the character prominent during early conversation.
- In story creation, give the scene a large upper area, with the current question and microphone below.
- Keep adult settings and test notes outside the child's main flow.
- The AI On/Off control is a prototype comparison control, not necessarily part of the final child-facing product.

## 8. Adult role-play example from this conversation

The owner pretended to be the child. These are design examples, not recorded child-study data. Preserve the child's style of wording rather than silently treating these as polished story prose.

| Turn | AI question | Owner's role-play answer |
| --- | --- | --- |
| 1 | What’s your character like? | He's playful, kind, and has super power! |
| 2 | What can he do with it? | he saves people in danger like fire |
| 3 | Where does his story happen? | in a small village in forest! |
| 4 | What happens there one day? | someone's cooking an fire was on |
| 5 | What does your character do? | he saves villagers! |
| 6 | How does he save the villagers? | he flies in the sky and saves the people from the fire! |
| 7 | What happens next? | everyone is saved and happy |
| Review | Is there anything you'd like to change? | Not answered in that role-play. |

The example demonstrates continuity between answers and follow-ups. It is not a script every child must follow.

## 9. Important links and local project

| Resource | Location |
| --- | --- |
| Owner's current Figma sketch | https://www.figma.com/design/wKPbHi7pDBayw9DTtTrcrm/Sketches?node-id=19-2877 |
| Earlier generated Figma flow | https://www.figma.com/design/wKPbHi7pDBayw9DTtTrcrm/Sketches?node-id=7-774 |
| Shared prototype, last confirmed owner-private | https://little-story-lab-ixd.zippycup4096.chatgpt.site |
| Code | This repository root |

Other chats/platforms may not have access to the links, this local folder, or connected apps. Supply the project files separately when implementation is needed. This Markdown file contains context, not the complete application source or its large model assets.

## 10. What is implemented

### Shared website / AI Off

- Camera capture, with native camera and photo-picker alternatives.
- Real on-device MediaPipe MagicTouch object segmentation, cutout confirmation, manual erase/restore, and tap-to-select fallback.
- Finger drawing in six colors, erasing, and undo. Drawing becomes part of the character image.
- Character naming.
- A prepared branching English question flow over the two stages.
- Local Whisper Tiny English speech recognition, transcript confirmation, and retries. Recordings are limited to about 20 seconds per utterance.
- Browser speech synthesis for questions; this is not a paid OpenAI-generated voice integration.
- Large animated feedback, pause, review/edit controls, and HTML story download.
- A sample sketch walkthrough with bundled Figma illustrations.
- AI On/Off toggle. Switching itself does not make a model-generation request. The local preview preserves the character, current input, and confirmed story while switching.

Do not overstate object recognition: segmentation/cutout is implemented; semantic AI naming or understanding of the photographed object has not been established.

### Local AI test code

- Local server reads an ignored environment file; the browser does not receive the API key.
- Adult confirmation requires fictional role-play data.
- Only confirmed conversation text is sent to OpenAI. Photos, drawings, and recordings stay local.
- Each request includes the conversation so far, current question, stage, prompt count, and conversational rules.
- Structured response validation checks question format, a source quote from the user's words, story stage, and returned facts.
- The app controls the explicit world-to-story transition.
- On failure, it keeps the answer available and does not silently substitute a prepared next question.
- An application-level test-budget ledger persists across local server restarts.

### Not implemented or not verified

- No successful live adaptive conversation has been verified because the observed request returned `insufficient_quota`.
- The shared Site has no deployed AI backend or hosted API key. Its AI switch reports the unavailable connection rather than pretending to enable it.
- No live AI illustration generation.
- No paid AI voice generation or full-duplex voice conversation.
- Child-initiated question handling is proposed, not implemented as a distinct interaction.
- No full animated/narrated Story Playback mode.
- Actual iPad Safari camera/microphone permissions, memory, recognition accuracy, and response timing still need hardware testing.
- No completed child usability study or demonstrated critical-thinking improvement.

## 11. Technical continuation notes

### Stack and files

Static HTML/CSS/ES modules, with a small Node.js server for local AI testing. No React migration is required to continue the current local prototype.

| File | Responsibility |
| --- | --- |
| `dist/index.html` | App shell and mode toggle |
| `dist/lofi-app.js` | Current screen rendering, interaction, microphone, drawing, mode switching, and AI conversation flow |
| `dist/lofi.css` | Current low-fidelity layout and feedback animation |
| `dist/lofi-flow.js` | Prepared-question mode and story-page organization |
| `dist/ai-client.js` | Calls the local AI status/turn endpoints |
| `dist/engine.js` | Earlier engine; current app still reuses its screening helper |
| `dist/cutout.js` | On-device segmentation/compositing |
| `dist/voice.js`, `dist/speech-worker.js` | Local recording/transcription |
| `dist/sketch-scenes.js`, `dist/sketch-assets/` | Bundled Figma sample illustrations |
| `server/story-ai.mjs` | AI instructions, schema, validation, and Responses API call |
| `server/local.mjs` | Loopback-only static/API server |
| `server/budget.mjs` | Persistent budget reservations and fail-closed ledger loading |
| `tests/` | Offline tests for flows, screening, AI contracts, and budget behavior |
| `.openai/hosting.json` | Existing Site identity and static deployment configuration |
| `Open AI Prototype.command` | macOS launcher for the local server |

Older files such as `dist/app.js` and `dist/child.css` remain in the repository. The active HTML loads `lofi-app.js` and `lofi.css`.

### Local commands

From the repository root:

```sh
# Offline checks; these tests use mocked model responses.
npm test

# Static/prepared mode only.
npm start

# Local AI server. Requires the owner's existing private environment file.
npm run start:ai
```

Both preview commands use port 4173; do not run them simultaneously. The AI preview URL is `http://127.0.0.1:4173/`. On a different device, localhost refers to that device, not the owner's computer. A working desktop preview is not evidence of a working iPad deployment.

The macOS launcher can also be opened from Finder. This repository does not start a server automatically. Do not assume a preview process is running.

### Local AI interface

`GET /api/ai/status` reports configuration presence and remaining application-level allowance. Its `available` flag indicates that a local key is configured; it **does not** prove that the key is accepted, credits are available, or live generation works.

`POST /api/ai/turn` currently accepts:

```json
{
  "adultRoleplay": true,
  "event": "answer",
  "history": [
    {"role": "assistant", "content": "What’s your character like?"},
    {"role": "user", "content": "He is playful and has a superpower."}
  ],
  "currentQuestion": "What’s your character like?",
  "phase": "world",
  "questionCount": 1,
  "retried": false
}
```

Current response fields:

- `action`: `ask`, `world-ready`, `review`, `boundary`, `adult-help`, or `break`.
- `phase`: `world` or `story`.
- `question`: one next question for `ask`/`world-ready`; empty for other actions.
- `acknowledgment`: optional brief reflection.
- `focus`: story category being explored.
- `anchor`: an exact quote from the user's fictional answer, used to check grounding.
- `facts`: extracted child-authored story details, with empty strings for unknowns.
- `usage`: token counts when returned by the provider.

Fact categories: `character`, `ability`, `goal`, `place`, `problem`, `action`, `detail`, `reason`, `consequence`, `ending`.

The source quote and JSON validation do not prove that a question is semantically relevant, safe, or pedagogically useful. Those qualities still need actual evaluation.

Current implementation configuration, recorded from source rather than offered as a current model recommendation:

- Model: `gpt-6.2-sol`.
- Responses API, Standard processing, low reasoning effort.
- Maximum 1,600 output tokens and 32,000 UTF-8 bytes for the serialized provider request.
- `store:false`; no tools, paid speech generation, or image generation enabled.
- No automatic model-call retries.

Recheck provider documentation, model access, availability, and pricing before changing or resuming live use. `store:false` is not equivalent to Zero Data Retention.

## 12. Credentials, billing, and privacy

This repository and handoff contain no API credentials. A private environment file must be configured separately for local AI use. No working key or live credit allowance is included.

- Keep secrets out of browser code, documentation, screenshots, commits, and deployment bundles.
- Use ignored `.env.local` for local configuration and server-side secret management for a hosted backend.
- Keep `.sites-runtime/`, private test notes, authentication material, and local logs out of shared copies.
- Model requests can incur API charges. Confirm authorization and inspect the local budget ledger before live tests.
- The budget ledger's reservations are conservative counters, not measured costs. It applies to one local checkout, not to organization-wide billing or other clones. Do not reset it to bypass a test allowance. Verify price assumptions before further use.
- Keep cloud-AI testing adult-only with fictional answers until applicable under-13 data requirements have been addressed. `store:false` is not equivalent to Zero Data Retention.
- Preserve the existing Site's identity and audience if editing its deployment. Publishing source does not authorize changing access.

Official references to recheck before live implementation:

- Conversation state: https://developers.openai.com/api/docs/guides/conversation-state
- Structured outputs: https://developers.openai.com/api/docs/guides/structured-outputs
- API key handling: https://developers.openai.com/api/docs/guides/api-keys
- Under-18 guidance: https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance

## 13. Research framing — still a draft

The owner asked for a research question and practical claim for another class. They rejected the first version because it overemphasized producing coherent stories. The revised wording below was proposed afterward, but has **not been explicitly confirmed as final**.

**Draft research question:**

> How can we encourage young children to explore their own ideas, explain their choices, and consider consequences through storytelling?

**Draft claim:**

> An iPad storytelling experience that brings children's physical objects into their stories and uses AI to ask questions grounded in their previous answers will encourage children to develop their ideas and reflect on their characters' choices and consequences, while keeping them in control of the story.

Treat the claim as a hypothesis to test, not a demonstrated outcome. The broader intended focus is critical thinking and child-led exploration through responsive conversation; story coherence is a supporting outcome.

## 14. Open design questions and next work

### Conversation

1. Design and implement handling for questions the child asks back: explanations, factual answers, creative decisions, revisions, and requests to stop.
2. Preserve the current story question while answering an aside. Do not turn an aside into a plot fact.
3. Decide how clarification turns affect the short-session prompt limit.
4. Test whether generated questions are connected, understandable, non-leading, and varied enough to support reflection.
5. Refine stage transitions without turning the conversation into a checklist.

### Live AI and deployment

1. Confirm permission, available quota, and the remaining agreed allowance before another paid request.
2. Configure a valid private key securely and verify current model access and price assumptions without exposing the secret.
3. Verify a successful adaptive exchange using adult fictional data before claiming that it works.
4. Complete a hosted backend and server-side secret configuration before promising a shared, iPad-accessible AI version. Keep the shared site's current private audience unless asked otherwise.
5. Test the actual iPad separately from the desktop browser preview.

### Visuals and voice

- Future AI images should depict the child's confirmed ideas. Do not add narrative facts as if the child authored them.
- A proposed approach is to keep the photographed/drawn character as a separate visual layer and generate backgrounds/scenes around it. Consistency is a design goal, not a guarantee.
- Image update timing is unresolved. Updating at setting, major event, and ending was suggested as a first test; generating after every answer is not a settled requirement.
- During image generation, keep the interaction responsive with meaningful visible feedback.
- AI-generated voice, local speech synthesis, local transcription, cloud transcription, and realtime voice are distinct choices. No paid voice integration was completed.

### Study and evidence

- Observe comprehension, hesitation, questions back, adult intervention, mistaken microphone use, completion of both stages, and whether the child reaches an ending.
- Look for explanations, causal connections, and revisions as possible indicators of reflection. Do not equate completing a story with improved critical thinking.
- Resolve the research framing with the owner before presenting it as final.

## 15. Suggested first message in a new chat

Copy or adapt this with the Markdown attached:

> I'm continuing Little Story Lab, a child-led iPad storytelling project. Please read the attached handoff and distinguish implemented features, proposed design decisions, and unverified outcomes. The core requirement is an AI conversation where each question builds on the child's previous answers, while the child authors the story. Avoid replacing this with a rigid question template. The newest design question is how the AI should respond when the child asks a question back. Before any implementation or paid API work, confirm which task we're continuing and check the documented constraints and current source. Do not request API keys in chat.

If the next task is implementation, attach the sanitized code folder as well. If the next task is research or UX writing, this handoff should provide the necessary starting context without sharing credentials.
