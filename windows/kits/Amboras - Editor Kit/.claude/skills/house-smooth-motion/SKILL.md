---
name: house-smooth-motion
description: House easing and timing rules for ALL animation work - After Effects keyframes, ExtendScript, expressions, MOGRTs, Premiere keyframes, CSS/JS motion. Explosive ease-out spike into a long, smooth decelerating tail, with a 1-second minimum duration, plus the approved whole-scene smooth system (slide-up + fade entrances, settle-ins instead of pops, soft 2.5 % drift, word-onset sync, motion blur, never-backwards footage) with a ready After Effects kit and audit. Load this whenever you create, keyframe, script, retime or spec any animation (Position, Scale, Rotation, Opacity, transitions), including inside amboras-channel-style.
---

# Smooth Motion - house easing

Reference speed graph: `speed-graph-reference.png` (next to this file). Read it if unsure what the curve should look like.

**The shape:** speed starts at 0, spikes hard to a peak at ~19% of the move, then decays in a long asymptotic tail back to 0 at the end keyframe. Explosive start, very soft landing. No overshoot, no bounce, no abrupt stop.

## 1. Timing

- **Minimum duration = 1 s** (24 f @ 23.976/24, 25 f @ 25, 30 f @ 29.97/30) for every Position, Scale, Rotation, Opacity move and every transition.
- Go shorter **only** when the move must lock to something: a spoken word, an audio hit, or a cut point. Then use the shortest length that hits the sync, and still use the curve below.
- The move is only "done" when the end keyframe is reached. Never cut, trim the layer, start the next move or begin an exit before the tail has finished. Leave the full duration on screen.

## 2. Ease values (the source of truth is the graph)

Both keyframes: **speed 0**.

| Keyframe | Velocity | Influence |
|---|---|---|
| Start keyframe - Outgoing | 0 | **25 %** (range 20-30) |
| End keyframe - Incoming | 0 | **90 %** (range 85-95) |

Equivalent cubic-bezier: **`cubic-bezier(0.25, 0, 0.10, 1)`** (for CSS, JS, Lottie, Premiere-by-hand comparisons).

Measured with these values (simulated AE bezier): speed peaks at 19% of the duration (matches the reference graph), 50% of the distance is covered by 29% of the time, 90% by 62%; the last 38% of the time is the soft settle.

> Why not 65-75% outgoing? I simulated it: with 70/90 AE normalises the pair and the peak moves to ~43% of the move, giving a near-symmetric bell, not the reference spike. The graph's early spike needs a short outgoing influence. If the user explicitly asks for the literal 65-75% outgoing numbers, use them, but say it will look more symmetric than the reference.

Rules:
- Apply to **every** keyframe pair, every dimension. In a chain of keyframes (A→B→C), each segment gets this curve: outgoing 25% on the key that starts a segment, incoming 90% on the key that ends it, speed 0 on both.
- Spatial Position: keep spatial interpolation linear (or auto-bezier if a curved path is wanted) - the feel comes from the temporal ease.
- Never use Easy Ease (F9) presets, linear keys, overshoot/elastic/bounce expressions on house animations.
- Motion blur ON for moving layers (shutter 180°), unless a style skill says otherwise.

## 3. After Effects - ExtendScript helper

Use this when building comps via `run-script` / ExtendScript. Call `smoothEase(prop)` after setting keyframes.

```javascript
// House curve: start out-influence 25%, end in-influence 90%, speed 0.
function smoothEase(prop, outInf, inInf) {
    outInf = outInf || 25; inInf = inInf || 90;
    if (!prop || prop.numKeys < 2) return;
    var t = prop.propertyValueType, dims = 1;
    if (t === PropertyValueType.TwoD) dims = 2;
    else if (t === PropertyValueType.ThreeD) dims = 3;   // Scale, unseparated non-spatial 3D
    // TwoD_SPATIAL / ThreeD_SPATIAL (Position, Anchor), OneD, COLOR -> 1
    function arr(inf) { var a = []; for (var d = 0; d < dims; d++) a.push(new KeyframeEase(0, inf)); return a; }
    for (var k = 1; k <= prop.numKeys; k++) {
        prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
        var inE  = (k > 1)            ? arr(inInf)  : arr(16.67);  // incoming of a segment end
        var outE = (k < prop.numKeys) ? arr(outInf) : arr(16.67);  // outgoing of a segment start
        prop.setTemporalEaseAtKey(k, inE, outE);
    }
}

// Example: 1 s slide-in on a 23.976 comp
// var p = layer.property("ADBE Transform Group").property("ADBE Position");
// p.setValueAtTime(t0, [2300, 540]); p.setValueAtTime(t0 + 1.0, [960, 540]); smoothEase(p);
```

