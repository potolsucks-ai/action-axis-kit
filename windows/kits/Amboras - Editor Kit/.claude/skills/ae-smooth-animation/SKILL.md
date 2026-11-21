---
name: ae-smooth-animation
description: Smooth After Effects motion - graph-editor easing, influence values, value vs speed graph, bounces, roving paths, motion blur, loops, plus smooth-lib.jsx and a crease/peak QC check. Use AUTOMATICALLY, without being asked, for ANY After Effects animation work - creating, keyframing, scripting (run-script, setLayerKeyframe, ExtendScript), retiming, reviewing or speccing motion on any property - so every animation comes out smooth. Explains the steps or applies them in AE via ExtendScript.
---

# Smooth Animation in After Effects

Distilled from three tutorials: *Beginner's Guide to Smooth Animation in AE* (square + speed graph + motion blur), *Beautiful Easing Curves - AE Genius* (Jake Bartlett: three tiers of easing), and *How to Create Super Smooth Animations in AE* (timing vs spacing, value vs speed graph, bounce, roving keyframes).

Two modes - pick from the request:
- **Teach / direct**: the person animates by hand. Give numbered steps with exact shortcuts and numbers (sections 1-4).
- **Do it**: the person wants it applied in their AE project. Write the script library (section 6) and run it (section 5).

## 1. Core ideas (always apply)

- **Timing vs spacing.** Timing = how many frames the move takes. Spacing = how far it travels per frame. Linear keys = even spacing = robotic start and stop. Smoothness comes from spacing, so change the curve, not only the duration.
- **No plug-ins or scripts needed for the look.** The smoothness comes from the Graph Editor. Easing scripts are only shortcuts.
- **Three tiers of easing:**
  1. **F9 Easy Ease** (33.33% influence). A starting point, not the finish.
  2. **Graph Editor handles**: drag the Bezier handles out while holding **Shift** (keeps the tangent flat, speed 0) to around **70-90% influence**. Ease out of the first key and strongly into the last.
  3. **Extra control** when two keys can't make the curve: Ctrl-click the curve to add a **third keyframe** and sculpt it (the method used 99% of the time), or layer a keyframed **Slider offset** through an expression (`offsetRig`).
- **No creases.** Value and speed curves must be continuous. Any dip, divot or kink reads as a hitch. Alt-click a handle to reset it. Put a middle key at about the **fastest point** of the curve.
- **The long tail.** Once the curve is smooth, keep the same distance and influence but **move the end keys later** (the beginner video went from 20 to 40 frames). The fast middle plus long deceleration is what reads as "premium".
- **Motion blur on** for anything that moves fast: Comp Settings (Ctrl+K) > Advanced > **Shutter Angle 270, Shutter Phase -90, Samples 16, Adaptive Limit 128**. Enable the layer switch and the comp toggle.
- This works on **any property**: position, rotation, scale, roundness, sliders. Ease every animated property of a layer together so they peak together.

## 2. Value graph vs speed graph

| | Value graph | Speed graph |
|---|---|---|
| Shows | the property's value over time | velocity over time (peak = fastest moment) |
| Use for | most work, **bounces/impacts**, precise control | **spatial paths with roving keys**, quick symmetric curves |
| Gotcha | Position must be **separated** (right-click Position > Separate Dimensions) or the handles can't be edited | harder for bounces |

Switch graphs: Graph Editor (Shift+F3) > graph type menu at the bottom > Edit Value Graph / Edit Speed Graph. In the speed graph, a smooth "middle curve" is a single symmetric hill. Set both keys to the same influence (about 70%) so the peak sits in the middle. Separating dimensions is the presenters' default (one of them separates from the start). Trade-off: separated position can't rove.

## 3. Recipes

**A. Smooth move (beginner video, exact numbers)**
1. Ctrl+N: 3840x2160, 30 fps. Q > Shift-drag a square, Size 600, Roundness 80, blue fill, centre it.
2. Keyframe Roundness, then Shift+P Position and Shift+R Rotation. X = 800, Rotation 0.
3. Ctrl+Shift+Right twice (20 frames). X = 3040, Roundness = fully round, Rotation 180. N trims the work area.
4. Select keys > Graph Editor > right-click Position > Separate Dimensions. Delete the unused Y keys.
5. Select all > F9. Switch to the speed graph and drag handles to **~70% influence** on both keys (match them).
6. Turn on motion blur (270 / -90 / 16 / 128).
7. **The trick:** select the last keys, Alt+Shift+Right twice (+20 frames). Same move with a longer glide.
8. **Loop:** Ctrl+C all keys, go 2 frames past the last key, Ctrl+V, right-click > Keyframe Assistant > **Time-Reverse Keyframes**. Optionally add `loopOut("cycle")`.

