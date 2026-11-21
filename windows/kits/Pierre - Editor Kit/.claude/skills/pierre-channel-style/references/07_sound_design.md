# 07 Sound design (Pierre only)

Library: **Botanica V4** (V2 used it from `D:\Botanica v4 520+ SFX ...`; ask the senior editor where it is on your machine).
It has whooshes, risers, impacts, buttons/UI, countdown/list ticks, typing, foley, glitch, sparkle - and **no music bed**.
Copy only the files you use into the project (`V 2\sfx\`, `allegory1\_sfx_used\`) with ASCII names: emoji in file names broke imports.
Method: the `motion-sound-design` skill (riser / whoosh / impact).

## Placement
- **Hit on frame 1** (impact + whoosh layered).
- **Whoosh on every scene change**, its loudest point on the cut / the fastest frame; whooshes start 2-4 frames before a move.
- **Riser ending exactly on a reveal** (STEP cards, the hook payoff); STEP card = riser + hit + whoosh.
- **Pops** on small elements popping in (chips, nodes, badges, avatars).
- **Diegetic UI sounds:** clicks on cursor clicks, ticks on checks, error on strike-throughs, count-up ticks on counters and timers,
  typing on typed fields, pop-ups on chat messages, paper flips on photos, sparkle on the "Respect" moment.
- **End sting** on the last frame. Never the same file twice in a row (alternate two samples, step the level down).
- Timing comes from the animations themselves: V2 read every key event from the AE comps (`ae\read_events.jsx`, read-only) and
  mapped them through the Premiere clip positions (`ppro\read_gfx.jsx`) -> `py\sfx_plan.py`. Each file's transient was measured
  (`py\sfx_index.py`) so the peak, not the file start, lands on the frame.

## Density
- **Hook: packed** - about a sound per visual event (V2: 115 cues in the 96 s hook).
- **Body: main beats only** (scene changes, STEP cards, pops, UI events) - V2 had 413 body cues over 19 min.

## Levels
- SFX **18-24 dB under the dialogue** (hook hits up to -12 dB). V2 measured median -23 dB (hook) / -26 dB (body), loudest -10 dB;
  STEP stacks, two cut whooshes and the end sting were pulled down 3-8 dB. Pull risers down first.
- Premiere clip level by script: `level = 10^((dB-15)/20)` (0 dB = 0.1778).
- Low-volume test: at a quiet playback level you should still feel the SFX; anything that jumps out is too loud.
  Claude cannot listen: a person must listen before the client does.
- Tracks (V2): A1 DIALOGUE, A2 MUSIC (empty), A3-A7 SFX, one event per lane (staircase).

## Music
None on Video 1 after the hook (the editor's decision) and none on Video 2. If a video needs music, ask the senior editor for
the track and the level; do not pick one yourself.
