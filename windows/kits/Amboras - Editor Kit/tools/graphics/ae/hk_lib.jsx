// hk_lib.jsx - helpers for the Amboras 2 hook build (ExtendScript, ES3)
// Easing is the house curve (smooth_kit SM.keys: speed 0, out 25 % / in 90 %).
$.evalFile(new File("~/.claude/skills/smooth-motion/smooth_kit.jsx"));

var HK = {};
HK.ROOT = "/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/";
HK.FR = 24000 / 1001;
HK.FD = 1001 / 24000;
HK.W = 3840; HK.H = 2160;
HK.LEAN = 1247;               // 60 deg band: horizontal offset over 2160 px
HK.C = {
    cream: "#EFEEE5", grid: "#E3E2D7", orange: "#E8742C", band: "#E9752E", ink: "#1C1C1C", ink2: "#454545",
    card: "#FBF8EF", white: "#FFFFFF", border: "#D6D5D3", hl: "#FAEB33", red: "#C80001", pill: "#E6871B",
    dark: "#141414", darkGrid: "#202020", grey: "#8C8C8C", urlPill: "#EFEEE5", urlText: "#6B6B6B"
};
HK.log = [];
HK.meta = {};   // per-comp metadata keyed by item id (host objects can't take custom props)
HK.map = function (c, ix, iy) { var d = HK.meta[c.id]; return [d.m + ix * d.s, d.m + d.bar + iy * d.s]; };

function hex(h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; }
function tf(L, mn) { return L.property("ADBE Transform Group").property(mn); }
function P(L) { return tf(L, "ADBE Position"); }
function A(L) { return tf(L, "ADBE Anchor Point"); }
function S(L) { return tf(L, "ADBE Scale"); }
function O(L) { return tf(L, "ADBE Opacity"); }
function R(L) { return tf(L, "ADBE Rotate Z"); }

HK.folder = function (name, parent) {
    var p = app.project;
    for (var i = 1; i <= p.numItems; i++) {
        var it = p.item(i);
        if (it instanceof FolderItem && it.name == name && (!parent || it.parentFolder == parent)) return it;
    }
    var f = p.items.addFolder(name);
    if (parent) f.parentFolder = parent;
    return f;
};

HK.imgCache = {};
HK.img = function (rel, fold) {
    if (HK.imgCache[rel]) return HK.imgCache[rel];
    var file = new File(HK.ROOT + "Assets/" + rel);
    if (!file.exists) throw new Error("missing asset " + rel);
    var io = new ImportOptions(file);
    var it = app.project.importFile(io);
    it.parentFolder = fold;
    HK.imgCache[rel] = it;
    return it;
};

HK.comp = function (name, w, h, frames, fold) {
    var c = app.project.items.addComp(name, Math.round(w), Math.round(h), 1, frames * HK.FD, HK.FR);
    c.parentFolder = fold;
    c.bgColor = [0, 0, 0];
    SM.blurComp(c);
    return c;
};

// ---------- shapes ----------
HK.shape = function (c, name) { var L = c.layers.addShape(); L.name = name; return L; };
HK.contents = function (L) { return L.property("ADBE Root Vectors Group"); };

// rounded rect group; centre at pos (layer space). stroke drawn above fill.
HK.rect = function (L, w, h, r, fill, stroke, sw, pos) {
    var g = HK.contents(L).addProperty("ADBE Vector Group");
    var v = g.property("ADBE Vectors Group");
    var rc = v.addProperty("ADBE Vector Shape - Rect");
    rc.property("ADBE Vector Rect Size").setValue([w, h]);
    rc.property("ADBE Vector Rect Roundness").setValue(r);
    if (pos) rc.property("ADBE Vector Rect Position").setValue(pos);
    if (stroke) {
        var s = g.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Stroke");
        s.property("ADBE Vector Stroke Color").setValue(hex(stroke));
        s.property("ADBE Vector Stroke Width").setValue(sw);
    }
    if (fill) {
        var f = g.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
        f.property("ADBE Vector Fill Color").setValue(hex(fill));
    }
    return g;
};

HK.ellipse = function (L, d, fill, pos) {
    var g = HK.contents(L).addProperty("ADBE Vector Group");
    var e = g.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Ellipse");
    e.property("ADBE Vector Ellipse Size").setValue([d, d]);
    if (pos) e.property("ADBE Vector Ellipse Position").setValue(pos);
    var f = g.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
    f.property("ADBE Vector Fill Color").setValue(hex(fill));
    return g;
};

