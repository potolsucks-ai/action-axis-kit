# Sean - animation language (After Effects)

All comps: **1920x1080, 25 fps, square pixels**, duration = the scene's time on screen. Frame numbers below are at 25 fps.

## 1. Feel

Smooth, calm, premium. Sean's audience is professional; motion should feel like a well-made trading app, not a TikTok
edit. History: early builds used fast 5-8 frame "Matt Gray" snaps - the client called them "very fast, looks odd" and
asked for "ease in and out, smooth, eye pleasing". That is the standard now.

## 2. Easing (the house curve)

- Every move has **both keys eased**: first key outgoing influence **55%**, second key incoming influence **80%**
  (speed 0 at both keys). In the Graph Editor this is a soft S that settles slowly.
- Exits / fades out: symmetric **65% / 65%**.
- No linear moves except continuous ones (push-in, playheads, rotations).
- No overshoot/bounce, no elastic, no wiggle shakes, no zoom-throughs, no flashes.

## 3. Timing table (25 fps)

| Move | Frames | Notes |
|---|---|---|
| Fade in | 10 | opacity 0 -> 100 |
| Pop in (cards, chips, nodes) | 14-16 | opacity 0->100 over 10 + scale 88% -> 100% |
| Slide in | 16 | 30-40 px travel, + fade 10 |
| Bar / fill grow | 16-24 | scale X or Y from 0 (anchor at the base) |
| Line draw-on | 20-40, or paced to the speech | Trim Paths End 0 -> 100 |
| Card border draw-on | 24 | Trim Paths on the stroke, starts f3 |
| Counter roll | 30-50 | `ease()` expression, lands on the spoken number |
| Text fade-up per word | 8 | see section 5 |
| Overlay exit | 10 | fade + scale 100 -> 96%, ease 65/65 |
| Full-screen scene exit | 0 | hard cut back to Sean |
| Stagger between siblings | 4-6 | items appear in reading order |

## 4. Never static, never empty

- **Push-in:** every full-screen scene has a null `CTRL_pushin` (anchor 50,50 at 960,540) that all content parents to;
  Scale 100% -> 106% linear over the comp.
- **Frame first:** the scene's structure (stage, axes, empty tracks, placeholder rows, kicker, title) is on screen within
  the first 4-8 frames. Never a black/empty stage waiting for a word.
- **Lead-ins land on the word:** a scene starts on the A-roll cut, which can be a few seconds before its key word. Run the
  main motion through that lead-in so it *lands* on the word (bars grow in turn, the line draws, the gauge needle sweeps,
  the counter rolls), instead of waiting and then starting.
- **Keep it alive:** after reveals, something keeps moving - soft float on cards, a pulse ring on the live element, a
  playhead sweeping a timeline, a gentle sway on a scale. Then cut back to Sean ~3 s after the last reveal (trim the
  clip in Premiere; the comp can stay longer).

## 5. Text animation (minimal, Apple-like)

- **Soft fade-up with slight blur-to-sharp:** opacity 0 -> 100, position +10 px -> 0, scale 92% -> 100%, blur 6 -> 0,
  over ~8 frames per word, ease 55/80.
- **On the spoken word:** titles and captions reveal word-by-word exactly when Sean says each word. Put one layer marker
  per word (`w1`, `w2`...) and drive a Range Selector from the markers (expression below) - dragging a marker retimes a word.
- **One caption line at a time.** A line clears on the sentence break.
- **Never:** letter-tracking / spread-in, typewriter, per-letter bounce, random-character, glitch text, text on a path.

## 6. Transitions

- Sean -> full-screen scene: **hard cut on the A-roll cut**, scene builds on its own.
- Scene -> scene inside the same continuous shot: butt them (the next starts exactly where the last ends) - never let
  Sean's shot flash for a few frames in between.
- Overlays: fade in/out (10 frames). Captions: no transition beyond the word fade.
- No whip pans, zoom-throughs, light leaks, glitches.

## 7. Expressions (copy-paste)

**Word reveal from layer markers** (Text > Animator with Opacity 0, Scale 92%, Position 0,10, Blur 6; Range Selector
Based On: Words; put on *Expression Selector* > Amount):
```js
var m = thisLayer.marker, k = textIndex, D = 0.32;   // seconds per word fade
if (k > m.numKeys) 100; else { var t0 = m.key(k).time; ease(time, t0, t0 + D, 100, 0); }
```

**Counter** (Source Text; lands on `b` at `t1` - set t1 to the spoken number's time):
```js
var t0 = 1.20, t1 = 2.40, a = 0, b = 10000;
var v = ease(time, t0, t1, a, b), s = Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
"$" + s;
```

**Soft float** (Position; adds to any keys; 4 px, 3.4 s period, starts at t0):
```js
var t0 = 0.4, a = 4, p = 3.4, s = 0;
var k = clamp((time - t0) / 0.6, 0, 1); value + [0, a * k * Math.sin((time - t0) * 2 * Math.PI / p + s)];
```

**Pulse ring** (a thin Simply Green ring, 3 px stroke, behind the live element) - Scale:
```js
var t0 = 2.0, p = 1.8; if (time < t0) [100,100]; else { var f = ((time - t0) % p) / p; var s = 100 + 120 * (1 - Math.pow(1 - f, 2)); [s, s]; }
```
Opacity:
```js
var t0 = 2.0, p = 1.8; if (time < t0) 0; else { var f = ((time - t0) % p) / p; 70 * (1 - f); }
```

**Placeholder breathing** (Opacity of an empty row before its word at t1):
```js
var t1 = 4.0; time < t1 ? value * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 3.2))) : value;
```

**Playhead sweeping a bar** (Position; x0 = bar left, w = bar width, loop 3 s):
```js
var t0 = 5.0, p = 3.0, x0 = 660, w = 1040; var f = time < t0 ? 0 : ((time - t0) % p) / p; [x0 + w * ease(f, 0, 1, 0, 1), value[1]];
```
(If the layer is parented to the push-in null, subtract the null offset: `[... - 910, value[1]]` for a null at 960,540
with anchor 50,50.)

## 8. Build hygiene

- One comp per scene, named in order: `NN_Section_What` (e.g. `14_L1_Cycle_Switching`, `57_L4_Gauge_Attachment`).
- Folders: GRAPHICS (full-screen), OVERLAYS (widgets, CTA pills), CAPTIONS.
- Layer names say what they are (`CARD`, `TITLE`, `KICKER`, `NEEDLE`, `FILL`...).
- Dynamic Link into Premiere (File > Adobe Dynamic Link > Import After Effects Composition). Full-screen on V2,
  overlays/captions on V3.
- If you make a comp **longer** after it is in Premiere, Premiere keeps the old length: rename the comp and re-import.
  Shorter is fine - just trim the clip. Reset the comp's work area to the full duration (Dynamic Link plays the work area).
- No effects that depend on GPU-only plugins; Gradient Ramp, Trim Paths, shape layers and expressions only.
