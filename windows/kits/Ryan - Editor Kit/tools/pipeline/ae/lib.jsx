// lib.jsx -- Template project AE helpers. CLIENT BRAND (Ryan, Frame.io revision 2026-10-22): black Inter text, WHITE background, ORANGE accent,
// taken from his own video ("How I'd Get Clients From YouTube...": white stage, black bold Inter, orange #DD8D45 fills, soft drop shadows).
// Kickers = black uppercase Inter Regular + a fading dark hairline, items = dark pills #2d2d2d with white text, ACTIVE item = orange pill with ink text.
// (The C.lemon / C.lemonDeep keys now hold the orange accent so every scene follows the brand.) Client asked for shadows for readability:
// big light panels (cards, windows, paper) get a soft drop shadow (A.shadow); minimal Apple-like text, smooth ease in AND out, graphics on A-roll cuts.
// Comps: every scene is built at 1920x1080 ("<name>_IN") and wrapped 200 % (collapsed) into a 3840x2160 "<name>" comp for the 4K sequence.
var PL = PL || {};
(function (A) {
    A.FPS = 25; A.W = 1920; A.H = 1080; A.ROOT = "F:/Adobe PR X Claude/template/";
    A.LOG = [];
    A.snap = function (t) { return Math.round(t * A.FPS) / A.FPS; };
    A.hex = function (h) { h = h.replace("#", ""); return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255]; };
    A.C = {
        bg: A.hex("#ffffff"), bgHi: A.hex("#ffffff"), bgLo: A.hex("#f2f2f2"), ink: A.hex("#111111"), kick: A.hex("#222222"), sec: A.hex("#5a5a5a"),
        mut: A.hex("#9b9b9b"), pill: A.hex("#222222"), card: A.hex("#ffffff"), edge: A.hex("#e3e3e3"), line: A.hex("#c4c4c4"),
        lemon: A.hex("#DD8D45"), lemonDeep: A.hex("#C4732C"), white: [1, 1, 1], black: [0, 0, 0], screen: A.hex("#1c1c1c")
    };
    // a font a comp references but the system lacks comes back as a substitute (isSubstitute) - that is NOT installed
    A.hasFont = function (ps) { try { var r = app.fonts.getFontsByPostScriptName(ps); if (!r || !r.length) return false; for (var i = 0; i < r.length; i++) if (!r[i].isSubstitute) return true; return false; } catch (e) { return true; } };
    // Inter 3 statics ("Inter-SemiBold") or the Inter 4 Google statics ("Inter18pt-SemiBold", installed after the 2026-10-20 PC reset)
    A.pickFont = function (L) { for (var i = 0; i < L.length; i++) if (A.hasFont(L[i])) return L[i]; A.LOG.push("font missing: " + L[0]); return L[0]; };
    A.SEMI = A.pickFont(["Inter-SemiBold", "Inter18pt-SemiBold", "Inter24pt-SemiBold", "Inter-Bold", "Inter18pt-Bold"]);
    A.REG = A.pickFont(["Inter-Regular", "Inter18pt-Regular", "Inter24pt-Regular"]);
    A.MED = A.pickFont(["Inter-Medium", "Inter18pt-Medium", "Inter24pt-Medium", A.REG]);
    A.BOLD = A.pickFont(["Inter-Bold", "Inter18pt-Bold", "Inter24pt-Bold"]);

    // ---------------------------------------------------------------- project items
    A.folder = function (name) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FolderItem && it.name === name) return it; }
        return app.project.items.addFolder(name);
    };
    A.findComp = function (name) { for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name === name) return it; } return null; };
    // reuse an existing comp (keeps Premiere's Dynamic Link) or create it
    A.comp = function (name, w, h, dur, bg, folder) {
        var c = A.findComp(name); dur = Math.max(1 / A.FPS, A.snap(dur));
        if (c) { while (c.numLayers > 0) { c.layer(1).locked = false; c.layer(1).remove(); } c.frameRate = A.FPS; c.duration = dur; c.width = w; c.height = h; }
        else c = app.project.items.addComp(name, w, h, 1, dur, A.FPS);
        c.bgColor = bg || A.C.bg; c.parentFolder = A.folder(folder || "HOOK_PARTS");
        return c;
    };
    // 4K wrapper for the sequence: inner 1080 comp at 200 %, collapsed (text/shapes re-rasterise sharp, 4K footage keeps its pixels)
    A.wrap = function (name, inner, folder) {
        var w = A.comp(name, 3840, 2160, inner.duration, inner.bgColor, folder || "HOOK");
        var l = w.layers.add(inner); l.property("Scale").setValue([200, 200]); l.property("Position").setValue([1920, 1080]); l.collapseTransformation = true;
        try { l.audioEnabled = false; } catch (e) {}
        return w;
    };
    A.FOOT = null;
    A.footage = function () {
        if (A.FOOT) return A.FOOT;
        var fd = new Folder(A.ROOT + "Footage"), fs = fd.getFiles("*.mp4"), f = fs[0];
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FootageItem && it.file && it.file.fsName === f.fsName) { A.FOOT = it; return it; } }
        A.FOOT = app.project.importFile(new ImportOptions(f)); A.FOOT.parentFolder = A.folder("HOOK_FOOTAGE"); return A.FOOT;
    };
    A.rd = function (p) { var f = new File(p); f.encoding = "UTF-8"; f.open("r"); var j = eval("(" + f.read() + ")"); f.close(); return j; };
    A.TL = A.rd(A.ROOT + "_pipeline/data/timeline.json");
    (function () { var W = A.rd(A.ROOT + "_pipeline/data/edit_words.json"); A.WD = {}; for (var i = 0; i < W.length; i++) A.WD[W[i].id] = W[i]; })();
    A.ws = function (id) { if (!A.WD[id]) { A.LOG.push("word " + id + " missing"); return 0; } return A.WD[id].s; };   // edit seconds
    A.we = function (id) { return A.WD[id] ? A.WD[id].e : 0; };
    // host re-cut from the placed A-roll (edit T0 .. T0 + dur), in a w x h comp; footage scale sc %, its centre at (px, py). Audio off.
    A.hostComp = function (name, T0, dur, w, h, sc, px, py) {
        var p = A.comp(name, w, h, dur, A.C.black, "HOOK_PARTS"), AR = A.TL.aroll, t1 = T0 + dur, ft = A.footage();
        for (var i = 0; i < AR.length; i++) {
            var a = AR[i][1], b = AR[i][2]; if (b <= T0 || a >= t1) continue;
            var L = p.layers.add(ft); L.audioEnabled = false;
            L.startTime = (a - T0) - AR[i][3]; L.inPoint = Math.max(0, a - T0); L.outPoint = Math.min(dur, b - T0);
            L.property("Scale").setValue([sc, sc]); L.property("Position").setValue([px, py]);
        }
        return p;
    };

    // ---------------------------------------------------------------- easing / animation (seconds)
    A.EOUT = 55; A.EIN = 80;   // soft ease-out of the first key, long settle into the second (user: smooth, slower, ease in and out)
    A.ease = function (prop, k1, k2, o1, i2) {
        var d = 1;
        if (prop.value instanceof Array && prop.propertyValueType !== PropertyValueType.TwoD_SPATIAL && prop.propertyValueType !== PropertyValueType.ThreeD_SPATIAL && prop.propertyValueType !== PropertyValueType.COLOR) d = prop.value.length;
        function e(v) { var a = []; for (var j = 0; j < d; j++) a.push(new KeyframeEase(0, v)); return a; }
        try { prop.setTemporalEaseAtKey(k1, prop.keyInTemporalEase(k1), e(o1)); prop.setTemporalEaseAtKey(k2, e(i2), prop.keyOutTemporalEase(k2)); } catch (x) { A.LOG.push("ease " + prop.name); }
    };
    // v0 -> v1 from t over d seconds. mode "io" symmetric, "lin" linear
    A.anim = function (prop, t, d, v0, v1, mode) {
        t = Math.max(0, A.snap(t)); var t1 = Math.max(t + 1 / A.FPS, A.snap(t + d));
        prop.setValueAtTime(t, v0); prop.setValueAtTime(t1, v1);
        var k1 = prop.nearestKeyIndex(t), k2 = prop.nearestKeyIndex(t1);
        if (mode === "io") A.ease(prop, k1, k2, 66, 66); else if (mode !== "lin") A.ease(prop, k1, k2, A.EOUT, A.EIN);
        return prop;
    };
    A.hold = function (prop, t, v) { prop.setValueAtTime(A.snap(t), v); var k = prop.nearestKeyIndex(A.snap(t)); prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); };
    A.fadeIn = function (l, t, d) { l.property("Opacity").setValue(0); A.anim(l.property("Opacity"), t, d || 0.4, 0, 100); return l; };
    A.fadeOut = function (l, t, d, from) { A.anim(l.property("Opacity"), t, d || 0.3, from === undefined ? 100 : from, 0, "io"); return l; };
    A.rise = function (l, t, d, dy) { var p = l.property("Position"), v = p.value; A.anim(p, t, d || 0.55, [v[0], v[1] + (dy === undefined ? 24 : dy)], v); return l; };
    A.enter = function (l, t, o) { o = o || {}; A.fadeIn(l, t, o.d || 0.45); if (o.dy !== 0) A.rise(l, t, (o.d || 0.45) + 0.12, o.dy === undefined ? 24 : o.dy); if (o.s0) A.anim(l.property("Scale"), t, (o.d || 0.45) + 0.12, [o.s0, o.s0], [100, 100]); return l; };
    // the ONE text reveal (user 2026-10-19): soft fade-up with a small rise and a slight blur-to-sharp
    A.appleIn = function (l, t, d) {
        d = d || 0.5; var p = l.property("Position"), v = p.value;
        l.property("Opacity").setValue(0); A.anim(l.property("Opacity"), t, d, 0, 100);
        A.anim(p, t, d + 0.1, [v[0], v[1] + 16], v);
        var b = l.property("Effects").addProperty("ADBE Gaussian Blur 2"); try { b.property("ADBE Gaussian Blur 2-0003").setValue(1); } catch (e) {} A.anim(b.property("ADBE Gaussian Blur 2-0001"), t, d, 10, 0);
        return l;
    };
    A.appleOut = function (l, t, d) { A.anim(l.property("Opacity"), t, d || 0.25, 100, 0, "io"); return l; };

    // ---------------------------------------------------------------- text
    A.text = function (c, name, str, size, color, x, y, o) {
        o = o || {};
        var l = c.layers.addText(str); l.name = name;
        var st = l.property("Source Text"), d = st.value;
        try { d.resetCharStyle(); } catch (e0) {}
        d.font = o.font || A.SEMI; d.fontSize = size; d.fillColor = color; d.applyFill = true; d.applyStroke = false;
        d.tracking = (o.track === undefined ? -30 : o.track);
        d.justification = o.just === "C" ? ParagraphJustification.CENTER_JUSTIFY : (o.just === "R" ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.LEFT_JUSTIFY);
        if (o.leading) { d.autoLeading = false; d.leading = o.leading; }
        st.setValue(d); l.property("Position").setValue([x, y]);
        return l;
    };
    A.width = function (l, t) { return l.sourceRectAtTime(t || 0, false).width; };
    A.measure = function (c, str, size, font, track) { var l = A.text(c, "_m", str, size, A.C.ink, 0, 0, { font: font, track: track }); var w = A.width(l); l.remove(); return w; };
    A.setText = function (l, t, str) { var st = l.property("Source Text"); if (st.numKeys === 0) st.setValueAtTime(0, st.value); var d = st.valueAtTime(Math.max(0, t - 0.001), false); d.text = str; st.setValueAtTime(A.snap(t), d); };
    // number counter (editable expression): a -> b between t0 and t1, thousands commas, prefix/suffix
    A.counter = function (l, t0, t1, a, b, pre, post, pad) {
        l.property("Source Text").expression =
            "var t0 = " + A.snap(t0).toFixed(3) + ", t1 = " + A.snap(t1).toFixed(3) + ";\n" +
            "var v = Math.round(ease(time, t0, t1, " + a + ", " + b + ")), s = String(v).replace(/\\B(?=(\\d{3})+(?!\\d))/g, \",\");\n" +
            (pad ? "while (s.length < " + pad + ") s = \"0\" + s;\n" : "") +
            "\"" + (pre || "") + "\" + s + \"" + (post || "") + "\";";
    };

    // ---------------------------------------------------------------- shapes
    A.shape = function (c, name) { var l = c.layers.addShape(); l.name = name; return l; };
    A.group = function (l, name) { var g = l.property("Contents").addProperty("ADBE Vector Group"); if (name) g.name = name; return g; };
    A.fill = function (g, col, opa) { var f = g.property("Contents").addProperty("ADBE Vector Graphic - Fill"); f.property("Color").setValue(col); if (opa !== undefined) f.property("Opacity").setValue(opa); return f; };
    A.stroke = function (g, col, w, o) {
        o = o || {}; var s = g.property("Contents").addProperty("ADBE Vector Graphic - Stroke");
        s.property("Color").setValue(col); s.property("Stroke Width").setValue(w); s.property("Line Cap").setValue(2); s.property("Line Join").setValue(2);
        if (o.dash) { var dp = s.property("Dashes"); dp.addProperty("ADBE Vector Stroke Dash 1").setValue(o.dash); dp.addProperty("ADBE Vector Stroke Gap 1").setValue(o.gap || o.dash); }
        return s;
    };
    // soft drop shadow (client 2026-10-22: "add more shadow so it's easier to read"); k = strength (1 = cards on white, ~2.5 = paper over video)
    A.shadow = function (l, k) {
        k = k || 1; var e = l.property("Effects").addProperty("ADBE Drop Shadow");
        e.property("ADBE Drop Shadow-0001").setValue([0, 0, 0]); e.property("ADBE Drop Shadow-0002").setValue(Math.min(255, 34 * k));
        e.property("ADBE Drop Shadow-0003").setValue(180); e.property("ADBE Drop Shadow-0004").setValue(8 + 4 * k); e.property("ADBE Drop Shadow-0005").setValue(30 + 12 * k);
        return e;
    };
    // rounded rect; anchor "C" centre (default), "L" left-middle, "TL" top-left
    A.rrect = function (c, name, w, h, r, fill, x, y, o) {
        o = o || {};
        var l = A.shape(c, name), g = A.group(l, "box");
        var rc = g.property("Contents").addProperty("ADBE Vector Shape - Rect"); rc.property("Size").setValue([w, h]); rc.property("Roundness").setValue(r);
        var off = [0, 0]; if (o.anchor === "L") off = [w / 2, 0]; else if (o.anchor === "TL") off = [w / 2, h / 2];
        rc.property("Position").setValue(off);
        if (o.stroke) A.stroke(g, o.stroke, o.sw || 2, o);
        if (fill) A.fill(g, fill, o.fillOpa);
        l.property("Position").setValue([x, y]); if (o.opa !== undefined) l.property("Opacity").setValue(o.opa);
        if (o.shadow || (o.shadow !== false && o.stroke === A.C.edge && fill && w >= 240 && h >= 120)) A.shadow(l, o.shadow || 1);   // panels lift off the white stage
        return l;
    };
    A.boxFill = function (l) { return l.property("Contents").property("box").property("Contents").property("ADBE Vector Graphic - Fill").property("Color"); };
    A.circle = function (c, name, d, fill, x, y, o) {
        o = o || {};
        var l = A.shape(c, name), g = A.group(l, "dot");
        g.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([d, d]);
        if (o.stroke) A.stroke(g, o.stroke, o.sw || 3);
        if (fill) A.fill(g, fill, o.fillOpa);
        l.property("Position").setValue([x, y]); if (o.opa !== undefined) l.property("Opacity").setValue(o.opa);
        return l;
    };
    A.path = function (g, pts, closed, inT, outT) {
        var p = g.property("Contents").addProperty("ADBE Vector Shape - Group"), s = new Shape();
        s.vertices = pts; s.closed = !!closed; if (inT) s.inTangents = inT; if (outT) s.outTangents = outT;
        p.property("Path").setValue(s); return p;
    };
    // open polyline in comp coordinates, written on with trim paths from t over d (optional)
    A.line = function (c, name, pts, col, w, t, d, o) {
        o = o || {};
        var l = A.shape(c, name), g = A.group(l, "ln"); l.property("Position").setValue([0, 0]);
        A.path(g, pts, false, o.inT, o.outT); A.stroke(g, col, w, o);
        var tr = g.property("Contents").addProperty("ADBE Vector Filter - Trim");
        if (t !== undefined && t !== null) A.anim(tr.property("End"), t, d || 0.5, 0, 100, "io");
        l.trim = tr; return l;
    };
    // thin dark rule that fades out towards both ends (Pierre kicker hairline): solid + horizontally feathered mask
    A.hairline = function (c, name, w, cx, cy, color, h) {
        h = h || 3; var f = Math.round(w * 0.34), s = c.layers.addSolid(color || A.C.kick, name, Math.round(w), h, 1, c.duration);
        var m = s.Masks.addProperty("ADBE Mask Atom"); m.maskMode = MaskMode.ADD;
        var sh = new Shape(); sh.vertices = [[f / 2, 0], [w - f / 2, 0], [w - f / 2, h], [f / 2, h]]; sh.closed = true;
        m.property("ADBE Mask Shape").setValue(sh); m.property("ADBE Mask Feather").setValue([f, 0]);
        s.property("Position").setValue([cx, cy]); return s;
    };
    A.roundMask = function (layer, w, h, r) {
        var m = layer.Masks.addProperty("ADBE Mask Atom"); m.maskMode = MaskMode.ADD;
        var k = 0.5523 * r, s = new Shape();
        s.vertices = [[r, 0], [w - r, 0], [w, r], [w, h - r], [w - r, h], [r, h], [0, h - r], [0, r]];
        s.inTangents = [[-k, 0], [0, 0], [0, -k], [0, 0], [k, 0], [0, 0], [0, k], [0, 0]];
        s.outTangents = [[0, 0], [k, 0], [0, 0], [0, k], [0, 0], [-k, 0], [0, 0], [0, -k]]; s.closed = true;
        m.property("ADBE Mask Shape").setValue(s); return m;
    };
    A.nul = function (c, name, x, y) { var n = c.layers.addNull(c.duration); n.name = name; n.property("Anchor Point").setValue([50, 50]); n.property("Position").setValue([x, y]); return n; };
    A.grp = function (c, name, x, y, layers) { var g = A.nul(c, name, x, y); for (var i = 0; i < layers.length; i++) layers[i].parent = g; return g; };

    // ---------------------------------------------------------------- Pierre scene parts
    // stage: #e8e8e8 with a soft lighter area right of centre (Gradient Ramp, radial) - no effects that Dynamic Link drops
    A.stage = function (c) {
        var s = c.layers.addSolid(A.C.bg, "BG_STAGE", c.width, c.height, 1, c.duration);
        var g = s.property("Effects").addProperty("ADBE Ramp");
        g.property("ADBE Ramp-0001").setValue([1150, 470]); g.property("ADBE Ramp-0002").setValue(A.C.bgHi);
        g.property("ADBE Ramp-0003").setValue([1150 + 1300, 470 + 760]); g.property("ADBE Ramp-0004").setValue(A.C.bgLo);
        g.property("ADBE Ramp-0005").setValue(2);
        s.locked = true; return s;
    };
    // kicker: black uppercase Inter Regular + fading dark hairline under it
    A.kicker = function (c, str, x, y, t, o) {
        o = o || {};
        var k = A.text(c, "KICKER", String(str).toUpperCase(), 30, A.C.kick, x, y, { font: A.REG, track: 60 });
        A.appleIn(k, t, 0.45);
        var hw = o.hw || 1000, hl = A.hairline(c, "KICKER_hair", hw, x + hw / 2, y + 24);
        hl.property("Opacity").setValue(0); A.anim(hl.property("Opacity"), t + 0.12, 0.6, 0, 100);
        A.anim(hl.property("Scale"), t + 0.12, 0.8, [40, 100], [100, 100]);
        hl.property("Anchor Point").setValue([0, 1.5]); hl.property("Position").setValue([x, y + 24]);
        return [k, hl];
    };
    // pill: dark #2d2d2d with white text; returns {bg, on, txt, w}; on = lemon twin with ink text toggled by A.pillOn
    A.pill = function (c, name, str, size, x, cy, o) {
        o = o || {};
        var padX = Math.round(size * 0.62), ph = Math.round(size * 1.85), tw = A.measure(c, str, size, A.SEMI, -20), pw = tw + 2 * padX;
        var bg = A.rrect(c, name + "_bg", pw, ph, ph / 2, A.C.pill, x, cy, { anchor: "L" });
        var on = o.plain ? null : A.rrect(c, name + "_on", pw, ph, ph / 2, A.C.lemon, x, cy, { anchor: "L", opa: 0 });
        var tx = A.text(c, name + "_txt", str, size, A.C.white, x + padX, cy + size * 0.36, { font: A.SEMI, track: -20 });
        var ti = null; if (!o.plain) { ti = A.text(c, name + "_txtOn", str, size, A.C.ink, x + padX, cy + size * 0.36, { font: A.SEMI, track: -20 }); ti.property("Opacity").setValue(0); }
        return { bg: bg, on: on, txt: tx, txtOn: ti, w: pw, h: ph, all: o.plain ? [bg, tx] : [bg, on, tx, ti] };
    };
    A.pillIn = function (p, t, o) {
        o = o || {}; var dy = o.dy === undefined ? 20 : o.dy, L = [p.bg, p.txt];
        for (var i = 0; i < L.length; i++) A.enter(L[i], t, { dy: dy });
        if (dy !== 0 && p.on) { A.rise(p.on, t, 0.57, dy); A.rise(p.txtOn, t, 0.57, dy); }
    };
    A.pillOn = function (p, t, tOff) {
        A.anim(p.on.property("Opacity"), t, 0.3, 0, 100, "io"); A.anim(p.txtOn.property("Opacity"), t, 0.3, 0, 100, "io");
        if (tOff !== undefined && tOff !== null) { A.anim(p.on.property("Opacity"), tOff, 0.3, 100, 0, "io"); A.anim(p.txtOn.property("Opacity"), tOff, 0.3, 100, 0, "io"); }
    };
    // live host portrait card (left slot, 440x550 at 96,265 like the Pierre scenes): precomp at 2x pixels, rounded mask, hairline border, slow drift
    A.PORT = { x: 96, y: 265, w: 440, h: 550, sc: 67.6, fx: 190, fy: 603 };   // footage 4K: face ~ (2290, 780) -> (440, 400) of the 880x1100 precomp
    A.portrait = function (c, T0, tIn, o) {
        o = o || {}; var P = A.PORT, x = o.x || P.x, y = o.y || P.y, w = o.w || P.w, h = o.h || P.h;
        var pc = A.hostComp(c.name.replace(/_IN$/, "") + "_HOSTCUT", T0, c.duration, w * 2, h * 2, P.sc * (o.zoom || 1), P.fx + (w * 2 - 880) / 2, P.fy + (h * 2 - 1100) / 2);
        var L = c.layers.add(pc); L.name = "PORTRAIT"; L.property("Scale").setValue([50, 50]);
        A.roundMask(L, w * 2, h * 2, 60); L.property("Position").setValue([x + w / 2, y + h / 2]);
        var b = A.rrect(c, "PORTRAIT_border", w, h, 30, null, x + w / 2, y + h / 2, { stroke: A.C.white, sw: 3 });
        A.fadeIn(L, tIn, 0.45); A.fadeIn(b, tIn, 0.45);
        A.anim(L.property("Scale"), tIn, 0.7, [46, 46], [50, 50]); A.anim(b.property("Scale"), tIn, 0.7, [92, 92], [100, 100]);
        L.property("Scale").setValueAtTime(c.duration, [51.2, 51.2]);
        return [L, b];
    };
    // line icon (ink strokes, ~120 px) drawn on with one root trim from t over d; kinds: coach, agency, channel
    A.icon = function (c, name, kind, x, y, t, d, col) {
        col = col || A.C.ink; var l = A.shape(c, name); l.property("Position").setValue([x, y]);
        function grp(nm) { return A.group(l, nm); }
        function rect(g, x0, y0, x1, y1, r) { var rc = g.property("Contents").addProperty("ADBE Vector Shape - Rect"); rc.property("Size").setValue([x1 - x0, y1 - y0]); rc.property("Position").setValue([(x0 + x1) / 2, (y0 + y1) / 2]); rc.property("Roundness").setValue(r || 0); }
        function ell(g, cx, cy, dm) { var e = g.property("Contents").addProperty("ADBE Vector Shape - Ellipse"); e.property("Size").setValue([dm, dm]); e.property("Position").setValue([cx, cy]); }
        var g, fills = [];
        if (kind === "coach") {          // presenter beside a board with a rising chart
            g = grp("board"); rect(g, -62, -48, 22, 22, 6); A.stroke(g, col, 7);
            g = grp("chart"); A.path(g, [[-48, 8], [-28, -8], [-12, -2], [8, -30]], false); A.stroke(g, col, 7);
            g = grp("leg"); A.path(g, [[-20, 22], [-20, 46]], false); A.stroke(g, col, 7);
            g = grp("head"); ell(g, 46, -14, 30); A.stroke(g, col, 7);
            g = grp("body"); A.path(g, [[24, 48], [26, 22], [46, 10], [66, 22], [68, 48]], false); A.stroke(g, col, 7);
            g = grp("arm"); A.path(g, [[30, 20], [16, 2]], false); A.stroke(g, col, 7);
        } else if (kind === "agency") {  // briefcase
            g = grp("case"); rect(g, -60, -26, 60, 46, 12); A.stroke(g, col, 7);
            g = grp("handle"); A.path(g, [[-20, -26], [-20, -44], [20, -44], [20, -26]], false); A.stroke(g, col, 7);
            g = grp("seam"); A.path(g, [[-60, 6], [60, 6]], false); A.stroke(g, col, 7);
            g = grp("clasp"); rect(g, -9, -2, 9, 14, 3); A.stroke(g, col, 6);
        } else if (kind === "consult") { // consultant: two speech bubbles (advice / conversation)
            g = grp("big"); rect(g, -62, -46, 26, 14, 14); A.stroke(g, col, 7);
            g = grp("tail"); A.path(g, [[-44, 14], [-50, 34], [-26, 14]], false); A.stroke(g, col, 7);
            g = grp("small"); rect(g, -6, -6, 64, 42, 12); A.stroke(g, col, 7);
            g = grp("tail2"); A.path(g, [[40, 42], [48, 58], [26, 42]], false); A.stroke(g, col, 7);
            g = grp("dots"); A.path(g, [[-40, -16], [-38, -16]], false); A.path(g, [[-20, -16], [-18, -16]], false); A.path(g, [[0, -16], [2, -16]], false); A.stroke(g, col, 8);
        } else {                         // channel: screen + play button + subscriber bar
            g = grp("screen"); rect(g, -64, -44, 64, 40, 18); A.stroke(g, col, 7);
            g = grp("play"); A.path(g, [[-12, -20], [20, -2], [-12, 16]], true); A.stroke(g, col, 6); A.fill(g, col); fills.push("play");
            g = grp("stand"); A.path(g, [[-26, 56], [26, 56]], false); A.stroke(g, col, 7);
        }
        var tr = l.property("Contents").addProperty("ADBE Vector Filter - Trim");
        A.anim(tr.property("End"), t, d || 0.7, 0, 100, "io");
        for (var i = 0; i < fills.length; i++) A.anim(l.property("Contents").property(fills[i]).property("Contents").property("ADBE Vector Graphic - Fill").property("Opacity"), t + (d || 0.7) * 0.7, 0.3, 0, 100);   // re-fetch: adding the trim invalidates earlier refs
        return l;
    };
    // word-by-word reveal (Apple-style, minimal): one marker per word, each word fades up from 22 px below with a slight blur
    A.wordsIn = function (l, times, d) {
        for (var i = 0; i < times.length; i++) l.property("Marker").setValueAtTime(A.snap(Math.max(0, times[i])), new MarkerValue("w" + (i + 1)));
        var an = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"); an.name = "WORDS_ON_MARKERS";
        var pr = an.property("ADBE Text Animator Properties");
        pr.addProperty("ADBE Text Opacity").setValue(0);
        pr.addProperty("ADBE Text Position 3D").setValue([0, 22, 0]);
        pr.addProperty("ADBE Text Blur").setValue([6, 6]);
        var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
        try { sel.property("ADBE Text Range Type2").setValue(3); } catch (e) { A.LOG.push("basedOn " + e); }
        sel.property("ADBE Text Expressible Amount").expression =
            "var m = thisLayer.marker, k = textIndex, D = " + (d || 0.38).toFixed(2) + ";\n" +
            "if (k > m.numKeys) 100; else { var t0 = m.key(k).time; ease(time, t0, t0 + D, 100, 0); }";
        return an;
    };
    A.save = function () { app.project.save(); return "saved " + app.project.file.fsName; };
})(PL);
