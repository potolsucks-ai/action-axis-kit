# Animation language: Mark Edler, CPA

Comps: **1920 x 1080, 25 fps** (the Premiere sequence is 25 fps; the camera is 60 fps), square pixels. Built in After Effects by script,
placed in Premiere through **Dynamic Link** so everything stays editable.

## Feel

Smooth, calm, slightly slow. The senior editor said "very fast, looks odd" on Cashflow (and the same about other channels), so never snappy
expo pops. **Camera static**: no push-ins, punches, zoom-throughs, shakes, flashes, float or drift. In the builders this is `A.STATIC = true`
in `ae/lib.jsx`; do not switch it off unless the senior editor asks.

## Entrances: the newest rule

8 Levels (2026-10-24): "we don't want any in animation in any animations", "animate exactly what he says".
`A.NOIN = true` in the newest `lib.jsx`: an element appears **at once on its spoken word** (opacity jumps, slides / pops / blur-ins are
skipped). Still animated:

- a value growing on a word (`A.anim(..., "grow")`): bars from 0, a price range growing from the low to the high multiple, counters;
- pen strokes and lines drawing (Trim Paths), axis draws;
- the roadmap focus: name unblur + card turning amber + red-pen circle;
- fade-outs at a scene end.

Before that rule (Cashflow, 9 Ways) every text line used **"Apple in"**: opacity 0 > 100 in 0.45 s + rise 14 px in 0.55 s + Gaussian Blur
8 > 0 in 0.45 s, one line at a time (`appleIn` in `parts.jsx` / `build_hook.jsx`). Use it again only if the senior editor asks for
entrances on a new video; confirm at kickoff.

## Easing (Graph Editor, keyframe velocity)

| Use | Key 1 outgoing influence | Key 2 incoming influence |
|---|---|---|
| Default move (`A.EIN` / `A.EOUT`) | 50 % | 78 % |
| Between two states (bars filling, lines drawing, colour changes, unblur, fades out) | 66 % | 66 % |
| Linear | only continuous loops (bobbing CTA arrow, a playhead) | |

Speed 0 at both ends. No overshoot, no bounce. Builders write durations in 24-fps-style frame counts and stretch them with
`A.SPEED = 3.5` on a 60 fps base (`A.f(n) = n * 3.5 / 60` s), which gave the approved feel: entrances ~0.4-0.6 s, word fades ~0.2 s.

## Timings (seconds)

| Element | Animation | Duration |
|---|---|---|
| Bar fill | Scale X 0 > 100 % from the left edge, in-out | ~0.9 s |
| Line / arrow draw | Trim Paths End 0 > 100 %, in-out; head appears as the line arrives | ~0.7 s |
| Red-pen circle | Trim Paths End 0 > 100 %, slightly wobbly hand-drawn path | ~0.4 s |
| Red-pen underline / strike | Trim Paths End 0 > 100 % | ~0.3 s |
| Stamp | Opacity 0.25 s + Scale 130 > 100 % 0.35 s, rotated -3 degrees (with NOIN: appears on the word) | ~0.35 s |
| Roadmap focus | name Gaussian Blur 16-26 > 0 + card fill Card > Amber, in-out | ~0.5 s |
| Counter | rolling number on an editable expression (`A.counter`) | as long as he takes to say it |
| Overlay / scene exit | fade, ending on the comp's last frame | ~0.25 s |
| Pre-NOIN entrances (reference) | text "Apple in" ~0.5 s; card fade + rise 36 px ~0.6 s; pill fade + scale 80 > 100 % ~0.4 s; facecam PiP fade + scale 92 > 100 % ~0.3 s | |

**Every element lands on the spoken word.** Builders place it ~1 frame (0.03 s) before the word. For numbers use the END of the word
before the number: digit word times from speech recognition are unreliable.

## Red pen (signature move)

Hand-drawn marks in Red Pen `#B3261E`, stroke 7 px (circles up to 9-12 px), round caps, opacity 92 %, written on with Trim Paths
(`A.pen(c, name, kind, x, y, w, h, t, o)`; kinds: circle, underline (wavy), strike, X = two strokes 0.25 s apart). Each mark is logged to
`data/pen_marks.txt` so the SFX script can put a marker stroke on it: clear that file before a full rebuild. Marks in a comp's last 0.5 s are
skipped (they would not finish).

## Never static, never early

- A scene's frame is there from its first frames (kicker + structure); things are added as he says them.
- No title alone for more than ~4 s: if the first element comes later, start the scene later (on an earlier A-roll cut that fits) or add
  an element he says earlier.
- Back to the host about 3 s after the last reveal; hold until the sentence it illustrates ends.

## Structure in AE (so it stays editable)

- One comp per scene, named by number + short name: `HOOK_03_NAMETAG`, `B07_ROADMAP`, `B24_CCORP` (Cashflow used `BODY_05_R1_TIMELINE`).
  Folders `HOOK`, `BODY`, `PARTS`, `FOOTAGE`.
- Rebuilds **reuse the comp of the same name** (layers cleared, same id), so Dynamic Link in Premiere updates in place. A comp that gets
  LONGER needs a new comp (see the pipeline skill: Dynamic Link caches the length).
- `BG_STAGE` locked solid with the radial Gradient Ramp.
- Each card / node = shape + texts parented to a null that carries any move.
- Facecam PiP inside the comp: precomp `PIP_<id>` re-cuts the A-roll pieces exactly as placed on V1 (audio off), so lip-sync is exact.
  Host scenes (`HOST_<id>`) the same way.
- Word triggers are layer markers / spec cue times; drag in AE to retime by hand.
- No pre-rendered PNG sequences; keep the layer stack.
