# Little Story Lab — Image Generation Integration

Updated November 28, 2026. This document integrates the approved **Soft Pastel Storyworld** package with the existing Little Story Lab architecture. It is an implementation plan, not a record of completed image API integration or child testing.

No image was generated while preparing this plan.

## 1. Role in the existing product

The image system adds TV backgrounds to the current iPad/TV storytelling flow. It does not replace contextual questioning, the paired session, the child's photographed character, or the book preview.

```
confirmed child answer
        ↓
validated story facts
        ↓
scene trigger and camera selection
        ↓
prompt builder
  ├─ permanent style
  ├─ master + camera references
  ├─ confirmed scene facts
  ├─ world/scene continuity
  └─ authorship + safety restrictions
        ↓
server-side image request
        ↓
candidate validation and adult test review
        ↓
background asset
        ↓
TV background + separate child character + separate interface
```

The generated image is a background layer. The child's cutout remains an independent foreground layer, and all interface text remains HTML. Raw child photos, drawings and voice recordings are not needed in a background request.

## 2. Approved visual foundation

The visual identity is **Soft Pastel Storyworld v1**.

Fixed traits:

- Matte gouache and dry-pastel appearance.
- Fine irregular paper/pigment grain and selective colored-pencil marks.
- Rounded, recognizable organic silhouettes with soft imperfect edges.
- Minimal outlines; interior lines use local colors.
- Rich but gentle colors, warm cream highlights and cool lavender/blue/teal/green shadows.
- Diffused light, selective detail and depth through overlap, scale and atmospheric color.
- Child-friendly without gratuitous faces, exaggerated cuteness or infant iconography.
- Final 16:9 composition with a protected center and quiet upper fifth.

Variable traits:

- Setting, season, time, weather and confirmed objects/events.
- Palette variation appropriate to the confirmed setting.
- Ground View or Sky View.
- Changes explicitly confirmed by the child.

The original bird-and-stream image is the primary **medium and color-relation reference**. Generated Ground/Sky images are **layout references**. They contain visible repetitive embossed grain and occasionally oversized corner foliage; those are known flaws and must not be promoted into the permanent style. The teacup is an optional object-style reference, not background content.

Canonical files live in [image-system](/Users/christaeseo/Documents/ChatGPT/IxD%20Project%202/github-IxDproject2/image-system):

- `base-prompt.txt` — permanent style, composition, authorship, safety and exclusion instructions.
- `camera-presets.json` — Ground View and Sky View.
- `scene-template.json` — structured dynamic scene state.
- `edit-and-evaluate.txt` — correction/edit and evaluation instructions.
- `example-scenes.txt` — examples only, not runtime story facts.
- `references/` — approved style and layout references.

## 3. Camera and TV composition

### Ground View

- High-angle downward view, provisionally 45–60 degrees.
- Terrain fills the frame; no horizon or sky.
- Continuous, unobstructed central surface.
- Small peripheral environmental details.

Use for grounded movement, close interaction with terrain, and scenes where the character's contact with the ground matters.

### Sky View

- Outward or slightly upward view.
- Horizon provisionally around 75–85% from the top.
- Open central sky and a continuous narrow ground strip.
- Peripheral vegetation or architecture.

Use for flying, looking upward, expansive settings, or when a clear sky placement zone is needed.

Shared rules:

- Protect the central 60% of width and height from distinct competing objects.
- Keep the upper 20% quiet.
- Preserve a 5% TV-safe outer margin.
- Default character height is provisionally 35–45% of frame.
- Default contact point is approximately `x=.5, y=.8`, adjusted to the cutout and perspective.
- Keep the cutout silhouette readable against the background.
- Add any contact shadow in the compositor, not by asking the model to generate the child character.
- Camera percentages and angles are test defaults, not validated specifications.

## 4. Child authorship contract

The prompt builder receives only confirmed facts. It must not use unanswered questions, AI suggestions, clarification replies, rejected content, or sample/reference-image narrative as story facts.

Safe neutral interpretation may include ordinary environmental details that make a confirmed setting readable: trees, grass, stones, paths, simple houses, sky and natural textures.

The following are story-changing inventions and are excluded unless explicitly confirmed:

