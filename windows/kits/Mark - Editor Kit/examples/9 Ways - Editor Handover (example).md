# Mark Edler, CPA - "9 legal ways to pay less tax" - Editor handover (example, written from the edit log)

Status 2026-10-19 evening: the current project is `9 Ways_V9.prproj`, sequence `Main` (12:49, 25 fps). AE project `ae\9 ways.aep`.
Not exported. Nobody has listened to the SFX. `Main_RAW` = the untouched recording.

## The video
- Recording: `Footage\A-roll.mp4`, 60 fps, 28:12. Script: `script\CPA Explains_ How Business Owners Legally Pay Less Tax.docx` (hook +
  9 strategies, each sub-hook / example / deeper layer / how to use it). The recorded hook differs from the script's; the cut follows the recording.
- Brief image: `script\image.png` (colours + Plex Mono / Plex Sans) - same client brief as Cashflow.

## What was built
| Track | What |
|---|---|
| V1 / A1 | tight A-roll (271 clips at V1; after the silence ripple in V9: 12:49) |
| V2 | HOOK_01-05 + full-screen body scenes |
| V3 | overlays and captions (B04, B06, B11, B33, B41, B42), CTA B43 |
| A2 / A3 / A4 | SFX: page turns + paper flips / cap clicks / marker strokes (35 hook + ~190 body cues) |
| A6 | your hook music ("Change", 0-37.4 s) - never razored |
| A7 | your marker |

- Hook (0-38.56 s, cut tightest): HOOK_01_OPEN host + caption lines + red-pen underline under "pay less in taxes"; HOOK_02_RULES IRC section
  cards with AMENDED stamps, "More complex, not less." and a document flood; HOOK_03_ADVICE a phone with a real short-video feed swiping
  through bad tax tips, red-pen X; HOOK_04_NAMETAG CPA licence card with the live host as the photo, seal, team, "Hundreds of clients" grid,
  "Taxes saved" meter; HOOK_05_ROADMAP the 9 strategies, names blurred, #1 unblurs on "Let's jump in".
- Body: 44 comps B01-B44 from data-driven templates (`TPL.roadmap / compare / bars / flow / checklist / timeline / overlay / caption / cta /
  outro`) at medium effort ("low-priority delivery"). A cumulative roadmap beat at every "Strategy number N".

## Rounds (newest first)
| Version | Note | Done |
|---|---|---|
| V9 (later) | "01 comes 2-9 blurred; 2 comes, 1 already unblurred, 2 unblurs, rest blurred" | 9 roadmap comps rebuilt in place, cumulative. |
| V9 | "there are a lot of silences throughout the video, we need to delete them" | 146 pauses (34.8 s) rippled out on every track except the music; music end trimmed 39.04 > 37.4. AE comps and specs stay in the pre-silence time. |
| V8 | 3:20 B08 labels overlap the shapes; 3:57 B10 title alone 16 s; 8:55 B24; 13:22 CTA | Roomier flow + label rule; checklist that builds; problem (B24) + fix (B44); CTA card B43. Your edits kept: HOOK_05 trimmed, B05/B13 heads trimmed, B09 deleted, outro trimmed, some SFX removed. |
| V7 | (my QA) B14 / B24 / B38 opened on a title for 13-19 s | Started later; captions B41 / B42 added. Re-placing shortened comps cut B15 / B26 / B39 and removed B25: all re-placed. |
| V6 | "keep the first color theme ... we dont need to use the lemon green" | Back to lamp amber + red pen; body placed; body SFX. |
| V5 | client side: "we used red way more than lemon green ... up to 20 s all is red" | Lemon green tried (reverted in V6). |
| V4 | never the tracking text animation; Apple-like minimal; one line at a time; "a lot of silences in the hook, keep it fast paced, all words must finish"; hierarchy, no overlaps; blur names only | One text reveal (fade-up + blur); hook re-cut 40.92 > 38.56 s, re-transcription identical. |
| V3 | captions too fast / all the same; no shadows ("never again"); real advice in a real UI; "just text" > practical; roadmap = the 9 ways blurred | Shadows gone; real feed UI; licence-card scene; roadmap cards. |
| V2 | - | Hook SFX (31 cues). |
| V1 | - | A-roll refined (19 drop ranges: six opening takes, retakes, false starts, outro restarts x4); hook built and placed. |

## Choices worth knowing
- Time bases: AE comps, `body_spec.json`, `timeline.json` and SFX cue files are in the PRE-silence time (V8). In V9 the comps are razored
  pieces with their in-points, so rebuilding a comp in AE in place stays in sync. New time = old time - frames removed before it.
- A file `Main_2-enhanced-v2.mp3` sits in the project folder (from you); the log does not say it is in the edit.
- A stray `_AE_COMPS` bin (B01-B10) was left unsaved in another project (`Template.prproj`) by an import into the wrong open project: check
  which project is active before importing.

## Not done / open
- Not exported. Mix not checked by ear. Body captions: only B41 / B42 key lines.
