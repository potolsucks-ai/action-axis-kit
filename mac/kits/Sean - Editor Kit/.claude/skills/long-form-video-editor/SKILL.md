---
name: long-form-video-editor
description: Edit-direction workflow for B2B long-form videos (YouTube, talking-head, thought-leadership) following the team's Long-Form Editor SOP. Use this skill whenever the user is editing, planning, reviewing, or QC-ing a long-form video, a hook or intro, a rough cut, on-screen text, motion graphics, B-roll choices, sound design, pacing, or export and upload naming, even if they never mention "SOP". Also use it when they ask for a shot list, a graphics plan, a pre-submission checklist, or feedback on a draft edit for a client.
---

# Long-Form Video Editor (B2B)

> **Kit note (Sean).** This is the team's generic SOP. On Sean's videos the `sean-channel-style` skill wins wherever they differ:
> - No punch-in zooms, pans or shakes on the A-roll; full-screen scenes use only the slow push-in (100 -> 106 %). The hook's pace comes
>   from tight cuts and graphics, not camera moves.
> - Audio: on 7 Years the dialogue was used as recorded, never run through Speech Enhance. Do not add enhancement unless asked.
> - Sound: no risers in body sections, no meme sounds; Sean's palette is soft whoosh / soft hit / soft pop (see `sound-design`).
> - Graphics density: only important lines and eyes-down moments, each element on its word (house rule, see `sean-channel-style`).
> - Uploading (Frame.io or otherwise) and export file naming for Sean: ask the senior editor.

This skill encodes the team's Long-Form Editor SOP. The goal is clean, professional B2B videos with tight cuts, clear audio, natural pacing, and minimal graphics. The edit supports the message and never distracts from it.

The guiding rule: **match the client's existing editing style before adding your own creative ideas.** Clients hire for consistency with their channel, so personal flair comes second.

## Step 0: Research the client first

Before any editing or planning, review the client's YouTube channel, website, and LinkedIn. You are looking for target audience, content style, brand identity, and the direction of their videos. If the user has not given you this, ask for the client name and links, or search the web, then summarize the style in a few lines and confirm it before building on it.

## Project materials

Expect raw footage, plus (when available) specific B-roll, a script or directions, and brand assets. If no B-roll is provided, source relevant clips from Motion Array or Pexels. B-roll has to feel natural and professional. Avoid clips that look obviously stock: people acting, over-smiling, or posing.

## Workflow, in order

1. **Framing.** Do this first. Keep the speaker centered with consistent headroom, never too close to the top or bottom. Titles and graphics must never cover the face or important objects. Leave negative space for callouts and diagrams. Avoid crops that cut through joints, facial features, or important objects.
2. **Main cut.** Build a clean speaking cut by removing fluff, long pauses, mistakes, repeated lines, double takes, awkward silences, umms and ahs, and off-topic sections. Stay tight but natural: never clip word endings or make the speaker sound robotic. Use J-cuts and L-cuts for smoother transitions.
3. **Audio.** Clean in Premiere Pro, Adobe Podcast, or Auphonic only if needed. Render the audio on its own, then run it through Adobe Speech Enhance, with no further adjustment. Do not over-process. Music and SFX stay subtle and never compete with the voice.
4. **Pacing.** Keep visual momentum. See the pacing table below.
5. **Hook.** The most important part of the workflow. See `references/hook-and-sound-design.md` and give it full effort.
6. **Color.** Correct only if needed. Aim for clean, natural, slightly polished. No extreme grades, because this is B2B.
7. **Graphics and animation.** See `references/graphics-and-text.md`.
8. **Final check, export, upload.** See `references/delivery.md`.

## Pacing

| Section | Visual change cadence |
|---|---|
| Hook (first 5 to 30 sec) | Every 3 to 6 sec: camera movement, B-roll, text animation, graphic, screenshot, or framing change |
| Rest of video | A meaningful change roughly every 20 to 30 sec, or whenever it reinforces the message |

If a shot sits static without adding value, add a subtle camera move, relevant B-roll, a graphic, or another visual element. Why: viewer attention drops on long static frames, but random motion is just as bad, so every change must serve the message.

## Core rules to apply everywhere

- Graphics support the speaker. They never overpower them.
- One idea on screen at a time. Use pointers, not full sentences.
- Keep fonts, colors, spacing, and animation style consistent across the whole video.
- Every zoom, pan, and animation should feel intentional.
- Avoid flashy transitions and unnecessary effects.

## Using AI in the process

- Use ChatGPT or Gemini to understand the topic: upload the whole script so the AI has full context on subject, audience, and goal, and ask about any concept you are unsure of. Understanding the topic makes it easier to visualize.
- For the hook, and for turning abstract lines into concrete visuals, paste the transcript plus a short description of the scenes needed, and generate practical mockup scenes timed to the script. Also ask which points are relevant versus generic for this ICP.
- Treat AI suggestions as drafts. Blindly using them is a listed mistake.

## When asked to plan or review rather than edit

If the user wants a shot list, graphics plan, or critique, produce it using the rules above and the mistakes checklist in `references/delivery.md`. For each line or beat, state: shot type (talking head, full-screen graphic, graphic over speaker), what animates, and which sound design layers apply. When reviewing a draft, list concrete problems with timestamps where possible, ordered by impact, and name which rule each one breaks.

Be honest about what you cannot do from here. In this workspace Premiere Pro and After Effects are driven through the bridge (see `ai-premiere-ae-pipeline`); without that connection, and for Frame.io or plugins like Textevo, you cannot operate them directly. Say so and give precise instructions, timings, and copy the editor can apply.
