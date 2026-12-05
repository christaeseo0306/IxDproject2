# Little Story Lab — Demo Day Rebuild Brief

Updated: December 5, 2026  
Status: Source brief for a clean rebuild  
Repository: https://github.com/christaeseo0306/IxDproject2  
Final flow board: https://www.figma.com/board/yEJXG6p5prhUcUbiTDNZjh/Research?node-id=440-905

## 1. How to use this document

This document is the primary handoff for restarting Little Story Lab in a new AI chat and rebuilding the prototype from a clean GitHub structure.

The existing repository and prototype are references, not the architecture that the rebuild must preserve. Do not delete the existing prototype. Keep it available for assets, behavior comparisons, working code recovery, and documentation history.

Before changing code, read this document completely and inspect the Final Flow section in FigJam. Distinguish:

- **Decided product behavior**
- **Proposed implementation**
- **Unresolved decisions**
- **Implemented behavior**
- **Tested behavior**

Do not run paid API calls, deploy publicly, email participants, or use real child data merely from receiving this brief.

## 2. Project summary

Little Story Lab is a voice-led storytelling experience for children around age seven.

A child uses an iPad to scan a physical object, turn it into a character, draw a face and limbs, and create a short story. A connected TV acts as the shared stage where the character, AI questions, generated environments, story scenes, and final storybook appear.

The experience has two Story Building paths:

1. **What if…** provides a preset problem for a child who has difficulty beginning from a blank page.
2. **Completely Original Story** lets the child decide the environment, problem, solution, and result.

The child remains the author. The AI may help interpret answers, ask connected questions, transform approved visuals, generate scenes, and assemble the result. It must not silently add important story ideas that the child did not provide, except for the explicitly approved preset situation in What if mode.

## 3. Demo Day scope

### Supported physical object

The Demo Day prototype supports one recognized object:

- **Small espresso cup**

Scotch tape and general object recognition are post-demo work.

The camera may visually show other items, but only the espresso cup must be reliably recognized and selectable in the Demo Day build.

Required fallback options:

- Rescan the cup
- Select a prepared espresso-cup demo image
- Continue with a pre-cut espresso-cup asset if live segmentation fails

Object-recognition failure must not prevent the rest of the demonstration.

### Target audience and session

| Item | Demo assumption |
| --- | --- |
| Intended child age | Approximately seven |
| Child-facing language | English |
| Input device | iPad, landscape |
| Presentation display | TV or laptop connected to TV through HDMI |
| Target session | Approximately five minutes |
| Initial testing | Adult fictional role-play before real child use |

## 4. Device roles

### iPad: all direct interaction

- Start and reset
- Camera and object selection
- Cutout confirmation
- Drawing and erasing
- Character naming
- Story-mode selection
- Voice recording
- Live transcription
- Typed answers
- Review, edit, retry, and Next
- Adult-only test settings where needed

### TV: story stage

- Character transfer and reveal
- AI question presentation and voice
- Image-generation status
- Generated background and scene reveals
- Expressive acknowledgment
- Route-specific Story Progress Bar
- Storybook cover, scenes, ending, and video preparation

A native TV app is not required. Two synchronized browser routes are acceptable.

## 5. Final high-level flow

```text
Starting Screen
→ Onboarding
→ Character Setup
   → Intro
   → Camera
   → Espresso cup detection
   → Child selects outlined cup
   → Cutout confirmation
   → Drawing
   → Curio Style Transformation
   → Name
   → Name confirmation
   → Character moves from iPad to TV

→ Story Mode selection
   A. What if…
   B. Completely Original Story

→ Story Building
→ Story completion
→ AI-generated title and cover
→ Scene preview
→ Ending cover
→ Storybook video
→ Grown-up email step
→ Start over
```

## 6. Character Setup decisions

### Character Personality Conversation has been removed

Do not ask “What's [name] like?” during Character Setup. Personality and ability questioning are no longer part of the finalized Demo Day flow.

### Correct order

```text
Camera
→ Object detection and selection
→ Cutout confirmation
→ Drawing
→ Curio Style Transformation
→ Name
→ Name confirmation
→ TV transfer
```

