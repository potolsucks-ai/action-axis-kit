// scr_lib.jsx - Premiere-native screen-recording helpers for Amboras 2 (Phase 4, Round 2 onward).
// Everything stays editable in Premiere and sits directly on Main (no nests): recording clips and exact-frame stills,
// callouts built from solids with native effects, zooms as Motion keys on each clip (MP.bake).
// All frame arguments are Main frames (23.976). Recording times are seconds of the 30 fps source.

var SC = {};
SC.ROOT = "/Volumes/1TB /Action Axis/Amboras/Amboras 2/";
SC.TPF = 10594584000;            // ticks per 23.976 frame
SC.TPS = 254016000000;           // ticks per second
SC.W = 3840; SC.H = 2160;
SC.log = [];

SC.sec = function (f) { return f * 1001 / 24000; };
SC.fr = function (t) { return Math.round(Number(t.ticks) / SC.TPF); };
SC.time = function (f) { var t = new Time(); t.ticks = String(Math.round(f * SC.TPF)); return t; };

SC.bin = function (name, parent) {
    parent = parent || app.project.rootItem;
    for (var i = 0; i < parent.children.numItems; i++) if (parent.children[i].name == name && parent.children[i].type == ProjectItemType.BIN) return parent.children[i];
    return parent.createBin(name);
};
SC.findItem = function (bin, name) {
    for (var i = 0; i < bin.children.numItems; i++) if (bin.children[i].name == name) return bin.children[i];
    return null;
};
SC.imp = function (path, bin) {
    var nm = path.substr(path.lastIndexOf("/") + 1), it = SC.findItem(bin, nm);
    if (it) return it;
    app.project.importFiles([path], true, bin, false);
    return SC.findItem(bin, nm);
};
SC.seqByName = function (name) {
    for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name == name) return app.project.sequences[i];
    return null;
};

// clip on track tr whose start is frame f
SC.clipAt = function (tr, f) {
    for (var i = 0; i < tr.clips.numItems; i++) if (SC.fr(tr.clips[i].start) == f) return tr.clips[i];
    return null;
};
SC.qeClipAt = function (qseq, vi, f) {
    var qt = qseq.getVideoTrackAt(vi);
    for (var i = 0; i < qt.numItems; i++) {
        var x = qt.getItemAt(i);
        if (x && x.type != "Empty" && Math.round(Number(x.start.ticks) / SC.TPF) == f) return x;
    }
    return null;
};

// first track of lane group vi (a number or a list of track indices) that is free over a..b
SC.lane = function (seq, vi, a, b) {
    if (typeof vi == "number") return vi;
    for (var i = 0; i < vi.length; i++) {
        var tr = seq.videoTracks[vi[i]], free = true;
        for (var k = 0; k < tr.clips.numItems && free; k++) if (SC.fr(tr.clips[k].start) < b && SC.fr(tr.clips[k].end) > a) free = false;
        if (free) return vi[i];
    }
    throw new Error("no free track in lane group at " + a + "-" + b);
};
// track index holding this clip
SC.trackOf = function (seq, clip) {
    for (var v = 0; v < seq.videoTracks.numTracks; v++) {
        var tr = seq.videoTracks[v];
        for (var k = 0; k < tr.clips.numItems; k++) if (tr.clips[k].nodeId == clip.nodeId) return v;
    }
    return -1;
};

// place a recording range (src seconds) or a still at frames a..b on video track vi (or the first free track of lane group vi)
SC.put = function (seq, vi, item, a, b, src) {
    vi = SC.lane(seq, vi, a, b);
    var isStill = (src == null);
    if (isStill) { item.setInPoint(0, 4); item.setOutPoint(SC.sec(b - a) + 0.0002, 4); }
    else { item.setInPoint(src, 4); item.setOutPoint(src + SC.sec(b - a), 4); }
    seq.videoTracks[vi].overwriteClip(item, SC.sec(a));
    item.clearInPoint(); item.clearOutPoint();
    var c = SC.clipAt(seq.videoTracks[vi], a);
    if (c && SC.fr(c.end) != b) { try { c.end = SC.time(b); } catch (e) {} }
    return c;
};

SC.comp = function (clip, name) {
    for (var i = 0; i < clip.components.numItems; i++) if (clip.components[i].displayName == name) return clip.components[i];
    return null;
};
SC.prop = function (comp, name, nth) {
    nth = nth || 0;
    for (var i = 0; i < comp.properties.numItems; i++) if (comp.properties[i].displayName == name) { if (nth == 0) return comp.properties[i]; nth--; }
    return null;
};
SC.set = function (clip, compName, propName, v, nth) { var p = SC.prop(SC.comp(clip, compName), propName, nth); p.setValue(v, 1); return p; };

