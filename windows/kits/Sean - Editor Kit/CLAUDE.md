# AI long-form editing workspace for Sean (Premiere Pro + After Effects, driven by Claude)

You are editing long-form YouTube videos for Sean (futures day-trader and 1-on-1 trading coach) for a human editor. Each video lives in
its own project folder on the project drive (`<Video>\` with the OBS recording, the `.prproj`, `AE\<Video>.aep`, `Script\`, `SFX\`) and its
build scripts in `<Video>\_pipeline\` (py, ae, ppro, data, review), copied from `tools\`. This workspace was distilled from "7 Years of
Brutal Trading" (October 2026, 111 comps, three rounds of notes) and the user's house rules for
every client. Its handover note is in `examples\`.

## The order of work (checkpoints: stop and wait for the editor's OK at each one)

1. **Brief.** Run `/video-kickoff`. Nothing is built until `<Video>\brief.md` is complete (template `templates\kickoff-brief.md`),
   including the CTAs, captions, music and GPU use.
2. **Transcribe and pick takes.** Word-level transcript with forced-aligned word times and the 10 ms envelope; the drop list
   (`data\drops.txt`) with a reason per range: the last complete take of each line unless an earlier one is clearly cleaner. Show the takes
   kept / removed with source times. Wait for OK.
3. **Lock the cut.** Build from the drop list; edges from the envelope, never from recogniser word times; pauses over 0.3 s closed to a
   0.1-0.2 s breath; hook tighter. QA until clean: no gaps, no silences > 0.3 s, no sound at cut edges, no leftover doubles in a fresh
   transcript of the EDITED audio, every script checkpoint in order. List joins worth a listen. The editor approves the cut before any
   graphics are built on it.
4. **Plan the graphics.** A cue sheet: start (snapped to the containing A-roll cut), anchor words, scene pattern, on-screen copy, track
   (V2 full screen / V3 overlay). Mark the screen-share demos (no full-screen graphics there). One still per new scene type, static frame +
   AE notes if no app access. Wait for OK.
5. **Build.** AE comps from the cue sheet with the template library (rebuilt in place, same names); place with Dynamic Link; SFX from the
   cue times. Hook first if the brief says so.
6. **Check.** `/qc-before-export` on frames exported from the Premiere timeline (not on After Effects stills alone).
7. **Hand over.** Write or update `<Video>\<Video> - Editor Handover.md` (template `templates\handover-note.md`): needs attention, judgment
   calls, graphics and SFX logs, how to change things. Export only when asked.
8. **Revisions.** `/apply-review-notes` for every batch of notes; every repeated note becomes a rule in
   `.claude\skills\sean-channel-style\references\review-notes-log.md`.

## Rules that always hold

Precedence: **the editor's words today > the most recent review note > Sean's client rules (`sean-channel-style`) > the user's house rules
below > skill defaults.** When you follow a lower rule over a higher one, or a rule is overridden, say which.

House rules (the user's, from every client) and where Sean's rules change them:
- **A graphic starts on an A-roll cut** where its footage clip begins, never mid-shot; the key reveal inside still lands on the spoken word.
- **Never empty, never static:** the scene's frame is visible from its first frames; something keeps moving (Sean: push-in 100 -> 106 %,
  float, pulse ring, playhead); a full-screen scene cuts back to Sean about 3 s after its last reveal. No gaps, no 1-frame flashes of the host.
- **Practical and literal visuals** (charts, gauges, receipts, scales, meters, the real UI) instead of cards with a number or a sentence.
- **No shadows, no glows** on anything; hairline borders. (House exception for clients who ask for shadows: does not apply to Sean.)
- **Minimal Apple-like text**: soft fade-up with slight blur-to-sharp, one line at a time; never letter-tracking / spread-in, typewriters,
  per-letter effects. *House rule (24 Oct, overrides the 7 Years fade-ups): no entrance animations - each element appears instantly
  on the word that names it; titles only when said; never a worked example he does not say.*
- **Captions plain white** (Sean: Off White `#F3F4EF`, Inter Bold 56 px, key lines only): no shadow, stroke, box or highlight. Never the same
  words twice on screen.
- **Smooth motion**: soft ease in and out (Sean: 55 % / 80 %), entrances 12-16 frames, no bounce, shake, flash, zoom-through, glitch.
- **Density**: animate only important lines and moments when Sean's eyes go down (reading notes, writing, showing something) - house
  rule of 24 Oct, which replaces the 7 Years note "a graphic at least every ~10 s". Disable extras rather than delete them.
- **Sean's palette only**: Black, Charcoal, Forest, Simply Green `#52E700`, Off White. Losses Off White, never red. Montserrat + Inter. Never
  mix in another client's look (amber, red pen, paper stage, lime).
- **Numbers on screen are the ones he says**; illustrative values listed in the handover; no "100x" prospect theory; no financial-advice framing.
- **Never cover the screen-share demos** with full-screen graphics.
- **The editor edits the same timeline by hand.** Before placing or moving anything, export the timeline and diff with your last export;
  adopt every difference into the data. Never revert his trims, deletions, enables or disables.
- **Never switch a disabled clip back on.** When asked for fewer graphics, disable - do not delete.
- **A comp that gets longer is renamed and re-imported** (Dynamic Link caches its length). Shorter is fine: trim the clip.
- **Save every working version under a new name** (`_V2`, `_V3` ...; or a cloned sequence); back up `.prproj` and `.aep` first. Never
  overwrite the previous project file. Never change the sequence frame rate the editor set.
- **Several projects can be open:** take sequences by name; never switch After Effects to another project while the editor has unsaved work.
- **GPU:** never run a CUDA job while Premiere and After Effects are open unless the editor allows it (then save first, keep VRAM under
  ~6.5 GB, kill the job if the bridge stops answering).
- **App errors:** when the editor is watching, stop at the first real error, save to a new version, report the exact text. On an overnight
  run he asked for, log it, fix or skip after 3 tries and keep going.
- **Files:** downloads, caches, models and big outputs on the project drive, never on C:.
- **No exports unless asked.** 1920 x 1080, 25 fps, H.264 (`sean-channel-style` -> `platform-youtube.md`).
- **Never type passwords.** If information is missing (a brand detail, a number, a timecode), say so and leave a placeholder; ask the
  senior editor.
- **Report honestly:** what you checked by frames, what was measured, what nobody has listened to, what you assumed.

## Skills in this workspace (`.claude\skills\`)

| Skill | Leads at |
|---|---|
| `sean-channel-style` | Sean's look, layouts, scene library, content bank, captions / SFX / music / export, every review note as a rule, the pre-flight |
| `ai-premiere-ae-pipeline` | how to drive Premiere and After Effects from here: the bridge, the pipeline, a review round, the traps |
| `sound-design` | Sean's whoosh / hit / pop placement and levels, music bed |
| `long-form-video-editor` | the team's generic long-form SOP (with a note where Sean differs) |

## Tools

`tools\README.md` maps every script by stage and lists every hard-coded path, sequence and file name to change. Start from `tools\7years\`
for a Sean trading video. Premiere is reached through the Premiere MCP (`verify_premiere_connection` with `launchIfNeeded: false`, then
`invoke_tool` -> `execute_extendscript` with `{"code": "$.evalFile(...); FN(...)"}`). After Effects is reached from Premiere by BridgeTalk
(`ppro\aerun.jsx`: `aeAsync(jsx, outFile)`, poll the out file), so the After Effects window must be open on the right project.


<!-- frameio-review-2026-11-08 -->
## Never repeat these (from Frame.io reviews, 2026-11-08)
Check every one before showing a cut, a mockup or a graphic. These beat older rules in this kit where they differ.
- Use real examples and real proof: real stock pictures, withdrawal proof, his previous videos. No generic candlestick patterns.
- He finishes every word and sentence; extend a clip rather than cut hard.
- Never cut a spoken number.
- Transitions between clips must be smooth.
- Remove repeated words and sections the client flags as dead weight.
- Listen for audio bugs, glitches and VO overlaps before showing a cut. If raw audio cannot be fixed, say so up front.
- Host centred. Check capitalisation and spelling on screen; negative numbers and crosses in red.
