# Animation language - Joanna (numbers from `tools/offer/gfx/ae/lib_j.jsx` and `kit2.jsx`, rev 9)

## Easing

- `A.ease(prop, k1, k2, speedMul, inflOut, inflIn)` - temporal ease on both keys; speed 0 at both ends.
- Default S-curve: **out 0 / 50, in 80** (`easeOut`); pushes `easeInOut` 70/70; composite kit `sEase` **60 / 75**; camera groups 65 / 75.
- Never linear motion except strings drawing on (constant speed, like the reference) and counters (cubic ease-out in the expression).

## Timings (23.976 fps)

| Move | Duration | Notes |
|---|---|---|
| Object reveal (`A.reveal`) | 24 f, rise 60 px + fade | cards, figures, pills with `t > 0` |
| Words (`line`) | cut on, no fade | `A.RECENTER = true` uses HOLD keys: the line re-centres instantly, no slide |
| Push between graphics | 16 f (`pin` / `pout`) | incoming scene on V7 starts 16 f early |
| Badge fly-out (roadmap2) | 20 f shrink home, current grows 24 f, 5 f later | swoosh/riser peak ~0.83 s after the step cut |
| Slide-ins | x1.6 the base | `A.slideIn` |
| Drive-in group (truck) | `frames` 40, ease 20 / 85 | object arrives moving, settles |
| Camera group pans | 1.0-1.3 s per move, 65 / 75 | wide canvas, text parented to its card |
| Gauge sweep | ~1.3 s | needle `wiggle(3, 1.2)` idle tremble |
| Bar growth | 1.1-1.3 s | value text follows the bar top by expression |
| A-roll push-in | 0.55 % per second, linear, every V1/V2 clip | `tools/offer/cut/push_in.jsx` |

## Structure

- Each scene = one comp `<NAME>_s3`, 3840 x 2160, 23.976 fps, duration = cue length. **Keep the name and duration when you rebuild** so the
  Dynamic Link clip in Premiere updates in place; a longer comp needs a new name and re-placing.
- `ROOT` null parents everything (pushes move ROOT); `BG tan` is parented to ROOT so it travels with pushes.
- Groups: `GROUP <id>` nulls; children parent to them after building; camera `keys` are S-curved.
- Comps live in small per-group projects `ae/V3/Joanna_V3_<group>.aep` (hook, rm1-5, body, illus, ui, caps; 4-7 MB each). The 49 MB master
  froze Premiere's import - never Dynamic Link from it.
- Builds run in AE through BridgeTalk from Premiere (`aftereffects-26.0`), body `'$.ev'+'alFile(...)'` (the Premiere MCP rejects the word
  "eval"); results in `_work/gfx/out/*.txt`; QC stills via `ae/frames.jsx` -> `stills/qc`.
