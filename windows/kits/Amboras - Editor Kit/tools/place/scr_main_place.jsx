// scr_main_place.jsx - drives the screen work that sits directly on Main: zoom keys baked into every screen clip's
// Motion (MP.bake), webcam PiP copies with native Rounded Crop, A-roll punch-ins. Main frames throughout.
// (placeNest / zoom are the retired nest route, kept for reference; Round 2 no longer uses them.)
var MP = {};
MP.Z1 = [1920, 1080, 1];
MP.PROMPT = [1067, 1560, 1.8];          // Amboras prompt box (bottom of the chat panel), stays left of the PiP

// nest clip on V2 spanning a..b, nest in-point = a (Main time); stray audio from the nest is removed
MP.placeNest = function (name, a, b) {
    var main = SC.seqByName("Main"), item = null, nb = SC.bin("Screen Nests");
    for (var i = 0; i < nb.children.numItems; i++) if (nb.children[i].name == name) item = nb.children[i];
    var tr = main.videoTracks[1];
    for (var k = tr.clips.numItems - 1; k >= 0; k--) if (tr.clips[k].projectItem.name == name) tr.clips[k].remove(false, false);
    item.setInPoint(SC.sec(a), 4); item.setOutPoint(SC.sec(b), 4);
    tr.overwriteClip(item, SC.sec(a));
    item.clearInPoint(); item.clearOutPoint();
    for (var t = 0; t < main.audioTracks.numTracks; t++) {
        var at = main.audioTracks[t];
        for (var j = at.clips.numItems - 1; j >= 0; j--) if (at.clips[j].projectItem.name == name) at.clips[j].remove(false, false);
    }
    return SC.clipAt(tr, a);
};

// views: [frame, [cx, cy, z], mode]; mode "s" = smooth (Bezier) move to the next key, "h" = hold until the next key (hard cut)
MP.zoom = function (clip, views) {
    var mo = SC.comp(clip, "Motion"), sc = SC.prop(mo, "Scale"), ps = SC.prop(mo, "Position");
    var ks = [], kp = [];
    for (var i = 0; i < views.length; i++) {
        var v = views[i][1], f = views[i][0];
        ks.push([f, v[2] * 100]);
        kp.push([f, [(1920 - (v[0] - 1920) * v[2]) / SC.W, (1080 - (v[1] - 1080) * v[2]) / SC.H]]);
    }
    SC.keys(clip, sc, ks); SC.keys(clip, ps, kp);
    var base = Number(clip.inPoint.ticks) - Number(clip.start.ticks);
    for (i = 0; i < views.length; i++) {
        var t = new Time(); t.ticks = String(base + Math.round(views[i][0] * SC.TPF));
        var m = views[i][2] == "h" ? 4 : 3;                                     // 4 = Hold, 3 = smooth ease in/out
        sc.setInterpolationTypeAtKey(t, m, 1); ps.setInterpolationTypeAtKey(t, m, 1);
    }
};

// zoom state at Main frame f: [cx, cy, z, mode]; inside an "s" segment the view eases (smoothstep) to the next key
MP.viewAt = function (views, f) {
    var k = -1;
    for (var i = 0; i < views.length; i++) if (views[i][0] <= f) k = i;
    if (k < 0) return [1920, 1080, 1, "h"];
    var v = views[k][1];
    if (views[k][2] != "s" || k == views.length - 1 || f == views[k][0]) return [v[0], v[1], v[2], views[k][2]];
    var w = views[k + 1][1], t = (f - views[k][0]) / (views[k + 1][0] - views[k][0]), e = t * t * (3 - 2 * t);
    return [v[0] + (w[0] - v[0]) * e, v[1] + (w[1] - v[1]) * e, v[2] + (w[2] - v[2]) * e, "s"];
};
MP.isZ1 = function (v) { return Math.abs(v[0] - 1920) < 0.01 && Math.abs(v[1] - 1080) < 0.01 && Math.abs(v[2] - 1) < 1e-6; };

