// bd_lib.jsx - helpers for the Amboras 2 body (Phase 4): screen recordings, punch-ins, highlights, boxes, pills.
// Builds on hk_lib.jsx (HK.*, SM.*). All frame arguments are comp frames unless named "main".
$.evalFile(new File("/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/hk_lib.jsx"));

var BD = {};
BD.REC = "/Volumes/1TB /Action Axis/Amboras/Amboras 2/Screen Recording/";
BD.C = { hl: "#ECE922", red: "#C80001", ink: "#1C1C1C" };
BD.groups = [];

BD.rec = function (name, fold) {
    if (HK.imgCache[name]) return HK.imgCache[name];
    var it = app.project.importFile(new ImportOptions(new File(BD.REC + name)));
    it.parentFolder = fold;
    HK.imgCache[name] = it;
    return it;
};

// a group = one framing rig (null) for one stretch of screen footage; children are parented to it.
// view keys: [frame, [cx, cy, zoom]]: the comp point that sits at frame centre, and the zoom.
BD.group = function (c, name, a, b) {
    var n = c.layers.addNull(); n.name = "CAM " + name;
    A(n).setValue([HK.W / 2, HK.H / 2]); P(n).setValue([HK.W / 2, HK.H / 2]);
    HK.span(n, a, b); n.enabled = false; n.motionBlur = true;
    var g = { c: c, cam: n, a: a, b: b, keys: [], layers: [] };
    BD.groups.push(g);
    return g;
};
BD.view = function (g, f, cx, cy, z) {
    var hw = HK.W / 2 / z, hh = HK.H / 2 / z;           // never show past the recording's edge
    cx = Math.min(Math.max(cx, hw), HK.W - hw); cy = Math.min(Math.max(cy, hh), HK.H - hh);
    g.keys.push([f, [cx, cy], [z * 100, z * 100]]);
};
BD.finish = function (g) {
    var an = A(g.cam), sc = S(g.cam);
    if (g.keys.length == 1) { an.setValue(g.keys[0][1]); sc.setValue(g.keys[0][2]); return; }
    var ka = [], ks = [];
    for (var i = 0; i < g.keys.length; i++) { ka.push([g.keys[i][0], g.keys[i][1]]); ks.push([g.keys[i][0], g.keys[i][2]]); }
    SM.keys(an, ka); SM.keys(sc, ks);
};

// footage segment a..b (comp frames) showing source second src onward (or frozen on src)
BD.seg = function (g, item, a, b, src, freeze, scale) {
    var c = g.c, L = c.layers.add(item);
    S(L).setValue([scale || 100, scale || 100]); P(L).setValue([HK.W / 2, HK.H / 2]);
    if (freeze) {
        L.timeRemapEnabled = true;
        var tr = L.property("ADBE Time Remapping");
        while (tr.numKeys > 1) tr.removeKey(tr.numKeys);   // one key left = a constant (a freeze frame)
        tr.setValueAtKey(1, src);
        L.startTime = 0;
    } else {
        L.startTime = a * HK.FD - src;
    }
    L.inPoint = a * HK.FD; L.outPoint = b * HK.FD;
    var mm = Math.floor(src / 60), ss = src - mm * 60;
    L.name = (freeze ? "HOLD " : "PLAY ") + mm + ":" + (ss < 10 ? "0" : "") + ss.toFixed(2);
    L.parent = g.cam; L.motionBlur = true;
    g.layers.push(L);
    return L;
};

// shape layer whose layer space == comp space, parented to the rig
BD.shapeIn = function (g, name) {
    var L = HK.shape(g.c, name); A(L).setValue([0, 0]); P(L).setValue([0, 0]);
    L.parent = g.cam; L.motionBlur = true; return L;
};

// yellow highlighter on a dark UI: a tinted copy of the footage (dark text on yellow),
// revealed left->right by a matte stroke. Stays on until endF, fades 8 f into it.
BD.hl = function (g, seg, x0, x1, yc, h, f, dur, endF) {
    var T = seg.duplicate(); T.name = "HL " + seg.name + " @" + f;
    var tn = T.Effects.addProperty("ADBE Tint");
    tn.property("ADBE Tint-0001").setValue(hex(BD.C.hl)); tn.property("ADBE Tint-0002").setValue(hex(BD.C.ink)); tn.property("ADBE Tint-0003").setValue(100);
    var M = BD.shapeIn(g, "HL matte @" + f);
    HK.path(M, [[x0 - 8, yc], [x1 + 8, yc]], false, "#FFFFFF", h, 1);
    HK.drawOn(M, f, f + dur);
    T.setTrackMatte(M, TrackMatteType.ALPHA); M.enabled = false;
    HK.span(T, f, endF); HK.span(M, f, endF);
    var o = O(T); o.setValueAtTime((endF - 8) * HK.FD, 100); o.setValueAtTime(endF * HK.FD, 0); SM.ease(o);
    return T;
};

// red rounded box, drawn on clockwise in 5 f on the word, off (hard) at endF
BD.box = function (g, x0, y0, x1, y1, f, endF, z) {
    var L = BD.shapeIn(g, "BOX @" + f);
    var grp = HK.rect(L, x1 - x0, y1 - y0, 16 / z, null, BD.C.red, 19 / z, [(x0 + x1) / 2, (y0 + y1) / 2]);
    var st = grp.property("ADBE Vectors Group").property("ADBE Vector Graphic - Stroke");
    st.property("ADBE Vector Stroke Line Cap").setValue(2);
    HK.drawOn(L, f, f + 5);
    HK.span(L, f, endF);
    return L;
};

// frosted right-hand activity panel (private task history) - only matters when the view is wide
BD.frost = function (g, x0) {
    var c = g.c, L = c.layers.addSolid([1, 1, 1], "FROST activity panel", HK.W, HK.H, 1, c.duration);
    L.adjustmentLayer = true;
    var mk = L.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
    var s = new Shape(); s.vertices = [[x0, 0], [HK.W, 0], [HK.W, HK.H], [x0, HK.H]]; s.closed = true;
    mk.property("ADBE Mask Shape").setValue(s);
    var b = L.Effects.addProperty("ADBE Gaussian Blur 2"); b.property(1).setValue(90); b.property(3).setValue(true);
    L.parent = g.cam; HK.span(L, g.a, g.b);
    return L;
};

// screen-space pill over A-roll (Dots outro language): 31 px rise, 14 f, exits 4 f into endF
BD.pill = function (c, name, label, pos, f, endF, opt) {
    opt = opt || {}; opt.fold = opt.fold || BD.F_PRE; opt.size = opt.size || 72; opt.frames = opt.frames || 20000;
    var pc = HK.pill(name, label, opt);
    var L = HK.place(c, pc, pos, null, label);
    HK.riseIn(L, f, 14, 31);
    HK.fadeOutTo(L, endF, 4);
    HK.span(L, f, endF);
    return L;
};

// soft blur over one private spot (e.g. an account handle), in comp space of the rig, a..b
BD.blur = function (g, x0, y0, x1, y1, a, b) {
    var c = g.c, L = c.layers.addSolid([1, 1, 1], "BLUR private", HK.W, HK.H, 1, c.duration);
    L.adjustmentLayer = true;
    var mk = L.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
    var s = new Shape(); s.vertices = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; s.closed = true;
    mk.property("ADBE Mask Shape").setValue(s); mk.property("ADBE Mask Feather").setValue([12, 12]);
    var bl = L.Effects.addProperty("ADBE Gaussian Blur 2"); bl.property(1).setValue(40); bl.property(3).setValue(true);
    L.parent = g.cam; HK.span(L, a, b);
    return L;
};