// keys: [[mainFrame, value], ...]; clip-local key time = clip.inPoint + (f - clip.start)
SC.keys = function (clip, prop, keys, interp) {
    prop.setTimeVarying(true);
    var base = Number(clip.inPoint.ticks) - Number(clip.start.ticks);
    for (var i = 0; i < keys.length; i++) {
        var t = new Time(); t.ticks = String(base + Math.round(keys[i][0] * SC.TPF));
        prop.addKey(t); prop.setValueAtKey(t, keys[i][1], 1);
        prop.setInterpolationTypeAtKey(t, interp == null ? 3 : interp, 1);   // 3 = smooth ease in/out (measured), 4 = hold, 0 = linear
    }
};

// QE only reaches the active sequence, so seq is made active for the call and the previous one restored.
// vi is ignored now that lane groups exist: the clip's own track is looked up.
SC.fx = function (seq, vi, clip, effectName) {
    app.enableQE();
    var prev = app.project.activeSequence;
    if (prev.sequenceID != seq.sequenceID) app.project.activeSequence = seq;
    var qc = SC.qeClipAt(qe.project.getActiveSequence(), SC.trackOf(seq, clip), SC.fr(clip.start));
    qc.addVideoEffect(qe.project.getVideoEffectByName(effectName));
    if (prev.sequenceID != seq.sequenceID) app.project.activeSequence = prev;
    return SC.comp(clip, effectName);
};

// ---------- Main tracks (0-based): V1 A-roll, V2 recording, V3-V13 highlights, V14-V17 prompt covers,
// V18-V20 red boxes / cards, V21-V22 privacy blur, V23 flashes, V24 webcam PiP, V25 A-roll cutaways (he talks to camera), V26 HK19,
// V27 AE overlay comps.
// Overlapping callouts of one kind each take the next free track of their group, so none trims another. ----------
SC.T = { rec: 1, hl: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], cover: [13, 14, 15, 16], box: [17, 18, 19], blur: [20, 21], top: 22 };
SC.LAST = 22;                    // last screen-work track (bake range V2..V23)
SC.T.cut = 24; SC.T.ov = 26;

// source frame size of a project item (Intrinsic VideoInfo metadata), e.g. MuseTest.mp4 = 3560 x 2160
SC.dimCache = {};
SC.dims = function (item) {
    var id = item.nodeId;
    if (!SC.dimCache[id]) {
        var m = item.getProjectMetadata().match(/VideoInfo>\s*(\d+)\s*x\s*(\d+)/);
        SC.dimCache[id] = m ? [Number(m[1]), Number(m[2])] : [SC.W, SC.H];
    }
    return SC.dimCache[id];
};
// frame-space rect -> Crop % for a clip whose w x h source sits centred at scale sf (1 = a 4K still)
SC.pctSrc = function (x0, y0, x1, y1, w, h, sf) {
    var u = function (X) { return w / 2 + (X - SC.W / 2) / sf; }, v = function (Y) { return h / 2 + (Y - SC.H / 2) / sf; };
    return [u(x0) / w * 100, v(y0) / h * 100, (w - u(x1)) / w * 100, (h - v(y1)) / h * 100];
};
SC.C = { red: [200, 0, 1] };
SC.STROKE = 10;                  // red box stroke at 4K: thinned from the Dots-measured 19 px on your note ("so fat")

SC.assets = function () {
    var pa = SC.bin("PR Assets");
    SC.solids = SC.bin("Solids", pa); SC.stills = SC.bin("Stills", pa);
    SC.rec = SC.bin("Screen Recordings");
    SC.B = SC.imp(SC.ROOT + "Screen Recording/2026-10-16 Dr Squatch Full Store Rebuild - Amboras - 4K.mp4", SC.rec);
};
SC.solid = function (n) { return SC.imp(SC.ROOT + "PR/Assets/Solids/SOLID_" + n + ".png", SC.solids); };
SC.stillName = function (src) {
    var f = Math.round(src * 30), p = function (x) { return (x < 10 ? "0" : "") + x; };
    return "B_" + p(Math.floor(f / 1800)) + p(Math.floor(f / 30) % 60) + "_" + p(f % 30);
};
SC.still = function (nameOrSrc) {
    var n = (typeof nameOrSrc == "number") ? SC.stillName(nameOrSrc) : nameOrSrc;
    return SC.imp(SC.ROOT + "PR/Assets/Stills/" + n + ".png", SC.stills);
};
SC.pct = function (x0, y0, x1, y1) { return [x0 / 38.4, y0 / 21.6, (SC.W - x1) / 38.4, (SC.H - y1) / 21.6]; };
SC.crop = function (c, r) { var n = ["Left", "Top", "Right", "Bottom"]; for (var i = 0; i < 4; i++) SC.set(c, "Crop", n[i], r[i]); };

