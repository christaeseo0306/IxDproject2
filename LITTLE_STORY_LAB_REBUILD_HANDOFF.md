# Little Story Lab — Rebuild Project Handoff

Updated: December 5, 2026  
Status: Planning a clean rebuild  
Repository: https://github.com/christaeseo0306/IxDproject2

## 1. Purpose of this document

This document is the starting context for rebuilding Little Story Lab in a new AI chat. It combines the current product direction, confirmed interaction decisions, AI behavior requirements, visual direction, implementation boundaries, and proposed division of work between two AI collaborators.

The current prototype should be preserved as a reference. A rebuild does not mean deleting the existing work. Build the new architecture separately and use the current version to recover assets, compare interactions, and verify previously working behavior.

Do not initiate paid API calls, delete the existing prototype, deploy publicly, or send real child data merely from receiving this document.

## 2. Project overview

Little Story Lab is an interactive storytelling experience for children around age seven.

A child photographs an everyday physical object with an iPad, turns it into a character, decorates it, and creates an original story through a voice-based conversation with AI.

The experience uses two connected screens:

- The **iPad** is the child's controller and creation tool.
- The **TV** is the shared storytelling stage where questions, environments, characters, expressive feedback, and story scenes appear.

The central product requirement is **contextual questioning**. Each question should respond to the child's previous answer and remember the established story. The experience must not feel like a disconnected sequence of template questions.

The AI facilitates thinking. The child authors the character, setting, events, solution, and ending.

## 3. Audience and first test

| Item | Current decision |
| --- | --- |
| Intended age | Approximately seven years old |
| Child-facing language | English |
| Primary interaction device | iPad in landscape orientation |
| Presentation display | TV, or a laptop connected to a TV through HDMI |
| Target prototype session | Approximately five minutes |
| First usability goal | Can the child finish character building and story building and reach an ending? |
| Initial AI evaluation | Adults using fictional role-play answers before real child-data testing |

A grown-up should remain nearby during early testing. Do not claim that learning, engagement, safety, or usability has been validated with children unless an actual study supports that claim.

## 4. Device responsibilities

### iPad

All direct child interaction happens on the iPad:

- Start, restart, and prototype settings
- Camera access
- Object detection and selection
- Cutout confirmation
- Character naming
- Character drawing and erasing
- Voice recording
- Live interim speech transcription
- Typed answers
- Answer confirmation and retry
- Navigation and editing

### TV

The TV is the storytelling stage:

- Current AI question
- Spoken AI voice
- Child's completed character
- Expressive acknowledgment and transition feedback
- Generated environment previews
- Story scenes
- Story Progress Bar
- Final book/result

A native TV app is not required for the prototype. A synchronized browser view on a laptop connected through HDMI is acceptable.

## 5. Revised end-to-end flow

### A. Start and adult setup

1. Open the prototype home.
2. Start or pair the iPad and TV views.
3. A grown-up selects test settings:
   - Contextual Question AI: On/Off
   - AI Image Generation: On/Off
   - Voice provider when available
   - Motion generation: Off by default
4. Begin a new story.

For development, the prototype home should provide direct access to Camera/Cutout, Conversation, Drawing, Story, and Book/Result modes. These shortcuts are prototype tools, not necessarily final child-facing navigation.

### B. Capture the character

The confirmed order is:

1. Photograph an object.
2. Detect possible cutout objects in the camera view.
3. Draw outlines around multiple recognized candidates.
4. Emphasize the clearest candidate with a neutral prompt such as, “Maybe we should bring this object to life!”
5. Let the child tap one object.
6. Remove its background.
7. Show the cutout preview.
8. Confirm or retake.

Object recognition supports selection and later interpretation. It must not decide the object's story role.

### C. Name the character

Naming occurs immediately after cutout confirmation. The child can speak or type the name, retry, and confirm it. The confirmed name should be used naturally in later questions.

### D. Character-building conversation

Character building happens after naming. Its goal is to establish the character before asking about the environment or story problem.

The opening question is:

> What's [character name] like?

Do not use the more formal wording “What is [name]'s personality like?”

The minimum completion condition is:

- Character name is confirmed.
- At least one child-confirmed trait, recurring behavior, or meaningful character quality exists.

An ability or superpower is optional. Only follow it when the child introduces it.

Example:

| Turn | Question | Child answer |
| --- | --- | --- |
| 1 | What's Squishy like? | He's playful, kind, and has a superpower! |
| 2 | What can Squishy do with his superpower? | He flies and saves people. |