### Object-detection interaction

- Support multiple visible candidate outlines in the interaction design.
- For Demo Day, only the espresso cup needs trained/reliable recognition.
- Emphasize the clearest supported candidate.
- The child chooses by tapping the outline.
- Suggested speech bubble: “Maybe we should bring this one to life!”
- Do not automatically select the object for the child.

### Drawing

The child can draw a face, arms, legs, and decorations directly on the cutout.

Preserve these existing decisions:

- Warm cream paper texture
- Paper holes near the top
- Supplied crayon SVG and eraser SVG
- Textured wax-crayon stroke
- Undo and redo
- Unselected crayon shows about 40% of the asset
- Selected crayon shows about 70%
- Selection moves smoothly left; previous selection returns right
- Crayon does not resize when selected
- Eraser follows the same movement logic
- Crayon shadow: `0 4px 4px`, black at about 10% opacity

### Curio Style Transformation

The object is transformed into the approved Curio art style after drawing.

The transformation must:

- Preserve the child's face, arms, legs, and other pen strokes
- Preserve their placement and intended expression
- Restyle the physical object into the Curio visual world
- Avoid replacing the child-created marks with AI-invented alternatives
- Avoid adding accessories, powers, personality, or story meaning

This is an image-to-image transformation, not a new character-design task.

The exact retry policy is unresolved; see Section 17.

## 7. Story Mode A — What if…

### Purpose

What if mode supports a child who finds it difficult to invent a story from a blank page.

The prototype supplies one pre-approved starting problem. The AI does not dynamically invent the preset during the Demo Day experience.

### Authorship boundary

The application provides:

- Initial setting/problem stated in the approved preset

The child provides:

- Solution
- Optional reasoning or action detail
- Result/ending

### Proposed maximum length

- Basic flow: two questions
- Maximum: three questions
- Ask a follow-up only when the answer lacks enough context to understand or illustrate the solution
- If the child already supplies the result, skip the Result question

### Proposed structure

```text
Preset What if situation
→ How does [name] solve or respond to it?
→ Optional connected follow-up
→ What happens afterward? (only if needed)
→ My book
```

### Progress Bar

Use wording specific to this scaffolded route rather than the Original Story labels.

Proposed labels:

```text
What if… → Your idea → What happened? → My book
```

Final labels may be refined during UI design, but this route should not display Place and Uh-oh! as if the child created the preset setting/problem.

### Unresolved preset

Choose one exact Demo Day What if situation before implementation. Current candidates are:

1. “[Name]'s home is filled with water.”
2. “Water carries [name]'s friend away.”

These create different goals and must not be mixed accidentally.

## 8. Story Mode B — Completely Original Story

### Purpose

The child creates the story from the environment through the result. The AI asks connected questions but does not supply important plot ideas.

### Internal phases

```text
Environment
→ Problem
→ Solution
→ Result
→ My book
```

### Child-facing Progress Bar

```text
Place → Uh-oh! → Then… → The end → My book
```

### Example espresso-cup flow

The wording is illustrative, not a fixed script.

| Phase | Contextual question | Example child answer |
| --- | --- | --- |
| Environment | Where does Cuppy's story happen? | In a giant kitchen sink. |
| Optional environment detail | What does the sink look like to someone as small as Cuppy? | The plates look like mountains, and the spoons look like roads. |
| Problem | What happens in the sink one day? | The water turns on and carries Cuppy's friend away. |
| Solution | How does Cuppy get to the friend? | Cuppy runs between the plates and rides a sponge like a boat. |
| Result | What happens when Cuppy reaches the friend? | Cuppy pulls the friend onto the sponge, and they ride home safely. |

### Flexible question count

Environment and Solution do not require two questions.

```text
Answer contains enough child-authored context to understand and draw the scene
→ Do not ask another question
→ Save facts
→ Generate the scene
→ Continue

Answer lacks necessary context
→ Ask one short, connected follow-up
```

Do not ask questions merely to fill a predetermined number.

## 9. Contextual-questioning rules

