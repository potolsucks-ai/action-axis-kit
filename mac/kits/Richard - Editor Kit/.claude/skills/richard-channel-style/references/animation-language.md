# Richard: animation language (After Effects)

Comps 1920 x 1080, 29.97 fps (`30000/1001`), motion blur on, shutter 180 (hook chips: 270 / phase -90, 16 samples, adaptive 128).
All numbers are from `tools/ae/richard_lib.jsx` and `richard_templates.jsx` as approved on Video 1.

## Curves

- `pe(x)` = `cubic-bezier(0.25, 0, 0.10, 1)` written as an expression (string `PE` in the lib): gentle start, long soft landing.
- `rise(layer, t, dist=20, dur=30 f, blur=10)`: position + opacity + Gaussian blur-to-sharp starting at `t`.
- `K(prop, t0, v0, t1, v1, "out")`: two Bezier keys, entrance feel (out 40 / in 90 influence); default 75 / 75.
- `smooth-lib.jsx` (from the `ae-smooth-animation` skill, copied verbatim): presets easy / smooth / strong / snappy / exit and a QC
  helper. Rev 2d chips: scale 60 -> 100 % + 30 px rise over 12 f, **ease out 35 % / in 90 %** (15 % spiked on frame 1; 35/90 has the
  roundest speed peak), opacity 5 f, stagger 0.20 / 0.45 / 0.70 / 0.95 s.

## Scene motion (templates v2, after rev 2)

- `stateFx(layer, {te, ta, tn, skel, dim, dist, lift, ed, blur})`: entry at `te` (the cascade, first item at 0.06 s, items 4 frames
  apart), **activation at `ta` = his word** (12 f), steps back when the next item activates at `tn` (14 f).
- `colorFx(prop, ta, tn, c0, c1)`: border/icon colour shifts to red/amber on activation, eases 60 % back when the next item lights.
- `maskRise(textLayer, t, dur=22)`: the whole line slides up from behind an invisible edge (one line animator, not per letter).
- `finishScene`: a `drift` null parents everything; scale 101.5 -> 100 % over 36 f, then +0.8 % over the comp. Layer marker `VO: <line>`.
- Icons draw with Trim Paths End 0 -> 100 over 14-18 f; highlight underline grows from the left 2 f after its word (8 f).
- Overlays (`overlayExit`): fade out over the last 10 frames. Full-screen scenes end on a hard cut.
- Opener: number mask-rises, title on his word (capped at 0.45 s), current progress dash scales in.
- Flow (B05b v3): connectors draw, dashes keep flowing, red runner dots travel the path by arc length (`polyExpr`).

## Timing

- Scene start = the A-roll cut 0.08-1.4 s before its first point (or 0.7 s before mid-clip when there is no cut) - spec key `first`.
- Scene end = first cut after the end phrase + hold (default 0.45 s); gaps under 10 frames between scenes are butted.
- Full-screen comps on V4, overlays on V5. 0 overlaps, 0 flash gaps < 10 f on Video 1.

## Build hygiene

- Comp names `H0n_Hook_<Tpl>_<words>` and `Bnn_TPn_<Tpl>_<words>` + version suffix (`_v2`, `_v3`). **New suffix whenever a comp's length
  changes** (Dynamic Link keeps the old length); same name and length = update in place.
- All comps in project folder `Richard Graphics`. Build in batches; `BUILD()` saves the project and logs to `ae_log.txt`.
- `fontCheck(c)` after every build: only Oswald-Bold, Inter-Regular / -Medium / -SemiBold.
- Check frames with `snap()` (first frames, middle, after the last reveal) and look at them before placing.
