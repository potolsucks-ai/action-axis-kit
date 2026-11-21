# Richard: review notes log

All notes so far are the **senior editor's** (Action Axis), given during Video 1 on 4 November 2026. **No notes from Richard himself yet.**
`Client Instructions.txt` in the project was empty. Newest note wins. When a note is given a second time on a later video, mark it
"confirmed".

| # | Round | Editor's words (quoted) | What was done | Rule it became |
|---|---|---|---|---|
| 1 | Phase 2 redo | "refine the A-roll first, a lot of silence gaps, we want tight spacing" + "words don't finish" | Cut re-timed from the audio envelope (`aa_tighten.py`: -45 dB islands, head 0.05 / tail 0.08 s, no pad on restart splits, manual overrides file); max silence inside a clip 0.21 s | Tight cut, no gaps, every word tail finishes. Never cut from raw Whisper word times. |
| 2 | Phase 2 | "lot of parts where he is breathing (e.g. 0:20), we don't need it" | Breath runs (<= -34 dB, spectral flatness >= 0.5, >= 0.12 s) treated as silence; fricatives between voiced sounds kept ("f" of "file") | Breaths out; check that soft consonants survive. |
| 3 | Phase 2 | "You do switch, and V3 stays full disabled with no switching done by you for backup" | `aa_angles.py` picks side-cam runs by whole sentences (27 runs, 32 %); placed on V2, video only; V3 + A2 untouched | **Overrides house rule** "editor switches": Claude switches on V2; V3 = full disabled backup. |
| 4 | Phase 3-5 | "after that build ALL animation, we must follow reference" | Hook + body built without a separate hook stop; style from the reference video | Follow the reference's structure and density. On Video 1 the hook stop was skipped on the editor's word (see conflicts). |
| 5 | Rev 2 | "most animations stay flat and do nothing the first few seconds (e.g. 13:23 -> main points 16:29); fix all; cleaner premium animation; more effort on first 2 minutes" | Templates v2: skeleton cascade in ~0.5 s, items light up on their word, previous steps back, mask-rise titles, settle + drift; underline not strike bar; 2 new early scenes (B01b, B05b) -> 18 scenes in the first 3 min | Never flat at the start of a scene; most effort in the first 2 minutes. Apply to every scene, not only the timestamps. |
| 6 | Rev 2b (superseded) | "0:00:11 add something at the bottom when he says this (what happens when some company sues you)" | Bottom-left lower title "NEW YORK · 2026 / What happens when they sue you"; H01 retitled "Who sues you" so words don't repeat | Replaced by note 7. Kept: never repeat the same words in two graphics. |
| 7 | Rev 2c | "no, I just want some things pop out - what will happen when they sue, based on the script" | Lower title replaced by 4 bottom chips from the script: Frozen bank account / Garnished wages / Lien on your home / 20 years on record; metal click on each | Hook pop-outs = concrete consequences taken from the script, not a title. |
| 8 | Rev 2d | "they appear so slow, make them fast, use /ae-smooth-animation for smooth animation" | Real Bezier keys via `smooth-lib.jsx`: 12-frame scale 60->100 % + 30 px rise, ease 35/90, motion blur; stagger 0.25 s (was 0.65 s) | Entrances fast but smooth (12 f, no overshoot); use the `ae-smooth-animation` library. |
| 9 | Rev 2e | "B05b - improve it, nothing is happening" + "I also made changes to the timeline" | B05b rebuilt as a flow scene (`T_flow`): two cards -> dashed connectors + red runner dots -> "LIKELY OUTCOME / Judgment" -> court order strip -> "What they sued for" bar; editor's timeline edits kept | A scene must keep developing on his words; something keeps moving. Always keep the editor's hand edits. |

## Brand note (editor, 4 Nov 2026)

The editor added `Color guideline\` (colour + typography boards) mid-project: **Richard's brand beats the borrowed style's colours and
fonts.** Blazer Navy #1B2A44, Summons Red #C62828, Lamp Amber #E0A043, Paper White #F4F1EA, Ink Black #111418; Oswald display, Inter body.

## Conflicts between sources (newer wins - both listed)

1. **Resolution:** the borrowed style kit is 4K; at intake the editor chose **1080p** (newer, wins).
2. **Angles:** house rule + first notes ("not switching angles myself unless told") vs note 3 "You do switch" (newer, wins).
3. **Hook stop:** house rule = stop for approval after the hook; note 4 had the hook and body built in one go on Video 1. Kit default:
   keep the /new-edit hook stop, and skip it only when the editor says so again (assumption - ask).
4. **Hook bottom graphic:** note 6 (lower title) vs note 7 (chips) - chips win.
5. **Entrance speed:** borrowed style = 30-frame `pe()` rise; note 8 = 12-frame entrances. Note 8 was given on the hook chips; whether all
   body entrances should also be faster was not said - ask the senior editor. Until then: overlays/pop-outs 12 f, body cascades as rev 2.
6. **Graphics on A-roll cuts:** house rule = start on the cut; on Video 1, 18 comps start mid-clip (no cut within 1.5 s of the word) and
   the resolver allows a start up to 1.4 s before the first point. Not a client note - ask if it should change.

<!-- frameio-review-2026-11-08 -->
- **2026-11-08** · Frame.io: Check alignment on every scene, for the whole video. (team: "fix allignment. application for the whole video")
- **2026-11-08** · Frame.io: Centre what should be centred; put lower items in the bottom middle. (team: "it should be in the middle / place it in the bottom middle")
- **2026-11-08** · Frame.io: Keep consistent margins, away from the frame edge. (team: "too close to border / need consistent border / keep proper spacing at the bottom")
- **2026-11-08** · Frame.io: End a scene when it is done; no extended empty tail. (team: "no need these extended parts")
- **2026-11-08** · Frame.io: Do not pack a scene with text or leave it disorganised. (team: "too much texts. doesnt look good / it looks so un organised")
- **2026-11-08** · Frame.io: Earlier text stays until the scene ends; it must not vanish mid-scene. (team: "previous text disappears")
- **2026-11-08** · Frame.io: Colour carries meaning: green tick for good, cross for the rest; orange or a separate highlight as briefed. Keep a highlight once set. (team: "put cross in everywhere else. and make the tick mark green / keep the highlighted mark, dont revert back")
- **2026-11-08** · Frame.io: B-roll must match what he is saying; check the meaning before using it. (team: "the video doesnt represent what hes sayting")
- **2026-11-08** · Frame.io: Do not reveal later points early. (team: "lets not reveal them")
- **2026-11-08** · Frame.io: Cut the moments he looks down when nothing is being shown. (team: "cut this part when he looks down")