- Read the full confirmed conversation and latest answer.
- Ask one question at a time.
- Connect the question to information the child actually supplied.
- Use familiar, concrete English, ideally fewer than 16 words.
- Do not ask for information already supplied.
- Do not mechanically ask why.
- Ask no more than two reasoning questions within a phase; usually zero or one is enough.
- Accept corrections.
- If the child is unsure, neutrally rephrase once, then skip without suggestions.
- Avoid pronouns when possible. Use the character's name or restructure the sentence.
- If a fallback pronoun is unavoidable, use they/their until the child supplies otherwise.

### Child-authorship boundary

In Completely Original Story mode, do not invent:

- Characters
- Powers
- Environments
- Problems
- Solutions
- Important actions
- Feelings or morals
- Endings

Incidental visual dressing that does not change the story may come from the approved image style system. For a giant kitchen sink, dishes, bubbles, a faucet, or a dish rack may be visual dressing. A sponge boat is a solution and must come from the child.

## 10. Answer capture and confirmation

Do not create a separate “Is this right?” screen after every question.

Use one review state:

```text
Child speaks
→ Show live transcription
→ AI lightly rewrites it as a readable sentence
→ Show the rewritten sentence
→ Try again / Edit / Next
```

Suggested label:

> You said…

The rewrite may fix fragments, grammar, and readability, but it must not add story facts.

Example:

```text
Raw speech:
“She runs and sponge and gets friend.”

Allowed rewrite:
“Cuppy runs to a sponge and rides it to reach the friend.”
```

If the transcript does not clearly support “rides,” the AI must not add it. The rewrite should remain traceable to the child's actual words.

`Next` confirms the displayed sentence and triggers story-state processing.

## 11. Progress Bar and stage triggers

The Progress Bar responds to confirmed story facts, not question count.

The AI may extract facts and recommend the next phase. The application owns the actual stage transition.

```text
Child presses Next
→ App confirms displayed answer
→ AI extracts facts with evidence and suggests next phase
→ App validates allowed facts and transition
→ App saves story state
→ App updates Progress Bar
→ App starts scene generation when required
```

Recommended AI response shape:

```json
{
  "cleanAnswer": "Cuppy rides a sponge to reach the friend.",
  "facts": [
    {
      "type": "action",
      "value": "Cuppy rides a sponge",
      "evidence": "rides a sponge"
    }
  ],
  "stageAssessment": {
    "currentStageComplete": true,
    "suggestedNextStage": "result"
  },
  "nextQuestion": {
    "text": "What happens when Cuppy reaches the friend?",
    "focus": "result"
  }
}
```

Validate the stage value, evidence, current state, required facts, and confirmed answer before advancing.

If one answer contains solution and ending, save both, animate the completed phases sequentially, and skip the redundant Result question.

## 12. Image-generation interaction

After a scene-forming answer is confirmed:

### iPad

- Disable Voice Button
- Disable Type Instead
- Do not show the next question yet
- Show a clear non-interactive generation state

### TV

- Acknowledge the confirmed answer
- Show that the scene is being created from the answer
- Use expressive progress animation
- Reveal the completed image
- Prompt the child to look back at the iPad

```text
Answer confirmed
→ Input disabled
→ TV generation state
→ Scene reveal
→ “Look back at your iPad”
→ Next question/input enabled
```

Image failure must have a placeholder/fallback and must not destroy the story state. The exact timeout policy is unresolved.

## 13. AI-generated book title

The AI creates a short title from:

- Character name
- Main setting
- Main problem or adventure
- Key solution when useful

Example:

> Cuppy and the Sponge Boat

Title rules:

- Short and easy to read aloud
- No new characters, objects, or events
- Preserve the child's meaning
- Prefer a concrete phrase over a moral or abstract theme

## 14. Storybook and email result

The result flow is:

```text
Completion screen
→ AI-generated title and book cover
→ Story scenes
→ Ending cover
→ Storybook video prepared
→ Grown-up email step
→ Start over
```

The goal is to let a grown-up receive/download the storybook video by email.

Do not ask the child for personal contact information during the story. The email step should be visually and behaviorally separated as a grown-up action.

The exact video-production technique and parent gate are unresolved.

## 15. UX principles

