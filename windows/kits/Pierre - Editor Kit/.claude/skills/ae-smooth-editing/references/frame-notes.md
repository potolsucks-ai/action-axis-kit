> Raw notes taken from contact sheets BEFORE the transcript was read. Where they disagree with SKILL.md, SKILL.md (transcript-verified) wins.

# xlErm1mmBTg Learn Smooth Editing in 12 minutes (12:02, 29.97, 4K) — Bart_VFX
4 techniques as yellow sticky notes: SNAPPY MOVEMENT, OVERLAPPING KEYFRAMES, MOVEMENT TRANSITIONS, CAMERA SHAKE.
Demo object: "Bart_VFX ✓ / Subscribe" pill button on light #efefee bg (Sauce comp, 29.97).
1 SNAPPY: Scale keys 0->100ish; F9 Easy Ease gives S-curve (bad, slow start). Graph editor -> Edit Value Graph (right-click "Edit Value Graph"/Edit Speed Graph menu). Drag first key's out-handle straight up (vertical, steep start) and second key's in-handle long & flat => "rapid movement" then long settle. Value graph: near-vertical rise then flat tail.
 Keyframe Assistant menu shown: Easy Ease F9, Easy Ease In Shift+F9, Easy Ease Out Ctrl+Shift+F9.
2 OVERLAPPING: Layer > New > Null Object, "NULL OBJECT" "PROLONG": nulls All 1, All 2, All 3 stacked parent chain (YT Subscribe -> All 1 -> All 2 -> All 3). Each null gets own Scale keys (e.g. 139.2% -> ..., 108%, 104%, 41%) offset in time by few frames, each with snappy curve; the overlaps make it organic. Scale values seen: 100->106.6/108/139.2, All2 41.1%. Keyframes staggered blocks in timeline.
3 MOVEMENT TRANSITIONS ("THE MID GRAPH"): Position on top null (All 3) 960,540 -> offscreen; Separate Dimensions (right-click Position). X Position value graph: hold start then steep drop (exit) — mid-graph = speed spike in middle; Edit Speed Graph show bell -> make sharp spike asymmetric ("Slide*": influence ~82%/17% ; speed 0 at ends). Entry from right offscreen, exit to left; transition between two scenes w/ motion blur.
4 CAMERA SHAKE: new Null "Camera Shake", parent everything (All 3, YT subscribe..) to it; Alt-click stopwatch Position: wiggle(1,8)? shown "wiggle(1,)" then wiggle(1,8); Rotation: wiggle(1,.8)? ("WIGGLE(1,8)" yellow glow title). Subtle constant handheld drift.
Graphic style: light grey stage, bold Inter-like text, red accent #e8384f words, yellow sticky notes w/ curled corner shadow, 3D tilt cards, meme cutaways, whoosh blur transitions.