Separated dimensions: run `smoothEase` on each of X/Y/Z Position separately.
Helper for "ease everything on a layer": walk Transform (Position, Scale, Rotation, Opacity, Anchor) and any keyframed effect/shape props and call `smoothEase` on each with `numKeys >= 2`.

## 4. Expression fallback (no keyframe access, or procedural moves)

Drive a 0→1 progress with the same bezier, then interpolate any value:

```javascript
// House ease as an expression. Set start/end/dur; works on any property type.
var t0 = inPoint, dur = 1.0;            // >= 1 s unless synced
var a = [0, 0], b = [0, 0];             // from / to values (match property dimensions)
function ease(x){                        // cubic-bezier(0.25,0,0.10,1)
  var p1=0.25,p2=0.10,u=x;
  for (var i=0;i<8;i++){                 // Newton solve x(u)=x
    var xu=3*(1-u)*(1-u)*u*p1+3*(1-u)*u*u*p2+u*u*u - x;
    var dx=3*(1-u)*(1-u)*p1+6*(1-u)*u*(p2-p1)+3*u*u*(1-p2);
    if (Math.abs(dx)<1e-6) break; u=Math.min(1,Math.max(0,u-xu/dx));
  }
  return 3*(1-u)*u*u+u*u*u;
}
var x = clamp((time - t0) / dur, 0, 1);
add(a, mul(sub(b, a), ease(x)));   // vector-safe on the JavaScript expression engine
```

## 5. Premiere Pro

Premiere has no numeric influence. Prefer building the move in AE (or a MOGRT) with the values above. If it must be in Premiere: Bezier keyframes, drag the first keyframe's outgoing handle short (~1/4 of the way) and the last keyframe's incoming handle long (~9/10), check the velocity graph matches the reference spike-then-tail.

## 6. Checklist before calling any animation done

1. Duration ≥ 1 s, or a stated sync reason (word / audio hit / cut) for anything shorter.
2. Every keyframe pair: speed 0, out 25% / in 90%.
3. Velocity graph = early spike (~20%) + long tail, no flat-stop at the end.
4. Nothing cuts, trims or exits before the end keyframe.
5. No overshoot, bounce, linear keys or default Easy Ease.
6. The whole-scene system in section 7 is applied, and `SM.audit(comp)` comes back clean.

## 7. Whole-scene motion system (always apply)

The senior editor approved this as "the smooth look" (2026-10-21) and wants every animation, in every project, to move like it. On Amboras the client also found the measured 15/23 f pops "not smooth enough", so this system is the Amboras motion standard too. Read `motion-system.md` for the full rules and use `smooth_kit.jsx` (`$.evalFile(new File("<KIT>/.claude/skills/house-smooth-motion/smooth_kit.jsx"); <KIT> = the absolute path of this kit folder)`, then `SM.*`) to build it in After Effects.

The short version:
- **Entrances:** slide-up 40 px @ 2160 (scale with comp height) over 1 s on the house curve, plus a 0.4 s fade (`SM.fadeIn`). Round markers settle 88 → 100 % in 0.5 s (`SM.settleIn`). Never scale from 0; no bounce.
- **Never frozen:** the whole card drifts 100 → 102.5 % across its life on one house-curve segment (`SM.drift`).
- **Sync:** each element starts on the onset of the word it shows; collapsed triggers go 6 f apart; count-ups land 2 f before the number.
- **Blur:** layer motion blur on every moving layer, plus comp motion blur at 180° (`SM.blurComp`).
- **Footage:** plays forward. If a clip is short, start it earlier, then slow it ≤ 1.6× with Frame Mix. Never ping-pong or loop seams (`SM.playFootage`).
- **Readability:** text on top (`SM.textOnTop`); pictures never cover labels.
- **Check:** `SM.audit(comp)` = 0 bad eases, 0 linear/hold, 0 scale-from-zero, motion blur on all movers, fps match. Then check frames, with no render unless asked.

For CSS/JS work, use the same values: `cubic-bezier(0.25, 0, 0.10, 1)`, `translateY(40px→0)` 1 s + opacity 0.4 s, and a 2.5 % scale drift over the section's life.

## Working with style skills

Style skills (here: `amboras-channel-style`) decide **what** animates, layouts and sync points. This skill decides **how it eases and the minimum duration**, and overrides any "ease-out 85%" / Easy Ease notes in them. Their frame counts shorter than 1 s stand only when the move is locked to a spoken word, audio hit or cut (e.g. word-by-word reveals, whips on a cut); otherwise stretch to ≥ 1 s.