// open or closed path with stroke (no fill)
HK.path = function (L, pts, closed, stroke, sw, cap, fill) {
    var g = HK.contents(L).addProperty("ADBE Vector Group");
    var pp = g.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Group");
    var sh = new Shape(); sh.vertices = pts; sh.closed = !!closed;
    pp.property("ADBE Vector Shape").setValue(sh);
    if (stroke) {
        var s = g.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Stroke");
        s.property("ADBE Vector Stroke Color").setValue(hex(stroke));
        s.property("ADBE Vector Stroke Width").setValue(sw);
        s.property("ADBE Vector Stroke Line Cap").setValue(cap || 1); // 1 butt, 2 round
    }
    if (fill) {
        var f = g.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
        f.property("ADBE Vector Fill Color").setValue(hex(fill));
    }
    return g;
};

// trim-paths draw-on (end 0 -> 100) from frame a to b (layer-local frames)
HK.drawOn = function (L, a, b) {
    var t = HK.contents(L).addProperty("ADBE Vector Filter - Trim");
    var e = HK.contents(L).property("ADBE Vector Filter - Trim").property("ADBE Vector Trim End");
    SM.keys(e, [[a, 0], [b, 100]]);
    return e;
};

// ---------- text ----------
HK.text = function (c, str, font, size, col, track, just) {
    var L = c.layers.addText(str);
    var p = L.property("ADBE Text Properties").property("ADBE Text Document");
    var d = p.value;
    d.resetCharStyle();
    d.font = font; d.fontSize = size; d.applyFill = true; d.fillColor = hex(col); d.applyStroke = false;
    d.tracking = (track == null) ? -50 : track;
    d.justification = just || ParagraphJustification.CENTER_JUSTIFY;
    p.setValue(d);
    HK.centreAnchor(L, size);
    return L;
};
// x: glyph centre; y: baseline minus ~cap-height/2, so every word in a row shares one baseline
HK.centreAnchor = function (L, size) {
    var r = L.sourceRectAtTime(0, false);
    A(L).setValue([r.left + r.width / 2, -size * 0.36]);
    return r;
};
HK.textW = function (L) { return L.sourceRectAtTime(0, false).width; };

// ---------- precomp builders ----------
// Card: image in a rounded card. opt: {bar:url string or null, border:hex, bw, radius, frames, fold, bg}
HK.card = function (name, img, cw, opt) {
    opt = opt || {};
    var bar = opt.bar ? 72 : 0, m = 90, rad = opt.radius || 30;
    var s = cw / img.width, ih = Math.round(img.height * s), ch = ih + bar;
    var c = HK.comp(name, cw + 2 * m, ch + 2 * m, opt.frames || 1440, opt.fold);
    var cx = c.width / 2, cy = c.height / 2;
    var sh = HK.shape(c, "shadow"); HK.rect(sh, cw, ch, rad, "#000000"); P(sh).setValue([cx, cy + 18]); O(sh).setValue(16);
    var gb = sh.Effects.addProperty("ADBE Gaussian Blur 2"); gb.property(1).setValue(46);
    var base = HK.shape(c, "base"); HK.rect(base, cw, ch, rad, opt.bg || HK.C.card); P(base).setValue([cx, cy]);
    var im = c.layers.add(img); im.name = "image";
    S(im).setValue([s * 100, s * 100]); P(im).setValue([cx, m + bar + ih / 2]);
    var mt = HK.shape(c, "matte"); HK.rect(mt, cw, ch, rad, "#FFFFFF"); P(mt).setValue([cx, cy]);
    im.setTrackMatte(mt, TrackMatteType.ALPHA); mt.enabled = false;
    if (opt.bar) {
        var tb = HK.shape(c, "browser bar");
        var dots = ["#FF5F57", "#FEBC2E", "#28C840"];
        for (var i = 0; i < 3; i++) HK.ellipse(tb, 20, dots[i], [m + 40 + i * 34 - cx, m + bar / 2 - cy]);
        var uw = Math.min(640, cw * 0.45);
        HK.rect(tb, uw, 40, 20, HK.C.urlPill, null, 0, [0, m + bar / 2 - cy]);
        HK.path(tb, [[-cw / 2, m + bar - cy], [cw / 2, m + bar - cy]], false, HK.C.border, 2);
        P(tb).setValue([cx, cy]);
        var ut = HK.text(c, opt.bar, "Inter-Medium", 24, HK.C.urlText, 0);
        P(ut).setValue([cx, m + bar / 2]);
    }
    var bd = HK.shape(c, "border"); HK.rect(bd, cw, ch, rad, null, opt.border || HK.C.border, opt.bw || 3); P(bd).setValue([cx, cy]);
    HK.meta[c.id] = { cw: cw, ch: ch, m: m, bar: bar, s: s };
    return c;
};