1. **Use language children understand.** Familiar words, one idea at a time, large readable text, aligned spoken/written wording.
2. **Make the next action obvious.** One main task and one prominent primary action per screen.
3. **Make feedback expressive and dynamic.** The child should clearly notice that an action was received, changed the story, and caused the next state.
4. **Keep interaction consistent and forgiving.** Predictable controls, large touch targets, replay, editing, typing, retry, skipping, and safe recovery.

Feedback should communicate cause and effect rather than grade the child's creativity.

## 16. Visual direction

- Global background: `#FFFDF8`
- Warm paper textures and handmade surfaces
- Torn-paper question/title areas
- Bright lime primary interaction accent
- Large central character/scene content
- Rounded child-friendly controls
- CTA components based on the approved Figma design system
- Consistent voice control across screens
- Live interim transcript while listening
- No separate “Hmm…” label in the thinking state
- Active Progress Bar stage larger than inactive stages
- No old TV story header with product name, stage tabs, or pairing code

Inspect the latest Figma Design frames before implementing visual screens. The FigJam board defines flow, not finished visual styling.

## 17. Decisions still required

Resolve these before or during the corresponding implementation phase:

1. **Exact What if preset:** flooded home or friend carried by water.
2. **Curio retry:** one retry, unlimited retry, or accept/go back to drawing.
3. **Image timeout:** how long the experience waits before using a fallback.
4. **Storybook video:** assembled scenes with narration/motion, or image-to-video generation per scene.
5. **Grown-up email gate:** how the experience distinguishes the adult step.
6. **Actual delivery service:** email attachment, expiring download link, or both.
7. **Onboarding content:** the Final Flow currently contains four in-progress onboarding screens.

Do not silently make product decisions for these items. Propose options and get owner approval.

## 18. Two-AI work division

Treat the work as one project with two workstreams.

### Workstream A — AI Behavior and Media System

This collaborator owns specifications and output-quality evaluation for:

- Contextual questioning
- Answer cleanup without changing meaning
- Story-fact extraction and stage recommendation
- Curio Style Transformation
- Background and scene generation
- Book-title generation
- Future subtle video/motion generation
- Safety and child-authorship rules
- Provider/model comparison

This collaborator should deliver versioned specifications, not directly change production prototype code unless explicitly asked.

Required documents:

```text
CONTEXTUAL_QUESTIONING_SPEC_v1.md
CURIO_TRANSFORMATION_SPEC_v1.md
SCENE_GENERATION_SPEC_v1.md
BOOK_TITLE_SPEC_v1.md
VIDEO_OUTPUT_SPEC_v1.md
```

Every specification should contain:

1. Version and status
2. Purpose and exact point in the flow
3. Required and optional inputs
4. Structured output schema
5. Permanent instructions
6. Dynamic prompt template
7. Child-authorship and safety constraints
8. Good and bad examples
9. Evaluation checklist
10. Verified provider/model/settings recommendation
11. Latency and cost assumptions labeled as estimates
12. Failure and fallback behavior

Allowed statuses:

- Draft
- Testing
- Approved for Prototype
- Implemented
- Tested in Prototype

### Workstream B — Prototype and Integration

This collaborator owns:

- Clean repository/application structure
- iPad and TV views
- Pairing and synchronization
- Camera, object selection, and cutout fallback
- Drawing interaction
- Character transfer to TV
- Route selection
- Conversation UI and live transcription
- Answer review/edit/Next state
- Story state machine and route-specific Progress Bars
- AI provider adapters and schema validation
- Curio, image, title, voice, and video integration
- Loading, timeout, error, retry, and offline/prepared fallbacks
- API keys, cost logging, tests, GitHub, and deployment

The prototype collaborator must not silently change approved behavior/media specifications. Technical conflicts should be documented and returned for a product decision.

### Shared rule

Do not let both collaborators edit the same source files or branch simultaneously. The AI Behavior collaborator hands off a reviewed Markdown specification. The Prototype collaborator records exactly which specification version the code implements.

## 19. Tasks for the AI Behavior and Media collaborator

### Priority 1 — Contextual Questioning Spec

Define both routes separately:

- What if route with one fixed preset
- Completely Original Story route

Include:

- Flexible question count
- Enough-context criteria for every phase
- Answer cleanup constraints
- Multi-fact answers that skip future questions
- Pronoun avoidance
- “I don't know,” correction, and child-question behavior
- Fact/evidence extraction schema
- Route-specific stage recommendations
- Test conversations for concise, detailed, uncertain, and contradictory answers

### Priority 2 — Curio Transformation Spec

Define:

- What the Curio style changes
- What child pen strokes must remain unchanged
- Reference images
- Input/output format
- Transparent-background handling
- Consistency evaluation
- Failure cases such as missing limbs, replaced face, or added accessories

### Priority 3 — Scene Generation Spec

Define:

- Soft Pastel Storyworld style
- Environment background versus story scene
- Ground/Sky composition presets
- Character placement space
- Scene continuity
- Incidental visual dressing versus forbidden invented story facts
- Input schema from confirmed story facts
- Three-scene output for the Original Story example
- What if scene requirements after the preset is finalized

### Priority 4 — Book Title Spec

Define a very small structured task that returns two or three short title candidates grounded only in confirmed story facts.

### Priority 5 — Video Output Spec

Compare:

- Assembled story video using still scenes, narration, transitions, and subtle controlled motion
- Per-scene image-to-video generation

Recommend a Demo Day approach based on reliability, latency, consistency, and cost.

## 20. Clean rebuild plan for the Prototype collaborator

### Phase 1 — Non-AI vertical slice

Build the complete flow with prepared assets and answers:

- Home/test navigation
- iPad and TV routes
- Pairing/session state
- Espresso-cup camera recognition plus fallback
- Cutout confirmation
- Drawing
- Mock Curio transformation
- Naming and TV transfer
- Story route selection
- Prepared What if flow
- Prepared Original Story flow
- Route-specific progress
- Mock image-generation states
- Book/result and mock video/email states

The entire flow must complete without a paid API.

### Phase 2 — Contextual conversation

Connect the approved specification through an adapter. Add structured story state, evidence validation, answer cleanup, question skipping, AI On/Off mode, and deterministic fallback.

### Phase 3 — Curio and scene image generation

Connect the approved visual specifications. Add approve/retry, continuity state, timeouts, placeholders, and cost tracking.

### Phase 4 — Voice and narration

Connect the selected expressive TTS provider, prevent overlap with recording, and cache repeatable audio where appropriate.

### Phase 5 — Storybook video and email

Implement the selected reliable video approach, grown-up gate, delivery service, privacy-safe retention, and expired-link behavior.

## 21. First implementation milestone

The first milestone is complete when:

> The Demo Day espresso cup can be selected or loaded through fallback, cut out, decorated, transformed through a mock Curio state, named, moved to TV, taken through either prepared story route, and displayed in a completed storybook result while iPad and TV stay synchronized.

This milestone must work without live paid AI.

## 22. Starter prompt — AI Behavior and Media chat

> Read `DEMO_DAY_REBUILD_BRIEF.md` completely. You are responsible only for Little Story Lab's AI Behavior and Media System: contextual-questioning behavior, answer cleanup, story-fact extraction, Curio Style Transformation guidance, scene-generation prompts/evaluation, title generation, and future video-output guidance. Do not modify prototype code. First summarize the two Story Building routes and identify only the unresolved decisions that block your specifications. Then propose the structure of `CONTEXTUAL_QUESTIONING_SPEC_v1.md`. Preserve child authorship and distinguish prompting/reference-based iteration from actual model fine-tuning. Do not make paid API calls without my explicit approval.

## 23. Starter prompt — Prototype rebuild chat

> Read `DEMO_DAY_REBUILD_BRIEF.md` completely and inspect the linked Final Flow FigJam section before changing code. You own the clean prototype rebuild and integration, not the content principles themselves. Preserve the existing prototype as a reference. Begin by auditing the repository and proposing a clean architecture and phased implementation plan for the complete non-AI iPad/TV vertical slice. Demo Day supports only the small espresso cup and must include a prepared-asset fallback. Do not connect paid APIs, deploy, delete old work, or silently decide the unresolved product questions. Record which behavior/media specification version each integration implements.

