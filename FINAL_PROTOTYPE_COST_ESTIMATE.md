# Little Story Lab — Prototype Cost Summary

Updated November 30, 2026

## The short answer

For the final prototype, the best balance is:

- OpenAI generates contextual questions.
- ElevenLabs reads the questions aloud.
- OpenAI generates four still story backgrounds.
- The website adds gentle motion to those backgrounds and the child’s character.

This version should cost approximately **$0.20–$0.36 per five-minute session**.

With a combined $10 usage budget, expect approximately **20–39 practical test sessions** after leaving room for retries and slightly longer conversations.

> Important: OpenAI and ElevenLabs are billed separately. Adding $10 to OpenAI does not add ElevenLabs credits.

## Recommended version

| Feature | Service | Cost per session |
|---|---|---:|
| Contextual questions | OpenAI | Less than $0.01 |
| Natural voice | ElevenLabs | $0.04–$0.08 |
| Four story backgrounds | OpenAI Image API | $0.16–$0.28 |
| Gentle environment motion | Website animation | $0 |
| Character movement | Website animation | $0 |
| Speech recognition | Runs locally on iPad | $0 |
| Object outlining and cutout | Runs locally on iPad | $0 |
| Optional object label recognition | One vision input after cutout selection; child confirmation required | Counted within the text/vision test allowance |
| **Estimated total** |  | **$0.20–$0.36** |

## What $10 can produce

| Prototype version | Cost per session | Practical sessions with $10 |
|---|---:|---:|
| Questions and voice only | $0.04–$0.08 | 95–190 |
| One background with gentle motion | $0.08–$0.15 | 50–95 |
| Four backgrounds with gentle motion | $0.20–$0.36 | **20–39** |
| Four AI-generated animated loops | $1.20–$2.16 | 4–8 |

“Practical sessions” include a 20% buffer for retries, longer sentences and small variations in image cost.

## Why we should not generate four AI videos

Generating a different AI animation for every story scene would make the prototype much more expensive and less consistent.

It may also:

- Change the illustration between frames.
- Introduce objects the child did not mention.
- Make the character or environment look different between scenes.
- Take longer to produce.
- Reduce a $10 budget to only a few sessions.

Instead, the website should animate the actual generated illustration.

Examples:

- Trees sway gently.
- Clouds drift slowly.
- Water ripples.
- Light flickers softly.
- The child’s cutout bobs, tilts, flies or bounces.

This motion is created in the browser and does not create another API charge.

## Where the money goes

### 1. Contextual questions

The prototype has already measured eight successful OpenAI question calls.

- Average cost per question: approximately **$0.000073**.
- Eight-question conversation: approximately **$0.0006**.

Question generation is a very small part of the budget.

### 2. ElevenLabs voice

ElevenLabs currently charges approximately:

- v4 Turbo or Flash: **$0.04 per 1,000 characters**.
- Higher-cost v4 or Multilingual models: **$0.08 per 1,000 characters**.

A session with short questions, acknowledgments and transitions should use approximately **$0.04–$0.08** of v4 Turbo/Flash speech.

To control voice costs:

- Generate each sentence once.
- Cache the audio.
- “Hear again” should replay cached audio for free.
- Use short child-friendly questions.

### 3. Story background images

The current image setup uses:

- GPT-Image-2.6 Sunburst.
- 1536 × 864 resolution.
- Medium quality.
- Two visual reference images.
- Child-confirmed story information.

The official output estimate is about **$0.0277 per image** before prompt and reference-image input costs.

For planning, use:

- **$0.04–$0.07 for one completed background**.
- **$0.16–$0.28 for four completed backgrounds**.

This range should be replaced with the real amount after the first successful image request.

### 4. Motion

Recommended motion has no API cost.

The website analyzes the finished scene and applies a small approved movement:

| Existing element | Allowed motion |
|---|---|
| Trees and grass | Gentle sway |
| Clouds | Slow drift |
| Water | Small ripple |
| Fire | Local flicker; never spreads |
| Light or stars | Small brightness pulse |
| Character cutout | Bob, tilt, bounce or fly |

Every scene follows the same limits:

- 1.5–2 second seamless loop.
- Locked camera.
- No new objects.
- No redesigning the scene.
- No more than two environmental movements.
- Weather only moves if the child confirmed it.

## Two separate budgets

### OpenAI balance

Pays for:

- Contextual questions.
- Still background images.
- Optional adult-controlled AI animation experiments.

Recommended starting balance: **$10**.

### ElevenLabs balance or plan

Pays for:

- Spoken questions.
- Spoken acknowledgments.
- Spoken transitions.

Start with the free allowance if it supports the selected voice and API access. Otherwise use the lowest plan that covers the test sessions.

## Suggested research budget

For 10 children completing two sessions each:

- Total sessions: 20.
- Four still scenes per session.
- Gentle browser-based motion.
- ElevenLabs voice.

Estimated variable API usage: **$4.02–$7.24**.

Because OpenAI and ElevenLabs may require separate payments or minimum plans, a safer combined research allowance is **$15–$20**, even though the actual generated content may cost less than $10.

## Cost controls the prototype should enforce

1. Separate On/Off controls for Question AI, Image AI and Voice AI.
2. Adult confirmation before any paid service is enabled.
3. One default image request per story scene.
4. Adult approval before regenerating an image.
5. No automatic retry after a failed paid request.
6. Cache every completed image and voice clip.
7. Prevent duplicate charges from repeated taps.
8. Use free browser motion by default.
9. Keep AI-generated animation behind an experimental adult setting.
10. Show cost by feature and session on the usage dashboard.

## What we need to measure next

The current numbers are sufficient for planning, but not yet final.

1. Add OpenAI API credit.
2. Generate one successful background and record its real cost.
3. Select and connect one ElevenLabs voice.
4. Run one complete eight-question session and record voice cost.
5. Generate four scenes from one completed story.
6. Test free deterministic movement on all four scenes.
7. Update this document with measured session averages.

## Sources

- [OpenAI GPT-Image-2.6 Sunburst pricing](https://developers.openai.com/api/docs/models/gpt-image-2.6-sunburst)
- [OpenAI image generation and animated GIF guidance](https://developers.openai.com/api/docs/guides/image-generation)
- [OpenAI video generation guide](https://developers.openai.com/api/docs/guides/video-generation)
- [ElevenLabs API pricing](https://elevenlabs.io/pricing/api)
- [ElevenLabs streaming text-to-speech API](https://elevenlabs.io/docs/api-reference/text-to-speech/stream)
- Local question-API usage recorded on November 29, 2026