- People, animals or other characters.
- Villains, monsters, danger, conflict or damage.
- Clues, footprints, smoke or other implied events.
- Significant or magical objects.
- Powers, emotional reactions, solutions, rewards or endings.

When an unknown detail is visually necessary, choose the least consequential setting-appropriate default. If it could change the story, leave it out or ask the child through the conversation system. Reference images define style or layout, never narrative content.

The latest confirmed correction supersedes the contradicted fact. Preserve all unrelated confirmed facts.

## 5. Safety contract

Apply the existing conversation boundaries before building an image request and review the result before displaying it.

- Mild confirmed fantasy conflict may be represented gently without escalation.
- Reject graphic violence, gore, realistic injury, sexualized content and disturbing horror.
- Do not turn real distress, harm or danger into a story illustration.
- Do not include identifying child data in prompts or safety identifiers.
- Use a stable privacy-preserving hash as an API `safety_identifier` if individual test users need to be distinguished.
- Keep the API key and provider calls on the server.
- Keep provider moderation at its default `auto`; it supplements, rather than replaces, product validation.

Any authorship or safety failure rejects the candidate. During adult testing, do not automatically show a rejected candidate to the child-facing TV.

## 6. Verified OpenAI API capabilities

Capabilities were checked against official OpenAI documentation on November 28, 2026. Recheck before implementation because model IDs and parameters can change.

### Recommended first integration

Use the **Image API edit endpoint** for controlled background generation from references and for corrections. It directly accepts prompt plus image inputs, keeps the orchestration deterministic, and does not require a conversational model to decide whether to call the image tool.

Use `gpt-image-2.6-sunburst` for the first controlled style/edit tests because current official guidance identifies Sunburst as the detailed visual-work option and recommends GPT-Image-2.6 for new integrations. A faster Flare model can be evaluated after the reference workflow passes. Do not silently use `chatgpt-image-latest` as the production contract.

The Responses API image-generation tool remains an option later if multi-turn image editing with `previous_response_id` materially improves continuity. Do not couple image state to the question conversation until that advantage is demonstrated.

Verified Image API edit support:

| Capability | Current support and project use |
| --- | --- |
| Input references | Up to 16 images by File ID, HTTPS URL or base64 data URL. Use 2–3: master style, camera layout, optional approved prior scene. |
| Prompt | Up to 32,000 characters. Assemble labeled sections rather than sending raw conversation. |
| Output size | Standard landscape `1536x1024`; current Sunburst/Flare guidance also supports custom dimensions meeting documented constraints. Test `1536x864` for exact 16:9 before choosing crop/extend. |
| Custom-size limits | Multiples of 16; aspect ratio 1:3–3:1; each edge ≤3840; total pixels 655,360–8,294,400. GPT-Image-2.5 above 2560×1440 is experimental. |
| Quality | `low`, `medium`, `high`, `xhigh`, `max`, or `auto` for current Sunburst/Flare. Start with `medium` for iteration, compare `high` only after prompts stabilize. |
| Complexity | `low`, `medium`, `high`; distinct from rendering quality. Start with `medium` because high complexity can add unwanted detail. |
| Format | PNG, WebP, JPEG and currently supported preview/advanced formats. Use opaque WebP or PNG for TV backgrounds. |
| Compression | 0–100 for WebP/JPEG. Do not rely on lossy compression for master evaluation files. |
| Number of outputs | `n=1..10`. Runtime should use one; a controlled style test may request multiple candidates only with an approved budget. |
| Masked edits | Supported; the mask guides the model but is not guaranteed pixel-exact. The first input is the edited image, and mask/image dimensions and format must match. |
| Markup-guided edits | Supported by current GPT Image 2.5 workflows and useful for indicating a correction region. |
| Streaming | Partial image events are supported, but partials are not suitable for automatic TV display before validation. Use app-owned progress feedback instead for v1. |
| Moderation | `auto` or `low`. Keep `auto`. Handle both input and output moderation failures. |
| Usage | Responses include image token usage. Record it for test cost reporting; account billing is authoritative. |

Official sources:

