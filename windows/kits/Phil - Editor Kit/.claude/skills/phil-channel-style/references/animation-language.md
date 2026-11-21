# Phil: animation language (After Effects)

All comps **3840x2160, 29.97 fps** (`30000/1001`), square pixels, motion blur on (180 deg shutter).
Frame counts below are at 29.97 fps.

## History (why the rules are what they are)

- **v1** (`Phil Video 2_AE.aep`, built by `tools/ae/phil_lib.jsx` + `phil_templates.jsx`): fast 3-6 frame pops,
  typewriter labels, drop shadows on tiles/cards/PiP, radial vignette, whip-outs, a diagonal orange brand wipe.
- **v2** (`Phil_Video2_v2.aep`, "Rebuild v2 GFX", the delivered under-18-minute cut): every Drop Shadow, text animator
  (typewriter) and gradient vignette was removed. Entrances became a slow, smooth blur-to-sharp rise.
  **v2 is the standard.** Use the v1 scripts for layout and template logic only, not for their timing or effects.

## The house curve: `pe()`

v2 drives almost every entrance (669 layers) with this expression on Position:

```js
function pe(x){if(x<=0)return 0;if(x>=1)return 1;var x1=0.25,y1=0,x2=0.10,y2=1,u=x;for(var i=0;i<12;i++){var bx=3*(1-u)*(1-u)*u*x1+3*(1-u)*u*u*x2+u*u*u-x;var dx=3*(1-u)*(1-u)*x1+6*(1-u)*u*(x2-x1)+3*u*u*(1-x2);if(Math.abs(bx)<1e-7||Math.abs(dx)<1e-7)break;u=Math.min(1,Math.max(0,u-bx/dx));}return 3*(1-u)*(1-u)*u*y1+3*(1-u)*u*u*y2+u*u*u;}
var t0=66*thisComp.frameDuration;var k=pe((time-t0)/(30*thisComp.frameDuration));value+[0,40*(1-k)];
```

- Curve = `cubic-bezier(0.25, 0, 0.10, 1)`: gentle start, long soft landing.
- **Rise 40 px (4K) over 30 frames (1.0 s)**, starting at `t0` = the spoken word's frame. Pair it with opacity 0 -> 100
  a Gaussian Blur that clears to 0 over the first half (blur-to-sharp; the project uses Gaussian Blur on ~200 layers,
  exact amounts vary, start around 20 at 4K).
- Change only `t0` (frames) per layer; stagger siblings 3-6 frames in reading order.

Measured in the delivered `Phil_Video2_v2.aep` (byte scan): 672 `pe()` expressions (447 with `t0` = 5 frames, 222 with `t0` = 66 frames,
3 counters), 196 Gaussian Blur effects, 81 Brightness & Contrast effects, 120 references to `drift` layers, 68 `VO:` markers,
and **no** Drop Shadow, Gradient Ramp or Text Animator. v1 (`Phil Video 2_AE.aep`) had 542 Drop Shadow, 883 Ramp and 270 Text Animator
references and no `pe()`.

## Counters

Source Text expression, 47 frames, `cubic-bezier(0.27, 0.04, 0, 1)` (same `pe()` with those numbers):
```js
var F=thisComp.frameDuration;var t0=62*F,n=47*F;var v=1.5*pe((time-t0)/n);'$'+v.toFixed(1).replace(/\B(?=(\d{3})+(?!\d))/g,',')+'M';
```
Prices land as `$1.5M`, counts as `270`, ranges as two counters on a track.

## Other motion

- **Highlight bar**: Scale X 0 -> 100 over 6 frames, starting 2 frames after its word lands; anchor at the left.
- **Pill**: Scale X 0 -> 100 over 6 frames from the left, behind the word.
- **Lines / routes / map roads**: Trim Paths End 0 -> 100, 10-14 frames, or paced to the speech.
- **Drift**: photos, maps and B-roll cards carry a slow continuous drift/scale (layer named `drift`) so nothing is static.
- **Photos**: light Brightness & Contrast; blurred photos use Repeat Edge Pixels so edges stay clean.
- **Scene exit**: hard cut back to the A-roll or butt into the next comp. No whip-outs in v2.
- Never: drop shadows, typewriters, letter tracking animation, bounce/overshoot, glow, shake, zoom-through.

## Build hygiene

- One comp per scene. Name `NNN_Chapter_Template_Short_text` (e.g. `061_LakeForestPark_Map_Just_past_the_city_line`).
  Hook comps `H0n_Hook_...`, B-roll cutaways `BRnn_Cutaway_<source>_<second>`, CTA `90n_..._LowerThird_CTA_A`.
- **Version suffix on every rebuild that changes length** (`_v2`, `_v7`, `_u18f`...): Premiere's Dynamic Link caches the
  old length of a comp with the same name.
- Folders `_assets`, `_precomps`; helper precomps end in `_strip` (photo strips, B-roll strips).
- Leave a layer marker `VO: <spoken line>` on each comp so the editor sees which line it serves.
- Layer names say what they are: `section tag`, `tag dot`, `title`, `sub`, `pin`, `pin ring`, `pin label`, `callout line`,
  `callout border`, `map land`/`map water`/`map roads`, `range`, `track`, `slider`, `axis`, `stat`, `progress 1..8`,
  `vs pill`, `divider`, `drift`.
