---
name: ae-smooth-editing
description: The four components of smooth After Effects motion from "Learn Smooth Editing in 12 minutes" (Bart_VFX, xlErm1mmBTg). (1) Snappy movement, a value-graph handle pulled up for a rapid start and then prolonged by a null. (2) Overlapping keyframes on a null chain (All 1 / All 2 / All 3). (3) Movement transitions with the "mid graph" (slow-fast-slow drop) and speed-matched slide-out/slide-in. (4) A single camera-shake null with wiggle(1,8) on Position and wiggle(1,0.3) on Rotation. Use it whenever the user wants smoother edits, snappier pops, a button/subscribe/UI element animation, slide transitions between scenes, camera shake or handheld drift, or asks about the value vs speed graph and Separate Dimensions in After Effects.
---

> **Pierre kit note:** on Pierre's Video 2 hook this skill's beat zooms, float and camera shake (wiggle) were tried and the editor removed them the same hour ("look bad"). For Pierre use only the smooth eases, overlapping keyframes and speed-matched slide transitions; NO camera shake, NO beat zooms. Pierre's timing is in `pierre-channel-style/references/03_animation_language.md` and wins over the numbers below.


# Smooth editing: the 4 components (Bart_VFX)

Source: `D:\Claude study\Smooth camera\Learn Smooth Editing in 12 minutes _ After Effects [xlErm1mmBTg].mp4`
(12:02, 4K, 29.97 fps). The demo layer is a "Bart_VFX ✓ | Subscribe" pill button (from the Motion Essence
"handles and links" pack) with a subtle drop shadow on a light grey `#EFEFEE` stage. Frames: `assets/reference-frames/`.

All four work together. Each one is a puzzle piece.

## 1. Snappy movement (rapid start, prolonged tail)

1. Press `S` on the layer. Key Scale at the "button press" moment. A few frames later, key the new value.
2. Select both keys, press F9 (or Keyframe Assistant > Easy Ease).
3. Graph Editor → right-click → **Edit Value Graph**.
   - Drag the first key's outgoing handle **straight up**. Most of the move happens in the first frames.
   - Drag the second key's incoming handle **left**, close to the first key's handle.
   - The smoothness lives in the **last 10–20%** of the move, where the line flattens. Turn on motion blur.
4. The move now stops hard at key 2. Two fixes:
   - (a) Drag key 2 later and re-shape the curve. **The red value line must not go above the yellow target**, or it overshoots. Cost: less punch.
   - (b) **Preferred: prolong with a null.** `New > Null Object` "All 1", parent the layer to it. On the null, key Scale starting on the
     layer's last key and run a slow, tiny extra zoom (e.g. 100 → 104%) to a later point. Optionally F9 and lift the handle a little (gentler than step 3).
     It "pulls the viewer in".

## 2. Overlapping keyframes (most important)

A new move must **start before the previous one ends**. Starting it on the last key causes a dead stop.

- `New > Null Object` "All 2", parent All 1 → All 2.
- Key All 2's Scale **midway between** All 1's keys. Later, set the zoom-out value.
- F9 → Graph Editor (value graph) → **the mid graph**: drag key 1's handle **right** (flat, slow start),
  drag key 2's handle **left**. The curve stays flat, drops steeply (covers most distance in the least time), then lands softly.
  In the Speed Graph this is a single **sharp central peak**. Bart says it is the graph he uses most.
- You can chain nulls endlessly. Past ~10 nulls it gets overwhelming, so name them (All 1, All 2, All 3...).

See the `ae-overlapping-keyframes` skill for the dedicated A→B→C walkthrough.

## 3. Movement transitions (slide-out / slide-in)

1. Scene 2 = duplicate/new asset placed after a trim point. Copy the drop shadow to it.
2. **Fast null trick:** select the last null, `Ctrl+D`, press `U`, delete its keys, then parent All 2 → All 3.
   That is quicker than New > Null + rename.
3. On All 3, key **Position** X: centre → off to the left.
4. Value graph needs **Separate Dimensions** (right-click Position). Without it there are no handles.
   Bart recommends the **Speed Graph** for position instead: drag key 1's handle right to make an **upward slope**.
   It starts slow, accelerates, and ends in a hard stop at max speed.
5. **Trim** scene 1 at that hard stop. Start scene 2 at the same frame: key Position from off-screen **right** → centre (same direction).
   Speed Graph: the mirror slope (starts at max speed, decelerates). Extend key 2 if it stops too hard.
6. **Match the speeds** across the cut. Scene 1's exit velocity must equal scene 2's entry velocity. With motion blur on, the cut disappears.

## 4. Camera shake (one controller)

Add it **last**, on its own null, so duplicating nulls never stacks the shake.

- `New > Null Object` "Camera Shake". Parent All 3 and every scene's top layer to it.
- `P`, Alt-click the stopwatch: `wiggle(1,8)`. The first value is frequency (moves per second); the second is amplitude in px.
- `R`, Alt-click: `wiggle(1,0.3)`. The second value is in degrees.
- Result: a gentle constant float, "extra smoothness". Don't put shake on layers that also get duplicated.

## Recipe via AE MCP (ExtendScript)

```javascript
var comp = app.project.activeItem, L = comp.selectedLayers[0];
function nullAbove(name, parentOf) { var n = comp.layers.addNull(); n.name = name; n.moveBefore(parentOf);
  n.property("ADBE Transform Group").property("ADBE Position").setValue([comp.width/2, comp.height/2]); parentOf.parent = n; return n; }
function ease(prop, k, inInf, outInf) { var d = prop.value instanceof Array && prop.propertyValueType != PropertyValueType.TwoD_SPATIAL ? prop.value.length : 1;
  var i=[],o=[]; for (var j=0;j<d;j++){ i.push(new KeyframeEase(0,inInf)); o.push(new KeyframeEase(0,outInf)); } prop.setTemporalEaseAtKey(k,i,o); }
var t0 = 0.5, f = 1/comp.frameRate;
// 1 snappy pop
var s = L.property("ADBE Transform Group").property("ADBE Scale");
s.setValueAtTime(t0, [0,0,100]); s.setValueAtTime(t0+8*f, [100,100,100]);
ease(s,1,33,95); ease(s,2,90,33);                 // fast start, long settle
// prolong with All 1
var a1 = nullAbove("All 1", L), s1 = a1.property("ADBE Transform Group").property("ADBE Scale");
s1.setValueAtTime(t0+8*f,[100,100,100]); s1.setValueAtTime(t0+40*f,[104,104,100]);
// 2 overlap zoom-out on All 2 (mid graph)
var a2 = nullAbove("All 2", a1), s2 = a2.property("ADBE Transform Group").property("ADBE Scale");
s2.setValueAtTime(t0+24*f,[100,100,100]); s2.setValueAtTime(t0+50*f,[85,85,100]);
ease(s2,1,33,85); ease(s2,2,85,33);               // mid graph: slow-fast-slow
// 4 camera shake
var cs = nullAbove("Camera Shake", a2);
cs.property("ADBE Transform Group").property("ADBE Position").expression = "wiggle(1,8)";
cs.property("ADBE Transform Group").property("ADBE Rotate Z").expression = "wiggle(1,0.3)";
```
