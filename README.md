# Little Story Lab

A low-fidelity, landscape iPad storytelling prototype for children around age seven. A child photographs an object, turns it into a character, draws on it, and develops a story through conversation.

The design goal is a **child-led conversation in which each question builds on the child's previous answers**. The child supplies the story ideas; the AI facilitates through questions.

![Prototype layout and AI mode toggle](ai-toggle-preview.jpg)

*The screenshot shows the local preview and its mode toggle. It is not evidence of a successfully generated live AI conversation.*

## Current status

| Feature | Status |
| --- | --- |
| Object photo, background removal, drawing, naming | Implemented |
| Prepared-question sketch walkthrough | Implemented; works without an API key |
| AI On/Off control | Implemented; switching modes preserves the character and current story |
| Connected follow-up questions | Local server and client code implemented; a successful live exchange remains unverified |
| Shared website's AI backend | Not deployed; the shared website is a static version |
| AI-generated scene illustrations | Not implemented; the sketch demo uses bundled sample artwork |
| Paid AI voice generation | Not implemented; speech recognition runs locally and questions use browser speech synthesis |
| Child asks the AI a question back | Proposed behavior; not implemented as a distinct conversational turn |

The last documented live API attempt returned `insufficient_quota`. No automatic retry or credit purchase was made. API billing, model access, and key validity must be checked before further live evaluation. AI mode is currently intended for **an adult using fictional role-play answers**, not an unsupervised child session.

## Run the sketch prototype

Prerequisites: Node.js 22 or newer, npm, and Python 3. The app has no npm package dependencies; browser libraries and model assets are bundled locally.

```sh
git clone https://github.com/christaeseo0306/IxDproject2.git
cd IxDproject2
npm start
```

Open **http://localhost:4173/** on the same computer.

For a quick walkthrough, choose **For grown-ups → Start sketch demo**. Sample-answer buttons replay a fictional example without a camera, microphone, or paid AI request.

The repository includes approximately 123 MB of local speech and cutout runtime assets. This lets those features run without sending photos or recordings to an external service. There is no asset-download or npm-install step for the current checkout.

## Run the local AI preview

1. Configure `OPENAI_API_KEY` securely in a local `.env.local` file. The secret-free `.env.example` lists the expected variable. Never put a key in browser code or paste it into a chat.
2. Ensure the API project has the required access and available credits/allowance.
3. Run:

```sh
npm run start:ai
```

Open **http://127.0.0.1:4173/** and use **AI: Off / AI: On** in the header, or **For grown-ups → Start AI test**. Enabling AI requires confirmation that an adult is using fictional answers. On macOS, `Open AI Prototype.command` is an alternative launcher after the environment file is configured.

Both preview commands use port 4173; run one at a time. The local AI server listens only on this computer. An iPad's `localhost` is the iPad itself, so this is not a shared iPad backend.

### AI data flow and cost control

- Confirmed conversation text is sent to OpenAI's Responses API. Photos, drawings, and recorded audio stay on the device.
- The server passes the complete conversation, current question, stage, prompt count, and conversation rules.
- It validates a structured response containing one grounded question, its stage, and extracted story facts.
- Invalid or failed responses keep the current answer available; the app does not silently substitute a prepared question.
- The pinned model is currently `gpt-6.2-sol`, with low reasoning effort, `store:false`, a bounded request, and at most 1,600 output tokens. Verify current availability and pricing before use.
- A local ledger conservatively reserves $0.09 per attempted request against a $1 test allowance. Reservations are not actual billed costs. Failed attempts retain their reservation.
- The ledger persists in ignored `.sites-runtime/ai-budget.json`. It applies only to this checkout, not to the API account as a whole or to other clones. Do not reset it to bypass an agreed test allowance.

`store:false` is not Zero Data Retention. Before testing with real children's data, address applicable child-data requirements and evaluate safety and usability. Keyword screening alone is not sufficient.

## Experience and design

**Flow:** photo → cutout → draw → name → Build the World → Make the Story → review → book preview.

The two stages guide the conversation without requiring a rigid question order. The eight-question limit, including rephrases, is a provisional short-session design assumption. The full animated/narrated Story Playback mode is outside the current implementation.

Four UX principles:

1. Speak in language children understand.
2. Make the next action obvious.
3. Make feedback big, expressive, and dynamic.
4. Keep interaction consistent and forgiving.

See [PROJECT_HANDOFF.md](PROJECT_HANDOFF.md) for the conversation principles, proposed handling of children's questions, research framing, examples, and next work.

## Tests and project structure

```sh
npm test
```

The 20 offline tests cover story flow, safety routing, AI request/response validation with mocked responses, and persistent/concurrent budget enforcement. They make no paid model requests and do not establish real model quality or iPad performance.

| Path | Purpose |
| --- | --- |
| `dist/index.html` | Browser app shell and AI mode toggle |
| `dist/lofi-app.js`, `dist/lofi.css`, `dist/style.css` | Active interface and interactions |
| `dist/lofi-flow.js` | Prepared conversation flow |
| `dist/ai-client.js` | Browser requests to the local AI server |
| `dist/cutout.js`, `dist/voice.js`, `dist/speech-worker.js` | Local cutout and speech processing |
| `dist/sketch-assets/`, `dist/sketch-scenes.js` | Sample illustration assets |
| `dist/models/`, `dist/speech-models/`, `dist/vendor/` | Bundled models and browser runtimes |
| `server/` | AI request logic, local server, and budget ledger |
| `tests/` | Offline checks |
| `.openai/hosting.json` | Existing Sites static-deployment identity |

Older UI files are retained in the source, but `index.html` loads the `lofi-*` implementation. The `prepare-*.mjs` scripts are maintenance tools for packaging already-downloaded assets; they are not required to run the bundled version.

## Sharing and deployment

- Repository: https://github.com/christaeseo0306/IxDproject2
- Static prototype: https://little-story-lab-ixd.zippycup4096.chatgpt.site
- Figma sketch: https://www.figma.com/design/wKPbHi7pDBayw9DTtTrcrm/Sketches?node-id=19-2877

The existing shared prototype was last configured for owner-only access. Publishing this repository does not change that audience or configure a hosted AI backend. GitHub Pages alone can serve the static version; paid API access requires a separately configured server with server-side secrets. No GitHub Pages deployment is configured by this initial commit.

The repository excludes API keys, private environment files, local budget state, and private test notes. Keep these exclusions when sharing a copy with another AI platform.

## Third-party assets

MediaPipe Tasks Vision and the MagicTouch model support cutouts. Transformers.js, ONNX Runtime Web, and quantized Whisper Tiny English assets support local speech recognition. See [third-party notices](dist/THIRD_PARTY_NOTICES.txt) and the bundled license files in `dist/vendor/`.
