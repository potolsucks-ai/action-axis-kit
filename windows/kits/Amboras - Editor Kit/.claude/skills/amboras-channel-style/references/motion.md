# Amboras motion values

The senior editor decided on 4 Nov 2026 that the house curve wins over the measured 16/93 pops. The curve and system come from `.claude/skills/house-smooth-motion/`. The values below are what Amboras 1 and 2 actually used (AE scripts and changelogs). Frames are at 23.976 fps; px are at 3840x2160.

## Curve
- **House curve:** both keys speed 0, start key out-influence 25 %, end key in-influence 90 %. This is `cubic-bezier(0.25, 0, 0.10, 1)`.
- `SM.keys()` in `smooth_kit.jsx` applies it. `HK.key` in `hk_lib.jsx` forces it.
- After every build, `SM.audit(comp)` must show 0 bad ease, 0 linear, 0 hold, 0 scale-from-zero and 0 motion-blur-off.
- Not used: the client-reference curve `cubic-bezier(0.16,0,0.07,1)` (15 f chip pops / 23 f window pops from 0 %). Amboras 1 tried it in Rev 2 and the client found it "not smooth enough". Rev 7b went back to the house curve.

## Entrances and life
| Element | Move | Source |
|---|---|---|
| Text, tiles, photos, cards | slide-up 40 px over 24–30 f + fade 10–12 f, both from the word onset | A1 Rev 7b, A2 `hk_lib.jsx` riseIn |
| Hook cards | settle 80 → 100 % + defocus over 18 f | A2 changelog Phase 6b |
| Chips | 12 f | A2 changelog |
| Collage cards | rise 90 px + 92 → 100 % + 3° over 22 f | A2 `hk_v4.jsx` |
| Title words | word by word on each spoken word: drop 36 px over 12 f + 6 f fade + defocus (was 6 f / 56 px, judged too fast) | A2 changelog Phase 6b |
| Text reveal (A1) | text animator by **Words** (not characters), Ramp Up, rise ~0.35 em + opacity + slight blur, 0.7–1.4 s sweep | senior editor, A1: "not use character by character. use word by word" |
| Highlight bar behind a word | one open path, stroke width = box height, butt cap, Trim End 0 → 100 over ~10 f on the word; box = glyph bounds + 0.16 em, band baseline −0.82 em to +0.24 em | A1 |
| Count-ups | number expression on the house curve, land **2 f before** the spoken number | A1 |
| Drift | every card or scene 100 → 102.5 % over its whole life, one segment, **still moving at the cut** | both, + senior editor (A2 Rev 02 #16) |
| Motion blur | layer switch on every mover + comp 180° | both |

## Transitions
- **Orange band wipe** between hook scenes: 60° diagonal band, 7–10 f, per-frame keys on the measured curve (10 f values 86, 65, 48, 36, 26, 17, 10, 6, 3, 1 % of width). These wipes also hide A-roll jump cuts in the hook (`hk_wipes_v2.jsx`).
- **Graphic card to screen recording:** hold the card at full until the recording starts, then hard cut. Never fade out to A-roll in between.
- **A-roll cuts:** hard cuts only. Punch-ins of 118 % change at sentence ends.
- **Prompt send to result:** the senior editor asked (A2, Phase 12) that every send be readable on screen, then "dissolve into the result page rather than hard-jump".
- No zoom-out and back in across a cut.

## Screen zooms
- Few and gentle, about 112–140 %. A1's approved level was a subtle 112 %; A2 went to 180–270 % and that was flagged.
- 14 f (A1) to 24 f (A2) on the house curve. Scale and position move together in a straight line, target locked, never driven by per-frame tracking.
- Premiere moves Position linearly. Use the fixed-point zoom helpers (`N5.zoomAt` in `tools/place/main_chain/scr_notes5.jsx`), or the A-roll shows at the frame edge mid-zoom.
- Every overlay on a zoomed screen (highlights, covers) gets the same motion.

## Snaps (A1 FX09 style, A2 final form)
- Flash: white, 0 → 20 → 0 % over 6 f.
- Each capture: 100 → 20 % over 14 f into a top-right stack. Stack positions are [3330 − 22k, 540 + 48k] px; rotations are −3 / 2 / −1 / 3 / −2°.
- Card: white border 3960x2280 behind it, black shadow Gaussian 120 at 35 %.
- Snaps 7 f apart, each on the frame the scrolling page reaches that spot.
- After the cut to the chat, each card flies into its own attachment thumbnail (in attach order) and dissolves in, so the on-screen count hands over N → N.
- The page scroll under the snaps has motion blur **off** (it smeared the text).
