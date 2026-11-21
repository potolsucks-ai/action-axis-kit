---
name: ae-one-movement
description: The "one movement" minimal motion system from "The Only Movement You Need To Learn | After Effects" (Bart_VFX, I3nEgsPc0mQ). Short moves, a speed graph pushed hard left for entrances (snappy start, long settle) and hard right for exits (slow start, fast leave), 20–25 frame entrances, 5–10 frame exits, a controller null per scene so the next move starts before the last ends, 2-frame word offsets, match-cut scene swaps and a tint color pop. Use it whenever the user wants clean, minimal, "premium", Apple-like or viral-style kinetic text and UI-card motion in After Effects, asks how to make text/graphics feel smooth and not overdone, or wants a scene-to-scene sequence that never stops moving.
---

> Kit note (Ryan): the source tutorial uses very fast timings (23-frame entrances, 7-frame exits). The senior editor and the client found fast moves "rough" and "too fast" on Ryan's video: keep the idea (short moves, push the speed peak, a controller null, overlap) but use the durations in `real-ui-motion` (element moves of at least 1.0 s in / 0.7 s out, camera moves of at least 1.2 s). The transcript and the source video are not in this kit.

# The one movement (Bart_VFX)

Source: `D:\Claude study\Smooth camera\The Only Movement You Need To Learn _ After Effects [I3nEgsPc0mQ].mp4`
(13:40, 4K, 29.97 fps). Frames: `assets/reference-frames/`.

Final piece: white background, black Inter-style UI text and soft white cards with subtle shadows:
"Motion Essence" → clock "watch" icon → "Save Time" with wrist-watch photos scattered around →
IG comment card "bart_vfx / Customize / Reply" → black background "Motion Made Simple".
The intro also shows a black toggles card (Timing / Rhythm / Flow) and a strip of 3D-tilted cards.

## Core principle

Editors overdo motion. This style is the opposite: **very short moves** that support the visual.
The short answer: *push the speed-graph peak to the left or to the right.* The full answer adds timing,
rhythm and flow:

| Concept | Rule |
|---|---|
| **Short movement** | Move a word a small distance (a slight nudge down/left), never across the frame |
| **Entrance timing** | 20–25 frames (23 is the go-to) at 29.97 fps |
| **Exit timing** | 5–10 frames (about 7) |
| **Entrance curve** | F9, then in the Speed Graph drag both handles so the peak sits hard **left**: snappy start, long fade-out of speed |
| **Exit curve** | F9, then push the peak hard **right**: slow start, then it leaves fast |
| **Flow** | Something is always moving. Start the exit move *before* the entrance finishes (overlap) |
| **Rhythm** | Use the same 23f in / 7f out on every element. The repetition is the rhythm |
| **Direction** | Keep consecutive moves going the same way (scale down → scale down). Break the rule on purpose for contrast |

## Build recipe (shot by shot)

1. **Background:** `Layer > New > Solid`, white, name `white bg`.
2. **Text:** type "Motion", centre, nudge left; Ctrl+D, nudge right, rename "Essence".
3. **Entrance:** select both words, `Alt+Shift+P` (Position keys). Move 23 frames ahead
   (Ctrl+Shift+→ jumps 10 frames, Ctrl+→ jumps 1). Return to frame 0 and drag the words slightly **down** (Ctrl for fine nudges).
   Select the keys, press F9, open the Graph Editor (Speed Graph), and drag the right key's influence handle left
   and the left key's handle left to the edge. Result: snappy start, then a smooth slowdown.
4. **Stagger:** offset the second word by **2 frames**.
5. **Controller null for the exit:** `New > Null Object`, name it `text controller`, parent both words to it.
   Before the words' entrance ends, key Scale on the null; move 7 frames ahead and lower Scale *a little*.
   F9, then push the speed peak hard **right**.
6. **Trim & hand-off:** trim the layers at the null's last key. Bring in the next asset (the clock) from that frame.
   Give it a subtle drop shadow (raise softness).
7. **Next element enters continuing the motion:** clock Scale 23f, starting slightly larger and easing down
   (same direction as the text's scale-down). Peak left. Nudge the previous null's scale so the two match.
8. **Repeat:** `watch controller` null → 5–10 frame scale **up** (exit), peak right, trim.
9. **Direction break:** for "Save Time", copy and paste the words and change the text. Use Position instead of Scale.
   Tip: park the time indicator on a keyframe, select both keys and drag. That moves the whole word path without breaking it.
10. **Scatter assets:** drop the watch photos around the words at random. After 23f, `Alt+Shift+P`.
    Go to frame 0, then nudge half of them left and half right (small). F9, peak left.
11. **Scene controller:** null `Scene 3 Controller`; parent everything; 5–10 frame move **down**; F9, peak right.
12. **Match cut:** the IG comment card is placed so "Customize" sits exactly where "Save Time" was.
    Typewriter text preset starting at 50–60% (not 0%) so the text reveals during the cut.
    23f Position from slightly lower (same direction as the exit), peak left. `comment controller` null exits **left** on X in 5–10f, peak right.
13. **Finale:** switch the background to black. Three words "Motion / Made / Simple" centred with the proportional grid,
    `Alt+Shift+P`, 23f, reveal from the right, peak left, **offset 2 frames apart**.
14. **Color pop:** `Effect > Color Correction > Tint`, Map White To a red. Key Amount to Tint 100% → 0% over a few frames.
    The word flashes red and settles to white. Copy the effect to the other words. On black-text scenes, map Black To instead.

## Numbers to reuse

- Entrance 23 frames, exit 7 frames (29.97 fps). At 24/25 fps: about 19–20f in, 6f out. At 60 fps: double them.
- Influence: entrance outgoing ~85–100% and incoming ~5–15% (peak hard left). Exit: the mirror image.
- Scale nudges: 2–6% (e.g. 100 → 96). Position nudges: 20–60 px at 1080p.
- Word stagger 2 frames.

## ExtendScript helper (AE MCP `run-script`)

```javascript
// Apply Bart's "push the peak" ease to every selected keyframe pair.
// mode: "in" = entrance (peak left), "out" = exit (peak right)
function pushPeak(prop, mode) {
  var dims = prop.propertyValueType == PropertyValueType.TwoD_SPATIAL || prop.propertyValueType == PropertyValueType.ThreeD_SPATIAL ? 1
           : (prop.value instanceof Array ? prop.value.length : 1);
  for (var k = 1; k < prop.numKeys; k++) {
    var outE = [], inE = [];
    for (var d = 0; d < dims; d++) {
      if (mode == "in") { outE.push(new KeyframeEase(0, 95)); inE.push(new KeyframeEase(0, 10)); }
      else              { outE.push(new KeyframeEase(0, 10)); inE.push(new KeyframeEase(0, 95)); }
    }
    prop.setTemporalEaseAtKey(k, prop.keyInTemporalEase(k), outE);
    prop.setTemporalEaseAtKey(k + 1, inE, prop.keyOutTemporalEase(k + 1));
  }
}
var props = app.project.activeItem.selectedProperties;
for (var i = 0; i < props.length; i++) if (props[i].numKeys > 1) pushPeak(props[i], "in");
```

Note: a speed peak hard left with a 0-velocity end is an exponential ease-out. The value graph rises almost vertically, then flattens.
