# iPad + TV test guide

## Prepare

1. Start the paired server with `npm start` (Node.js 22.13+). Locally it runs at `http://127.0.0.1:4173` and is accessible on that computer only.
2. Open `/tv` in one tab and `/ipad` in another to rehearse. For a real iPad, use the eventual deployed HTTPS address; an iPad’s localhost is not the laptop.
3. On the TV view, select **Enable TV sound** once. For physical testing, connect the laptop to the TV with HDMI and verify that sound comes from the TV. Put its browser window on the TV and use full screen if desired.
4. On the iPad view, enter the six-character TV code and complete the nearby-grown-up handoff. Each view shows its device role. The private hosted Site will retain its existing account access requirements.
5. On the iPad, choose **For grown-ups → Prepare listening** before a voice test. This loads the local speech model without recording. Use **Type instead** if recognition is unavailable or inaccurate.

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

The prototype currently tests screen coordination with prepared questions. It is not evidence that contextual AI questioning, generated art, real iPad recognition or child safety evaluation has been completed. No paid AI calls are enabled in this paired version.

## Next implementation order

1. Contextual questioning: adult fictional role-play; one grounded question at a time; stable world/story facts; corrections, questions back, skips, ending and failure recovery.
2. Environment generation: define and approve the visual style and references; generate one background from the confirmed setting; retain the child’s cutout on its own layer; review latency, correctness and fallback artwork.

Before another paid test, resolve the prior quota failure and the remaining agreed budget. Approve a new allowance before extending paid work to images or voice. Address the applicable under-13 data setup before sending real children’s personal data to an external AI service.
