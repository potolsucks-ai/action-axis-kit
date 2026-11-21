# Amboras editor kit: instructions for Claude Code

You are helping a junior editor make a new **Amboras** video in Premiere Pro + After Effects. It should look and feel like the two videos already delivered and pass the client's review the first time.
- **Client:** Amboras. The speaker and final reviewer is the founder, esa. **Agency:** Action Axis, which runs internal QC first. **Senior editor:** the person who owns the timeline, grade and master.
- Read `START HERE.md` once. Load the `amboras-channel-style` skill for every task.

## Order of work: stop and wait at every checkpoint
At each ✋, show your result, then **stop and wait** for the senior editor to approve before going on. Never skip a checkpoint because a step "looks fine".

| # | Step | Output | ✋ Checkpoint |
|---|---|---|---|
| 1 | **Brief** (`/video-kickoff`) | `templates/kickoff-brief.md` filled from the script + editor note, recordings indexed with private ranges | approve the brief, the private ranges and the claims list |
| 2 | **Transcript + take picks** | word-timed transcript; cut spec with kept takes and removed fumbles | approve the take picks |
| 3 | **Locked cut** | A-roll cut on `Main` V1/A1, QA'd (no clipped words, no repeats) | the senior editor re-cuts and **locks** it; from then on it is theirs |
| 4 | **Graphics plan + test frames** | one row per sentence; 2–4 test frames next to the reference stills | approve the plan and the look |
| 5 | **Build** | hook (AE), screen work (Premiere on Main), overlays, hook SFX/BGM; `SM.audit` clean | review section by section (hook first) |
| 6 | **QC on Premiere timeline frames** (`/qc-before-export`) | checklist ticked from real timeline grabs; nothing rendered | approve before export |
| 7 | **Handover** | `templates/handover-note.md` filled | the senior editor exports, masters and uploads |
| 8 | **Revisions** (`/apply-review-notes`) | each Frame.io note fixed in place, verified, marked | approve unclear notes **before** changing anything; approve previews when asked |

## Rules that always hold

### Senior editor's house rules (every client)
1. **Don't touch their changes.** Before any scripted change, diff the latest Premiere autosave, list what they changed by hand, and leave it alone. Ask if a note needs one of those clips.
2. **Never delete. Archive.** Disable and rename "ARCHIVE …". Delete only when they ask.
3. **Backups:** a new dated backup in `_Backups/` before every round, never overwriting an old one. Log every change in `_Backups/CHANGELOG.md`.
4. **Fix in place.** Never rebuild a sequence or an AE comp that is already linked; edit its layers. Don't widen the scope beyond the notes.
5. **Never touch the camera nest or the grade** unless asked. Report colour issues instead.
6. **Smooth motion:** load `house-smooth-motion` + `ae-smooth-animation` for any animation. Use the house curve (speed 0, out 25 % / in 90 %), slide-up + fade entrances, never scale from 0, motion blur, then run `SM.audit`. Minimum 1 s unless the move is locked to a word, audio hit or cut.
7. **Elements start on the onset of the word they show.** Count-ups land 2 f before the number.
8. **Verify on timeline frame grabs; don't render** unless asked or for a preview they must approve. Say what grabs can't show.
9. **Remove throat clears, fumbles and fragments** at every join. Every word fully audible.
10. **Privacy:** never show passwords, inboxes, account details or private docs. Never sign in to anything or type credentials.
11. **Review markers:** at the end of each round, remove the old markers and add the new ones **last**.
12. **Ask when a note is unclear.** Show a preview first when they ask for one.

