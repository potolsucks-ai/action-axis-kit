---
name: richard-channel-style
description: The look and the review rules for client Richard - a New York bankruptcy attorney (15 years of experience, "We are a debt relief agency") who makes YouTube explainers on bankruptcy, debt, lawsuits and judgments ("Bankruptcy and Judgments in New York - What Happens in 2026"). Use it for ANY task on a Richard video - A-roll cut, angle switching, hook, scene ideas, After Effects builds, Premiere placement, SFX, music, review notes, QC, export - and as the pre-flight list before anything goes to the senior editor or the client. Words that also trigger it - bankruptcy attorney, judgment, wage garnishment, bank levy, lien, lien stripping, Chapter 7, Chapter 13, discharge, county clerk, title report, Queens County, Blazer Navy, Summons Red, Lamp Amber, Oswald + Inter, "6 talking points".
---

# Richard: house style and review rules

Learned on one video (4 November 2026): **Bankruptcy and Judgments in New York - What Happens in 2026** (9:03 cut, 2 cameras,
hook + 6 talking points + lead magnet + recap/CTA; Premiere `PR\Richard_V12.prproj`, sequence `Main_V3`, graphics in `AE\Richard_v2.aep`).
The colours and fonts are **Richard's own brand** (`assets/brand/`). The layout, motion and sound come from the **style** of a reference
video by another client (Phil, "If I Were Buying in Seattle, I'd Buy Here") that the editor told us to follow. **Never use that
client's colours, fonts, maps or wording** - only the structure described in `references/reference-video-notes.md`.
Every review note so far came from the senior editor (no client notes yet); they are rules, quoted in `references/review-notes-log.md`.
**The most recent note wins. These rules beat the house rules and every generic skill.**

## The look

- **Format:** 1920 x 1080, **29.97 fps** (`30000/1001`), every comp and the sequence. Motion blur on (180 deg; the hook chips 270 / -90).
  The front cam is 60 fps, the side cam 29.97 drop-frame - the sequence is 29.97.
- **Colours (only these five, from `assets/brand/colors.png`):** Blazer Navy `#1B2A44`, Summons Red `#C62828`, Lamp Amber `#E0A043`,
  Paper White `#F4F1EA`, Ink Black `#111418`. Helper tones used in the scripts: line `#2A3550`, muted text `#8A93A6`, dark card `#1A1F27`,
  dark amber on Paper `#8C5A12`.
- **Roles:** stages are Ink Black (most) or Blazer Navy (to vary neighbouring scenes); Paper White for documents/cards and titles on dark;
  **Summons Red = the one accent** (key word, hot item, chapter number, dots, underline); Lamp Amber = section tags, sub-labels, second
  bar colour. One red thing per idea. Ink stages carry a faint 40 px grid (Paper strokes ~4 %) that drifts.
- **Fonts (only these two, from `assets/brand/typography.png`):** **Oswald** display (`Oswald-Bold` in AE): titles sentence case 76 px at
  (92, 214), chapter numbers 230 px, opener titles 110 px, chip / card text 34-46 px. **Inter** body (`Inter-SemiBold`, `-Medium`,
  `-Regular`): section tags 22 px caps tracking 150 in Amber at (98, 104) after a 12 px red dot; subs 30 px muted; small caps lines 19-24 px.
  `fontCheck()` in the build must report no other font.
- **Shapes:** rounded cards (radius ~18) with 1.5 px hairline borders, no fills brighter than Paper; dark pills (radius 60) for overlays;
  red icon circles; monoline icons drawn with Trim Paths (card, building, bank, house, calendar, eraser, lock, check, x, car, dollar, doc,
  court). **No shadows, glows, vignettes, gradients, 3D.**
- Stills of approved scenes: `assets/reference-frames/`.

## Motion

- **Rev 2 rule (scenes must not sit flat):** the whole visual cascades in within ~0.5 s as a dimmed skeleton (items 4 frames apart);
  each item **lights up on its spoken word** (lift, red/amber border or underline, icon draws), the previous item steps back; titles and
  tags mask-rise as whole lines (never per letter); the scene settles 101.5 % -> 100 % in the first second and then drifts. Something moves
  in every frame (drift, counters, flowing dashes, runner dots).
- **Rev 2d rule (not slow):** pop-out overlays use real Bezier keys from `smooth-lib.jsx`: scale 60 -> 100 % + rise 30 px over **12 frames**,
  ease out 35 % / in 90 %, opacity over 5 frames, motion blur on; staggered 0.25 s, all in by ~1.3 s. No overshoot or bounce.
- Base curve for everything else: `pe()` = `cubic-bezier(0.25, 0, 0.10, 1)` rise (20 px at 1080) with blur-to-sharp. Exits are hard cuts
  for full-screen scenes; overlays fade out over the last 10 frames.
- **Never:** typewriters, tracking or per-letter animation, bounce, shake, wipes, whip-outs, glows, shadows, strike-through bars (use an
  underline under the baseline - the half-height bar read as a strike-through at 1080p).
- Numbers and expressions: `references/animation-language.md`.

## Layouts, host framing, safe zone

- **Full-screen scenes on V4** (about 65 % of runtime on Video 1), **overlays on V5** (hook chips, credential card, CTAs).
  V1 cam 1 front, V2 side-cam switches, V3 cam 2 full disabled backup.
- Full-screen layout (from the reference style): section tag + Oswald title **top-left**, one practical element in the middle/bottom,
  left-aligned, lots of empty space.