If the first answer already provides enough character information, the conversation may end after one question. Character building should generally take one to three questions, not a fixed quota.

Do not force personality adjectives. A recurring behavior such as “He always jumps around” can be a valid character trait.

If the child says “I don't know,” neutrally rephrase once. If the child still does not know, skip without providing examples or choices and allow the experience to continue.

### E. Draw the character

After the character conversation, the child decorates the cutout.

Current drawing decisions:

- Warm cream paper texture
- Paper-hole detail near the top
- Supplied crayon and eraser SVG assets
- Textured wax-crayon stroke
- Undo and redo
- Large next action
- Character name and confirmed traits remain visible

Crayon interaction:

- Crayons do not resize when selected.
- Unselected crayons show approximately 40% of the full asset.
- The selected crayon shows approximately 70%.
- The selected crayon moves smoothly left.
- The previous crayon returns smoothly right when another is selected.
- The eraser uses the same selection logic.
- Crayon shadow: `0 4px 4px` with black at approximately 10% opacity.

After drawing is complete, the finished character visibly moves to the TV stage.

### F. Environment and story building

Environment and story building use layouts different from Character Building. Do not force one conversation layout across all phases.

The story phases are:

1. Environment
2. Problem
3. Exploration of solutions
4. Solution/conclusion
5. Book/result

Child-facing progress labels are:

> Place → Uh-oh! → Then… → The end → My book

After the place is confirmed, AI may generate a TV background preview. The photographed and decorated character remains a separate composited layer rather than being permanently generated into the background.

### G. Book/result

The final result is a simple page or scene sequence containing the child-created character, confirmed story, and approved backgrounds. Full narrated Story Playback and generated scene motion are later layers, not prerequisites for the first rebuild milestone.

## 6. Contextual-questioning principles

### Listen before asking

- Read the full confirmed conversation and the latest answer.
- Ground the next question in something the child supplied.
- Do not ask for information already provided.
- Accept corrections and update the story without discarding unrelated facts.
- Stay with the current story moment while the child is explaining it.

### Ask one connected question

- Ask one thing at a time.
- Use familiar, concrete English.
- Keep the question short, ideally fewer than 16 words.
- Keep spoken and written wording aligned.
- Avoid baby talk, grading, and excessive praise.

### Preserve child authorship

Do not suggest or invent:

- Characters
- Powers
- Settings
- Problems
- Solutions
- Plot events
- Feelings or morals
- Endings
- Multiple-choice story options

Reflecting a child-supplied detail is allowed. Generating a connected question is allowed. The earlier instruction that AI should “suggest nothing” means that it must not take creative ownership away from the child.

### Limited reasoning questions

Within a story phase, ask no more than two why/reasoning questions. Skip them if the story is already understandable. Prefer child-friendly wording such as:

- “What makes this hard for Squishy?”
- “What happens when Squishy tries?”
- “How does that help?”

Avoid the abstract wording “Why is this problem difficult?”

### Child questions to the AI

- Briefly explain a word or simple factual concept.
- Do not record the child's question as a new story fact.
- Keep the current story moment open.
- Return creative decisions to the child.

Example:

> Child: “Should Squishy fly?”  
> AI: “You get to decide. What would you like Squishy to do?”

## 7. Progress Bar logic

The Progress Bar responds to **confirmed story facts**, not question count.

Each stage can be `locked`, `active`, `complete`, or `skipped`.

| Stage | Required confirmed information | Suggested next stage |
| --- | --- | --- |
| Place | Story location | Uh-oh! |
| Uh-oh! | Problem or event | Then… |
| Then… | At least one character action or solution attempt | The end |
| The end | Consequence, resolution, or explicit ending | My book |
| My book | Story review accepted | Book/Result Mode |

The AI may assess the answer, extract facts, and suggest a transition. It must not directly control navigation or the Progress Bar.

Recommended flow:

```text
Child confirms answer
→ AI analyzes the answer
→ AI returns facts, evidence, and suggested next stage
→ App validates the response
→ App stores confirmed facts
→ App updates the Progress Bar
→ App displays the next question
```

Recommended response shape:

```json
{
  "acknowledgement": "A village in the forest!",
  "facts": [
    {
      "type": "place",
      "value": "a village in the forest",
      "evidence": "in a small village in the forest"
    }
  ],
  "stageAssessment": {
    "currentStageComplete": true,
    "suggestedNextStage": "problem"
  },
  "nextQuestion": {
    "text": "What happens in the village one day?",
    "focus": "problem"
  }
}
```

