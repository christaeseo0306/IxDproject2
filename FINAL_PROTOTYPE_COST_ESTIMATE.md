# Little Story Lab — Final Prototype Cost Estimate

Updated November 30, 2026.

This document estimates the operating cost of a complete Little Story Lab test session using the planned iPad + TV prototype. It separates measured costs from planning estimates and should be updated after the first successful image and voice sessions.

Prices can change. The prototype should record actual provider usage after every successful request instead of relying permanently on these estimates.

## 1. Recommended final-prototype configuration

The recommended configuration balances conversational quality, visual richness, consistency and cost:

- **Contextual questions:** OpenAI `gpt-6-luna`.
- **Voice output:** ElevenLabs v4 Turbo or Flash through the streaming TTS endpoint.
- **Voice input:** local Whisper Tiny English in the iPad browser.
- **Object recognition and cutout:** local MediaPipe/Transformers processing.
- **Scene illustration:** OpenAI `gpt-image-2.6-sunburst`, 1536 × 864, medium quality, with two approved style/layout references.
- **Motion:** deterministic browser animation applied to separated image regions and the independent child-character cutout.
- **TV delivery:** paired browser view on a laptop connected by HDMI.
- **Number of final story scenes:** provisionally four.

The recommended motion system does **not** generate a new AI video for every scene. It analyzes each illustration, isolates eligible regions such as foliage, clouds or water, and applies restrained reusable motion presets. This preserves the original illustration and adds no per-session API cost.

## 2. Session assumptions

The baseline estimate assumes:

- One child session lasts about five minutes.
- The conversation asks up to eight contextual questions.
- Questions are short and grounded in the child’s previous answer.
- Spoken output includes questions, brief acknowledgments and phase transitions.
- A voice clip is generated once and cached; “Hear again” replays the cached clip.
- The final story has four illustrated scenes.
- Each scene uses the same approved style system and child-confirmed story facts.
- Motion is a 1.5–2 second seamless loop with a locked camera and no more than two moving environmental regions.
- The photographed character remains separate from the AI-generated background.

## 3. Cost by feature

### 3.1 Contextual question generation

The current implementation uses OpenAI `gpt-6-luna` and sends the complete bounded conversation context on each turn.

Measured adult role-play results from November 29, 2026:

| Measurement | Result |
|---|---:|
| Successful question calls measured | 8 |
| Lowest successful call | $0.000053 |
| Highest successful call | $0.000105 |
| Average successful call | $0.000073 |
| Total for eight successful calls | $0.000587 |

**Planning allowance:** $0.0006–$0.002 per session.

Question generation is not a meaningful cost driver at the current model and question cap. Failed calls are logged separately and are not treated as successful usage in the cost dashboard.

### 3.2 ElevenLabs voice generation

ElevenLabs API pricing currently lists:

| Model group | Approximate API price |
|---|---:|
| v4 Turbo / Flash | $0.04 per 1,000 characters |
| v4 / Multilingual v2 | $0.08 per 1,000 characters |

A five-minute Little Story Lab session is expected to synthesize approximately 1,000–2,000 characters when questions, brief acknowledgments and transitions are voiced.

| Voice configuration | Estimated session cost |
|---|---:|
| Questions only, v4 Turbo/Flash | $0.02–$0.04 |
| Questions + acknowledgments/transitions, v4 Turbo/Flash | $0.04–$0.08 |
| Higher-cost v4/Multilingual equivalent | $0.08–$0.16 |

**Recommended planning allowance:** $0.04–$0.08 per session using v4 Turbo or Flash.

Streaming changes when playback begins, not the character-based price. Every generated sentence should be cached so replaying it produces no new TTS request.

ElevenLabs billing is separate from OpenAI API billing. An OpenAI credit balance cannot pay for ElevenLabs voice generation.

### 3.3 Speech recognition

The current prototype bundles Whisper Tiny English and performs speech recognition locally in the browser.

| Item | Per-session API cost |
|---|---:|
| Local Whisper transcription | $0 |

This estimate excludes a future cloud speech-to-text service. If local recognition is not reliable enough on the test iPad, cloud transcription should be budgeted and evaluated separately.

### 3.4 Object recognition and character cutout

Object candidates and foreground segmentation currently run locally using bundled browser models.

| Item | Per-session API cost |
|---|---:|
| Object recognition | $0 |
| Background removal/cutout | $0 |
| Character decoration | $0 |

These features consume device processing time but do not create a provider charge.