// recording: play from src seconds, or hold an exact-frame still of src
SC.play = function (s, a, b, src) { var c = SC.put(s, SC.T.rec, SC.B, a, b, src); c.name = "PLAY " + src.toFixed(2); return c; };
SC.hold = function (s, a, b, src) { var c = SC.put(s, SC.T.rec, SC.still(src), a, b, null); return c; };

// yellow highlighter (Multiply) wiping left -> right from f over dur frames, fading 8 f into endF
SC.hl = function (s, f, endF, x0, x1, yc, h, dur) {
    h = h || 40; dur = dur || 8;
    var c = SC.put(s, SC.T.hl, SC.solid("yellow"), f, endF, null); c.name = "HL @" + f;
    SC.fx(s, SC.T.hl, c, "Crop");
    var r = SC.pct(x0 - 6, yc - h / 2, x1 + 6, yc + h / 2); SC.crop(c, r);
    SC.set(c, "Opacity", "Blend Mode", 17);                                    // 17 = Multiply
    SC.keys(c, SC.prop(SC.comp(c, "Crop"), "Right"), [[f, 100 - r[0]], [f + dur, r[2]]]);
    if (endF - f > dur + 10) SC.keys(c, SC.prop(SC.comp(c, "Opacity"), "Opacity"), [[endF - 8, 100], [endF, 0]]);
    return c;
};
// cover over a pasted prompt line (prompt background #FDFDFD), wiped away left -> right between ra and rb
SC.cover = function (s, a, ra, rb, x0, y0, x1, y1) {
    var c = SC.put(s, SC.T.cover, SC.solid("fd"), a, rb, null); c.name = "REVEAL @" + ra;
    SC.fx(s, SC.T.cover, c, "Crop");
    var r = SC.pct(x0, y0, x1, y1); SC.crop(c, r);
    SC.keys(c, SC.prop(SC.comp(c, "Crop"), "Left"), [[ra, r[0]], [rb, 100 - r[2]]]);
    return c;
};
// static cover (hides text that must not be seen yet)
SC.mask = function (s, a, b, x0, y0, x1, y1, col) {
    var c = SC.put(s, SC.T.cover, SC.solid(col || "fd"), a, b, null); c.name = "HIDE";
    SC.fx(s, SC.T.cover, c, "Crop"); SC.crop(c, SC.pct(x0, y0, x1, y1));
    return c;
};
// red rounded box: white solid -> Rounded Crop (centred on Motion position) -> Stroke (hide source); 5 f fade on
SC.box = function (s, f, endF, x0, y0, x1, y1, z) {
    z = z || 1;
    var w = x1 - x0, h = y1 - y0, c = SC.put(s, SC.T.box, SC.solid("white"), f, endF, null); c.name = "BOX @" + f;
    SC.fx(s, SC.T.box, c, "Rounded Crop"); SC.fx(s, SC.T.box, c, "Stroke");
    SC.set(c, "Rounded Crop", "Left", (SC.W - w) / 2 / 38.4); SC.set(c, "Rounded Crop", "Right", (SC.W - w) / 2 / 38.4);
    SC.set(c, "Rounded Crop", "Top", (SC.H - h) / 2 / 21.6); SC.set(c, "Rounded Crop", "Bottom", (SC.H - h) / 2 / 21.6);
    SC.set(c, "Rounded Crop", "Roundness", Math.min(100, 16 / z / (Math.min(w, h) / 2) * 100));
    SC.set(c, "Motion", "Position", [(x0 + x1) / 2 / SC.W, (y0 + y1) / 2 / SC.H]);
    var st = SC.comp(c, "Stroke");
    st.properties[8].setValue(SC.STROKE / z, 1);                               // Size (visual px at any zoom)
    st.properties[11].setColorValue(255, SC.C.red[0], SC.C.red[1], SC.C.red[2], 1);
    st.properties[18].setValue(true, 1);                                       // Hide Source
    SC.keys(c, SC.prop(SC.comp(c, "Opacity"), "Opacity"), [[f, 0], [f + 5, 100]]);
    return c;
};
// white screenshot-snap flash, 6 f
SC.flash = function (s, f) {
    var c = SC.put(s, SC.T.top, SC.solid("white"), f, f + 6, null); c.name = "SNAP @" + f;
    SC.keys(c, SC.prop(SC.comp(c, "Opacity"), "Opacity"), [[f, 100], [f + 6, 0]]);
    return c;
};
// privacy blur: the same media again, blurred, then cropped to the region (an opaque patch). Effects render in the
// order they are added, so the blur goes on before the Crop. "Gaussian Blur (Legacy)" is Premiere's own Gaussian
// Blur; the plain "Gaussian Blur" in Premiere 26 is FilmImpact's and does not blur here.
SC.BLUR = "Gaussian Blur (Legacy)";
SC.blurFx = function (s, c, r) {
    SC.fx(s, 0, c, SC.BLUR); SC.set(c, SC.BLUR, "Blurriness", 60); SC.set(c, SC.BLUR, "Repeat Edge Pixels", true);
    SC.fx(s, 0, c, "Crop"); SC.crop(c, r);
};
SC.blur = function (s, a, b, src, still, x0, y0, x1, y1) {
    var c = still ? SC.put(s, SC.T.blur, SC.still(src), a, b, null) : SC.put(s, SC.T.blur, SC.B, a, b, src);
    c.name = "BLUR private";
    SC.blurFx(s, c, SC.pct(x0, y0, x1, y1));
    return c;
};
// convert a blur clip built the old way (FilmImpact blur, Crop first): keep its crop, rebuild as SC.blurFx
SC.fixBlur = function (s, c) {
    var cr = SC.comp(c, "Crop"), n = ["Left", "Top", "Right", "Bottom"], r = [];
    for (var i = 0; i < 4; i++) r.push(SC.prop(cr, n[i]).getValue());
    app.enableQE();
    var prev = app.project.activeSequence;
    if (prev.sequenceID != s.sequenceID) app.project.activeSequence = s;
    var qc = SC.qeClipAt(qe.project.getActiveSequence(), SC.trackOf(s, c), SC.fr(c.start));
    for (var k = qc.numComponents - 1; k >= 0; k--) {
        var nm = qc.getComponentAt(k).name;
        if (nm == "Crop" || nm == "Gaussian Blur" || nm == SC.BLUR) qc.getComponentAt(k).remove();
    }
    if (prev.sequenceID != s.sequenceID) app.project.activeSequence = prev;
    SC.blurFx(s, c, r);
};
SC.marker = function (s, f, name, comment) {
    var m = s.markers.createMarker(SC.sec(f)); m.name = name; m.comments = comment || ""; return m;
};
SC.clear = function (s) {
    for (var v = 0; v < s.videoTracks.numTracks; v++) { var t = s.videoTracks[v]; for (var k = t.clips.numItems - 1; k >= 0; k--) t.clips[k].remove(false, false); }
    for (var a = 0; a < s.audioTracks.numTracks; a++) { var ta = s.audioTracks[a]; for (var k2 = ta.clips.numItems - 1; k2 >= 0; k2--) ta.clips[k2].remove(false, false); }
    var mk = s.markers, m = mk.getFirstMarker(), del = [];
    while (m) { del.push(m); m = mk.getNextMarker(m); }
    for (var i = 0; i < del.length; i++) mk.deleteMarker(del[i]);
};

// check frames: exportFramePNG lands ~6 frames after the requested 30-base timecode, so ask 6 f early
SC.grab = function (seq, frames, dir) {
    var prev = app.project.activeSequence; app.project.activeSequence = seq; app.enableQE();
    var q = qe.project.getActiveSequence(), p = function (x) { return (x < 10 ? "0" : "") + x; };
    for (var i = 0; i < frames.length; i++) {
        var sc = (frames[i] - 6) * 1001 / 24000, ss = Math.floor(sc);
        var tc = p(Math.floor(ss / 3600)) + ";" + p(Math.floor(ss / 60) % 60) + ";" + p(ss % 60) + ";" + p(Math.min(29, Math.round((sc - ss) * 30)));
        q.exportFramePNG(tc, dir + "g_" + frames[i]);
    }
    app.project.activeSequence = prev;
};