The app validates:

- The stage value is allowed.
- Evidence exists in the child's answer.
- The answer was confirmed.
- Required story facts exist.
- The transition is valid from the current state.

If one answer contains several future facts, save all supported facts and advance through the completed stages with short sequential feedback. Do not repeat questions for facts the child already supplied.

Image generation must not block stage progress. If Image AI is off, slow, or fails, show a placeholder and continue.

## 8. Safety and content boundaries

Allowed content may include mild fantasy conflict, monsters, chases, and non-graphic cartoon fighting.

Restrict:

- Sexual or fetish content
- Graphic or excessive violence
- Gore or torture
- Hate content
- Dangerous real-world instructions
- Poop or toilet-humor storylines

Use a short neutral response such as:

> Let's leave that part out. You can change it in your own way.

Do not repeat inappropriate details, shame the child, or invent a replacement plot. Real distress, abuse, harm, or danger should pause the story and involve a trusted grown-up. Do not convert a real disclosure into fiction.

## 9. UX principles

1. **Use language children understand.** Familiar words, concrete instructions, large readable text, and matching spoken/on-screen wording.
2. **Make the next action obvious.** One main task and one prominent primary action per screen, with clear secondary actions.
3. **Make feedback expressive and dynamic.** Feedback may be intentionally exaggerated so the child notices their action, its result, and the next state.
4. **Keep interaction consistent and forgiving.** Predictable controls, generous touch targets, replay, revision, typing, skipping, pausing, and recovery from mistakes.

Feedback should acknowledge cause and effect rather than grade the quality of the child's idea.

## 10. Current visual direction

- Global background: `#FFFDF8`
- Warm handmade paper textures
- Torn-paper question and title surfaces
- Large central content
- Rounded controls
- Bright lime primary-interaction accent
- Consistent primary CTA components from the Figma design system
- Home control on prototype screens
- Minimal adult or technical information in child-facing views
- Story voice control should match the smaller Character Building voice-button design
- Active Progress Bar step should be visibly larger and emphasized
- While listening, show interim transcription when supported
- Do not show the separate “Hmm…” label during the thinking state
- The old TV story header with product name, stage tabs, and pairing code has been removed

Primary Figma file:

https://www.figma.com/design/wKPbHi7pDBayw9DTtTrcrm/Sketches

Inspect the specific current frames before implementing a screen. Do not assume that older frames represent the latest design.

## 11. AI and media architecture

### Contextual questions

The language model receives confirmed story state, conversation history, current phase, retry state, and question limits. It returns structured facts, evidence, an acknowledgment, stage assessment, and one next question.

### Voice

Question generation and voice generation may use different providers. OpenAI may generate the question text while ElevenLabs or another provider reads it aloud. Required interaction states are Ready, Listening, Interim Transcript, Processing, Review, and Retry/Continue.

### Image generation

Generated images primarily serve as TV backgrounds. The pipeline combines:

1. Permanent visual-style instructions
2. Approved visual references
3. Child-confirmed story facts
4. Ground View or Sky View composition preset
5. Previous approved scene for continuity
6. Child-authorship restrictions
7. Safety restrictions

Current visual foundation: **Soft Pastel Storyworld v1**.

The image model must not add unconfirmed characters, dangers, problems, solutions, or events. The child's character remains a separate composited layer. Start with prompts and references; do not assume fine-tuning is required.

### Future video/motion generation

Motion is a later layer. Default behavior should use a locked camera, one to three subtle environmental motions, no new objects or characters, no dramatic reframing, and no change to story meaning. Examples include drifting clouds, moving leaves, gentle water, or a small idle character motion.

## 12. Prototype AI controls and cost tracking

Adult-only prototype settings should independently control:

- Contextual Question AI On/Off
- Image Generation AI On/Off
- Voice provider
- Motion Generation Off by default

When AI is off, use clearly labeled prepared sample content. Never present prepared content as generated content.

A separate adult dashboard should track date, provider, feature, model, calls, estimated cost, failures, session total, and daily total. Child-facing screens should not display API costs.

Never expose API keys in browser code, GitHub, screenshots, logs, or exported evaluation files.

## 13. Two-AI division of work

Treat this as one project with two workstreams, not two separate product versions.

### AI Behavior and Media collaborator

Owns:

- Contextual-questioning principles and prompt behavior
- Character, environment, and story question evaluation
- Image-generation style, prompts, reference strategy, and evaluation
- Future video-generation motion rules and provider evaluation
- Safety and child-authorship behavior specifications

