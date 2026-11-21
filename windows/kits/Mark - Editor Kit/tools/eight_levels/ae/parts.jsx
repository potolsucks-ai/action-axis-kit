// parts.jsx -- 8 Levels shared scene parts (after lib.jsx): host re-cuts, minimal text reveal, kicker, cards, the 8-level roadmap grid,
// staircase, price tags, pills, small icons. Used by build_hook.jsx and build_body.jsx. ExtendScript (ES3). NO shadows anywhere.
var PARTS = PARTS || {};
(function (P) {
    var A = CF, C = CF.C;
    P.ROOT = "F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/";
    // the 8 levels (recording wording): name, revenue band
    P.LEVELS = [["Idea stage", "< $10K"], ["Freelancer", "~ $100K"], ["Lifestyle business", "$500K-$1M"], ["Main street business", "$1M-$2M"],
                ["Growing pain business", "$2M-$5M"], ["Platform potential", "$5M-$10M"], ["Platform integration", "$10M-$50M"], ["The platform", "$50M+"]];
    P.rd = function (p) { var fl = new File(p); fl.encoding = "UTF-8"; fl.open("r"); var j = eval("(" + fl.read() + ")"); fl.close(); return j; };
    P.measure = function (c, str, size, font, track) { var l = A.text(c, "_m", str, size, C.ink, 0, 0, { font: font, track: track }); var w = A.width(l); l.remove(); return w; };
    P.nul = function (c, name, x, y) { var n = c.layers.addNull(c.duration); n.name = name; n.property("Anchor Point").setValue([50, 50]); n.property("Position").setValue([x, y]); return n; };
    P.group = function (c, name, x, y, layers) { var g = P.nul(c, name, x, y); for (var i = 0; i < layers.length; i++) layers[i].parent = g; return g; };
    P.card = function (c, name, w, h, x, y, fill, stroke) { return A.rrect(c, name, w, h, 22, fill || C.card, x, y, { stroke: stroke || C.slot, sw: 2 }); };
    P.footage = function (clip) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FootageItem && it.name === clip + ".mp4") return it; }
        var ft = app.project.importFile(new ImportOptions(new File(P.ROOT + "Footage/" + clip + ".mp4"))); ft.parentFolder = A.folder("FOOTAGE"); return ft;
    };
    P.sub = function (name, w, h, dur, bg) { var keep = A.FOLDER; A.FOLDER = "PARTS"; var p = A.comp(name, dur, bg || C.black); A.FOLDER = keep; p.width = w; p.height = h; return p; };
    // host re-cut from the placed A-roll between T0 and T0 + dur (edit seconds); optional window size / scale / position
    P.hostComp = function (name, T0, dur, w, h, sc, px, py) {
        var p = P.sub(name, w || A.W, h || A.H, dur), AR = A.TIMELINE.aroll, t1 = T0 + dur;
        for (var i = 0; i < AR.length; i++) {
            var a = AR[i][1], b = AR[i][2]; if (b <= T0 || a >= t1) continue;
            var L = p.layers.add(P.footage(AR[i][0])); L.audioEnabled = false;
            L.startTime = (a - T0) - AR[i][3]; L.inPoint = Math.max(0, a - T0); L.outPoint = Math.min(dur, b - T0);
            if (sc) { L.property("Scale").setValue([sc, sc]); L.property("Position").setValue([px, py]); }
        }
        return p;
    };
    P.roundMask = function (layer, w, h, r) {
        var m = layer.Masks.addProperty("ADBE Mask Atom"); m.maskMode = MaskMode.ADD;
        var k = 0.5523 * r, s = new Shape();
        s.vertices = [[r, 0], [w - r, 0], [w, r], [w, h - r], [w - r, h], [r, h], [0, h - r], [0, r]];
        s.inTangents = [[-k, 0], [0, 0], [0, -k], [0, 0], [k, 0], [0, 0], [0, k], [0, 0]];
        s.outTangents = [[0, 0], [k, 0], [0, 0], [0, k], [0, 0], [-k, 0], [0, 0], [0, -k]]; s.closed = true;
        m.property("ADBE Mask Shape").setValue(s); return m;
    };
    // soft dark gradient at the bottom so white captions read over the light shirt (not a text shadow)
    P.scrim = function (c) {
        var g = c.layers.addSolid(C.black, "CAPTION_scrim", A.W, A.H, 1, c.duration), m = g.Masks.addProperty("ADBE Mask Atom"), sh = new Shape();
        sh.vertices = [[-200, 840], [A.W + 200, 840], [A.W + 200, A.H + 300], [-200, A.H + 300]]; sh.closed = true;
        m.property("ADBE Mask Shape").setValue(sh); m.property("ADBE Mask Feather").setValue([0, 260]); g.property("Opacity").setValue(50);
        return g;
    };
    // ONE minimal, Apple-like text reveal everywhere: soft fade-up, small rise, slight blur-to-sharp (never tracking / typewriter)
    P.appleIn = function (l, t, n) {
        n = n || 8; var p = l.property("Position"), v = p.value;
        l.property("Opacity").setValue(0); A.anim(l.property("Opacity"), t, n, 0, 100);
        A.anim(p, t, n + 2, [v[0], v[1] + 14], v);
        var b = l.property("Effects").addProperty("ADBE Gaussian Blur 2"); A.anim(b.property("ADBE Gaussian Blur 2-0001"), t, n, 8, 0);
    };
    P.appleOut = function (l, t, n) { A.anim(l.property("Opacity"), t, n || 4, 100, 0, "io"); };
    // red mono caps kicker + red-pen dot; t < 0 = visible from the first frame (no entrance)
    P.kicker = function (c, str, x, y, t) {
        var d = A.circle(c, "K_dot", 20, C.accDeep, x + 10, y - 13), k = A.text(c, "KICKER", str, 38, C.sec, x + 30, y, { font: A.SEMI, track: -15 });
        if (t >= 0) { A.fadeIn(d, t, 5); A.fadeIn(k, t, 6); A.slideUp(k, t, 8, 14); }
        return [d, k];
    };

    // ---- the roadmap: 4 x 2 level cards. Cumulative (user rule from 9 Ways): levels before `focus` sharp, `focus` unblurs at tFocus,
    // turns amber and gets a red-pen circle, later levels keep the name blurred. focus -1 = all blurred. tIn < 0 = cards visible from frame 0.
    P.RM = { cw: 370, ch: 200, g: 24, x0: 184, y0: 320, blur: 26 };
    P.roadmapGrid = function (c, tIn, stepT, focus, tFocus) {
        var RM = P.RM, out = [];
        for (var i = 0; i < 8; i++) {
            var cx = RM.x0 + RM.cw / 2 + (i % 4) * (RM.cw + RM.g), cy = RM.y0 + RM.ch / 2 + Math.floor(i / 4) * (RM.ch + RM.g), t = tIn + i * stepT;
            var pc = P.card(c, "LVL_" + (i + 1) + "_card", RM.cw, RM.ch, cx, cy);
            var num = A.text(c, "LVL_" + (i + 1) + "_num", "LEVEL 0" + (i + 1), 24, C.neg, cx - RM.cw / 2 + 26, cy - RM.ch / 2 + 46, { font: A.BOLD, track: 40 });
            var name = P.LEVELS[i][0], nm = A.text(c, "LVL_" + (i + 1) + "_name", name.length > 14 ? name.replace(/ (\S+)$/, "\r$1") : name, 32, C.ink,
                                              cx - RM.cw / 2 + 26, cy - RM.ch / 2 + 96, { font: A.BOLD, track: -15, leading: 38 });
            var rv = A.text(c, "LVL_" + (i + 1) + "_rev", P.LEVELS[i][1], 24, C.sec, cx - RM.cw / 2 + 26, cy + RM.ch / 2 - 24, { font: A.MED, track: 0 });
            var bl = null;
            if (i >= focus) { bl = nm.property("Effects").addProperty("ADBE Gaussian Blur 2"); bl.property("ADBE Gaussian Blur 2-0001").setValue(RM.blur); }
            var L = [pc, num, nm, rv], g = P.group(c, "LVL_" + (i + 1) + "_grp", cx, cy, L);
            if (tIn >= 0) { for (var k = 0; k < L.length; k++) A.fadeIn(L[k], t, 7); A.anim(g.property("Position"), t, 10, [cx, cy + 36], [cx, cy]); }
            if (i === focus) {
                A.anim(bl.property("ADBE Gaussian Blur 2-0001"), tFocus, 9, RM.blur, 0, "io");
                var fc = pc.property("Contents").property("box").property("Contents").property("ADBE Vector Graphic - Fill").property("Color");
                fc.setValueAtTime(A.snap(tFocus), C.card); A.anim(fc, tFocus, 9, C.card, C.acc, "io");
                A.pen(c, "PEN_lvl" + (i + 1), "circle", cx, cy, RM.cw + 70, RM.ch + 70, tFocus + 0.35);
            }
            out.push({ x: cx, y: cy, g: g });
        }
        return out;
    };

    // ---- staircase: 8 steps rising left to right on a baseline, built one step at a time from tIn
    P.staircase = function (c, tIn, stepT, o) {
        o = o || {}; var base = o.base || 960, x0 = o.x0 || 280, dx = o.dx || 196, bw = o.bw || 156, h0 = o.h0 || 70, dh = o.dh || 76, bars = [];
        var bl = A.rrect(c, "STAIR_base", dx * 7 + bw + 60, 4, 2, C.ink, x0 + dx * 3.5, base + 2); A.fadeIn(bl, Math.max(0.02, tIn - 0.2), 6);
        for (var i = 0; i < 8; i++) {
            var x = x0 + i * dx, h = h0 + i * dh, t = tIn + i * stepT, last = i === 7;
            var b = A.rrect(c, "STEP_" + (i + 1), bw, h, 10, last ? C.deep : C.slot, x, base, { anchor: "B" });
            var lb = A.text(c, "STEP_" + (i + 1) + "_l", "0" + (i + 1), 26, last ? C.white : C.ink, x, base - 22, { font: A.BOLD, just: "C", track: 0 });
            b.property("Scale").setValue([100, 0]); A.anim(b.property("Scale"), t, 9, [100, 0], [100, 100]);
            A.fadeIn(b, t, 4); A.fadeIn(lb, t + 0.12, 6);
            bars.push({ x: x, top: base - h, layer: b });
        }
        return { bars: bars, base: base };
    };
    // price tag: rounded tag + punched hole + label, centred at x, y. Returns the layers (group null first)
    P.priceTag = function (c, name, str, x, y, fill, ink) {
        var w = P.measure(c, str, 34, A.XB, -10) + 84, h = 70;
        var tg = A.rrect(c, name, w, h, 14, fill, x, y, { stroke: C.ink, sw: 3 });
        var hole = A.circle(c, name + "_hole", 14, C.stage, x - w / 2 + 22, y, { stroke: C.ink, sw: 3 });
        var tx = A.text(c, name + "_t", str, 34, ink || C.ink, x + 12, y + 12, { font: A.XB, just: "C", track: -10 });
        var g = P.group(c, name + "_grp", x, y, [tg, hole, tx]);
        return [g, tg, hole, tx];
    };
    P.tagIn = function (c, tag, t) {
        for (var i = 1; i < tag.length; i++) A.fadeIn(tag[i], t, 6);
        A.anim(tag[0].property("Scale"), t, 8, [80, 80], [100, 100]); A.anim(tag[0].property("Rotation"), t, 10, -8, 0);
    };
    // small deal folder icon (tab + body)
    P.folder = function (c, name, x, y, col) {
        var l = A.shape(c, name), g = A.group(l, "tab"), r = g.property("Contents").addProperty("ADBE Vector Shape - Rect");
        r.property("Size").setValue([22, 10]); r.property("Roundness").setValue(3); r.property("Position").setValue([-14, -22]); A.fill(g, col); A.stroke(g, C.ink, 2);
        var g2 = A.group(l, "body"), r2 = g2.property("Contents").addProperty("ADBE Vector Shape - Rect");
        r2.property("Size").setValue([50, 38]); r2.property("Roundness").setValue(5); A.fill(g2, col); A.stroke(g2, C.ink, 2);
        l.property("Position").setValue([x, y]); return l;
    };
    P.pill = function (c, name, str, x, y, fill, ink) {
        var w = P.measure(c, str, 34, A.BOLD, -10) + 70;
        var p = A.rrect(c, name, w, 76, 38, fill, x, y), t = A.text(c, name + "_t", str, 34, ink, x, y + 12, { font: A.BOLD, just: "C", track: -10 });
        return [p, t];
    };
    P.pillIn = function (L, t) { for (var i = 0; i < L.length; i++) { A.fadeIn(L[i], t, 6); A.slideUp(L[i], t, 9, 20); } };
    P.arrow2 = function (c, name, x0, x1, y) {   // two-headed arrow (deal flows both ways)
        var l = A.shape(c, name), g = A.group(l, "line");
        A.path(g, [[x0, y], [x1, y]], false); A.stroke(g, C.ink, 4);
        var h1 = A.group(l, "h1"); A.path(h1, [[x0 + 16, y - 12], [x0, y], [x0 + 16, y + 12]], false); A.stroke(h1, C.ink, 4);
        var h2 = A.group(l, "h2"); A.path(h2, [[x1 - 16, y - 12], [x1, y], [x1 - 16, y + 12]], false); A.stroke(h2, C.ink, 4);
        l.property("Position").setValue([0, 0]); return l;
    };
    P.downArrow = function (c, name, x, y) {
        var l = A.shape(c, name), g = A.group(l, "a");
        A.path(g, [[0, -34], [0, 30]], false); A.stroke(g, C.neg, 7);
        var h = A.group(l, "h"); A.path(h, [[-18, 12], [0, 32], [18, 12]], false); A.stroke(h, C.neg, 7);
        l.property("Position").setValue([x, y]); return l;
    };
    // 76 px mint disc + ink line glyph: eye (looks like), tag (worth), wall (blocker)
    P.miniIcon = function (c, name, kind, x, y) {
        var l = A.shape(c, name), g = A.group(l, kind);   // glyph groups first: shape contents render top-down, the disc goes last (= behind)
        if (kind === "eye") {
            A.path(g, [[-22, 0], [0, -13], [22, 0], [0, 13]], true, [[0, 6], [-12, 0], [0, -6], [12, 0]], [[0, -6], [12, 0], [0, 6], [-12, 0]]); A.stroke(g, C.ink, 4);
            var p = A.group(l, "pupil"); p.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([10, 10]); A.fill(p, C.ink);
        } else if (kind === "tag") {
            A.path(g, [[-20, -14], [8, -14], [22, 0], [8, 14], [-20, 14]], true); A.stroke(g, C.ink, 4);
            var hl = A.group(l, "hole"); var e = hl.property("Contents").addProperty("ADBE Vector Shape - Ellipse"); e.property("Size").setValue([7, 7]); e.property("Position").setValue([8, 0]); A.fill(hl, C.ink);
        } else {
            for (var r = 0; r < 3; r++) {
                var rg = A.group(l, "row" + r), y0 = -15 + r * 12, off = r % 2 ? 6 : 0;
                for (var b = 0; b < 3; b++) { var rc = rg.property("Contents").addProperty("ADBE Vector Shape - Rect"); rc.property("Size").setValue([12, 9]); rc.property("Position").setValue([-14 + b * 14 + off, y0]); }
                A.stroke(rg, C.neg, 2.5);
            }
        }
        var d = A.group(l, "disc");
        d.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([76, 76]); A.fill(d, C.mint);
        l.property("Position").setValue([x, y]); return l;
    };
})(PARTS);