### 3.5 Still environment illustrations

The planned background request uses:

- OpenAI `gpt-image-2.6-sunburst`.
- 1536 × 864 output.
- Medium quality and complexity.
- One permanent style prompt.
- Two approved reference images.
- Child-confirmed scene information.
- No protagonist rendered into the background.

The official OpenAI calculator estimates **924 image output tokens**, or **$0.02772 in output cost**, for a 1536 × 864 medium-quality GPT-Image-2.6 image. Text input and the two reference images add input-token cost.

Because the project has not yet completed a successful paid image request, the all-in amount is still a planning estimate.

| Illustration count | Estimated session cost |
|---|---:|
| One generated setting background | $0.04–$0.07 |
| Four generated story scenes | $0.16–$0.28 |

**Recommended planning allowance for the expanded four-scene prototype:** $0.16–$0.28 per session.

The dashboard must replace this range with measured cost as soon as the first successful generation returns provider usage.

### 3.6 Deterministic scene motion — recommended

The recommended motion engine identifies eligible elements in each generated image, isolates them as layers or masks, and applies predefined browser motion:

- Foliage: gentle mesh sway.
- Clouds: slow drift.
- Water: subtle ripple.
- Fire: local flicker without spreading.
- Light: small brightness pulse.
- Character: independent bob, tilt, bounce or flying path.

| Item | Per-session API cost |
|---|---:|
| Motion target rules | $0 |
| Local segmentation/masks | $0 |
| CSS/WebGL animation | $0 |
| Character motion presets | $0 |

This option supports varied environments while keeping timing, amplitude and behavior consistent. It should be the default final-prototype motion approach.

### 3.7 AI-generated animated GIFs — optional experiment

GPT-Image-2.6 can generate animated GIFs through the Image API using parameters such as `frame_count` and `frame_duration_ms`. A representative loop might use nine frames at 200 ms each for a 1.8-second animation.

Animation creates multiple image frames, so it is materially more expensive than applying deterministic movement to one still. Until the first successful GIF request returns usage, use a conservative estimate:

| Animated output | Estimated incremental cost |
|---|---:|
| One short AI-generated loop | $0.25–$0.45 |
| Four short AI-generated loops | $1.00–$1.80 |

If a still is generated first and then edited into a GIF, both still-generation and animation costs apply.

AI GIFs should therefore be an adult-controlled experiment, not the default for every child session.

### 3.8 Full video generation — not recommended for this prototype

OpenAI’s Sora Videos API currently targets longer asynchronous video generation. Current Sora 2 API documentation describes 16- and 20-second outputs. This is not a good fit for a restrained 1–2 second storybook loop.

Full video generation would add:

- Higher per-scene cost.
- Longer waiting time.
- More visual drift and hallucinated content.
- A second rendering job lifecycle.
- More difficult character/background separation.

It is excluded from the recommended final-prototype budget.

### 3.9 Pairing, hosting and storage

The current local laptop + HDMI test setup has no incremental hosting charge. Temporary paired-session data and generated files are stored locally.

| Deployment mode | Planning cost |
|---|---:|
| Local laptop + HDMI | $0 incremental |
| Static prototype hosting | Often free/low-cost at prototype scale |
| Production database and asset storage | Not included; provider and retention policy not yet selected |

Production hosting should be estimated only after retention, authentication, expected traffic and privacy requirements are defined.

## 4. Total estimated session cost

### Scenario A — conversation only

Includes contextual questions and ElevenLabs voice. Uses no generated images.

| Component | Cost |
|---|---:|
| Contextual questions | $0.0006–$0.002 |
| ElevenLabs voice | $0.04–$0.08 |
| Local speech/cutout/motion | $0 |
| **Estimated total** | **$0.041–$0.082** |

Theoretical sessions per $10: **121–243**.

Practical allowance with a 20% buffer for retries and longer speech: **approximately 95–190 sessions**.

### Scenario B — one background with deterministic motion

| Component | Cost |
|---|---:|
| Questions + voice | $0.041–$0.082 |
| One still background | $0.04–$0.07 |
| Deterministic motion | $0 |
| **Estimated total** | **$0.081–$0.152** |

Theoretical sessions per $10: **65–123**.

Practical allowance with a 20% buffer: **approximately 50–95 sessions**.

### Scenario C — four illustrated scenes with deterministic motion

This is the recommended expanded final prototype.

