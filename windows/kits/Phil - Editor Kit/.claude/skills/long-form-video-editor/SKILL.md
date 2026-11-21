---
name: long-form-video-editor
description: Edit-direction workflow for B2B long-form videos (YouTube, talking-head, thought-leadership) following the team's Long-Form Editor SOP. Use this skill whenever the user is editing, planning, reviewing, or QC-ing a long-form video, a hook or intro, a rough cut, on-screen text, motion graphics, B-roll choices, sound design, pacing, or export and upload naming, even if they never mention "SOP". Also use it when they ask for a shot list, a graphics plan, a pre-submission checklist, or feedback on a draft edit for a client.
---

# Long-Form Video Editor (B2B)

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

Be honest about what you cannot do from here. You cannot operate Premiere Pro, Frame.io, or plugins like Textevo directly. Say so and give precise instructions, timings, and copy the editor can apply.

## Where Phil's rules override this SOP

Phil's client rules (`phil-channel-style`) win over this SOP. The known differences:

| SOP says | For Phil |
|---|---|
| Run the audio through Adobe Speech Enhance | Not done on Video 2: Phil's voice is the A-roll's own sound. Ask before adding any processing. |
| Rest of video: a change every 20-30 s | Something besides Phil talking about every 8 s (graphics + B-roll), on lines that matter. |
| Hook: zooms, pans, crops; constant camera movement | Phil's hook moves through fast full-screen comps and one B-roll shot, not camera moves on the A-roll. Ask before adding punch-ins on the A-roll. |
| Hook sound: impacts, UI clicks, typing, risers, layered stacks | Phil's palette is whoosh, hit and slide only; no risers, no typing sounds, sparse. Music only under the hook. |
| Source B-roll from Motion Array or Pexels when none is given | Use the client's footage and real local footage first; ask before adding stock, and record every licence. |
| Text animation plugin | The `pe()` rise built in After Effects. |
| Export naming `ClientName_VideoTitle_V1_Date` | Not recorded for Phil; ask the senior editor. Until then use `Phil_Video<n>_V<n>_<date>.mp4`. |
| Upload to Frame.io | How Phil's drafts were delivered is not recorded; ask the senior editor. |
