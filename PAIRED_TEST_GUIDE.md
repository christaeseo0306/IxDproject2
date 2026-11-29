# iPad + TV test guide

## Prepare

1. Start the paired server with `npm start` (Node.js 22.13+). Locally it runs at `http://127.0.0.1:4173` and is accessible on that computer only.
2. Open `/tv` in one tab and `/ipad` in another to rehearse. For a real iPad, use the eventual deployed HTTPS address; an iPad’s localhost is not the laptop.
3. On the TV view, select **Enable TV sound** once. For physical testing, connect the laptop to the TV with HDMI and verify that sound comes from the TV. Put its browser window on the TV and use full screen if desired.
4. On the iPad view, enter the six-character TV code and complete the nearby-grown-up handoff. Each view shows its device role. The private hosted Site will retain its existing account access requirements.
5. On the iPad, choose **For grown-ups → Prepare listening** before a voice test. This loads the local speech model without recording. Use **Type instead** if recognition is unavailable or inaccurate.
6. In the character camera, move until several objects are visible and select **Find objects**. The frame pauses while the on-device cutout model proposes up to three outlined candidates. Tap one to open its background-removed preview; use **Try again** if the recommendation is unclear.

## Choose the API condition

- Keep **Question AI: Off** to test the no-cost prepared flow. Turn it on only for an adult fictional role-play after the local server confirms the existing text allowance.
- Keep **Image AI: Off** to use the sketch backgrounds. Prompt preview is free. Turning it on requires a separately approved image-call allowance, and no image call occurs until the adult selects **Generate background now**.
- Test one variable at a time: prepared questions + no generated image, contextual questions + no generated image, then (after approval) contextual questions + one generated background.
- After API-enabled tests, open `/usage` on the same local server to review New York date totals or download the CSV. It stores operational usage only—not the child’s story words, photo, drawing or recording.

## Rehearse with the fictional sample

On the iPad, choose **For grown-ups → Start sketch demo with sample answers**. Capture the sample object, confirm the cutout and give it a name. Answer the opening question (“What is [name] like?”), then draw on the character and select Finish. The iPad presents the working surface; the TV presents the corresponding instruction and character.

The conversation uses **Use sample answer → Keep it** to confirm each fictional answer. Watch the TV acknowledge it. Continue manually or wait for the acknowledgment to finish. Build the World covers personality, then drawing, then ability/goal and the setting. The child then taps **Let’s start** to enter Make the Story. The sample reaches a child-authored ending in seven questions.

Keep the story and open its preview. Next/back controls remain on the iPad and turn the pages on the TV. The TV has no child controls.

## Exercise alternatives

- **Hear again:** replays the question from the TV, not the iPad.
- **I don’t know yet:** asks one narrower version of the question, then skips (on the opening question, the skip leads to drawing); both presentations count toward the eight-question limit.
- **Type instead:** confirm the entered words before they are added to the shared story.
- **Pause / resume:** the TV pauses with the child; recording stops.
- **Refresh:** each tab reconnects to its session and restores confirmed work. Unsent voice answers and drawing strokes that have not been finished can be lost on refresh.
- **Lose the connection:** the controller shows a waiting/reconnecting message, stops an active recording and blocks further story actions until the TV returns. Do not refresh while recording or drawing; wait for the connection to return.
- **End session:** under For grown-ups, delete the shared story and pairing state. Start a fresh TV session next time. Closing just a tab does not immediately delete the room; sessions expire after one hour.

## Observe

Can the participant look up for a question and down to act without losing their place? Do they know which screen is listening? Do the TV acknowledgments make the result of an iPad action clear? Does the two-stage transition make sense? Can they reach an ending in roughly five minutes without the adult taking over?

The prototype supports both prepared and contextual-question conditions through a visible switch. The generated-background pipeline is also switchable, but stays locked without a separate image-call allowance. These controls are not evidence that contextual quality, generated art, real iPad recognition or child safety evaluation has been completed.

## Next implementation order

1. Contextual questioning: adult fictional role-play; one grounded question at a time; stable world/story facts; corrections, questions back, skips, ending and failure recovery.
2. Environment generation: define and approve the visual style and references; generate one background from the confirmed setting; retain the child’s cutout on its own layer; review latency, correctness and fallback artwork.

Before another paid test, resolve the prior quota failure and the remaining agreed budget. Approve a new allowance before extending paid work to images or voice. Address the applicable under-13 data setup before sending real children’s personal data to an external AI service.