| Component | Cost |
|---|---:|
| Questions + voice | $0.041–$0.082 |
| Four still illustrations | $0.16–$0.28 |
| Deterministic scene and character motion | $0 |
| **Estimated total** | **$0.201–$0.362** |

Theoretical sessions per $10: **27–49**.

Practical allowance with a 20% buffer: **approximately 20–39 sessions**.

### Scenario D — four AI-generated animated loops

| Component | Cost |
|---|---:|
| Questions + voice | $0.041–$0.082 |
| Four still illustrations | $0.16–$0.28 |
| Four AI-generated loops | $1.00–$1.80 |
| **Estimated total** | **$1.20–$2.16** |

Theoretical sessions per $10: **4–8**.

This scenario is not recommended for regular testing.

## 5. Recommended initial credits and limits

OpenAI and ElevenLabs require separate balances or plans.

### OpenAI

Recommended initial credit: **$10**.

Use it for:

- Contextual questions.
- Still environment generation.
- A very small number of adult-controlled animation experiments.

Recommended controls:

- Set a low organization/project usage limit.
- Permit one still per scene.
- Require an adult action for regeneration.
- Do not retry a failed image request automatically.
- Display remaining prototype allowances before starting.

### ElevenLabs

Start with the free allowance if API use and the selected voice are supported. Otherwise choose the lowest plan that covers the planned test volume.

Recommended controls:

- Use v4 Turbo or Flash.
- Cache every completed utterance.
- Replay cached audio for “Hear again.”
- Limit speech to the question, a short acknowledgment and essential transition language.
- Set a provider usage limit when available.

### Practical research budget

For an initial study of 10 children with two sessions each:

- 20 sessions using four still scenes and deterministic motion.
- Estimated variable usage: approximately **$4.02–$7.24** total.
- A **$10 OpenAI/voice operating envelope** is plausible only if the ElevenLabs plan or free allowance covers much of the voice usage.
- If treating provider payments as one combined research budget, reserve **$15–$20** to accommodate separate service minimums, retries and visual experimentation.

## 6. Cost-control requirements for implementation

The final prototype should enforce:

1. Independent On/Off controls for question, image and voice APIs.
2. Adult confirmation before paid features are enabled.
3. Separate per-provider call and spending allowances.
4. No automatic retry for paid image, animation or voice requests.
5. Idempotency keys to prevent duplicate charges from repeated taps.
6. Audio caching so replay is free.
7. Image caching so revisiting a scene is free.
8. One default image per scene; regeneration requires adult approval.
9. Deterministic local motion by default.
10. AI-generated animation only behind an experimental adult control.
11. Daily and session-level usage reporting by feature.
12. Successful and failed calls shown separately.

## 7. Measurement plan

Before relying on the projections:

1. Add OpenAI API credit.
2. Complete one successful still-background request.
3. Record input tokens, image tokens, output tokens and actual estimated cost.
4. Connect one selected ElevenLabs voice.
5. Run one complete eight-question session.
6. Record characters synthesized, TTS requests and voice cost.
7. Produce four final-scene stills from one story.
8. Test deterministic motion on all four environments.
9. Optionally generate one nine-frame GIF and record its true cost.
10. Replace all planning ranges in this document with measured averages and conservative upper bounds.

## 8. Sources

- [OpenAI GPT-Image-2.6 Sunburst model and token pricing](https://developers.openai.com/api/docs/models/gpt-image-2.6-sunburst)
- [OpenAI image generation, custom sizes, cost calculator and animated GIF output](https://developers.openai.com/api/docs/guides/image-generation)
- [OpenAI Sora video generation guide](https://developers.openai.com/api/docs/guides/video-generation)
- [ElevenLabs API pricing](https://elevenlabs.io/pricing/api)
- [ElevenLabs streaming text-to-speech API](https://elevenlabs.io/docs/api-reference/text-to-speech/stream)
- Local measured question usage: `.sites-runtime/api-usage.json` on November 29, 2026.

## 9. Current confidence and open variables

High-confidence values:

- Measured contextual-question cost.
- ElevenLabs listed character pricing.
- GPT-Image-2.6 output-token rate and calculated still output cost.
- Zero API cost for currently local speech, cutout and browser motion.

Still requiring measurement:

- Total image input cost for the two project reference images.
- Actual all-in cost of one successful 1536 × 864 background.
- Actual characters spoken in a complete child session.
- Selected ElevenLabs voice/model combination.
- Cost and quality of one short animated GIF.
- Number of final scene illustrations that materially improve the child experience.