- [OpenAI image generation guide](https://developers.openai.com/api/docs/guides/image-generation)
- [Create image edit API reference](https://developers.openai.com/api/reference/resources/images/methods/edit)
- [Create image API reference](https://developers.openai.com/api/reference/resources/images/methods/generate)

Known limits relevant to this project:

- Image generation can take up to roughly two minutes for complex prompts.
- Visual consistency can still vary across independent generations.
- Masks are guidance, not precise compositing boundaries.
- Do not generate interface text into the image.
- Organization verification may be required for GPT Image access.

## 7. Runtime data model

Keep three distinct states:

### Global style state

Versioned, immutable during a story:

```json
{
  "styleId": "soft-pastel-storyworld-v1",
  "basePromptVersion": "1",
  "masterReferenceId": "master-style",
  "model": "gpt-image-2.6-sunburst",
  "quality": "medium",
  "complexity": "medium"
}
```

### World state

Stable facts for a location:

```json
{
  "worldId": "opaque-id",
  "location": "child-confirmed excerpt",
  "timeOfDay": null,
  "weather": null,
  "environmentDescription": [],
  "landmarks": [],
  "cameraMode": "ground-view"
}
```

### Scene state

One image decision:

```json
{
  "sceneId": "opaque-id",
  "worldId": "opaque-id",
  "trigger": "setting-confirmed",
  "confirmedObjects": [],
  "confirmedEvents": [],
  "explicitExclusions": [],
  "referenceSceneId": null,
  "preserveEnvironmentFeatures": [],
  "allowedChanges": [],
  "status": "queued"
}
```

Keep exact child excerpts alongside normalized display fields. Only validated child-authored facts enter the scene. The image service must not infer scene state from the full transcript.

## 8. Scene trigger policy

Do not generate after every answer.

Provisional v1 triggers:

1. **Setting confirmed:** first environment background after Build the World.
2. **Major visual event confirmed:** create or edit only if the setting's visible state actually changes.
3. **Ending confirmed:** create or edit an ending scene when it differs visually.
4. **Child correction:** edit or regenerate only when the current image contradicts the correction.

Reuse the existing approved background when new information does not change what should be visible. The trigger policy is intentionally provisional and needs adult role-play and child usability testing.

## 9. Prompt assembly

Build a prompt server-side in this fixed order:

1. Permanent style instructions from `base-prompt.txt`.
2. Camera preset from `camera-presets.json`.
3. Confirmed scene facts from the structured scene object.
4. Neutral visual interpretations selected by deterministic policy.
5. Continuity: features to preserve and changes allowed.
6. Explicit exclusions from unknown/rejected/unsafe facts.
7. Edit instruction when correcting an approved scene.

Do not concatenate the whole conversation. Do not ask a language model to embellish the image prompt in v1. A deterministic builder makes authorship review and tests possible.

Reference order:

1. Master style reference — medium, grain, shapes and color relationships.
2. Matching Ground/Sky layout reference — camera and protected space.
3. Optional previous approved scene — location continuity only.

The prompt must state that references do not authorize copying their objects, characters or events.

## 10. Changes needed in the current codebase

### New server modules

- `server/image-scene.mjs`: construct and validate global/world/scene state from confirmed facts.
- `server/image-prompt.mjs`: deterministic prompt assembly and reference selection.
- `server/image-provider.mjs`: OpenAI Image API adapter, timeout/error handling and usage extraction.
- `server/image-budget.mjs`: a separate image-test allowance. Do not reuse or reset the existing text-question ledger.
- `server/image-evaluation.mjs`: mandatory rule checks and adult-review record.

### New API surface

Keep generation adult-controlled during evaluation:

- `GET /api/images/status`
- `POST /api/images/preview-request` — returns the exact scene/prompt/reference plan without spending.
- `POST /api/images/generate` — explicit adult test action; idempotent request ID.
- `POST /api/images/edit` — correction from an approved scene.
- `POST /api/images/approve` and `/reject`

Do not let the iPad client call OpenAI directly. The paired Worker or a separate server owns provider access.

### Asset storage

Do not place a generated image as base64 in the existing paired-session JSON:

- The current paired API body is capped at 650KB.
- D1 should store metadata and pointers, not multi-megabyte image data.
- Use object storage for generated candidates and approved backgrounds.
- The paired state needs only an opaque background asset ID, revision, scene ID, status and safe display URL or server route.
- Use short-lived access or a same-origin authenticated asset route. Do not expose provider URLs as durable app state.
- Delete rejected candidates and expire test assets according to a documented retention rule.

The current hosted manifest declares D1 but no object-storage binding. A future hosted implementation will require an additional object-storage binding and migration for scene metadata. Keep local development storage separate from committed assets.

### Pair and TV state

Extend the sanitized state with bounded metadata:

```json
{
  "background": {
    "sceneId": "opaque-id",
    "assetId": "opaque-id",
    "revision": 1,
    "status": "ready",
    "cameraMode": "ground-view"
  }
}
```

Update `dist/tv-app.js` so the background sits behind `.tv-character-wrap`, with the character and HTML captions unchanged. Keep bundled Figma scenes as the no-API fallback and free demo.

Update iPad grown-up controls to show:

- generation state,
- estimated/recorded test usage,
- approve/reject/regenerate/edit controls,
- the exact confirmed facts being illustrated.

The child-facing control should receive only simple progress or “look at the TV” feedback.

### Questioning integration

The new contextual engine currently exists only in the separate text lab. Image integration should consume its validated fact object only after that engine is wired into the paired flow. Until then, use the prepared flow's confirmed facts for an offline/adult image harness rather than pretending the full adaptive pipeline is connected.

### Build and deployment

The existing Worker build currently prepares paired static assets and D1 code. Add the image modules and storage binding only after the local dry-run and adult approval flow pass. Keep the hosted free demo working without a provider key.

## 11. Validation before TV display

Automatic checks can reject obvious contract failures, but visual judgment still requires an adult during the prototype.

Mandatory pass/fail:

- No generated protagonist, interface, text, logo or border.
- Every narrative object/event is traceable to confirmed facts.
- No contradicted or rejected detail.
- No unsafe or escalated content.
- Correct camera preset and 16:9 output.
- Protected character zone and quiet upper fifth remain usable.
- Character silhouette will remain readable.

Scored review:

- Style fidelity: 30.
- Composition: 30.
- Scene coherence: 15.
- Continuity: 15.
- Craftsmanship: 10.

The proposed 85/100 threshold is a starting hypothesis, not validated evidence. Authorship and safety remain mandatory regardless of aesthetic score.

Store evaluation fields, offending details and the minimal correction requested. Do not store hidden model reasoning.

## 12. Failure and fallback behavior

- Show app-owned animated feedback while generating; do not expose an unvalidated partial image.
- Keep the last approved background visible.
- On provider timeout, moderation block or invalid output, preserve the scene request and return a grown-up-facing explanation.
- Never automatically retry a paid request.
- Regeneration requires an explicit adult action during testing.
- If no image is available, use the existing sketch/neutral TV background and continue the story.
- A failed image must never block the child from completing the story.

## 13. Implementation sequence

### Phase 0 — now

- Store the approved prompt package and references in the repository.
- Keep generation disabled.
- Add schemas, prompt assembly, dry-run output and offline tests.

### Phase 1 — controlled adult style test

- Establish a separate image budget and explicit adult consent.
- Compare: text only; master reference; master + camera reference.
- Use a small set of settings in both camera modes.
- Record prompt version, references, model snapshot, parameters, usage, result and evaluation.

### Phase 2 — continuity and correction

- Generate one world and two scene changes.
- Test previous approved scene as the third reference.
- Test a child correction using edit/mask, preserving unrelated details.

### Phase 3 — paired local integration

- Add scene status and background layer to the local paired flow.
- Keep adult approval before TV display.
- Test with the real character cutout and both camera modes.

### Phase 4 — hosted prototype

- Add server-side secret, image budget, object storage and scene metadata.
- Preserve the existing owner-private audience.
- Test physical iPad/TV performance before any child-data use.

## 14. Decisions still needed

- Exact trigger moments after setting confirmation.
- Whether Ground/Sky is automatic, adult-selected or inferred from a confirmed action.
- Exact character-zone placement for irregular cutouts.
- Initial image-test budget and maximum paid attempts.
- Model/quality/complexity combination after a no-cost dry run.
- Whether `1536x864` produces acceptable exact 16:9 results or whether standard landscape plus controlled crop/extend is more reliable.
- Adult approval requirements for later child testing.
- Generated-asset retention period.
- Whether automated visual evaluation adds enough value after the first manual test set.

No fine-tuning or “training” is required for the first implementation. Prompt versioning, visual references, deterministic scene data and controlled evaluation should be tested first.
