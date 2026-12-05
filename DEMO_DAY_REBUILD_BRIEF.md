# Little Story Lab — Project Overview

Updated: December 5, 2026  
Repository: https://github.com/christaeseo0306/IxDproject2  
Final flow: https://www.figma.com/board/yEJXG6p5prhUcUbiTDNZjh/Research?node-id=440-905

## Project Overview

Little Story Lab is an interactive storytelling experience for children around age seven.

A child uses an iPad to scan a physical object, draw a face and limbs on it, turn it into a story character, and create a short story through conversation.

The experience uses two connected screens:

- The **iPad** is where the child scans, draws, names the character, speaks, types, reviews answers, and controls the experience.
- The **TV** is the story stage where the character, questions, generated environments, story scenes, and completed storybook appear.

For the Demo Day prototype, the only object that needs to be recognized is a **small espresso cup**. Other objects can be supported later.

After creating the character, the child chooses one of two Story Building paths:

1. **What if…** gives the child a preset situation and asks the child to decide how the character responds.
2. **Completely Original Story** lets the child create the environment, problem, solution, and result.

The final outcome is a short visual storybook video that a grown-up can receive by email.

## High-Level Flow

```text
Starting Screen
→ Onboarding

→ Character Setup
   → Intro
   → Open camera
   → Detect the espresso cup
   → Child selects the outlined object
   → Remove background and confirm cutout
   → Draw a face, arms, legs, and decorations
   → Transform the object into the Curio art style
   → Name the character
   → Confirm the name
   → Character moves from the iPad to the TV

→ Choose Story Building Path
   ├─ What if…
   │  → Show a preset situation
   │  → Ask how the character responds or solves it
   │  → Ask one follow-up only if needed
   │  → Ask what happens afterward only if not already answered
   │
   └─ Completely Original Story
      → Choose the environment
      → Create a problem
      → Decide how the character solves it
      → Decide the result or ending

→ Complete Story
   → Generate a short story title
   → Show the book cover
   → Show the story scenes
   → Show the ending cover
   → Prepare the storybook video
   → Grown-up enters an email to receive it
   → Start over
```

### iPad role

```text
Camera and object selection
→ Cutout confirmation
→ Drawing
→ Naming
→ Story-path selection
→ Voice or typed answers
→ Review/edit answers
→ Next, retry, and navigation
```

### TV role

```text
Character reveal
→ Story questions and AI voice
→ Image-generation status
→ Generated environments and scenes
→ Story progress
→ Completed storybook and video result
```

## AI Involvement

### 1. Espresso-cup recognition

AI or a local recognition model identifies the espresso cup in the camera view so the interface can outline it and let the child select it.

Demo fallback: use a prepared espresso-cup image or cutout if live recognition fails.

### 2. Background removal

The selected espresso cup is separated from its background and shown as a cutout for confirmation.

### 3. Curio Style Transformation

AI transforms the photographed object into the Little Story Lab Curio art style.

The transformation must preserve the child's pen strokes, including the face, arms, legs, expression, and decorations. AI should restyle the object but should not redesign the child's drawing or add new character features.

### 4. Speech recognition

The child's spoken answer is converted into text. The iPad should show words while the child is speaking when interim transcription is available.

### 5. Answer cleanup

AI may turn a spoken fragment into a clear sentence for review.

```text
Child speaks
→ Transcript appears
→ AI lightly cleans the sentence
→ Child sees “You said…”
→ Child selects Edit, Try again, or Next
```

AI may improve grammar and readability but must not add new story information.

### 6. Contextual questions

AI reads the confirmed story information and asks one short question connected to the child's previous answer.

The number of questions is flexible. If an answer contains enough information to understand and illustrate the scene, AI moves forward. If important context is missing, AI asks one short follow-up.

In **What if…**, the starting situation is preset by the prototype. AI only asks about the child's response and result.

In **Completely Original Story**, AI helps the child move through:

```text
Environment → Problem → Solution → Result
```

AI should not invent important characters, problems, solutions, or endings for the child.

### 7. Story information extraction

AI identifies confirmed information in the answer, such as:

- Environment
- Problem
- Character action
- Solution
- Result or ending

AI may recommend that a Story Building stage is complete. The application, not the AI, controls the actual Progress Bar and screen transition.

### 8. Environment and scene generation

AI generates TV imagery from child-confirmed story information.

Possible outputs include:

- Environment background
- Problem scene
- Solution scene
- Result/ending scene

The child's transformed Curio character should remain visually consistent across scenes. AI should not add important story events that the child did not provide.

While an image is being generated:

- Voice and typing controls on the iPad are disabled.
- The TV shows that the child's story scene is being created.
- The completed scene is revealed on the TV.
- The child is then directed back to the iPad.

### 9. AI voice

AI-generated questions are read aloud with an expressive, child-friendly voice. Question generation and voice generation may use different providers.

### 10. Book-title generation

AI creates a short title using the character name and confirmed story information.

Example:

> Cuppy and the Sponge Boat

The title should not introduce a new object or event.

### 11. Storybook video

The completed cover, scenes, story text, voice, transitions, and simple motion are assembled into a short storybook video.

AI-generated video or subtle scene motion may be explored later. For the first reliable prototype, the video can be assembled from approved still scenes, narration, and controlled transitions.

### 12. Adult email delivery

After the storybook video is prepared, a grown-up provides an email address to receive a download link or file. The child should not be asked for personal contact information during Story Building.

