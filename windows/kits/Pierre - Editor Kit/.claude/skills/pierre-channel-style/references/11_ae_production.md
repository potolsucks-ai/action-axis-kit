# 11 After Effects + Premiere production (Pierre only)

## Pipeline
Edit in Premiere Pro, animate in After Effects, connect them with **Dynamic Link** so every animation stays editable:
1. In Premiere select the range -> *Replace with After Effects Composition* (or import the saved comp).
2. One linked comp per animation, 1920x1080, 25 fps, duration = the shot it covers. Save the .aep after every animation.
3. Edit later: right-click the clip in Premiere -> *Edit Original* -> change in AE -> save -> Premiere updates.
4. Keep a `_DYNAMIC_LINK_GUIDE.md`: sequence timecode | comp name | what he says | what to edit | where the controls are.

## Comp structure
- Names: `S05_TeamPipeline`, `H02_Proof`, `STEP03_Roadmap`; layers `CARD_` (shapes/cards), `TXT_` (live text), `FX_`
  (lines, rings, effects), `IMG_` (photos), `HOST_` (the A-roll card/circle), `CTRL_` (control null).
- One `CTRL_` null per comp with Color Controls (Accent = burgundy, Ink, Card, Pill, Stage) and sliders for numbers/timing
  the client might change; shapes link to them.
- Live text only (no outlines), pre-comps for repeated parts (person token, screen UIs), no hidden hard-coded values.
- Host inside a scene: a precomp of the A-roll timeline (same cuts) under a rounded-rect/ellipse mask, re-centred on his face
  per clip; on the top layer.
- Motion blur on; easing per `03_animation_language.md`.

## Useful expressions
```js
// counter $0 -> $1,000,000+ between two times (seconds)
var t0 = 6.08, t1 = 7.35;
var v = Math.round(easeOut(time, t0, t1, 0, 1000000) / 1000) * 1000;
var s = String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
"$" + s + (time >= t1 ? "+" : "");
```
```js
// soft pulse on the current roadmap node (Scale)
var t0 = 1.4; if (time < t0) value; else { var k = 100 + 6 * Math.sin((time - t0) * 3); [value[0] * k / 100, value[1] * k / 100]; }
```
- Future roadmap steps: Gaussian Blur ~10 on their node/label; the current label animates blur 10 -> 0 when the line arrives.
- Gotchas: set rotation/scale on a parent null AFTER parenting children (AE compensates otherwise); when a comp gets longer,
  Premiere keeps the old length (trim the clip end or re-import under a new name).

## Building a scene from a mockup
Follow the mockup's AE notes in order: stage + host layer, static layout (match the mockup exactly), then keys per spoken
word, then motion blur and easing pass, then a still check at each reveal against the mockup.