// bake the zooms into each clip on tracks [t0..t1] that starts inside a..b (default anchor = source centre; source
// size from SC.dims, so MuseTest 3560x2160 at 120 % works the same as the 4K recordings and stills).
// Composite of the view and the clip's own Motion: X = b + u k with k = scale z, b = 1920 + (pos - 1920 scale - cx) z.
// Premiere moves Position linearly whatever the key type, so a smooth ("s") zoom is done as a scale about the fixed
// point of the move: Anchor and Position hold on that point, only Scale eases (3) - the frame stays filled every frame.
// Holds ("h") keep the default anchor. Keys at the clip start, every view key inside the clip, and the end of an
// unfinished smooth move just past the clip. Clips under the identity view are left alone.
MP.keyset = function (c, fs, vs) {
    var mo = SC.comp(c, "Motion"), ps = SC.prop(mo, "Position"), sc = SC.prop(mo, "Scale"), an = SC.prop(mo, "Anchor Point");
    var D = SC.dims(c.projectItem), p0 = ps.getValue(), sf = sc.getValue() / 100, P = [p0[0] * SC.W, p0[1] * SC.H], A0 = [D[0] / 2, D[1] / 2];
    var b = [], k = [];
    for (var i = 0; i < fs.length; i++) {
        var z = vs[i][2], cv = [vs[i][0], vs[i][1]], c0 = [SC.W / 2, SC.H / 2];
        b.push([c0[0] + (P[0] - A0[0] * sf - cv[0]) * z, c0[1] + (P[1] - A0[1] * sf - cv[1]) * z]); k.push(sf * z);
    }
    ps.setTimeVarying(true); sc.setTimeVarying(true); an.setTimeVarying(true);
    var base = Number(c.inPoint.ticks) - Number(c.start.ticks);
    for (i = 0; i < fs.length; i++) {
        var t = new Time(); t.ticks = String(base + Math.round(fs[i] * SC.TPF));
        var smooth = vs[i][3] == "s" && i < fs.length - 1, pan = smooth && Math.abs(k[i + 1] - k[i]) < 1e-9, A, X;
        if (smooth && !pan) {
            A = []; X = [];
            for (var d = 0; d < 2; d++) { var u = (b[i + 1][d] - b[i][d]) / (k[i] - k[i + 1]); A.push(u); X.push(b[i][d] + u * k[i]); }
        } else { A = A0; X = [b[i][0] + A0[0] * k[i], b[i][1] + A0[1] * k[i]]; }
        try {
            sc.addKey(t); sc.setValueAtKey(t, k[i] * 100, 1);
            ps.addKey(t); ps.setValueAtKey(t, [X[0] / SC.W, X[1] / SC.H], 1);
            an.addKey(t); an.setValueAtKey(t, [A[0] / D[0], A[1] / D[1]], 1);
            sc.setInterpolationTypeAtKey(t, smooth ? 3 : 4, 1);
            ps.setInterpolationTypeAtKey(t, pan ? 0 : 4, 1); an.setInterpolationTypeAtKey(t, 4, 1);
        } catch (e) { if (i < fs.length - 1) throw e; }                       // a key past a still's end may be refused
    }
};
// key frames for a clip cs..ce: its start, every view key inside it, plus the end of a smooth move still running at ce
MP.span = function (views, cs, ce) {
    var fs = [cs], vs = [], allZ1 = true, i;
    for (i = 0; i < views.length; i++) if (views[i][0] > cs && views[i][0] < ce) fs.push(views[i][0]);
    for (i = 0; i < fs.length; i++) vs.push(MP.viewAt(views, fs[i]));
    if (vs[vs.length - 1][3] == "s")
        for (i = 0; i < views.length; i++) if (views[i][0] >= ce) { fs.push(views[i][0]); vs.push(MP.viewAt(views, views[i][0])); break; }
    for (i = 0; i < vs.length; i++) if (!MP.isZ1(vs[i])) allZ1 = false;
    return { fs: fs, vs: vs, allZ1: allZ1 };
};
MP.bake = function (views, t0, t1, a, b) {
    var main = SC.seqByName("Main"), n = 0, skipped = [];
    for (var v = t0; v <= t1; v++) {
        var tr = main.videoTracks[v];
        for (var kk = 0; kk < tr.clips.numItems; kk++) {
            var c = tr.clips[kk], cs = SC.fr(c.start), ce = SC.fr(c.end);
            if (cs < a || cs >= b) continue;
            var sp = MP.span(views, cs, ce), fs = sp.fs, vs = sp.vs;
            if (sp.allZ1) continue;
            var mo = SC.comp(c, "Motion");
            if (SC.prop(mo, "Position").isTimeVarying() || SC.prop(mo, "Scale").isTimeVarying()) { skipped.push(c.name + "@" + cs); continue; }
            MP.keyset(c, fs, vs);
            n++;
        }
    }
    return n + " clips baked" + (skipped.length ? ", SKIPPED (own Motion keys): " + skipped.join(" ") : "");
};