- **Chapter openers** for every talking point: red "01" + "/ 06 TALKING POINTS" in Amber + Oswald title + sub + 6 progress dashes
  (current one red). A hit SFX on the number.
- **Host framing:** Richard sits centre-right in the front cam (printer and mic arm left of frame). Overlays go **top-left** (credential
  card at (62, 72)) or **bottom-left / bottom centre** (CTA pill at (66, 884), hook chips at y 948) - checked on composited frames: "cards
  off the face". Never over his head or face.
- Scene kit and when to use each: `references/scene-patterns.md`.

## Content rules

- **Practical and literal, from his own words:** frozen bank account doc, paycheck bar, 10 + 10 = 20-year timeline, three collection tools,
  the four things a creditor proves, the title report, the Queens County judgment roll, the discharge, file-before timeline, lien tiles,
  lien-strip maths ($800K / $700K / $200K / $900K). Every number and label on screen is one he says.
- **No real photos on Video 1:** the reference uses photos, but none were supplied and licences are unknown, so icons and recreated
  documents / UI were used. Ask the senior editor before adding any photo or stock.
- **Legal content needs care:** keep his wording; never simplify a legal claim into something he did not say. The required disclaimer
  ("We are a debt relief agency. We help people file for bankruptcy relief under the Bankruptcy Code.") stays in, clean, no gimmick.
  Who signs off legal wording on screen is not recorded: **ask the senior editor** before the first client delivery.
- Titles short, sentence case. Section tags per talking point in caps ("THE JUDGMENT", "HOW YOU FIND OUT", "WHEN TO FILE" ...).
- **Never show the same words twice:** when the hook chips said "What happens when they sue you", H01 was retitled "Who sues you".

## Cut and angles

- **Tight:** no silence gaps, every word finishes, breaths out ("lot of parts where he is breathing ... we don't need it"). Cut from the
  audio envelope (`aa_tighten.py`), not raw Whisper times. 2-frame Constant Power crossfades on every A1 join.
- **Angles - overrides the house rule:** Claude does the switching on **V2** (side cam, video only, by whole sentences, ~30 %; CTAs,
  disclaimer and opening stay front) and **V3 stays the full disabled cam 2 backup** ("You do switch, and V3 stays full disabled with no
  switching done by you for backup").
- The editor edits the timeline between turns (removed clips, trimmed and moved scenes, removed SFX on Video 1). Dump and diff before
  any placement; keep his edits.

## Captions, sound, music, export

- **Captions: none.** On-screen words come only from the graphics.
- **SFX** (`sfx/` in the kit): `whoosh_a.wav` at -8 dB starting 0.17 s before each full-screen entrance (A3); `hit.wav` at 0 dB, trimmed
  to 1.2 s, on each chapter opener (A4); `metal_click.wav` at -12 dB on overlays and -14 dB on the hook chips (A4). **No pops.**
  `whoosh_b.wav` is in the folder but was not used. Details: `references/sound-music-export.md`.
- **Music:** one track under the hook only (A5), supplied by the editor. Video 1 has none yet.
- **Export:** not recorded (no render was made). Match the sequence (1080p 29.97). **Ask the senior editor** for preset, bitrate and
  naming. Never render unless asked.

## Pre-flight (hook stop and final QC - on frames from the Premiere timeline or AE frames composited on the A-roll)

1. Opening seconds: the hook pop-outs come in fast (all in by ~1.3 s), from the script, at the bottom, off his face.
2. Hook dense and high effort; the first 2-3 minutes carry the most scenes (Video 1: 18 in 3 min).
3. No scene sits flat for its first seconds: skeleton visible from frame 1, each item lights on its word, drift running.
4. Only the five brand colours (+ helper tones); one red accent per idea; Oswald + Inter only (`fontCheck()` clean).
5. No shadows, glows, typewriters, per-letter / tracking animation, bounce, strike-through bars.
6. Every number, label and legal phrase matches what he says; the disclaimer is intact; no repeated words between overlay and scene.
7. Every scene starts on an A-roll cut (or within 1.4 s before its first point) and no 1-9 frame flash of the host between scenes.
8. Words still line up after the editor's own timeline changes (Video 1: scenes after 0:54 were left ~0.47 s late - check).
9. Overlays top-left / bottom only, never over his face; side-cam switches by whole sentences on V2; V3 untouched and disabled.
10. Sound: whoosh -8 / hit 0 / click -12 to -14 dB, no pops, music only under the hook. Say clearly that nobody has listened.
11. Cut: no silence gaps, no breaths, no clipped word tails, crossfades on every join.

## References

| File | What |
|---|---|
| `references/review-notes-log.md` | every note so far, quoted, dated, and the rule it became; conflicts |
| `references/scene-patterns.md` | the 12 templates (tiles, doc, bars, timeline, list, vs, flow, opener, lower, cred, chips, lowtitle) and when to use each |
| `references/animation-language.md` | easing, stateFx / maskRise / pe(), timings, comp naming, build hygiene |
| `references/sound-music-export.md` | tracks, SFX levels and timing, music, export |
| `references/reference-video-notes.md` | what was taken from the style reference (and what not) |
| `assets/brand/` | his colour and typography boards |
| `assets/reference-frames/` | approved frames from Video 1 (960 px) |
| `assets/ref-video-frames/` | contact sheets of the style reference - **another client's brand: structure only** |
