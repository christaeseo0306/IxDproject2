# Little Story Lab

A rough, landscape storytelling prototype for children around age seven. The **iPad handles every child action**; the **TV presents questions, story scenes, voice and motion**. A laptop connected to the TV by HDMI runs the display website.

## Open the paired prototype

One website has two views:

- `/tv` — open on the laptop connected to the TV.
- `/ipad` — open on the iPad and enter the TV’s six-character code.
- `/` — screen chooser with links to both views.
- `/solo` — original single-screen interface, retained for comparison.

For local review on a Mac (Node.js 22.13 or newer):

```sh
git clone https://github.com/christaeseo0306/IxDproject2.git
cd IxDproject2
npm start
```

Open **http://127.0.0.1:4173/tv** and **http://127.0.0.1:4173/ipad** in separate tabs. Click **Enable TV sound** on the TV view once, connect the iPad view, and use its controls thereafter. Use **For grown-ups → Start sketch demo with sample answers** for the prepared forest-village walkthrough. The regular **Start** path uses the camera instead.

The default server binds to this computer only. Two local tabs are a useful rehearsal, but `localhost` on an iPad refers to the iPad itself. Real cross-device camera and microphone testing needs the paired backend deployed at an HTTPS address. A Python static server or GitHub Pages alone cannot synchronize the two devices.

## Current status

| Feature | Status |
| --- | --- |
| TV/iPad views and pairing code | Implemented; verified in two browser tabs |
| Shared story, status and TV sound coordination | Implemented; no paid AI calls |
| Camera, cutout, naming, personality question, then finger drawing on iPad | Included; reordered November 28 (draw now follows the personality question) |
| Multi-object camera scan | On-device segmentation proposes up to three cutout candidates, outlines their silhouettes, recommends the clearest candidate and opens the cutout preview on tap; physical iPad performance still needs validation |
| Conversation controller | Large microphone, local transcription, answer confirmation, replay, skip and typing fallback |
| Two stages | Build the World includes the setting; Make the Story begins with the problem |
| TV acknowledgment, movement and story pages | Implemented; sample walkthrough reached its ending and five-page preview |
| Refresh/reconnection | Confirmed story restored; unsent voice answers and unfinished drawing strokes are not restored after refresh |
| Hosted paired backend | Published privately; physical cross-device validation remains pending |
| Contextual AI questioning | Local paired prototype has a real Question AI On/Off switch; Off uses prepared questions, On uses the existing adult-test API allowance |
| AI-generated backgrounds | Local pipeline and separate Image AI On/Off switch implemented; generation stays locked until a separate image-call allowance is approved |
| Adult API usage dashboard | Local `/usage` page groups estimated question and image costs by New York date and session; no story content or media is stored |
| Paid AI voice | Optional ElevenLabs voice behind the iPad Voice AI switch; browser speech remains the automatic fallback |
| Real iPad / HDMI / microphone performance | Requires testing on the physical devices |

The paired version has been published to the existing owner-private Site. The separate text-only lab runs locally with the approved key and allowance; its hosted route provides the free written example. GitHub source publication alone does not deploy the website.

## Screen responsibilities

| Activity | iPad | TV |
| --- | --- | --- |
| Setup | Pairing code and grown-up handoff | Pairing code and one-time sound setup |
| Character creation | Photo, cutout, name, personality answer, then drawing | Short instruction and character preview |
| Conversation | Microphone, stop, confirm, replay, skip, type | One question, spoken prompt and story canvas |
| Feedback | Look-at-TV cue and Continue | Large animated character and acknowledgment |
| Review | Change, keep, or add | Story so far and review question |
| Book preview | Previous/next page and download | Full-size illustration and child-authored words |

All story audio comes from the TV view. The iPad microphone is unavailable while the TV reports that it is speaking. The controller stops recording when its TV connection is lost. The TV is display-only after grown-up setup.

## Session privacy and limits

Paired mode shares the **small cutout character and confirmed story text** through the relay so the TV can display them. Original photos, recorded audio and unconfirmed transcription stay on the iPad. This differs from the older single-device mode, where all sketch-session content stayed on that device.

- One iPad controller can join a TV session. A code alone cannot read or change a joined story; each device uses its own random credential kept in tab session storage.
- Controller updates use revisions so a stale request cannot overwrite a later answer. Pairing also has request limits and origin checks.
- A session expires after one hour. Expired sessions are inaccessible; rows are purged on access or subsequent session creation. End the session under **For grown-ups** to delete its shared state immediately.
- The local preview stores sessions in server memory; restarting the server ends them. The hosted target uses D1 and requires the included migration.
- No OpenAI calls are made by paired mode. The demo uses prepared questions, local speech recognition and existing sample artwork.
- Keyword screening remains an aid, not a complete safety system. Keep a grown-up nearby and address applicable child-data requirements before a real cloud-AI child test.

## Original local AI preview

The original conversation integration remains available for **an adult using fictional answers**. Configure `OPENAI_API_KEY` securely in ignored `.env.local` (see the secret-free `.env.example`), then:

```sh
npm run start:ai
```

Open **http://127.0.0.1:4173/**; this server opens the original single-screen interface. Use **AI: Off / AI: On** there. Run only one preview server on port 4173 at a time.