### Client rules (Amboras); full list in the style skill
- **Screen = what he says, when he says it:** the real page or element, on the word. Results never early.
- **Sends:** typed box, then posted prompt, then **that** prompt's result. If the typing wasn't recorded, build a custom typing animation in the field (senior editor, 4 Nov 2026).
- **Highlights:** yellow `#F0DD1B` only, on page elements and answers, **never on the prompt**.
- **Zooms:** few and gentle (≈112–140 %); keep context.
- **Crop to the web page:** no Mac menu bar, tabs or URL bar.
- **Pixelate** his docs, inboxes, accounts and other chats, every time, in one Mosaic style, under the PiP.
- **Webcam PiP:** bottom-right, same spot, headroom. Full-screen A-roll on to-camera lines.
- **Screenshot snaps:** exactly as many as end up attached, in the Amboras 1 FX09 look.
- **No invented results or numbers.** Claims need sign-off. Demo data stays demo.
- **SFX and music in the hook only.** Music fades out slowly; use a new track each video.
- **Look:** 4K 23.976, Inter (tracking −50), cream `#F3EEEB` boards, orange `#E8742C` accents, real screenshots in orange-framed cards, LATER IN THE VIDEO tease.

### Where the client's rules override the house rules
- **Speed:** the house motion system says footage may slow up to 1.6×. **Amboras: never slow or speed his recordings.** Freeze instead; fast-forward only in the LATER tease.
- **Cut transitions:** the house system uses entrances and drift; Amboras A-roll cuts and card exits are **hard cuts**. The only dissolve is send → result.
- **Short moves:** the house rule is a 1 s minimum. Amboras hook wipes (7–10 f), spotlights (5 f in / 4 f out) and screen zooms (14–24 f) are shorter because they are cut- or word-locked.
- **Card exits:** cards don't settle and stop. **The drift is still moving at the cut** (client and senior editor, A2 Rev 02).
- **Measured reference values:** the client's reference video gives 16/93 pops, but the house curve wins (decided 4 Nov 2026; the client found the pops not smooth enough).

## Skills

| Skill | Use it for |
|---|---|
| `amboras-channel-style` | the look, layouts, client rules and quotes, conflicts, pre-flight checklist, reference stills |
| `amboras-editing-sop` | how to do each step of the order of work |
| `amboras-premiere-ae-pipeline` | scripting Premiere/AE, track map, frame maths, every trap |
| `amboras-sound` | dialogue levels, hook SFX grammar, BGM, loudness |
| `house-smooth-motion` | house ease curve, whole-scene motion system, `smooth_kit.jsx` + `SM.audit` |
| `ae-smooth-animation` | graph-editor technique, `smooth-lib.jsx`, crease QC |

Slash commands: `/video-kickoff`, `/apply-review-notes`, `/qc-before-export`.

## Tools summary
- **Premiere:** the premiere-pro MCP. Call `verify_premiere_connection` first, then `invoke_tool` → `execute_extendscript`. Load `tools/place/chain.jsx` at the start of each call. Wrap code in `(function(){…})()`.
- **After Effects:** `osascript -e 'tell application "Adobe After Effects 2026" to DoScriptFile "<abs path>"'`. Logs go in `AE/Scripts`.
- **Python 3** with numpy, opencv-python-headless and mlx-whisper (`tools/requirements.txt`). Use **ffmpeg** on PATH.
- **Stage map and hard-coded paths:** `tools/README.md`. Every script has the old project's paths, sequence names and frame numbers; change them first.
- **Past work:** `examples/` has one handover per delivered video.


<!-- frameio-review-2026-11-08 -->
## Never repeat these (from Frame.io reviews, 2026-11-08)
Check every one before showing a cut, a mockup or a graphic. These beat older rules in this kit where they differ.
- Never over-zoom screen recordings. Keep enough of the screen to read it; focus may sit slightly off centre.
- Establish context first: start zoomed out, then zoom in. This overrides older team notes to always zoom in.
- Pixelate private docs and chats every single time, the same way.
- Remove him talking about blurring or editing; just do it.
- Webcam: head never touches the top, never too low, centred. Applies to all videos.
- Show the page at the moment he talks about it, and hold it long enough to see.
- Let him finish an action on screen before cutting away.
- Get product terms right: the hero section is at the top of the page.
- Warm grade; skin must not look white. Match the previous approved video; SDR.
- Graphics central, in rounded shapes, and grey boxes must match the background.
- Do not highlight the prompt; show the website alone when showing results.
- Crop to the page only: no Mac menu bar, tabs, URL bar or mouse pointer.
- Highlight only the exact part he names. No constant zoom in and out.
- A result appears only once he has generated it; no blank pages or results shown early.
- Do not cut random words so the sentence stops making sense.
