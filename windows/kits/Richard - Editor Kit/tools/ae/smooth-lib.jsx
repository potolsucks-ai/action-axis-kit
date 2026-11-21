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