The previous documented live attempt returned `insufficient_quota`. No successful live conversation has been established. Verify billing, key validity, model access and the agreed remaining allowance before another live test.

The original server pins `gpt-6.2-sol`, requests structured story responses, sends confirmed text only and uses `store:false`. Its local ledger reserves $0.09 per attempt against the previously approved $1 adult-test allowance. Reservations are conservative counters, not measured costs, and apply only to that checkout. Failed attempts retain their reservation; do not reset or clone the ledger to bypass the allowance. The paired relay exposes no paid AI endpoint.

`store:false` is not Zero Data Retention. This work does not authorize a new paid test or sending children’s personal data to an AI service.

## Checks and build

```sh
npm test
npm run build:paired
```

The offline checks cover story flow, input routing, mocked AI and image contracts, budget enforcement and paired sessions. The same pairing scenarios run against memory storage and the D1 SQL adapter using local SQLite. They test permissions, reconnection, stale writes, media validation, expiry and deletion. They make no paid model requests.

`build:paired` prepares ignored `dist/client/`, `dist/server/` and `dist/.openai/` outputs. The Worker handles session endpoints and serves the existing assets. `.openai/hosting.json` preserves the Site identity and declares the `DB` binding; `drizzle/` contains the bounded session schema migration. The built target still needs a real hosted deployment check.

| Path | Purpose |
| --- | --- |
| `dist/index.html`, `dist/pair.css` | Screen chooser and paired layouts |
| `dist/tv.html`, `dist/tv-app.js` | TV display, sound, scene movement and book pages |
| `dist/ipad.html`, `dist/pair-controller.js` | iPad pairing and handoff |
| `dist/pair-client.js` | Authenticated session sync and reconnect handling |
| `dist/lofi-app.js`, `dist/lofi-flow.js` | Shared character tools and prepared story flow |
| `server/pair-api.mjs`, `server/paired-local.mjs` | Shared session API and local preview |
| `worker/paired.js`, `scripts/build-paired.mjs` | Hosted Worker build target |
| `drizzle/` | Temporary-session database schema |
| `server/local.mjs`, `server/story-ai.mjs` | Original adult-only AI preview |
| `dist/vendor/`, `dist/models/`, `dist/speech-models/` | Bundled local cutout and transcription assets |

For the separate text-only conversation test, see [QUESTION_LAB.md](QUESTION_LAB.md). The agreed behavior is collected in [CONVERSATION_PRINCIPLES.md](CONVERSATION_PRINCIPLES.md).

The approved Soft Pastel Storyworld references and prompt package are stored under [image-system](image-system/). See [IMAGE_GENERATION_INTEGRATION.md](IMAGE_GENERATION_INTEGRATION.md) for the reviewed API capabilities, architecture and safeguards. The local server can now assemble a free preview request and, only when started with an independently approved image-call file, make a manual image request. No image was generated while implementing this connection.

See [FINAL_PROTOTYPE_COST_ESTIMATE.md](FINAL_PROTOTYPE_COST_ESTIMATE.md) for the full session budget covering contextual questions, ElevenLabs voice, local speech/cutout processing, one or four scene illustrations, deterministic motion, optional animated GIFs and recommended provider limits.

## Actual API switches (local prototype)

The iPad header has two independent controls. **Question AI: Off** uses the prepared question flow and makes no question-model request; **Question AI: On** starts an adult role-play API session and derives each next question from confirmed answers. **Image AI: Off** makes no image request; **Image AI: On** is available only when the server has a separate image-call allowance, and an adult must still select **Generate background now**. Turning either switch off does not erase confirmed story facts.

Start the paired prototype normally with `npm start` for all paid APIs to remain unavailable. To expose the already approved contextual-question test and optional cutout object recognition, start it with `npm run start:paired-ai -- --key-file /absolute/path/to/the/original/.env.local --budget-file /absolute/path/to/the/existing/text-budget.json`. Both text questions and object recognition share that conservative $1 test allowance, but each stays off until a grown-up enables its separate switch. Object recognition sends only the resized selected cutout, never the full camera frame, and its tentative label must be confirmed or corrected by the child. Image generation additionally requires `--image-budget-file /absolute/path/to/a/separately-approved/image-budget.json`. ElevenLabs additionally requires `--voice-key-file /absolute/path/to/.env.elevenlabs.local --voice-budget-file /absolute/path/to/voice-budget.json`. API keys remain on the local server and are never sent to the iPad or TV browser.

Open `http://127.0.0.1:4173/usage` while the local paired server is running to review daily totals for question, image and voice calls plus a downloadable CSV. Usage records stay in the ignored local runtime directory and are not committed to GitHub. The page reports estimates; each provider’s billing page remains the final invoice. The hosted prototype currently shows the dashboard layout but does not enable live API tracking because its API secrets and allowances remain local.

Four design principles: child-friendly language; an obvious next action; big, expressive feedback on the TV; consistent, forgiving controls on the iPad. See [PROJECT_HANDOFF.md](PROJECT_HANDOFF.md) for project context and [PAIRED_TEST_GUIDE.md](PAIRED_TEST_GUIDE.md) for the walkthrough.

MediaPipe, Transformers.js, ONNX Runtime and Whisper assets retain their bundled license files and [third-party notices](dist/THIRD_PARTY_NOTICES.txt). Secrets, private runtime state, temporary screenshots and participant notes are excluded from the repository.
