---
name: ae-overlapping-keyframes
description: The overlapping-keyframes technique for smooth After Effects animation, from "Overlapping Keyframes - Biggest Trick to Smooth Animation" (MahdiEdits, jp-XjJGxXHg). Instead of chaining A→B→C keyframes on one layer (which leaves a dead stop at B), the second move lives on a parent Null that starts keying halfway through the first move, so the object is already heading to C before it reaches B. Use it whenever the user wants smoother, less robotic, more "professional" motion in After Effects, multi-step moves, path-like movement without a dead stop, or asks why an animation feels stiff. Includes an ExtendScript recipe for the AE MCP.
---

> **Pierre kit note:** the house technique for multi-step moves on Pierre's scenes (`pierre-channel-style/references/03_animation_language.md`): the second move lives on a parent null that starts halfway through the first. Remember the AE trap: key the parent null only AFTER parenting the children.


# Overlapping keyframes (null-chain method)

Source: `D:\Claude study\Smooth camera\Overlapping Keyframes_ Biggest Trick to Smooth Animation [jp-XjJGxXHg].mp4`
(2:38, 4K, 60 fps, single continuous screen-capture on a dark blue grid stage). Frames: `assets/reference-frames/`.

## The problem

Beginner method: one layer, Position keys at A (t0), B (t1), C (t2).
The A→B move fully finishes before B→C starts. Even with Easy Ease, velocity hits zero at B.
That pause may last only a few frames, but the eye feels it: the motion reads stiff, cheap and robotic.
(`01_amateur-3-keys-pause.jpg`: the red highlight marks the middle keyframe where the stall happens.)

## The fix

Split the moves across a parent chain and let them overlap in time.

1. **Move 1 on the object.** Shape layer keys: Position A at t0, Position B at t1.
2. **Add a Null** (`Layer > New > Null Object`). Parent the object to it (pick-whip the object's
   Parent & Link to `Null 1`). Whatever the null does, the object now also does.
3. **Move 2 on the null, starting early.** Go back to about the **midpoint between t0 and t1**
   (not after t1). Add the null's first Position key there (its current value, so nothing jumps).
4. Move forward past t1 and drag the null so the object lands at C. That is the null's second key.
5. Result: when the object reaches B it is already travelling toward C. No stop.
   (`04_overlap-in-timeline.jpg`: green = null keys start inside the object's key span.)
6. **Repeat** for move 3, 4 and more: add `Null 2`, parent `Null 1` to it, key it starting
   halfway through the previous move. Each extra null adds one overlapping movement.

## Rules of thumb

- Start offset: about 50% into the previous move. Earlier (30–40%) makes a curvier, more
  "thrown" path; later (60–70%) keeps more of the corner shape.
- Keep each move eased (F9 or a custom snappy curve; see the `ae-smooth-editing` skill).
  Overlap removes the dead stop; easing shapes each move.
- The combined path is curved where the moves overlap, so the corner at B rounds itself off.
  Do not hand-draw bezier handles in the comp for that.
- Each layer owns one move, so retiming means sliding one layer's keys, not re-keying the path.
- Works for any property that adds through parenting: Position, Scale, Rotation.
  Opacity and effects do not inherit, so overlap those by offsetting keys on the same layer instead.

## ExtendScript recipe (AE MCP `run-script`)

```javascript
// Overlapping keyframes: object A->B, Null1 B->C starting mid-move.
var comp = app.project.activeItem;
var obj = comp.selectedLayers[0];                 // the shape/text layer
var fps = comp.frameRate, t0 = 0, t1 = 0.8, t2 = 1.6; // seconds
var A = [300, 540], B = [1620, 540], C = [1620, 200];

var p = obj.property("ADBE Transform Group").property("ADBE Position");
p.setValueAtTime(t0, A); p.setValueAtTime(t1, B);

var nul = comp.layers.addNull(); nul.name = "Null 1";
nul.property("ADBE Transform Group").property("ADBE Position").setValue([comp.width/2, comp.height/2]);
obj.parent = nul;                                  // parent AFTER null is placed

var np = nul.property("ADBE Transform Group").property("ADBE Position");
var tStart = t0 + (t1 - t0) * 0.5;                 // start halfway through move 1
var base = np.value;
np.setValueAtTime(tStart, base);
np.setValueAtTime(t2, [base[0] + (C[0]-B[0]), base[1] + (C[1]-B[1])]);

// ease all keys (snappy-ish): 0 speed, high influence
function easeAll(prop) {
  var e = new KeyframeEase(0, 75);
  for (var k = 1; k <= prop.numKeys; k++) prop.setTemporalEaseAtKey(k, [e], [e]);
}
easeAll(p); easeAll(np);
```

Note: for 2-D Position the ease array takes one `KeyframeEase`; with Separate Dimensions use the X/Y properties.