// Pill: rounded label, optional icon. opt: {fill, text, stroke, sw, size, font, h, padX, icon(img), iconSize, fold}
HK.pill = function (name, label, opt) {
    opt = opt || {};
    var size = opt.size || 84, h = opt.h || Math.round(size * 2.05), padX = opt.padX || Math.round(size * 0.85);
    var c = HK.comp(name, 4000, h + 120, opt.frames || 1440, opt.fold);
    var t = HK.text(c, label, opt.font || "Inter-Bold", size, opt.text || HK.C.white, -50);
    var tw = HK.textW(t);
    var iz = opt.icon ? (opt.iconSize || Math.round(size * 1.15)) : 0, gap = opt.icon ? Math.round(size * 0.4) : 0;
    var w = Math.round(tw + 2 * padX + iz + gap);
    c.width = w + 120;
    var cx = c.width / 2, cy = c.height / 2;
    var sh = HK.shape(c, "shadow"); HK.rect(sh, w, h, h / 2, "#000000"); P(sh).setValue([cx, cy + 10]); O(sh).setValue(opt.shadow == null ? 12 : opt.shadow);
    var gb = sh.Effects.addProperty("ADBE Gaussian Blur 2"); gb.property(1).setValue(28);
    var bg = HK.shape(c, "pill"); HK.rect(bg, w, h, h / 2, opt.fill || HK.C.pill, opt.stroke, opt.sw || 4); P(bg).setValue([cx, cy]);
    t.moveToBeginning();
    P(t).setValue([cx + (iz + gap) / 2, cy]);
    if (opt.icon) {
        var ic = c.layers.add(opt.icon); ic.name = "icon";
        var k = iz / Math.max(opt.icon.width, opt.icon.height) * 100;
        S(ic).setValue([k, k]); P(ic).setValue([cx - w / 2 + padX + iz / 2, cy]);
    }
    HK.meta[c.id] = { w: w, h: h };
    return c;
};

// ---------- placing / animating ----------
// add a precomp/footage layer into comp c at world pos; parent optional
HK.place = function (c, item, pos, parent, name) {
    var L = c.layers.add(item);
    if (name) L.name = name;
    if (parent) L.parent = parent;
    P(L).setValue(pos);
    L.motionBlur = true;
    return L;
};
// rise 40 px + fade, locked to frame f (comp frames), dur frames
HK.riseIn = function (L, f, dur, px) {
    px = (px == null) ? 40 : px; dur = dur || 15;
    var p = P(L).value;
    SM.keys(P(L), [[f, [p[0], p[1] + px]], [f + dur, p]]);
    SM.keys(O(L), [[f, 0], [f + Math.max(4, Math.round(dur * 0.6)), 100]]);
    L.motionBlur = true;
    return L;
};
// settle from s0 % + fade (never from 0)
HK.settleIn = function (L, f, dur, s0) {
    dur = dur || 12; s0 = s0 || 88;
    var sc = S(L).value;
    SM.keys(S(L), [[f, [sc[0] * s0 / 100, sc[1] * s0 / 100]], [f + dur, sc]]);
    SM.keys(O(L), [[f, 0], [f + Math.max(3, Math.round(dur * 0.5)), 100]]);
    L.motionBlur = true;
    return L;
};
// word drop: from 56 px above, 6 f, opacity 3 f
HK.dropIn = function (L, f) {
    var p = P(L).value;
    SM.keys(P(L), [[f, [p[0], p[1] - 56]], [f + 6, p]]);
    SM.keys(O(L), [[f, 0], [f + 3, 100]]);
    L.motionBlur = true;
    return L;
};
HK.fadeOutTo = function (L, endF, dur) { // reaches 0 exactly on endF
    var v = O(L).numKeys ? O(L).keyValue(O(L).numKeys) : O(L).value;
    var p = O(L);
    p.setValueAtTime((endF - dur) * HK.FD, v); p.setValueAtTime(endF * HK.FD, 0); SM.ease(p);
};
HK.span = function (L, inF, outF) { L.inPoint = inF * HK.FD; L.outPoint = outF * HK.FD; return L; };