// undo MP.bake (either version) with the views it was baked with: from the first key (pos X, anchor A, scale k) and the
// view at the clip start, the clip's own static Motion is pos = cx + (X + (w/2 - A) k - 1920) / z (pixels), scale = k / z
MP.unbake = function (views, t0, t1, a, b) {
    var main = SC.seqByName("Main"), n = 0;
    for (var v = t0; v <= t1; v++) {
        var tr = main.videoTracks[v];
        for (var kk = 0; kk < tr.clips.numItems; kk++) {
            var c = tr.clips[kk], cs = SC.fr(c.start), ce = SC.fr(c.end);
            if (cs < a || cs >= b) continue;
            if (MP.span(views, cs, ce).allZ1) continue;
            var mo = SC.comp(c, "Motion"), ps = SC.prop(mo, "Position"), sc = SC.prop(mo, "Scale"), an = SC.prop(mo, "Anchor Point");
            if (!ps.isTimeVarying()) continue;
            var t = new Time(), vw = MP.viewAt(views, cs);
            t.ticks = c.inPoint.ticks;
            var kk0 = ps.getKeys();                                             // a head-trimmed clip: its first key sits before the in point
            if (kk0 && kk0.length && Math.abs(Number(kk0[0].ticks) - Number(t.ticks)) > SC.TPF / 2) {
                vw = MP.viewAt(views, cs + Math.round((Number(kk0[0].ticks) - Number(t.ticks)) / SC.TPF)); t = kk0[0];
            }
            var X = ps.getValueAtKey(t), kf = sc.getValueAtKey(t) / 100, A = an.isTimeVarying() ? an.getValueAtKey(t) : an.getValue();
            var D = SC.dims(c.projectItem);
            var P = [vw[0] + (X[0] * SC.W + (D[0] / 2 - A[0] * D[0]) * kf - SC.W / 2) / vw[2],
                     vw[1] + (X[1] * SC.H + (D[1] / 2 - A[1] * D[1]) * kf - SC.H / 2) / vw[2]];
            ps.setTimeVarying(false); sc.setTimeVarying(false); an.setTimeVarying(false);
            ps.setValue([P[0] / SC.W, P[1] / SC.H], 1); sc.setValue(kf * 100 / vw[2], 1); an.setValue([0.5, 0.5], 1);
            n++;
        }
    }
    return n + " clips unbaked";
};

// webcam PiP: copies of the V1 A-roll pieces on V3 over the screen ranges, Rounded Crop 800x880 r48;
// flip ranges put it bottom-left (x 434) when the right of the UI is the subject
MP.pip = function (ranges, flips) {
    var main = SC.seqByName("Main"), V1 = main.videoTracks[0], V3 = main.videoTracks[2];
    var nest = V1.clips[0].projectItem, oi = nest.getInPoint().seconds, oo = nest.getOutPoint().seconds, placed = [];
    for (var r = 0; r < ranges.length; r++) {
        var a = ranges[r][0], b = ranges[r][1];
        for (var k = 0; k < V1.clips.numItems; k++) {
            var c = V1.clips[k], cs = SC.fr(c.start), ce = SC.fr(c.end);
            if (ce <= a || cs >= b) continue;
            var x0 = Math.max(cs, a), x1 = Math.min(ce, b), inT = Number(c.inPoint.ticks) + (x0 - cs) * SC.TPF;
            nest.setInPoint(inT / SC.TPS, 4); nest.setOutPoint((inT + (x1 - x0) * SC.TPF) / SC.TPS, 4);
            V3.overwriteClip(nest, SC.sec(x0));
            placed.push(x0);
        }
    }
    nest.setInPoint(oi, 4); nest.setOutPoint(oo, 4);
    var A3 = main.audioTracks[2];                                               // the nest's audio lands on A3: remove
    for (var j = A3.clips.numItems - 1; j >= 0; j--) A3.clips[j].remove(false, false);
    for (var p = 0; p < placed.length; p++) {
        var pc = SC.clipAt(V3, placed[p]), flip = false;
        for (var f = 0; f < flips.length; f++) if (placed[p] >= flips[f][0] && placed[p] < flips[f][1]) flip = true;
        SC.set(pc, "Motion", "Scale", 45);
        SC.set(pc, "Motion", "Position", [(flip ? 434 : 3406) / SC.W, 1682 / SC.H]);
        var rc = SC.fx(main, 2, pc, "Rounded Crop");
        SC.set(pc, "Rounded Crop", "Left", 25.81); SC.set(pc, "Rounded Crop", "Right", 27.89);
        SC.set(pc, "Rounded Crop", "Top", 7.31); SC.set(pc, "Rounded Crop", "Bottom", 2.16, 0);
        SC.set(pc, "Rounded Crop", "Roundness", 11);
    }
    return placed.length;
};

// A-roll punch-ins: V1 clips starting at these frames go to 118 % (hard cut, no timing change)
MP.punch = function (starts) {
    var V1 = SC.seqByName("Main").videoTracks[0], n = 0;
    for (var i = 0; i < starts.length; i++) { var c = SC.clipAt(V1, starts[i]); if (c) { SC.set(c, "Motion", "Scale", 118); n++; } }
    return n;
};
