# Bankruptcy and Judgments in New York: What Happens in 2026 - handover (Video 1)

**Dates:** 4 November 2026 (one day). **Length:** 9:03 (source 10:30). **Newest:** `PR\Richard_V12.prproj`, sequence `Main_V3`;
graphics `AE\Richard_v2.aep` (36 comps, `_v2` names + `B05b_..._v3`). Not rendered. No notes from Richard yet.

## Footage and setup

- Cam 1 front `..._RAW.mp4` (60 fps, no TC) = V1/A1 live; cam 2 side `..._SIDE VIEW.mp4` (29.97 DF, HEVC) = V3/A2 disabled.
  Sync offset -4.33 s, drift 40 ppm. No external mic.
- Sequence 1920 x 1080, 29.97, not nested. Script: hook, disclaimer, 6 talking points, lead magnet, recap, CTA to a related video.
- Style: the editor said to use the reference style (another client's video); Richard's colour/type boards arrived mid-project and beat it.

## Versions

| Version | What |
|---|---|
| V1 `Main` | first cut from Whisper word times - silences left and word tails clipped |
| V2 `Main_V2` | envelope-timed cut (`aa_tighten.py`), 213 clips, 545 s |
| V3 | + 212 Constant Power 2-frame crossfades |
| V4 `Main_V3` | breaths removed, 219 clips, 543 s |
| V5 | side-cam switches on V2 (27 runs, 32 %) |
| V7 | 34 AE comps (31 full-screen V4, 3 overlays V5), 31 whooshes, 6 hits, 3 clicks |
| V8 | rev 2: templates v2 (no flat starts), 2 new early scenes, 36 comps |
| V9 | rev 2b: bottom lower title in the hook (superseded) |
| V10 | rev 2c: hook chips (4 pop-outs from the script) |
| V11 | rev 2d: chips fast + smooth (12 f Bezier, 0.25 s stagger) |
| V12 | rev 2e: B05b rebuilt as a flow scene; the editor's own timeline edits kept |

## Review rounds (all from the senior editor)

1. "refine the A-roll first, a lot of silence gaps, we want tight spacing" / "words don't finish" -> envelope cut.
2. "lot of parts where he is breathing (e.g. 0:20), we don't need it" -> breath runs out.
3. "You do switch, and V3 stays full disabled with no switching done by you for backup" -> V2 switches.
4. "after that build ALL animation, we must follow reference" -> hook + body in one pass.
5. Rev 2: "most animations stay flat and do nothing the first few seconds ... fix all; cleaner premium animation; more effort on first 2
   minutes" -> skeleton cascade + light-on-word templates; B01b and B05b added (18 scenes in 3 min).
6. Rev 2b: "0:00:11 add something at the bottom when he says this (what happens when some company sues you)" -> lower title.
7. Rev 2c: "no, I just want some things pop out - what will happen when they sue, based on the script" -> 4 chips.
8. Rev 2d: "they appear so slow, make them fast, use /ae-smooth-animation for smooth animation" -> 12 f Bezier keys.
9. Rev 2e: "B05b - improve it, nothing is happening" + "I also made changes to the timeline" -> flow scene; his edits kept (removed a
   0.23 s blip at 45.6 and the line "Alright, so let's talk about what a judgment actually is"; trimmed / split / moved several scenes;
   removed 2 whooshes + 1 click).

## Still open

- Scenes after 0:54 that the editor did not move (B04, part of B05, B06 onward) and their SFX sit ~0.47 s late after his removals -
  left for his call. `_axis\cues.json` / `cut_words.json` times are pre-removal (subtract 0.467 s after ~54.6 s).
- No hook music yet (editor to supply).
- Re-transcribe QA of the final cut not run (CPU starved Premiere; run on GPU with the apps closed).
- No review render, no human playback check yet. Export settings unknown.
- 18 comps start mid-clip (no A-roll cut within 1.5 s of the word).