Primary deliverables:

- `CONTEXTUAL_QUESTIONING_SPEC_vN.md`
- `IMAGE_GENERATION_SPEC_vN.md`
- `VIDEO_GENERATION_SPEC_vN.md`
- Example inputs and outputs
- Structured response schemas
- Success/failure cases
- Evaluation checklists
- Verified provider/model recommendations

This collaborator should not directly edit production prototype code unless the owner explicitly reassigns that task.

### Prototype and Integration collaborator

Owns:

- Clean prototype rebuild
- iPad/TV flow and synchronization
- Camera, cutout, naming, conversation, drawing, story, and book screens
- Story state and Progress Bar implementation
- API adapters and response validation
- AI On/Off fallbacks
- Loading, timeout, error, reconnect, and retry states
- Key protection, usage logging, tests, GitHub, and implementation documentation

This collaborator should not silently rewrite approved question, image, or video principles. Technical incompatibilities should be documented and returned for a decision.

### Shared working rule

Do not let both collaborators edit the same code files or Git branch simultaneously. Behavior/media guidance should arrive first as a versioned, reviewed Markdown specification. Prototype code should record which specification version it implements.

Every specification should use one status:

- Draft
- Testing
- Approved for Prototype
- Implemented
- Tested in Prototype

A document existing does not mean it is implemented. A generated example does not mean it has been validated with children.

## 14. Required handoff for an AI feature

Before integration, the behavior/media collaborator should provide:

1. Feature name and version
2. Status
3. Purpose and exact location in the experience
4. Required and optional inputs
5. Expected structured output
6. Permanent instructions
7. Dynamic prompt template
8. Safety and child-authorship rules
9. Model/provider and supported settings
10. Latency and cost assumptions, labeled as estimates
11. Success and failure examples
12. Evaluation checklist
13. Fallback behavior for off, slow, unavailable, or invalid API responses

The prototype collaborator then records the implemented specification version and any explicit differences.

## 15. Clean rebuild strategy

### Phase 1 — Stable non-AI flow

Build the entire experience using prepared data:

- Home and test navigation
- iPad and TV routes
- Pairing and synchronized session state
- Capture/mock capture and cutout confirmation
- Naming
- Character conversation
- Drawing
- TV character transfer
- Environment and story stages
- Progress Bar
- Book/result

### Phase 2 — Contextual questioning

Connect the approved question specification with structured story state, validation, question limits, safety handling, AI On/Off comparison, and failure fallback.

### Phase 3 — Image generation

Add prompt building, style versioning, camera presets, preview/approve/regenerate, character compositing, and cost tracking.

### Phase 4 — Expressive voice

Add the selected TTS provider, playback/listening coordination, caching where appropriate, and provider fallback.

### Phase 5 — Motion

Only after still-image style and continuity are acceptable, test subtle image-to-video motion with strict consistency limits.

## 16. First rebuild milestone

The first milestone is complete when:

> A child can capture or select an object, confirm the cutout, name and decorate the character, complete prepared character/environment/story questions, and reach the final book while the iPad and TV stay synchronized.

This milestone must work without paid APIs. After it is reliable, connect contextual questioning first and image generation second. Voice refinement and motion follow later.

## 17. Preserve from the current project

- Existing repository and prototype as a reference
- Figma screens and design system
- Contextual Questioning Principles
- Image Generation Integration guide
- Soft Pastel Storyworld references
- Safety decisions
- Conversation examples
- Paper, crayon, eraser, and brush assets
- API budget and usage-tracking work
- AI On/Off comparison concept
- Working camera/cutout research

Do not carry forward unnecessary accumulated CSS overrides, duplicate conversation engines, provider-specific logic inside UI components, mixed child/adult controls, or prepared questions embedded directly in screen code.

The rebuild should separate UI components, story state, synchronization, AI providers, prompt specifications, media generation, cost logging, and prototype-only controls.

## 18. Starter prompt for a new AI chat

> I am rebuilding Little Story Lab from a clean architecture. Read the attached `LITTLE_STORY_LAB_REBUILD_HANDOFF.md` completely before proposing changes. Preserve the existing prototype as a reference and do not delete, deploy, or make paid API calls without my instruction. First, summarize your understanding of the product, identify any conflicting or unresolved decisions in the document, and propose a phased rebuild plan beginning with a complete non-AI iPad/TV flow. Distinguish specifications, implemented behavior, and tested behavior. Do not assume that an existing prompt or mockup has already been integrated.