// cream grid board solid (very large so camera moves never show an edge)
HK.board = function (c, parent, dark) {
    var col = dark ? HK.C.dark : HK.C.cream;
    var L = c.layers.addSolid(hex(col), dark ? "BG dark" : "BG cream grid", 16000, 7000, 1, c.duration);
    if (parent) L.parent = parent;
    P(L).setValue([5000, 1080]);
    var g = L.Effects.addProperty("ADBE Grid");
    g.property("Size From").setValue(3);
    g.property("Width").setValue(120); g.property("Height").setValue(120);
    g.property("Border").setValue(3);
    g.property("Color").setValue(hex(dark ? HK.C.darkGrid : HK.C.grid));
    g.property("Blending Mode").setValue(2); // Normal: grid over the solid (None would drop the solid)
    L.moveToEnd();
    return L;
};

// camera rig: DRIFT (soft 2.5 % across the comp) -> WORLD (look-at via anchor + zoom)
HK.rig = function (c) {
    var D = c.layers.addNull(); D.name = "DRIFT";
    A(D).setValue([HK.W / 2, HK.H / 2]); P(D).setValue([HK.W / 2, HK.H / 2]);
    var last = Math.round(c.duration / c.frameDuration) - 1;
    SM.keys(S(D), [[0, [100, 100]], [last, [102.5, 102.5]]]);
    var Wn = c.layers.addNull(); Wn.name = "WORLD"; Wn.parent = D; Wn.motionBlur = true;
    A(Wn).setValue([HK.W / 2, HK.H / 2]); P(Wn).setValue([HK.W / 2, HK.H / 2]);
    D.enabled = false; Wn.enabled = false;
    return { drift: D, world: Wn };
};
// camera move: look at [x,y] with zoom z from frame a to b. First call also sets the start.
HK.cam = function (Wn, a, b, from, to) {
    var an = A(Wn), sc = S(Wn), f = HK.FD;
    an.setValueAtTime(a * f, [from[0], from[1]]); an.setValueAtTime(b * f, [to[0], to[1]]);
    sc.setValueAtTime(a * f, [from[2], from[2]]); sc.setValueAtTime(b * f, [to[2], to[2]]);
    SM.ease(an); SM.ease(sc);
};

// orange diagonal band wipe in comp m revealing layer seg, from frame a over dur frames. dir "RL" or "LR".
HK.wipe = function (m, seg, a, dur, dir) {
    var W = 640, LN = HK.LEAN, f = HK.FD, b = a + dur;
    var band = HK.shape(m, "WIPE band " + dir + " @" + a);
    HK.path(band, [[0, -40], [W, -40], [W - LN - 23, 2200], [-LN - 23, 2200]], true, null, 0, 1, HK.C.band);
    A(band).setValue([0, 0]);
    var x0 = (dir == "RL") ? 5110 : -W - 30, x1 = (dir == "RL") ? -W - 30 : 5110;
    P(band).setValueAtTime(a * f, [x0, 0]); P(band).setValueAtTime(b * f, [x1, 0]); SM.ease(P(band));
    band.motionBlur = true;
    HK.span(band, a, b + 1);
    band.moveBefore(seg); // band above the segment it reveals
    var mk = seg.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
    mk.name = "wipe reveal";
    function poly(X) {
        var s = new Shape();
        if (dir == "RL") s.vertices = [[X + W, -40], [9000, -40], [9000, 2200], [X + W - LN - 23, 2200]];
        else s.vertices = [[-9000, -40], [X, -40], [X - LN - 23, 2200], [-9000, 2200]];
        s.closed = true; return s;
    }
    var ms = mk.property("ADBE Mask Shape");
    ms.setValueAtTime(a * f, poly(x0)); ms.setValueAtTime(b * f, poly(x1)); SM.ease(ms);
    return band;
};