**B. Bounce / "invisible wall" (value graph)**
Keys: rest > contact > rest. At the contact key there is **no ease**: pull both handles down into steep, roughly equal tangents so it arrives fast and leaves immediately. Extend the handles on the rest keys for a soft start and settle. Shorten the contact handles to make the hit harder.

**C. Path with several keys (speed graph)**
Keep Position unified. Right-click the middle keys > **Rove Across Time**, so they redistribute when you move the end key. Then shape a single S-curve on the first and last keys in the speed graph.

**D. Tier-3 slider offset (AE Genius)**
On a separated axis: add a Slider Control named "Y Position Offset". Alt-click the Y Position stopwatch and enter `value - effect("Y Position Offset")("Slider")` (minus, so positive = up, because AE's Y axis points down). Keyframe the slider at 0 on the last position key and at ~100 earlier. Adjust the first Y key by the same amount so the start doesn't move. Turn on **Show Post-Expression Graph** and Alt+Shift-drag the slider handles. Result: quick lead-in and fast settle with identical start and end timing. Prefer a third keyframe unless the curve truly can't be made that way.

**E. Onion skins to judge spacing**
Use an Echo effect on a stroked duplicate or a guide adjustment layer to see per-frame spacing. Even circles mean linear motion. Bunched at the ends and spread in the middle means eased motion.

## 4. Shortcuts (Windows; Cmd/Option on Mac)
F9 easy ease | Shift+F9 ease in | Ctrl+Shift+F9 ease out | Shift+F3 graph editor | U show keys | P/R/S/T position/rotation/scale/opacity (add Shift to stack) | Ctrl+Shift+Left/Right move playhead 10 frames | Alt+Shift+Left/Right nudge selected keys 10 frames | B/N work-area start/end | Ctrl+K comp settings | Alt-click stopwatch to add an expression | Shift-drag handle to keep it flat | Ctrl-click curve to add a key | Alt-click handle to reset it.

## 5. Running it in After Effects from Claude Code

1. Write `smooth-lib.jsx` (section 6) and a run script next to it, in the project folder (e.g. `<project>\scripts\`). The run script starts with `#include "smooth-lib.jsx"`. Wrap the work in `app.beginUndoGroup/endUndoGroup` so one Ctrl+Z reverts it.
2. Find AE: `Get-ChildItem "C:\Program Files\Adobe" -Directory -Filter "Adobe After Effects*"`, then `...\Support Files\AfterFX.exe`.
3. Run it (it goes to the open AE instance): `& "<...>\AfterFX.exe" -r "F:\path\scripts\run.jsx"`. Or tell the person: File > Scripts > Run Script File.
   - **macOS:** `osascript -e 'tell application "Adobe After Effects 2026" to DoScriptFile "/full/path/scripts/run.jsx"'`, or use the After Effects MCP `run-script` tool. The report lands in `Folder.temp` (`$TMPDIR`).
4. Read back `%TEMP%\smooth_report.json`. This needs Edit > Preferences > Scripting & Expressions > **Allow Scripts to Write Files and Access Network**. Use `qc()` results: `creaseFrames` must be empty, and `peakFrame` should fall where intended (middle for "smooth", early for "snappy").
5. Library calls work on the **selected** keyframed properties (or the keys selected within them) unless you pass an array of properties. Ask the person to select layers/keys in AE first, or address layers by name: `c.layer("Square")`.

API cheat-sheet: `ease("easy"|"smooth"|"strong"|"snappy"|"exit"|{o:,i:})`, `separate(layer)` returns `{x,y}`, `dropFlatKeys(prop)`, `motionBlur(layers)`, `extendTail(frames)`, `pingPong(gap, addLoopOut)`, `bounce(prop, contactKeyIndex)`, `rovingPath(layer)`, `offsetRig(layer,"Y",100)`, `onionSkin(frames, echoes)`, `qc(prop)`, `report(path, obj)`.

ExtendScript is ES3: use `var` only. No `let`/`const`, arrow functions, `forEach`, `JSON`, or `.in` as a property name. Temporal-ease arrays must match the property's dimensions; `setEase` reads the length from the key itself. Spatial-position speeds are non-negative, while 1D speeds are signed (this is why `bounce` needs a separated axis).

## 6. Library - write these files verbatim

`smooth-lib.jsx`
```javascript
// smooth-lib.jsx - After Effects ExtendScript (ES3: no let/const/arrow/forEach/JSON).
// Use from a run script:  #include "smooth-lib.jsx"
var SMOOTH = (function () {
    var PRESETS = {           // o = influence leaving a key, i = influence arriving at a key
        easy:   { o: 33.33, i: 33.33 }, // F9 Easy Ease - "tier 1"
        smooth: { o: 70,    i: 70 },    // the 70% speed-graph curve from the beginner video
        strong: { o: 90,    i: 90 },    // handles pulled far out - "tier 2"
        snappy: { o: 15,    i: 92 },    // quick lead-in, long soft settle (entrances)
        exit:   { o: 92,    i: 15 }     // slow start, leaves fast (exits)
    };

    function comp() {
        var c = app.project.activeItem;
        if (!(c && c instanceof CompItem)) throw new Error("Open a composition in the Timeline first.");
        return c;
    }
    function clampInf(x) { return Math.max(0.1, Math.min(100, x)); }
    function isOneD(p) { return p.propertyValueType === PropertyValueType.OneD; }

    function targets(c) {
        var out = [], sp = c.selectedProperties;
        for (var i = 0; i < sp.length; i++) {
            var p = sp[i];
            if (p.propertyType === PropertyType.PROPERTY && p.numKeys > 0) out.push(p);
        }
        if (!out.length) throw new Error("Select keyframed properties or keyframes first.");
        return out;
    }
    function keysOf(p) {
        var s = p.selectedKeys, a = [];
        if (s && s.length) { for (var i = 0; i < s.length; i++) a.push(s[i]); return a; }
        for (var k = 1; k <= p.numKeys; k++) a.push(k);
        return a;
    }

    // Bezier ease on one key. null influence = keep current. Speeds default to 0 (full stop).
    function setEase(p, k, inInf, outInf, inSpeed, outSpeed) {
        p.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
        var ie = p.keyInTemporalEase(k), oe = p.keyOutTemporalEase(k), ia = [], oa = [];
        for (var d = 0; d < ie.length; d++) {
            ia.push(new KeyframeEase(inSpeed == null ? 0 : inSpeed, clampInf(inInf == null ? ie[d].influence : inInf)));
            oa.push(new KeyframeEase(outSpeed == null ? 0 : outSpeed, clampInf(outInf == null ? oe[d].influence : outInf)));
        }
        p.setTemporalEaseAtKey(k, ia, oa);
    }

    // Apply a preset name or {o:, i:} to every selected keyframe of every selected property.
    function ease(preset, props) {
        var e = (typeof preset === "string") ? PRESETS[preset] : preset;
        if (!e) throw new Error("Unknown preset: " + preset);
        props = props || targets(comp());
        for (var n = 0; n < props.length; n++) {
            var ks = keysOf(props[n]);
            for (var j = 0; j < ks.length; j++) setEase(props[n], ks[j], e.i, e.o);
        }
    }

    function transform(layer) { return layer.property("ADBE Transform Group"); }
    function separate(layer) {
        var pos = transform(layer).property("ADBE Position");
        if (!pos.dimensionsSeparated) pos.dimensionsSeparated = true;
        return { x: transform(layer).property("ADBE Position_0"), y: transform(layer).property("ADBE Position_1") };
    }
    // Remove keys on a property whose keys all hold the same value (e.g. unused Y after separating).
    function dropFlatKeys(p) {
        if (p.numKeys < 2) return;
        var v = p.keyValue(1);
        for (var k = 2; k <= p.numKeys; k++) if (p.keyValue(k) !== v) return;
        while (p.numKeys > 0) p.removeKey(1);
        p.setValue(v);
    }

    // Motion blur settings shown in the beginner video (Ctrl+K > Advanced).
    function motionBlur(layers, angle, phase) {
        var c = comp();
        c.motionBlur = true;
        c.shutterAngle = angle || 270;
        c.shutterPhase = (phase == null) ? -90 : phase;
        c.motionBlurSamplesPerFrame = 16;
        c.motionBlurAdaptiveSampleLimit = 128;
        layers = layers || c.selectedLayers;
        for (var i = 0; i < layers.length; i++) layers[i].motionBlur = true;
    }

    // --- key snapshot / re-place (AE cannot move a key, so we copy and re-create it) ---
    function flipEase(arr, p) {
        var out = [];
        for (var d = 0; d < arr.length; d++) out.push(new KeyframeEase(isOneD(p) ? -arr[d].speed : arr[d].speed, arr[d].influence));
        return out;
    }
    function snap(p, k) {
        var s = { t: p.keyTime(k), v: p.keyValue(k), ii: p.keyInInterpolationType(k), oi: p.keyOutInterpolationType(k),
                  ie: p.keyInTemporalEase(k), oe: p.keyOutTemporalEase(k), tc: p.keyTemporalContinuous(k) };
        if (p.isSpatial) { s.ist = p.keyInSpatialTangent(k); s.ost = p.keyOutSpatialTangent(k); s.sc = p.keySpatialContinuous(k); }
        return s;
    }
    function place(p, t, s, reversed) {
        var k = p.addKey(t);
        p.setValueAtKey(k, s.v);
        p.setInterpolationTypeAtKey(k, reversed ? s.oi : s.ii, reversed ? s.ii : s.oi);
        p.setTemporalContinuousAtKey(k, s.tc);
        p.setTemporalEaseAtKey(k, reversed ? flipEase(s.oe, p) : s.ie, reversed ? flipEase(s.ie, p) : s.oe);
        if (p.isSpatial) {
            p.setSpatialTangentsAtKey(k, reversed ? s.ost : s.ist, reversed ? s.ist : s.ost);
            p.setSpatialContinuousAtKey(k, s.sc);
        }
        return k;
    }
    function moveKey(p, k, newTime) {
        var s = snap(p, k);
        p.removeKey(k);
        return place(p, newTime, s, false);
    }

    // "The real trick": push the last key(s) later so the same distance glides out over a longer tail.
    function extendTail(frames, props) {
        var c = comp(); props = props || targets(c);
        for (var n = 0; n < props.length; n++) {
            var p = props[n];
            moveKey(p, p.numKeys, p.keyTime(p.numKeys) + frames * c.frameDuration);
        }
    }

    // Loop: copy all keys, paste gapFrames after the last one, Time-Reverse. Optionally add loopOut("cycle").
    function pingPong(gapFrames, addLoopOut, props) {
        var c = comp(); props = props || targets(c);
        var gap = (gapFrames == null ? 2 : gapFrames) * c.frameDuration;
        for (var n = 0; n < props.length; n++) {
            var p = props[n], all = [], last = p.numKeys;
            for (var k = 1; k <= last; k++) all.push(snap(p, k));
            var tEnd = all[last - 1].t;
            for (var j = last - 1; j >= 0; j--) place(p, tEnd + gap + (tEnd - all[j].t), all[j], true);
            if (addLoopOut && p.canSetExpression) p.expression = 'loopOut("cycle")';
        }
    }

    // Bounce "invisible wall" on a 1D property (separated X/Y, rotation...): no ease at the contact key,
    // steep matching tangents in and out, heavy ease at the rest keys either side.
    function bounce(p, k, speedMult, contactInf, restInf) {
        if (!isOneD(p)) throw new Error("bounce() needs a 1D property - separate dimensions first.");
        if (k <= 1 || k >= p.numKeys) throw new Error("Contact key must have keys on both sides.");
        var v0 = p.keyValue(k - 1), v1 = p.keyValue(k), v2 = p.keyValue(k + 1);
        var dtIn = p.keyTime(k) - p.keyTime(k - 1), dtOut = p.keyTime(k + 1) - p.keyTime(k);
        var m = speedMult || 2; // ~2x the average speed = what an ease-from-rest arrives at
        var sIn = m * (v1 - v0) / dtIn, sOut = m * (v2 - v1) / dtOut;
        p.setTemporalContinuousAtKey(k, false);
        setEase(p, k, contactInf || 20, contactInf || 20, sIn, sOut);
        setEase(p, k - 1, null, restInf || 75, null, 0);
        setEase(p, k + 1, restInf || 75, null, 0, null);
    }

    // Path with several position keys: rove the middle keys (constant spatial flow), S-curve the ends.
    // Position must NOT be separated (separating disables roving).
    function rovingPath(layer, inf) {
        var pos = transform(layer).property("ADBE Position");
        if (pos.dimensionsSeparated) throw new Error("rovingPath needs unified Position (right-click > Separate Dimensions off).");
        if (pos.numKeys < 3) throw new Error("Need 3+ position keys.");
        for (var k = 2; k < pos.numKeys; k++) pos.setRovingAtKey(k, true);
        setEase(pos, 1, null, inf || 70, null, 0);
        setEase(pos, pos.numKeys, inf || 70, null, 0, null);
    }

    // Tier-3 easing: a keyframed Slider added on top of a separated axis via expression.
    // Start/end timing and values are unchanged; the slider reshapes the curve in between.
    function offsetRig(layer, axis, amount, leadFrac, inf) {
        var ax = (axis || "Y").toUpperCase(), sep = separate(layer);
        var p = (ax === "X") ? sep.x : sep.y;
        if (p.numKeys !== 2) throw new Error("offsetRig expects exactly 2 keys on " + ax + " Position.");
        var name = ax + " Position Offset";
        var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Slider Control");
        fx.name = name;
        var sl = fx.property("ADBE Slider Control-0001");
        var t1 = p.keyTime(1), t2 = p.keyTime(2), v1 = p.keyValue(1), v2 = p.keyValue(2);
        var a = Math.abs(amount || 100) * (v2 >= v1 ? 1 : -1);  // offset travels the same way as the move
        var tA = t1 + (t2 - t1) * (leadFrac == null ? 0.35 : leadFrac); // near the fastest point
        p.expression = 'value + effect("' + name + '")("Slider")';
        p.setValueAtKey(1, v1 - a);                               // compensate so the start is unchanged
        var kA = sl.addKey(tA); sl.setValueAtKey(kA, a);
        var kB = sl.addKey(t2); sl.setValueAtKey(kB, 0);
        setEase(sl, sl.nearestKeyIndex(tA), null, inf || 80, null, 0);
        setEase(sl, sl.nearestKeyIndex(t2), inf || 80, null, 0, null);
        return sl;
    }

    // Onion-skin guide (like the video's echo trails): Echo on a guide adjustment layer. Never renders.
    function onionSkin(frames, echoes) {
        var c = comp();
        var adj = c.layers.addSolid([1, 1, 1], "ONION SKIN (guide)", c.width, c.height, c.pixelAspect, c.duration);
        adj.adjustmentLayer = true; adj.guideLayer = true; adj.shy = true;
        var e = adj.property("ADBE Effect Parade").addProperty("ADBE Echo");
        e.property("ADBE Echo-0001").setValue(-(frames || 2) * c.frameDuration); // echo time (s)
        e.property("ADBE Echo-0002").setValue(echoes || 4);                       // number of echoes
        e.property("ADBE Echo-0004").setValue(0.6);                               // decay
        e.property("ADBE Echo-0005").setValue(5);                                 // Composite In Back
        return adj;
    }

    // --- QC: sample the real curve (post-expression) and flag creases/divots ---
    function sample(p, fromT, toT) {
        var c = comp(), fd = c.frameDuration, out = [];
        for (var t = fromT; t <= toT + fd / 2; t += fd) {
            var a = p.valueAtTime(t, false), b = p.valueAtTime(t + fd, false), d;
            if (a instanceof Array) { d = 0; for (var i = 0; i < a.length; i++) d += (b[i] - a[i]) * (b[i] - a[i]); d = Math.sqrt(d); }
            else d = Math.abs(b - a);
            out.push(d / fd);
        }
        return out;
    }
    function qc(p) {
        var sp = sample(p, p.keyTime(1), p.keyTime(p.numKeys)), peak = 0, flags = [];
        for (var i = 0; i < sp.length; i++) if (sp[i] > sp[peak]) peak = i;
        for (var j = 1; j < sp.length - 1; j++) {
            var curve = sp[j + 1] - 2 * sp[j] + sp[j - 1];
            if (Math.abs(curve) > 0.35 * sp[peak] && sp[peak] > 0) flags.push(j); // sharp kink in speed
        }
        return { name: p.name, keys: p.numKeys, peakFrame: peak, peakSpeed: Math.round(sp[peak]), creaseFrames: flags, speeds: sp };
    }

    // Tiny JSON (ExtendScript has no JSON object).
    function toJSON(v) {
        if (v === null || v === undefined) return "null";
        if (typeof v === "number") return isFinite(v) ? String(Math.round(v * 1000) / 1000) : "null";
        if (typeof v === "boolean") return String(v);
        if (typeof v === "string") return '"' + v.replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
        if (v instanceof Array) { var a = []; for (var i = 0; i < v.length; i++) a.push(toJSON(v[i])); return "[" + a.join(",") + "]"; }
        var o = []; for (var k in v) if (v.hasOwnProperty(k)) o.push(toJSON(k) + ":" + toJSON(v[k])); return "{" + o.join(",") + "}";
    }
    // Needs Preferences > Scripting & Expressions > "Allow Scripts to Write Files and Access Network".
    function report(path, data) {
        try { var f = new File(path); f.encoding = "UTF-8"; f.open("w"); f.write(toJSON(data)); f.close(); return true; }
        catch (e) { return false; }
    }

    return { PRESETS: PRESETS, comp: comp, targets: targets, setEase: setEase, ease: ease, separate: separate,
             dropFlatKeys: dropFlatKeys, motionBlur: motionBlur, moveKey: moveKey, extendTail: extendTail,
             pingPong: pingPong, bounce: bounce, rovingPath: rovingPath, offsetRig: offsetRig,
             onionSkin: onionSkin, sample: sample, qc: qc, toJSON: toJSON, report: report };
})();
```

`demo-smooth-square.jsx` (example run script: rebuilds recipe A and writes a QC report)
```javascript
// demo-smooth-square.jsx - rebuilds the beginner video's smooth square, then QC-reports it.
#include "smooth-lib.jsx"
(function () {
    app.beginUndoGroup("Smooth square demo");
    try {
        var fps = 30, c = app.project.items.addComp("Smooth Animation", 3840, 2160, 1, 10, fps);
        c.openInViewer();
        var L = c.layers.addShape(); L.name = "Square";
        var grp = L.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        var rect = grp.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
        rect.property("ADBE Vector Rect Size").setValue([600, 600]);
        var round = rect.property("ADBE Vector Rect Roundness");
        var fill = grp.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
        fill.property("ADBE Vector Fill Color").setValue([0.18, 0.47, 0.88, 1]);

        var pos = SMOOTH.separate(L), rot = L.property("ADBE Transform Group").property("ADBE Rotate Z");
        pos.y.setValue(1080);
        var t0 = 0, t1 = 20 / fps;                       // 20 frames
        pos.x.setValueAtTime(t0, 800);  pos.x.setValueAtTime(t1, 3040);
        rot.setValueAtTime(t0, 0);      rot.setValueAtTime(t1, 180);
        round.setValueAtTime(t0, 80);   round.setValueAtTime(t1, 300); // fully round

        var props = [pos.x, rot, round];
        SMOOTH.ease("smooth", props);                    // 70 / 70 middle curve in the speed graph
        SMOOTH.motionBlur([L]);                          // 270 / -90 / 16 / 128
        SMOOTH.extendTail(20, props);                    // the "real trick": 20f -> 40f glide
        SMOOTH.pingPong(2, false, props);                // loop: paste 2f later, time-reversed
        c.workAreaStart = 0; c.workAreaDuration = (40 * 2 + 2) / fps;

        SMOOTH.report(Folder.temp.fsName + "/smooth_report.json",
            { ok: true, comp: c.name, qc: [SMOOTH.qc(pos.x), SMOOTH.qc(rot), SMOOTH.qc(round)] });
    } catch (e) {
        SMOOTH.report(Folder.temp.fsName + "/smooth_report.json", { ok: false, error: e.toString(), line: e.line });
    } finally {
        app.endUndoGroup();
    }
})();
```

## 7. Review checklist (for critiquing someone's animation)
- Any linear or plain-F9 keys left on hero motion? Move them to tier 2.
- Graphs smooth, with no kinks or divots? All properties of a layer peaking together?
- Does the move have a long enough tail? Try +50-100% on the end keys.
- Motion blur on (layer + comp, 270/-90)?
- Bounces: sharp contact with no ease there, soft rest keys?
- Multi-key paths: roving middle keys, speed-graph S-curve?
