// build_scenes.jsx  -- scene engine, LIGHT THEME (after the hook, t >= 30 s).   (dark version kept as build_scenes_dark_backup.jsx)
//  mode 'scene'  : full-screen light scene (V10) with the live host portrait (PORTRAIT_MASTER), optional two-colour rectangle wipe in/out
//  mode 'overlay': transparent comp over the A-roll (V6): word-by-word captions (white on the footage), light metric cards, lower thirds
// Globals (optional): SCENES_SPEC (json path), SCENES_ONLY (array of ids), SCENES_SHOTS ({id:[seconds after scene start,...]}), SCENES_SHOTDIR.
// Theme measured from the user's two reference images (1.png metric card, 2.png pills):
//   background #e8e8e8 · kickers black uppercase Inter Regular (34 px, caps) with a fading burgundy hairline under them · big titles burgundy #550411 (Inter SemiBold, tight)
//   items = pills: #2d2d2d fill, white Inter SemiBold, pill height ~1.7 x text size, side padding ~0.6 x text size, active pill burgundy #550411
//   metric card: #e8e8e8, radius 0.2 x title, padding L 0.46 / T 0.41 / B 0.43 / R 1.6 x title size, kicker 0.36 x title (#262626), sub 0.36 x title (#555555), gaps 0.36 / 0.23 x title
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ae/lib.jsx"));
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ae/nofade_lib.jsx"));
(function () {
    var LOG = [], ERR = [];
    var FPS = 25, W = 1920, H = 1080;
    var C = { bg: A1.hex("#e8e8e8"), amb: A1.hex("#f6f6f6"), hair: A1.hex("#c4c4c4"), bur: A1.hex("#550411"), bur2: A1.hex("#8a0a22"), white: [1, 1, 1],
              ink: [0, 0, 0], txt: A1.hex("#141414"), kick: A1.hex("#262626"), sec: A1.hex("#555555"), mut: A1.hex("#9b9b9b"), pill: A1.hex("#2d2d2d"),
              card: A1.hex("#f4f4f4"), edge: A1.hex("#cfcfcf"), lcard: A1.hex("#e8e8e8"), blk: A1.hex("#0b0b0b") };
    var SANS = "Inter-SemiBold", REG = "Inter-Regular", MONO = "Consolas";
    var SPEC_PATH = (typeof SCENES_SPEC !== "undefined") ? SCENES_SPEC : "F:/Adobe PR X Claude/allegory1/_pipeline/data/scenes_final.json";
    var f0 = new File(SPEC_PATH); f0.encoding = "UTF-8"; f0.open("r"); var SPEC = eval("(" + f0.read() + ")"); f0.close();
    var ONLY = (typeof SCENES_ONLY !== "undefined") ? SCENES_ONLY : null;
    var SHOTS = (typeof SCENES_SHOTS !== "undefined") ? SCENES_SHOTS : null;
    var SHOTDIR = (typeof SCENES_SHOTDIR !== "undefined") ? SCENES_SHOTDIR : null;
    var NOFADE = (typeof SCENES_NOFADE !== "undefined") ? SCENES_NOFADE : true;   // client 2026-10-12: no opacity fades in full-screen scenes
    var MASTER = A1.compsNamed("PORTRAIT_MASTER")[0];
    var MC = null;   // scratch comp for text measuring
    var PX = 96, PY = 265, PW = 440, TX = 650;   // portrait slot (440x550, vertically centred) and text column

    // ---------------------------------------------------------------- helpers
    function ease(prop, infl) {
        infl = infl || 70;
        for (var k = 1; k <= prop.numKeys; k++) {
            var dims = (prop.value instanceof Array) ? prop.value.length : 1;
            if (prop.propertyValueType === PropertyValueType.ThreeD_SPATIAL || prop.propertyValueType === PropertyValueType.TwoD_SPATIAL) dims = 1;
            var e = []; for (var i = 0; i < dims; i++) e.push(new KeyframeEase(0, infl));
            try { prop.setTemporalEaseAtKey(k, e, e); } catch (x) {}
        }
    }
    function K(prop, arr, infl) { for (var i = 0; i < arr.length; i++) prop.setValueAtTime(Math.max(0, arr[i][0]), arr[i][1]); if (infl !== 0) ease(prop, infl === undefined ? 70 : infl); return prop; }
    function measure(str, size, track, font) {
        var l = MC.layers.addText(str), st = l.property("Source Text"), d = st.value;
        d.font = font || SANS; d.fontSize = size; d.tracking = (track === undefined ? -30 : track); d.applyFill = true; st.setValue(d);
        var w = l.sourceRectAtTime(0, false).width; l.remove(); return w;
    }
    function wrap(str, size, maxW, track) {
        var words = str.split(" "), lines = [], cur = "";
        for (var i = 0; i < words.length; i++) {
            var t = cur ? cur + " " + words[i] : words[i];
            if (cur && measure(t, size, track) > maxW) { lines.push(cur); cur = words[i]; } else cur = t;
        }
        if (cur) lines.push(cur); return lines;
    }
    var ACR = { ICP: 1, CTA: 1, VSL: 1, TAM: 1, MQLs: 1, MQL: 1, YT: 1, TOFU: 1, MOFU: 1, BOFU: 1 };
    function sent(s) {   // "THREE LEVELS OF PROOF" -> "Three levels of proof" (keeps acronyms)
        if (s !== s.toUpperCase()) return s;
        var w = s.split(" "), o = [];
        for (var i = 0; i < w.length; i++) { var u = w[i], l = u.toLowerCase(); o.push(ACR[u] ? u : (i === 0 ? l.charAt(0).toUpperCase() + l.substring(1) : l)); }
        return o.join(" ");
    }
    function text(c, name, str, size, color, x, y, o) {
        o = o || {};
        var l = c.layers.addText(str); l.name = name;
        var st = l.property("Source Text"), d = st.value;
        d.font = o.font || SANS; d.fontSize = size; d.fillColor = color; d.applyFill = true; d.applyStroke = false; d.tracking = (o.track === undefined ? -30 : o.track);
        d.justification = o.just === "C" ? ParagraphJustification.CENTER_JUSTIFY : (o.just === "R" ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.LEFT_JUSTIFY);
        if (o.leading) { try { d.autoLeading = false; d.leading = o.leading; } catch (e1) {} }
        st.setValue(d);
        l.property("Position").setValue([x, y]); return l;
    }
    function tw(l) { return l.sourceRectAtTime(0, false).width; }
    function roundedShape(w, h, r) {
        var k = 0.5523 * r, s = new Shape();
        s.vertices = [[r, 0], [w - r, 0], [w, r], [w, h - r], [w - r, h], [r, h], [0, h - r], [0, r]];
        s.inTangents = [[-k, 0], [0, 0], [0, -k], [0, 0], [k, 0], [0, 0], [0, k], [0, 0]];
        s.outTangents = [[0, 0], [k, 0], [0, 0], [0, k], [0, 0], [-k, 0], [0, 0], [0, -k]];
        s.closed = true; return s;
    }
    function rrect(c, name, w, h, r, fill, x, y, o) {   // centred on x,y
        o = o || {};
        var l = c.layers.addShape(); l.name = name;
        var g = l.property("Contents").addProperty("ADBE Vector Group");
        var rc = g.property("Contents").addProperty("ADBE Vector Shape - Rect"); rc.property("Size").setValue([w, h]); rc.property("Roundness").setValue(r);
        if (o.stroke) { var st = g.property("Contents").addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(o.stroke); st.property("Stroke Width").setValue(o.sw || 2); }
        if (fill) { var fl = g.property("Contents").addProperty("ADBE Vector Graphic - Fill"); fl.property("Color").setValue(fill); }
        l.property("Position").setValue([x, y]); if (o.opa !== undefined) l.property("Opacity").setValue(o.opa);
        return l;
    }
    function circle(c, name, d, fill, x, y, o) {
        o = o || {};
        var l = c.layers.addShape(); l.name = name;
        var g = l.property("Contents").addProperty("ADBE Vector Group");
        g.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([d, d]);
        if (o.stroke) { var st = g.property("Contents").addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(o.stroke); st.property("Stroke Width").setValue(o.sw || 3); }
        if (fill) { var fl = g.property("Contents").addProperty("ADBE Vector Graphic - Fill"); fl.property("Color").setValue(fill); }
        l.property("Position").setValue([x, y]); if (o.opa !== undefined) l.property("Opacity").setValue(o.opa);
        return l;
    }
    function poly(c, name, pts, color, wdt, o) {   // open polyline (comp coordinates), optional dotted style; returns {l, trim}
        o = o || {};
        var l = c.layers.addShape(); l.name = name; l.property("Position").setValue([0, 0]);
        var g = l.property("Contents").addProperty("ADBE Vector Group"); var p = g.property("Contents").addProperty("ADBE Vector Shape - Group");
        var s = new Shape(); s.vertices = pts; s.closed = false; p.property("Path").setValue(s);
        var st = g.property("Contents").addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(color); st.property("Stroke Width").setValue(wdt); st.property("Line Cap").setValue(2);
        if (o.dots) { try { var dp = st.property("Dashes"); dp.addProperty("ADBE Vector Stroke Dash 1").setValue(0.1); dp.addProperty("ADBE Vector Stroke Gap 1").setValue(o.dots); } catch (e1) {} }
        var tp = g.property("Contents").addProperty("ADBE Vector Filter - Trim");
        if (o.opa !== undefined) l.property("Opacity").setValue(o.opa);
        return { l: l, trim: tp };
    }
    function glow(c, name, w, h, color, x, y, feather, opa) {   // soft glow = solid + feathered rounded mask (Gaussian Blur does not survive Dynamic Link on shapes)
        var s = c.layers.addSolid(color, name, Math.round(w + feather * 2), Math.round(h + feather * 2), 1, c.duration);
        var m = s.Masks.addProperty("ADBE Mask Atom"); m.maskMode = MaskMode.ADD;
        var x0 = feather, y0 = feather, x1 = feather + w, y1 = feather + h, r = Math.min(w, h) * 0.5, sh = new Shape();
        var k = 0.5523 * r;
        sh.vertices = [[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]];
        sh.inTangents = [[-k, 0], [0, 0], [0, -k], [0, 0], [k, 0], [0, 0], [0, k], [0, 0]]; sh.outTangents = [[0, 0], [k, 0], [0, 0], [0, k], [0, 0], [-k, 0], [0, 0], [0, -k]]; sh.closed = true;
        m.property("ADBE Mask Shape").setValue(sh); m.property("ADBE Mask Feather").setValue([feather, feather]);
        s.property("Position").setValue([x, y]); s.property("Opacity").setValue(opa === undefined ? 100 : opa);
        return s;
    }
    function hairline(c, name, w, cx, cy, color) {   // reference 2.png: thin burgundy rule that fades out towards both ends (solid + horizontally feathered rect mask)
        var h = 5, f = Math.round(w * 0.34), s = c.layers.addSolid(color || C.bur, name, Math.round(w), h, 1, c.duration);
        var m = s.Masks.addProperty("ADBE Mask Atom"); m.maskMode = MaskMode.ADD;
        var sh = new Shape(); sh.vertices = [[f / 2, 0], [w - f / 2, 0], [w - f / 2, h], [f / 2, h]]; sh.closed = true;
        m.property("ADBE Mask Shape").setValue(sh); m.property("ADBE Mask Feather").setValue([f, 0]);
        s.property("Position").setValue([cx, cy]); return s;
    }
    function shadow(l, dist, soft, opa) {
        var e = l.property("Effects").addProperty("ADBE Drop Shadow");
        e.property("Shadow Color").setValue([0, 0, 0]); e.property("Opacity").setValue(opa * 2.55); e.property("Direction").setValue(180); e.property("Distance").setValue(dist); e.property("Softness").setValue(soft);
    }

    // ---------------------------------------------------------------- scene context
    function newComp(id, dur, scene) {
        var name = "SC_" + id, old = A1.compsNamed(name), c;
        if (old.length) { c = old[0]; for (var i = 1; i < old.length; i++) old[i].remove(); while (c.numLayers > 0) c.layer(1).remove(); c.duration = dur; }
        else c = app.project.items.addComp(name, W, H, 1, dur, FPS);
        c.bgColor = scene ? C.bg : [0, 0, 0]; return c;
    }
    function Ctx(sp) {
        var scene = (sp.mode === "scene"), wipe = !!(scene && sp.wipe);
        this.sp = sp; this.scene = scene; this.wipe = wipe;
        this.pre = scene ? (wipe ? 0.31 : 0.04) : 0.05; this.post = scene ? (wipe ? 0.31 : 0.06) : 0.10;
        this.cT0 = Math.round((sp.t0 - this.pre) * FPS) / FPS;                         // comp start sits exactly on a timeline frame
        this.D = Math.ceil((sp.t1 + this.post - this.cT0) * FPS) / FPS;
        this.t0 = sp.t0 - this.cT0; this.t1 = sp.t1 - this.cT0;
        this.B = []; for (var i = 0; i < sp.beats.length; i++) this.B.push(Math.max(this.t0 + 0.05, sp.beats[i] - this.cT0));
        this.CL = []; this.c = newComp(sp.id, this.D, scene);
    }
    function show(x, l, t, o) {   // fade + rise (+ optional pop); registers the layer for the scene-out fade
        o = o || {}; var d = o.d || 0.32, dy = (o.dy === undefined ? 20 : o.dy);
        K(l.property("Opacity"), [[t - 0.001, 0], [t + d * 0.65, o.opa === undefined ? 100 : o.opa]], 60);
        var p = l.property("Position").value; if (dy) K(l.property("Position"), [[t - 0.001, [p[0], p[1] + dy]], [t + d, [p[0], p[1]]]], 80);
        if (o.pop) K(l.property("Scale"), [[t - 0.001, [90, 90]], [t + d * 0.75, [103, 103]], [t + d * 1.25, [100, 100]]], 70);
        x.CL.push(l); return l;
    }
    function rise(l, t, dy) { var p = l.property("Position").value; K(l.property("Position"), [[t - 0.001, [p[0], p[1] + dy]], [t + 0.32, [p[0], p[1]]]], 80); }
    function bgOn(x) {
        var bg = x.c.layers.addSolid(C.bg, "CARD_BG", W, H, 1, x.D);
        var am = glow(x.c, "FX_Ambient", 1300, 760, C.amb, 1180, 540, 380, 78);
        if (x.wipe) { K(bg.property("Opacity"), [[0, 0], [x.t0 - 0.02, 0], [x.t0 - 0.01, 100]], 0); K(am.property("Opacity"), [[0, 0], [x.t0 - 0.02, 0], [x.t0 - 0.01, 78]], 0); }
        x.CL.push(bg, am);
    }
    function kicker(x, name, str, px, py, t, o) {   // reference 2.png: black uppercase Inter Regular, then a fading burgundy hairline
        o = o || {};
        var k = text(x.c, name, str, 34, C.ink, px, py, { font: REG, track: -10, just: o.just });
        show(x, k, t, { dy: 10 });
        if (!o.noHair) { var hw = o.hw || 1100, hx = (o.just === "C") ? px : px + hw / 2; var hl = hairline(x.c, name + "_Hair", hw, hx, py + 26); show(x, hl, t + 0.08, { dy: 0 }); }
        return k;
    }
    function portrait(x, px, py, pw, tIn, o) {
        o = o || {}; var s = pw / 400, ph = pw * 1.25, cx = px + pw / 2, cy = py + ph / 2;
        var p = x.c.layers.add(MASTER); p.name = "PORTRAIT"; p.startTime = -x.cT0; try { p.audioEnabled = false; } catch (e0) {}
        p.property("Anchor Point").setValue([200, 250]); p.property("Position").setValue([cx, cy]); p.property("Scale").setValue([s * 100, s * 100]);
        var mk = p.Masks.addProperty("ADBE Mask Atom"); mk.property("ADBE Mask Shape").setValue(roundedShape(400, 500, 30));
        shadow(p, 16, 54, 30);
        K(p.property("Opacity"), [[tIn, 0], [tIn + 0.28, 100]], 60);
        K(p.property("Scale"), [[tIn, [s * 93, s * 93]], [tIn + 0.42, [s * 100, s * 100]], [Math.max(tIn + 0.5, x.D), [s * 102.5, s * 102.5]]], 60);
        var b = rrect(x.c, "FX_PortBorder", pw, ph, 30 * s, null, cx, cy, { stroke: [0, 0, 0], sw: 1.5, opa: 0 }); K(b.property("Opacity"), [[tIn, 0], [tIn + 0.3, 14]], 60);
        x.CL.push(p, b);
    }
    function sweep(x, coverT) {   // two-colour rectangle wipe whose full-cover moment is coverT (comp time)
        var ts = coverT - 0.31;
        var blk = rrect(x.c, "FX_WipeBlack", 2200, 1080, 0, C.blk, -1100, 540); K(blk.property("Position"), [[ts, [-1100, 540]], [ts + 0.52, [3020, 540]]], 0);
        var bur = rrect(x.c, "FX_WipeBurgundy", 2200, 1080, 0, C.bur, -1100, 540); K(bur.property("Position"), [[ts + 0.10, [-1100, 540]], [ts + 0.62, [3020, 540]]], 0);
    }
    function finish(x) {   // scene-out: everything fades (wipe: cut at the cover moment), then wipes on top
        var dur = x.wipe ? 0.03 : (x.scene ? 0.16 : 0.2), tOut = x.t1;
        for (var i = 0; i < x.CL.length; i++) {
            var p = x.CL[i].property("Opacity"), tv = Math.max(0.01, tOut - dur - 0.001);
            var v = (p.numKeys > 0) ? p.valueAtTime(tv, false) : p.value;
            p.setValueAtTime(tv, v); p.setValueAtTime(Math.min(x.D, tOut), 0);
        }
        if (x.wipe) { sweep(x, x.t0); sweep(x, x.t1); }
    }
    // pill that turns burgundy while its item is the active one: dark pill + burgundy twin (opacity keyed) + white text on top
    function pillItem(x, label, size, px, cy, ph, padX, bi, ta, tn, o) {
        o = o || {}; var c = x.c;
        var wh = text(c, "TXT_" + (o.name || "Item"), label, size, C.white, px + padX + (o.numW || 0), cy + size * 0.364, { track: -38 });
        var pw = padX + (o.numW || 0) + tw(wh) + padX;
        var pd = rrect(c, "CARD_Pill_" + (o.name || ""), pw, ph, ph / 2, C.pill, px + pw / 2, cy);
        wh.moveToBeginning();
        show(x, pd, bi, { dy: 14 }); show(x, wh, bi, { dy: 14 });
        if (o.noOn) return { pw: pw, text: wh, dark: pd, on: null };
        var pb = rrect(c, "CARD_PillOn_" + (o.name || ""), pw, ph, ph / 2, C.bur, px + pw / 2, cy, { stroke: C.bur2, sw: 2 });
        pb.moveBefore(pd); wh.moveToBeginning();
        var wk = [[ta - 0.001, 0], [ta + 0.14, 100]];
        if (tn !== null && tn !== undefined) wk.push([tn - 0.001, 100], [tn + 0.12, 0]);
        K(pb.property("Opacity"), wk, 0); rise(pb, bi, 14); x.CL.push(pb);
        return { pw: pw, text: wh, dark: pd, on: pb };
    }

    // ---------------------------------------------------------------- scene templates
    var T = {};
    // list of pills (reference 2.png) under a burgundy title + fading hairline; the active item turns burgundy
    T.LIST = function (x, sp) {
        var c = x.c, B = x.B, items = (sp.items && sp.items.length) ? sp.items : sp.rows, n = items.length, tags = sp.tags, numbered = !!(sp.tags || sp.num === true), i;
        bgOn(x); portrait(x, PX, PY, PW, x.t0 + 0.08);
        var TS = 104, tl = wrap(sent(sp.title), TS, 1160, -50), tx = TX;
        var size = n <= 3 ? 70 : (n === 4 ? 64 : 56), ph, pitch, padX, numW, availW;
        function geom() { ph = Math.round(size * 1.85); pitch = ph + 14; padX = Math.round(size * 0.62); numW = numbered ? Math.round(measure("0.", size - 8, -20) + 30) : 0; availW = 1830 - tx - (tags ? 260 : 0) - 2 * padX - numW; }
        geom();
        while (size > 40) { var mw0 = 0; for (i = 0; i < n; i++) mw0 = Math.max(mw0, measure(items[i], size, -38)); if (mw0 <= availW) break; size -= 4; geom(); }
        var titleH = (tl.length - 1) * 112, block = TS * 0.74 + titleH + 46 + 5 + 40 + (n - 1) * pitch + ph, top = 540 - block / 2;
        var ty = top + TS * 0.74, hy = ty + titleH + 46, y0 = hy + 40 + ph / 2;
        for (i = 0; i < tl.length; i++) show(x, text(c, "TXT_Title" + i, tl[i], TS, C.bur, tx, ty + i * 112, { track: -50 }), x.t0 + 0.12 + i * 0.06);
        show(x, hairline(c, "FX_Hair", 1120, tx + 560, hy), x.t0 + 0.24, { dy: 0 });
        for (i = 0; i < n; i++) {
            var cy = y0 + i * pitch, by = cy + size * 0.364;
            var ta = B[i] || (B[i - 1] + 0.6), bi = Math.max(x.t0 + 0.12, ta - 0.3), tn = (i < n - 1) ? (B[i + 1] || ta + 0.6) : null;
            var r = pillItem(x, items[i], size, tx, cy, ph, padX, bi, ta, tn, { name: "Item" + i, numW: numW });
            if (numbered) { var nm = text(c, "TXT_Num" + i, (i + 1) + ".", size - 8, C.white, tx + padX, by, { track: -20 }); nm.moveToBeginning(); show(x, nm, bi, { dy: 14, opa: 60 }); }
            if (tags && tags[i]) show(x, text(c, "TXT_Tag" + i, tags[i], 30, C.sec, 1824, by - 6, { font: REG, track: 100, just: "R" }), bi + 0.1, { dy: 10 });
        }
    };
    // two columns "A -> B" (B is a pill)
    T.MAP3 = function (x, sp) {
        var c = x.c, B = x.B, rows = sp.rows, n = rows.length, i;
        bgOn(x); portrait(x, PX, PY, PW, x.t0 + 0.08);
        var tx = TX, size = n <= 2 ? 88 : 76, padX = Math.round(size * 0.55);
        while (size > 48) { var ml = 0, mr = 0; for (i = 0; i < n; i++) { ml = Math.max(ml, measure(rows[i][0], size, -40)); mr = Math.max(mr, measure(rows[i][1], size, -40)); } padX = Math.round(size * 0.55); if (TX + ml + 46 + 150 + mr + 2 * padX <= 1850) break; size -= 4; }
        padX = Math.round(size * 0.55);
        var ph = Math.round(size * 1.75), pitch = n === 1 ? 0 : (n === 2 ? 220 : 186), blockH = (n - 1) * pitch + ph, cy0 = 540 - blockH / 2 + ph / 2 + 36, maxL = 0, L = [];
        kicker(x, "TXT_Kicker", sp.title, tx, cy0 - ph / 2 - 62, x.t0 + 0.12);
        for (i = 0; i < n; i++) { L.push(text(c, "TXT_From" + i, rows[i][0], size, C.txt, tx, cy0 + i * pitch + size * 0.364, { track: -40 })); maxL = Math.max(maxL, tw(L[i])); }
        var ax = tx + maxL + 46, rx = ax + 150;
        for (i = 0; i < n; i++) {
            var cy = cy0 + i * pitch, bi = Math.max(x.t0 + 0.12, (B[i] || x.t0 + 0.4 + i) - 0.35), ta = B[i] || bi + 0.35;
            show(x, L[i], bi);
            var ar = poly(c, "FX_Arrow" + i, [[ax, cy], [ax + 104, cy]], C.sec, 5, {}); K(ar.trim.property("End"), [[bi + 0.12, 0], [bi + 0.5, 100]], 80); show(x, ar.l, bi + 0.1, { dy: 0 });
            var hd = poly(c, "FX_Head" + i, [[ax + 84, cy - 18], [ax + 106, cy], [ax + 84, cy + 18]], C.sec, 5, {}); show(x, hd.l, bi + 0.4, { dy: 0 });
            var tn = (i < n - 1) ? (B[i + 1] || ta + 1) : null;
            pillItem(x, rows[i][1], size, rx, cy, ph, padX, bi + 0.3, ta, tn, { name: "To" + i });
        }
    };
    // nodes on a dotted path with a travelling dot
    T.FLOW = function (x, sp) {
        var c = x.c, B = x.B, items = sp.items, n = items.length, i;
        bgOn(x); portrait(x, PX, PY, PW, x.t0 + 0.08);
        var tx = TX, tl = wrap(sent(sp.title), 96, 1170, -48);
        for (i = 0; i < tl.length; i++) show(x, text(c, "TXT_Title" + i, tl[i], 96, C.bur, tx, 400 + i * 104, { track: -48 }), x.t0 + 0.12 + i * 0.06);
        show(x, hairline(c, "FX_Hair", 1100, tx + 550, 400 + (tl.length - 1) * 104 + 46), x.t0 + 0.24, { dy: 0 });
        var x0 = 720, x1 = 1740, py = 650, step = (x1 - x0) / (n - 1), xs = [];
        for (i = 0; i < n; i++) xs.push(x0 + i * step);
        var path = poly(c, "FX_Path", [[x0, py], [x1, py]], C.hair, 6, { dots: 16 }); show(x, path.l, x.t0 + 0.2, { dy: 0, opa: 100 });
        var prog = poly(c, "FX_PathProgress", [[x0, py], [x1, py]], C.bur, 6, { dots: 16 });
        var tk = [[B[0] - 0.4, 0]]; for (i = 0; i < n; i++) tk.push([B[i], i / (n - 1) * 100]); K(prog.trim.property("End"), tk, 70); x.CL.push(prog.l);
        var dot = circle(c, "FX_Traveller", 38, C.pill, xs[0], py); var dpk = [[B[0] - 0.4, [xs[0], py]]];
        for (i = 0; i < n; i++) dpk.push([B[i], [xs[i], py]]);
        K(dot.property("Position"), dpk, 70); K(dot.property("Opacity"), [[B[0] - 0.42, 0], [B[0] - 0.3, 100]], 0); x.CL.push(dot);
        var dg = glow(c, "FX_TravellerGlow", 80, 80, C.bur2, xs[0], py, 40, 55); K(dg.property("Position"), dpk, 70); K(dg.property("Opacity"), [[B[0] - 0.42, 0], [B[0] - 0.3, 55]], 0); x.CL.push(dg);
        var maxW = step - 28;
        for (i = 0; i < n; i++) {
            var ring = circle(c, "FX_Node" + i, 54, C.bg, xs[i], py, { stroke: C.pill, sw: 4 }); show(x, ring, Math.max(x.t0 + 0.2, B[i] - 0.4), { dy: 0, pop: true });
            var fill = circle(c, "FX_NodeOn" + i, 38, C.bur, xs[i], py, { stroke: C.bur2, sw: 4 }); K(fill.property("Scale"), [[B[i] - 0.001, [20, 20]], [B[i] + 0.2, [118, 118]], [B[i] + 0.36, [100, 100]]], 70); K(fill.property("Opacity"), [[B[i] - 0.001, 0], [B[i] + 0.06, 100]], 0); x.CL.push(fill);
            var lines = wrap(items[i], 50, maxW, -38), ly = py + 112;
            for (var k = 0; k < lines.length; k++) {
                var tg = text(c, "TXT_Node" + i + "_" + k, lines[k], 50, C.mut, xs[i], ly + k * 58, { just: "C", track: -38 });
                var tw2 = text(c, "TXT_Node" + i + "_" + k + "w", lines[k], 50, C.txt, xs[i], ly + k * 58, { just: "C", track: -38 });
                var bi = Math.max(x.t0 + 0.15, B[i] - 0.3); show(x, tg, bi, { dy: 14 });
                K(tw2.property("Opacity"), [[B[i] - 0.001, 0], [B[i] + 0.14, 100]], 0); x.CL.push(tw2);
            }
        }
    };
    T.SPLIT = function (x, sp) {
        var c = x.c, B = x.B, segs = sp.segs, n = segs.length, i;
        bgOn(x); portrait(x, PX, PY, PW, x.t0 + 0.08);
        var X0 = 680, TOT = 1140, cx = X0, prevR = -1e9;
        if (sp.title) kicker(x, "TXT_Kicker", sp.title, X0, 380, x.t0 + 0.12);
        var tot = 0; for (i = 0; i < n; i++) tot += segs[i][0];
        for (i = 0; i < n; i++) {
            var w = TOT * segs[i][0] / tot, bi = B[i] || x.t0 + 0.5 + i, ptxt = segs[i][0] + "%", pwid = measure(ptxt, 200, -60), lwid = measure(segs[i][1], 30, 100, REG);
            var seg = rrect(c, "CARD_Seg" + i, w - 8, 76, 38, i === 0 ? C.bur : (i === 1 ? C.pill : C.mut), cx + w / 2, 690, i === 0 ? { stroke: C.bur2, sw: 2 } : {});
            seg.property("Anchor Point").setValue([-(w - 8) / 2, 0]); seg.property("Position").setValue([cx + 4, 690]);
            K(seg.property("Scale"), [[bi - 0.001, [0, 100]], [bi + 0.55, [100, 100]]], 80); K(seg.property("Opacity"), [[bi - 0.001, 0], [bi + 0.05, 100]], 0); x.CL.push(seg);
            var lx = Math.max(cx + 6, prevR + 56);
            var big = text(c, "TXT_Pct" + i, ptxt, 200, i === 0 ? C.bur : C.txt, lx, 600, { track: -60 }); show(x, big, bi + 0.12, { dy: 24, pop: true });
            var lb = text(c, "TXT_Label" + i, segs[i][1], 30, C.sec, lx + 6, 790, { font: REG, track: 100 }); show(x, lb, bi + 0.3, { dy: 10 });
            prevR = lx + Math.max(pwid, lwid); cx += w;
        }
    };
    T.GRID = function (x, sp) {
        var c = x.c, B = x.B, n = sp.n || 10, lit = sp.lit || [], isLit = {}, i, r, k;
        for (i = 0; i < lit.length; i++) isLit[lit[i]] = true;
        bgOn(x); portrait(x, PX, PY, PW, x.t0 + 0.08);
        var gx = 740, gy = 290, pitch = 62;
        kicker(x, "TXT_Kicker", sp.title || "100 VIDEOS", gx + 6, 276, x.t0 + 0.12, { hw: 760 });
        for (r = 0; r < n; r++) for (k = 0; k < n; k++) {
            var idx = r * n + k, px = gx + 10 + k * pitch, py = gy + 56 + r * pitch, on = isLit[idx], ti = B[0] + r * 0.06;
            var d = circle(c, "FX_Dot" + idx, 26, C.pill, px, py);
            K(d.property("Opacity"), [[ti - 0.001, 0], [ti + 0.18, 70], [B[1] - 0.001, 70], [B[1] + 0.3, on ? 100 : 14]], 0); x.CL.push(d);
            if (on) {
                var o2 = circle(c, "FX_DotOn" + idx, 26, C.bur, px, py, { stroke: C.bur2, sw: 3 });
                K(o2.property("Opacity"), [[B[1] - 0.001, 0], [B[1] + 0.12, 100]], 0); K(o2.property("Scale"), [[B[1] - 0.001, [100, 100]], [B[1] + 0.22, [190, 190]], [B[1] + 0.5, [140, 140]], [(B[2] || B[1] + 2) - 0.001, [140, 140]], [(B[2] || B[1] + 2) + 0.16, [175, 175]], [(B[2] || B[1] + 2) + 0.36, [140, 140]]], 70);
                x.CL.push(o2);
            }
        }
        if (sp.note) show(x, text(c, "TXT_Note", sp.note, 62, C.bur, gx + 10 + (n - 1) * pitch + 84, gy + 56 + (n * pitch) / 2, { track: -45 }), B[1] + 0.3, { dy: 16 });
    };
    T.TIMELINE = function (x, sp) {
        var c = x.c, B = x.B, marks = sp.marks, i, X0 = 720, WB = 1040, y = 640;
        bgOn(x); portrait(x, PX, PY, PW, x.t0 + 0.08);
        kicker(x, "TXT_Kicker", sp.title || "", X0, 420, x.t0 + 0.12);
        var base = rrect(c, "FX_TrackBase", WB, 16, 8, C.hair, X0 + WB / 2, y); show(x, base, x.t0 + 0.15, { dy: 0 });
        var fill = rrect(c, "FX_TrackFill", WB, 16, 8, C.pill, X0 + WB / 2, y); fill.property("Anchor Point").setValue([-WB / 2, 0]); fill.property("Position").setValue([X0, y]);
        K(fill.property("Scale"), [[x.t0 + 0.2, [0, 100]], [B[B.length - 1] + 0.1, [100, 100]]], 30); K(fill.property("Opacity"), [[x.t0 + 0.19, 0], [x.t0 + 0.25, 80]], 0); x.CL.push(fill);
        for (i = 0; i < marks.length; i++) {
            var mx = X0 + WB * marks[i][0], bi = B[i] || x.t0 + 1 + i;
            var pin = rrect(c, "FX_Pin" + i, 10, 76, 5, C.bur, mx, y); show(x, pin, bi, { dy: 0, pop: true });
            var lb = text(c, "TXT_Mark" + i, marks[i][1], 88, C.bur, Math.min(mx - 26, X0 + WB - 300), y - 80, { track: -50 }); show(x, lb, bi + 0.08, { dy: 18 });
        }
    };
    T.FILTER = function (x, sp) {
        var c = x.c, B = x.B, items = sp.items, n = items.length, i;
        bgOn(x); portrait(x, PX, PY, PW, x.t0 + 0.08);
        var tx = TX; show(x, text(c, "TXT_Title", sent(sp.title), 104, C.bur, tx, 400, { track: -50 }), x.t0 + 0.12);
        show(x, hairline(c, "FX_Hair", 1000, tx + 500, 446), x.t0 + 0.24, { dy: 0 });
        var gx = 1480, gate = rrect(c, "CARD_Gate", 18, 480, 9, C.bur, gx, 700, { stroke: C.bur2, sw: 2 }); show(x, gate, x.t0 + 0.3, { dy: 0 });
        var gl = glow(c, "FX_GateGlow", 44, 500, C.bur2, gx, 700, 80, 38); show(x, gl, x.t0 + 0.3, { dy: 0, opa: 38 });
        for (var j = 0; j < 5; j++) {   // idea packets flow into the gate
            var pk = circle(c, "FX_Packet" + j, 22, C.pill, tx - 10, 560 + j * 56), t0 = B[0] + j * 0.12;
            K(pk.property("Position"), [[t0, [tx - 10, 560 + j * 56]], [t0 + 1.2, [gx - 40, 700 + (j - 2) * 24]]], 70); K(pk.property("Opacity"), [[t0 - 0.001, 0], [t0 + 0.2, 100], [t0 + 1.15, 100], [t0 + 1.3, 0]], 0); x.CL.push(pk);
        }
        for (i = 0; i < n; i++) {
            var by = 600 + i * 150, bi = B[i + 1] || B[0] + 2 + i * 0.7;
            var pw = 600, pill = rrect(c, "CARD_Slot" + i, pw, 116, 58, C.pill, tx + pw / 2 + 10, by - 28);
            var on = rrect(c, "CARD_SlotOn" + i, pw, 116, 58, C.bur, tx + pw / 2 + 10, by - 28, { stroke: C.bur2, sw: 2 });
            var tt = text(c, "TXT_Slot" + i, items[i], 68, C.white, tx + 50, by, { track: -42 });
            show(x, pill, Math.max(x.t0 + 0.3, bi - 0.5), { dy: 20 }); show(x, tt, Math.max(x.t0 + 0.3, bi - 0.5), { dy: 20 });
            K(on.property("Opacity"), [[bi - 0.001, 0], [bi + 0.14, 100]], 0); x.CL.push(on); on.moveAfter(pill); tt.moveBefore(pill);
        }
    };
    T.CHART = function (x, sp) {
        var c = x.c, B = x.B;
        bgOn(x); portrait(x, PX, PY, PW, x.t0 + 0.08);
        var cx0 = 680, cy0 = 280, cw = 1140, ch = 640;
        var card = rrect(c, "CARD_Chart", cw, ch, 28, C.card, cx0 + cw / 2, cy0 + ch / 2, { stroke: C.edge, sw: 2 }); shadow(card, 14, 40, 16); show(x, card, x.t0 + 0.15, { dy: 18 });
        var bl = poly(c, "FX_Base", [[cx0 + 70, cy0 + ch - 90], [cx0 + cw - 70, cy0 + ch - 90]], C.hair, 3, {}); K(bl.trim.property("End"), [[x.t0 + 0.3, 0], [x.t0 + 0.8, 100]], 80); x.CL.push(bl.l);
        var up = poly(c, "FX_LineUp", [[cx0 + 90, cy0 + ch - 110], [cx0 + 340, cy0 + ch - 190], [cx0 + 620, cy0 + ch - 330], [cx0 + 880, cy0 + ch - 440], [cx0 + cw - 90, cy0 + 120]], C.pill, 9, {}); K(up.trim.property("End"), [[B[0] - 0.3, 0], [B[0] + 0.8, 100]], 85); x.CL.push(up.l);
        var fl = poly(c, "FX_LineFlat", [[cx0 + 90, cy0 + ch - 100], [cx0 + cw - 90, cy0 + ch - 102]], C.bur, 9, {}); K(fl.trim.property("End"), [[(B[1] || B[0] + 1) - 0.1, 0], [(B[1] || B[0] + 1) + 1.0, 100]], 70); x.CL.push(fl.l);
        show(x, text(c, "TXT_Up", sp.up || "VIEWS", 34, C.ink, cx0 + cw - 280, cy0 + 100, { font: REG, track: -10 }), B[0] + 0.5, { dy: 10 });
        show(x, text(c, "TXT_Flat", sp.flat || "SALES", 34, C.sec, cx0 + cw - 280, cy0 + ch - 130, { font: REG, track: -10 }), (B[1] || B[0] + 1) + 0.5, { dy: 10 });
    };
    T.COUNTER = function (x, sp) {
        var c = x.c, B = x.B;
        bgOn(x); portrait(x, PX, PY, PW, x.t0 + 0.08);
        var tx = TX, big = text(c, "TXT_Counter", "$0", 250, C.bur, tx, 640, { track: -70 });
        big.property("Source Text").expression = "var t0=" + B[0].toFixed(3) + ", t1=" + ((B[1] || B[0] + 1) + 0.3).toFixed(3) + "; var p=(time<t0)?0:(time>t1)?1:(time-t0)/(t1-t0); p=1-Math.pow(1-p,3); var v=Math.round(" + (sp.value || 100000) + "*p); '$'+String(v).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',');";
        K(big.property("Opacity"), [[B[0] - 0.01, 0], [B[0] + 0.05, 100]], 0); x.CL.push(big);
        show(x, text(c, "TXT_PerMonth", sp.title || "PER MONTH", 38, C.ink, tx + 8, 740, { font: REG, track: 60 }), (B[1] || B[0] + 1) + 0.3, { dy: 12 });
        if (sp.sub) show(x, text(c, "TXT_Sub", sp.sub, 32, C.sec, tx + 8, 820, { font: REG, track: 60 }), (B[2] || B[0] + 3), { dy: 12 });
    };
    // step opener: numeral + title on a curve with the current orb (reference "#1 Win the client"), 6-dot rail, no portrait
    T.STEP = function (x, sp) {
        var c = x.c, N = sp.num, i;
        bgOn(x);
        var curveY = function (px) { return 930 + 48 * Math.sin((px - 160) / 330 * 1.25); };
        var pts = []; for (var u = -200; u <= 2120; u += 40) pts.push([u, curveY(u)]);
        var cur = poly(c, "FX_Curve", pts, C.mut, 4, { opa: 80 }); K(cur.trim.property("End"), [[x.t0 + 0.05, 0], [x.t0 + 0.9, 100]], 70); x.CL.push(cur.l);
        for (i = 0; i < 6; i++) {
            var px = 220 + i * 296, py = curveY(px), on = (i === N - 1);
            var d = circle(c, "FX_Rail" + i, on ? 34 : 24, on ? C.bur : C.mut, px, py, on ? { stroke: C.bur2, sw: 3 } : { opa: 0 });
            if (!on) K(d.property("Opacity"), [[x.t0 + 0.2 + i * 0.06, 0], [x.t0 + 0.45 + i * 0.06, 70]], 60); else { K(d.property("Opacity"), [[x.t0 + 0.2 + i * 0.06, 0], [x.t0 + 0.4 + i * 0.06, 100]], 60); K(d.property("Scale"), [[x.t0 + 0.3, [100, 100]], [x.t0 + 0.8, [230, 230]], [x.t0 + 1.1, [200, 200]]], 70); }
            x.CL.push(d);
            if (on) { var gg = glow(c, "FX_OrbGlow", 90, 90, C.bur2, px, py, 80, 0); K(gg.property("Opacity"), [[x.t0 + 0.4, 0], [x.t0 + 0.9, 55]], 60); x.CL.push(gg); }
            if (!on) show(x, text(c, "TXT_RailNum" + i, "#" + (i + 1), 32, C.sec, px, py + 62, { just: "C", font: REG, track: 20 }), x.t0 + 0.3 + i * 0.06, { dy: 8, opa: 80 });
        }
        var lab = text(c, "TXT_Kicker", "STEP 0" + N, 34, C.ink, 150, 230, { font: REG, track: 60 }); show(x, lab, x.t0 + 0.15, { dy: 10 });
        var gh = text(c, "TXT_NumGhost", "#" + N, 360, C.bur, 160, 540, { track: -80 }); gh.property("Opacity").setValue(0);
        var nm = text(c, "TXT_Num", "#" + N, 360, C.txt, 150, 530, { track: -80 });
        K(gh.property("Opacity"), [[x.t0 + 0.1, 0], [x.t0 + 0.5, 85]], 60); K(gh.property("Scale"), [[x.t0 + 0.1, [92, 92]], [x.t0 + 0.6, [100, 100]]], 70); x.CL.push(gh);
        show(x, nm, x.t0 + 0.12, { dy: 26, pop: true });
        var ts = 124, tl = wrap(sp.title, ts, 1600, -55);
        while (tl.length > 1 && ts > 92) { ts -= 6; tl = wrap(sp.title, ts, 1600, -55); }   // keep a one-line title where it fits
        for (i = 0; i < tl.length; i++) show(x, text(c, "TXT_Title" + i, tl[i], ts, C.bur, 150, 690 + i * (ts + 4), { track: -55 }), x.t0 + 0.3 + i * 0.07, { dy: 24 });
    };

    // ---------------------------------------------------------------- client revision 2026-10-12: new scene templates (no fades: see NOFADE)
    function personIcon(x, name, cx, cy, S, color, t) {   // head + shoulders, both scaled about the icon centre, instant appear + pop at t
        var c = x.c;
        var head = circle(c, name + "_Head", S * 0.44, color, 0, 0); head.property("Anchor Point").setValue([0, S * 0.25]); head.property("Position").setValue([cx, cy]);
        var body = rrect(c, name + "_Body", S * 0.86, S * 0.5, S * 0.25, color, 0, 0); body.property("Anchor Point").setValue([0, -S * 0.3]); body.property("Position").setValue([cx, cy]);
        var L = [head, body];
        for (var i = 0; i < 2; i++) {
            K(L[i].property("Opacity"), [[t - 0.001, 0], [t, 100]], 0);
            K(L[i].property("Scale"), [[t - 0.001, [0, 0]], [t + 0.2, [112, 112]], [t + 0.34, [100, 100]]], 70);
            x.CL.push(L[i]);
        }
        return L;
    }
    // awareness ladder: pills rising left -> right, the stage being explained turns burgundy, its definition shows under the kicker
    T.LADDER = function (x, sp) {
        var c = x.c, B = x.B, items = sp.items, defs = sp.defs || [], n = items.length, i;
        bgOn(x); portrait(x, PX, PY, PW, x.t0 + 0.08);
        var tx = TX, size = 46, ph = Math.round(size * 1.85), padX = Math.round(size * 0.62), yb = 880, yt = 480, dy = (yb - yt) / (n - 1), dx = 222;
        kicker(x, "TXT_Kicker", sp.title, tx, 230, x.t0 + 0.12);
        var g0 = [tx - 10, yb + ph / 2 + 26], g1 = [tx + dx * (n - 1) + 120, yt + ph / 2 + 26];
        var guide = poly(c, "FX_Guide", [g0, g1], C.hair, 5, { dots: 14 }); show(x, guide.l, x.t0 + 0.2, { dy: 0 });
        var prog = poly(c, "FX_GuideProgress", [g0, g1], C.bur, 5, { dots: 14 });
        var pk = [[x.t0, 0]]; for (i = 0; i < n; i++) { pk.push([B[i] - 0.001, i === 0 ? 0 : (i - 1) / (n - 1) * 100]); pk.push([B[i] + 0.35, i / (n - 1) * 100]); }
        K(prog.trim.property("End"), pk, 70); x.CL.push(prog.l);
        for (i = 0; i < n; i++) {
            var bi = x.t0 + 0.18 + i * 0.09, ta = B[i], tn = (i < n - 1) ? B[i + 1] : null;
            pillItem(x, items[i], size, tx + i * dx, yb - i * dy, ph, padX, bi, ta, tn, { name: "Step" + i });
            if (defs[i]) {
                var d = text(c, "TXT_Def" + i, defs[i], 60, C.bur, tx, 340, { track: -40 });
                var dk = [[ta - 0.001, 0], [ta, 100]]; if (tn !== null) dk.push([tn - 0.001, 100], [tn, 0]);
                K(d.property("Opacity"), dk, 0); rise(d, ta, 16); x.CL.push(d);
            }
        }
    };
    // two sources (dark pills) whose arrows converge on one burgundy target pill (CTA in the video + link in the description -> hidden YouTube VSL)
    T.CONVERGE = function (x, sp) {   // sources side by side on top, arrows converge down onto one burgundy target pill (CTA in the video + link in the description -> hidden YouTube VSL)
        var c = x.c, B = x.B, src = sp.items, n = src.length, i;
        bgOn(x); portrait(x, PX, PY, PW, x.t0 + 0.08);
        var tx = TX, size = 54, ph = Math.round(size * 1.85), padX = Math.round(size * 0.62), gapX = 64, rowY = 470, colW = 1840 - tx;
        kicker(x, "TXT_Kicker", sp.title, tx, 300, x.t0 + 0.12);
        var ws = [], tot = 0; for (i = 0; i < n; i++) { ws.push(measure(src[i], size, -38) + 2 * padX); tot += ws[i]; } tot += gapX * (n - 1);
        var rowL = tx + Math.max(0, (Math.min(colW, 1190) - tot) / 2), xs = [], cx = rowL;
        for (i = 0; i < n; i++) { xs.push(cx); cx += ws[i] + gapX; }
        var tsz = 60, tph = Math.round(tsz * 1.85), tpad = Math.round(tsz * 0.62), ic = 42;
        var tt = text(c, "TXT_Target", sp.target, tsz, C.white, 0, 0, { track: -40 }), tw0 = tw(tt), tpw = tpad + ic + 22 + tw0 + tpad;
        var tcx = rowL + tot / 2, tcy = 780, tL = tcx - tpw / 2;
        tt.property("Position").setValue([tL + tpad + ic + 22, tcy + tsz * 0.364]);
        var tp = rrect(c, "CARD_Target", tpw, tph, tph / 2, C.bur, tcx, tcy, { stroke: C.bur2, sw: 2 });
        var tri = poly(c, "FX_Play", [[tL + tpad, tcy - ic * 0.55], [tL + tpad + ic * 0.95, tcy], [tL + tpad, tcy + ic * 0.55], [tL + tpad, tcy - ic * 0.55]], C.white, 1, {});
        try { tri.l.property("Contents").property(1).property("Contents").addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(C.white); } catch (e0) {}
        tt.moveToBeginning(); tri.l.moveToBeginning();
        var tIn = B[n] || B[n - 1] + 1.2;
        var tl = [tp, tri.l, tt]; for (i = 0; i < tl.length; i++) show(x, tl[i], tIn, { dy: 0, pop: true });
        for (i = 0; i < n; i++) {
            pillItem(x, src[i], size, xs[i], rowY, ph, padX, B[i], 0, null, { name: "Src" + i, noOn: true });
            var S0 = [xs[i] + ws[i] / 2, rowY + ph / 2 + 22], E = [tcx + (i - (n - 1) / 2) * Math.min(160, tpw * 0.3), tcy - tph / 2 - 24];
            var vx = E[0] - S0[0], vy = E[1] - S0[1], vl = Math.sqrt(vx * vx + vy * vy); vx /= vl; vy /= vl;
            var ar = poly(c, "FX_Arrow" + i, [S0, E], C.sec, 5, {}); K(ar.trim.property("End"), [[tIn - 0.6, 0], [tIn - 0.06, 100]], 80); K(ar.l.property("Opacity"), [[tIn - 0.601, 0], [tIn - 0.6, 100]], 0); x.CL.push(ar.l);
            var a = 0.5, hl = 26, h1 = [E[0] - hl * (vx * Math.cos(a) - vy * Math.sin(a)), E[1] - hl * (vx * Math.sin(a) + vy * Math.cos(a))], h2 = [E[0] - hl * (vx * Math.cos(-a) - vy * Math.sin(-a)), E[1] - hl * (vx * Math.sin(-a) + vy * Math.cos(-a))];
            var hd = poly(c, "FX_Head" + i, [h1, E, h2], C.sec, 5, {}); show(x, hd.l, tIn - 0.06, { dy: 0 });
        }
    };
    // people icons: the one in between (burgundy) between the founder (1) and the content team (8); labels only under the founder and the team
    T.PEOPLE = function (x, sp) {
        var c = x.c, B = x.B, i;
        bgOn(x);
        var y = 470, S1 = 176, S2 = 100, fx = 500, mx = 960, tx0 = 1290, pitch = 122;
        personIcon(x, "FX_Middle", mx, y, S1, C.bur, B[0]);
        var l1 = poly(c, "FX_LinkFounder", [[mx - 130, y + 20], [fx + 130, y + 20]], C.hair, 5, {}); K(l1.trim.property("End"), [[B[1] - 0.25, 0], [B[1] + 0.15, 100]], 80); show(x, l1.l, B[1] - 0.25, { dy: 0 });
        personIcon(x, "FX_Founder", fx, y, S1, C.pill, B[1]);
        show(x, text(c, "TXT_Founder", sp.labels ? sp.labels[0] : "Founder", 48, C.txt, fx, y + 190, { just: "C", track: -30 }), B[1] + 0.05, { dy: 14 });
        var l2 = poly(c, "FX_LinkTeam", [[mx + 130, y + 20], [tx0 - 90, y + 20]], C.hair, 5, {}); K(l2.trim.property("End"), [[B[2] - 0.25, 0], [B[2] + 0.15, 100]], 80); show(x, l2.l, B[2] - 0.25, { dy: 0 });
        for (i = 0; i < 8; i++) { var col = i % 4, row = Math.floor(i / 4); personIcon(x, "FX_Team" + i, tx0 + col * pitch, y - 62 + row * 128, S2, C.pill, B[2] + 0.1 + i * 0.05); }
        show(x, text(c, "TXT_Team", sp.labels ? sp.labels[1] : "Content team", 48, C.txt, tx0 + 1.5 * pitch, y + 190, { just: "C", track: -30 }), B[2] + 0.2, { dy: 14 });
    };

    // ---------------------------------------------------------------- client revision 2026-10-12 (list 2): footage based scenes
    function footageItem(path) {   // reuse an imported footage item by file path, otherwise import it
        var f = new File(path);
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); try { if (it instanceof FootageItem && it.file && it.file.fsName.toLowerCase() === f.fsName.toLowerCase()) return it; } catch (e) {} }
        return app.project.importFile(new ImportOptions(f));
    }
    function hostCircle(x, cx, cy, r) {   // the host in a white-ringed circle, like the user's board windows (portrait master is timeline-synced)
        var c = x.c, s = (2 * r + 24) / 400, p = c.layers.add(MASTER); p.name = "PORTRAIT_CIRCLE"; p.startTime = -x.cT0; try { p.audioEnabled = false; } catch (e0) {}
        p.property("Anchor Point").setValue([200, 245]); p.property("Position").setValue([cx, cy]); p.property("Scale").setValue([s * 100, s * 100]);
        var rr = r / s, mk = p.Masks.addProperty("ADBE Mask Atom"), sh = new Shape(), k = 0.5523 * rr;
        sh.vertices = [[200, 245 - rr], [200 + rr, 245], [200, 245 + rr], [200 - rr, 245]];
        sh.inTangents = [[-k, 0], [0, -k], [k, 0], [0, k]]; sh.outTangents = [[k, 0], [0, k], [-k, 0], [0, -k]]; sh.closed = true;
        mk.property("ADBE Mask Shape").setValue(sh); shadow(p, 8, 30, 35);
        var ring = circle(c, "FX_HostRing", 2 * r, null, cx, cy, { stroke: C.white, sw: 6 });
        x.CL.push(p, ring);
    }
    // a stretch of the user's Miro recording (silent), framed like the board windows, with the host circle bottom-left
    T.MIROCLIP = function (x, sp) {
        var c = x.c, it = footageItem(sp.src);
        if (sp.bg) { var bgs = c.layers.addSolid(A1.hex(sp.bg), "MIRO_BG", W, H, 1, x.D); x.CL.push(bgs); }   // board colour behind the masked-off browser chrome
        var l = c.layers.add(it);
        l.name = "MIRO_SRC"; l.startTime = x.t0 - sp.srcIn; try { l.audioEnabled = false; } catch (e0) {}
        l.property("Scale").setValue([sp.scale, sp.scale]); l.property("Position").setValue(sp.pos);
        if (sp.mask) { var mk = l.Masks.addProperty("ADBE Mask Atom"), ms = new Shape(), q = sp.mask; ms.vertices = [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]; ms.closed = true; mk.property("ADBE Mask Shape").setValue(ms); mk.maskMode = MaskMode.ADD; }
        x.CL.push(l);
        hostCircle(x, sp.circle[0], sp.circle[1], sp.circle[2]);
    };
    // three vertical photos side by side (proof), each pops in on its beat and slowly pushes in
    T.PHOTOS3 = function (x, sp) {
        var c = x.c, B = x.B, n = sp.images.length, i, cw = 500, ch = 720, gap = 70, y = 590, x0 = 960 - (n - 1) * (cw + gap) / 2;
        bgOn(x);
        if (sp.title) kicker(x, "TXT_Kicker", sp.title, 960, 165, x.t0 + 0.1, { just: "C", hw: 900 });
        for (i = 0; i < n; i++) {
            var it = footageItem(sp.images[i]), l = c.layers.add(it), cx = x0 + i * (cw + gap), s = Math.max(cw / it.width, ch / it.height);
            l.name = "PHOTO_" + i; l.property("Position").setValue([cx, y]);
            var mk = l.Masks.addProperty("ADBE Mask Atom"), mw = cw / s, mh = ch / s;
            var shp = roundedShape(mw, mh, 26 / s), vv = shp.vertices; for (var q = 0; q < vv.length; q++) { vv[q][0] += (it.width - mw) / 2; vv[q][1] += (it.height - mh) / 2; } shp.vertices = vv;
            mk.property("ADBE Mask Shape").setValue(shp); shadow(l, 16, 50, 30);
            var t = B[i] || x.t0 + 0.15 + i * 0.25;
            K(l.property("Opacity"), [[t - 0.001, 0], [t, 100]], 0);
            K(l.property("Scale"), [[t - 0.001, [s * 88, s * 88]], [t + 0.22, [s * 102, s * 102]], [t + 0.36, [s * 100, s * 100]], [x.D, [s * 103.5, s * 103.5]]], 60);
            x.CL.push(l);
        }
    };
    // ---------------------------------------------------------------- overlays
    function shade(x, top, opa) {
        var s = x.c.layers.addSolid([0, 0, 0], "FX_Shade", W, H, 1, x.D);
        var m = s.Masks.addProperty("ADBE Mask Atom"), sh = new Shape(); sh.vertices = [[-50, top], [W + 50, top], [W + 50, H + 400], [-50, H + 400]]; sh.closed = true;
        m.property("ADBE Mask Shape").setValue(sh); m.property("ADBE Mask Feather").setValue([0, 420]); s.property("Opacity").setValue(0);
        return s;
    }
    // word-by-word caption, lower left, white on the footage, the key word in a burgundy chip (reference kinetic captions)
    T.CAP = function (x, sp) {
        var c = x.c, i, words = sp.words, wt = sp.wt;
        if (!words) { words = (sp.head || "").split(" "); wt = []; for (i = 0; i < words.length; i++) wt.push(x.sp.beats[0] + i * 0.2); }
        var hl = (sp.hl || sp.pill || "").toLowerCase().replace(/[^a-z0-9%$\-]/g, ""), size = 104, gap = 28, maxW = 1600, bottom = 900;
        var ws = [], x0 = 96, lines = [[]], cur = 0, lw = 0;
        var isHlWord = function (k) { return hl && words[k].toLowerCase().replace(/[^a-z0-9%$\-]/g, "") === hl; };
        for (i = 0; i < words.length; i++) {
            var ww = measure(words[i], size, -45), g = gap + ((i > 0 && (isHlWord(i) || isHlWord(i - 1))) ? 36 : 0);   // room for the chip
            if (lw > 0 && lw + g + ww > maxW) { lines.push([]); cur++; lw = 0; }
            lines[cur].push({ i: i, w: ww, x: lw > 0 ? lw + g : 0 }); lw = lw > 0 ? lw + g + ww : ww;
        }
        var sh = shade(x, bottom - lines.length * 124 - 190, 62); K(sh.property("Opacity"), [[Math.max(0, (wt[0] - x.cT0) - 0.35), 0], [(wt[0] - x.cT0) + 0.15, 62]], 60); x.CL.push(sh);
        var nl = lines.length;
        for (var L = 0; L < nl; L++) for (var q = 0; q < lines[L].length; q++) {
            var it = lines[L][q], idx = it.i, bt = wt[idx] - x.cT0, by = bottom - (nl - 1 - L) * 124, wx = x0 + it.x;
            var key = words[idx].toLowerCase().replace(/[^a-z0-9%$\-]/g, "");
            var isHl = (hl && key === hl);
            if (isHl) {
                var chip = rrect(c, "CARD_Chip" + idx, it.w + 60, 140, 70, C.bur, wx + it.w / 2, by - 34, { stroke: C.bur2, sw: 2 });
                K(chip.property("Opacity"), [[bt - 0.001, 0], [bt + 0.12, 100]], 0); K(chip.property("Scale"), [[bt - 0.001, [80, 80]], [bt + 0.18, [104, 104]], [bt + 0.3, [100, 100]]], 70); x.CL.push(chip);
            }
            var tl = text(c, "TXT_Word" + idx, words[idx], size, C.white, wx, by, { track: -45 });
            K(tl.property("Opacity"), [[bt - 0.001, 0], [bt + 0.1, 100]], 0); K(tl.property("Position"), [[bt - 0.001, [wx, by + 22]], [bt + 0.22, [wx, by]]], 80); x.CL.push(tl);
        }
        if (sp.sub) { var sb = text(c, "TXT_Sub", sp.sub, 58, C.mut, 100, bottom + 78, { track: -35 }); K(sb.property("Opacity"), [[(x.sp.beats[1] || wt[0] + 0.9) - x.cT0 - 0.001, 0], [(x.sp.beats[1] || wt[0] + 0.9) - x.cT0 + 0.2, 100]], 0); x.CL.push(sb); }
        if (sp.strike && sp.sub) {   // strike only the struck word of the sub line
            var cut = sp.sub.lastIndexOf(sp.strike), sx = 100; if (cut > 0) sx += measure(sp.sub.substring(0, cut), 58, -38);
            var sw2 = measure(sp.strike, 58, -38), tb = (x.sp.beats[1] || wt[0] + 0.9) - x.cT0 + 0.3;
            var st = poly(c, "FX_Strike", [[sx - 4, bottom + 58], [sx + sw2 + 4, bottom + 58]], C.bur2, 7, {}); K(st.trim.property("End"), [[tb, 0], [tb + 0.3, 100]], 80); x.CL.push(st.l);
        }
    };
    // metric card, proportions measured from the user's 1.png: light card, kicker / burgundy title / sub; padding L .46 T .41 B .43 R 1.6 x title size
    T.METRIC = function (x, sp) {
        var c = x.c, bt = x.t0 + 0.05, big = sp.big || "", s = 104, hasSub = !!sp.sub;
        var w1 = measure(big, s, -50); while (w1 > 1000 && s > 60) { s -= 4; w1 = measure(big, s, -50); }
        var ks = Math.round(s * 0.36), padL = Math.round(s * 0.46), padR = Math.round(s * 1.6), padT = Math.round(s * 0.41), padB = Math.round(s * 0.43);
        var lw = measure(sp.label || " ", ks, -20, REG), sw = hasSub ? measure(sp.sub, ks, -20, REG) : 0;
        var pw = padL + Math.max(w1, lw, sw) + padR, capK = ks * 0.727, capT = s * 0.727, T0 = hasSub ? 640 : 700;
        var kb = T0 + padT + capK, tb = kb + 0.36 * s + capT, sb = tb + 0.23 * s + capK, bottom = (hasSub ? sb + padB : tb + 0.21 * s + padB);
        var panel = rrect(c, "CARD_Panel", pw, bottom - T0, Math.round(s * 0.2), C.lcard, 96 + pw / 2, (T0 + bottom) / 2, { opa: 0 }); shadow(panel, 16, 50, 45);
        K(panel.property("Opacity"), [[bt, 0], [bt + 0.25, 100]], 60); var pp = panel.property("Position").value; K(panel.property("Position"), [[bt, [pp[0] - 50, pp[1]]], [bt + 0.4, pp]], 80); x.CL.push(panel);
        show(x, text(c, "TXT_Label", sp.label || "", ks, C.kick, 96 + padL, kb, { font: REG, track: -20 }), bt + 0.18, { dy: 10 });
        show(x, text(c, "TXT_Big", big, s, C.bur, 96 + padL - 2, tb, { track: -50 }), bt + 0.22, { dy: 22, pop: true });
        if (hasSub) show(x, text(c, "TXT_Sub", sp.sub, ks, C.sec, 96 + padL, sb, { font: REG, track: -20 }), bt + 0.5, { dy: 10 });
    };
    T.LOWER3 = function (x, sp) {
        var c = x.c, bt = x.t0 + 0.05, tg = text(c, "TXT_Tag", sp.tag || "", 30, C.white, 96 + 40, 877, { font: REG, track: 100 });
        var tx = text(c, "TXT_Lower3", sp.text || "", 72, C.bur, 96 + 40 + tw(tg) + 64, 882, { track: -42 });
        var tgw = tw(tg) + 56, pw = tgw + tw(tx) + 120;
        var bar = rrect(c, "CARD_Bar", pw, 140, 28, C.lcard, 96 + pw / 2, 852, { opa: 0 }); shadow(bar, 14, 44, 42); K(bar.property("Opacity"), [[bt, 0], [bt + 0.25, 100]], 60);
        var pp = bar.property("Position").value; K(bar.property("Position"), [[bt, [pp[0], pp[1] + 50]], [bt + 0.4, pp]], 80); x.CL.push(bar);
        var pill = rrect(c, "CARD_Tag", tgw, 76, 38, C.pill, 96 + 14 + tgw / 2, 852); show(x, pill, bt + 0.12, { dy: 20 });
        show(x, tg, bt + 0.14, { dy: 20 }); show(x, tx, bt + 0.2, { dy: 20 });
        tx.moveToBeginning(); tg.moveToBeginning();   // texts above the bar and the tag pill
    };
    T.TYPE = function (x, sp) {
        var c = x.c, bt = x.t0 + 0.05, u = text(c, "TXT_URL", sp.text, 70, C.bur, 0, 880, { font: MONO, track: 20, just: "C" }), uw = tw(u);
        u.property("Position").setValue([960, 906]);
        var bar = rrect(c, "CARD_URLBar", uw + 150, 172, 28, C.lcard, 960, 860, { opa: 0 }); shadow(bar, 14, 44, 42); K(bar.property("Opacity"), [[bt, 0], [bt + 0.25, 100]], 60); x.CL.push(bar);
        show(x, text(c, "TXT_Label", sp.label || "", 26, C.kick, 960 - (uw + 150) / 2 + 48, 816, { font: REG, track: 60 }), bt + 0.1, { dy: 8 });
        var an = u.property("Text").property("Animators").addProperty("ADBE Text Animator");
        an.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity").setValue(0);
        var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
        K(sel.property("ADBE Text Percent Start"), [[bt + 0.35, 0], [bt + 1.7, 100]], 30); x.CL.push(u);
        u.moveToBeginning();
    };

    // ---------------------------------------------------------------- client revision 2026-10-12: overlays in the style of the user's TAM / ICP cards
    function pdfIcon(c, name, x0, y0, h) {   // burgundy document with a folded corner + white "PDF"
        var w = h * 0.78, f = h * 0.28, l = c.layers.addShape(); l.name = name; l.property("Position").setValue([0, 0]);
        var g = l.property("Contents").addProperty("ADBE Vector Group"), p = g.property("Contents").addProperty("ADBE Vector Shape - Group"), s = new Shape();
        s.vertices = [[x0, y0], [x0 + w - f, y0], [x0 + w, y0 + f], [x0 + w, y0 + h], [x0, y0 + h]]; s.closed = true; p.property("Path").setValue(s);
        g.property("Contents").addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(C.bur);
        var g2 = l.property("Contents").addProperty("ADBE Vector Group"), p2 = g2.property("Contents").addProperty("ADBE Vector Shape - Group"), s2 = new Shape();
        s2.vertices = [[x0 + w - f, y0], [x0 + w - f, y0 + f], [x0 + w, y0 + f]]; s2.closed = true; p2.property("Path").setValue(s2);
        g2.property("Contents").addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(A1.hex("#b9737e"));
        var t = text(c, name + "_Label", "PDF", Math.round(h * 0.25), C.white, x0 + w / 2, y0 + h * 0.8, { font: "Inter-Bold", track: 20, just: "C" });
        return { l: [l, t], w: w };
    }
    function linkIcon(c, name, x0, y0, h) {   // burgundy disc with a white arrow pointing down (to the description)
        var cx = x0 + h / 2, cy = y0 + h / 2, d = circle(c, name, h, C.bur, cx, cy);
        var a1 = poly(c, name + "_Stem", [[cx, cy - h * 0.25], [cx, cy + h * 0.2]], C.white, Math.max(4, h * 0.075), {});
        var a2 = poly(c, name + "_Tip", [[cx - h * 0.17, cy + h * 0.03], [cx, cy + h * 0.21], [cx + h * 0.17, cy + h * 0.03]], C.white, Math.max(4, h * 0.075), {});
        return { l: [d, a1.l, a2.l], w: h };
    }
    function cardIn(x, bar, bt) { K(bar.property("Opacity"), [[bt, 0], [bt + 0.25, 100]], 60); var pp = bar.property("Position").value; K(bar.property("Position"), [[bt, [pp[0], pp[1] + 50]], [bt + 0.4, pp]], 80); x.CL.push(bar); }
    // lower third with an icon (pdf | link): card left 96, bottom 922 (same frame as the user's ICP / TAM cards, which they scale in Premiere)
    T.L3ICON = function (x, sp) {
        var c = x.c, bt = x.t0 + 0.05, lines = sp.lines, two = lines.length > 1, s1 = two ? 64 : 72, s2 = 44, i;
        var t1 = text(c, "TXT_Line1", lines[0], s1, C.bur, 0, 0, { track: -42 }), w1 = tw(t1), t2 = null, w2 = 0;
        if (two) { t2 = text(c, "TXT_Line2", lines[1], s2, C.kick, 0, 0, { font: REG, track: -20 }); w2 = tw(t2); }
        var padT = 30, padB = 32, capA = s1 * 0.727, desc1 = s1 * 0.22, gapL = 12, capB = s2 * 0.727, desc2 = s2 * 0.22;
        var contentH = two ? capA + desc1 + gapL + capB + desc2 : 140 - padT - padB, H = two ? padT + contentH + padB : 140, bottom = 922, top = bottom - H, cyC = (top + bottom) / 2;
        var ih = two ? Math.min(118, H - 44) : 84, ix = 96 + 34, iy = cyC - ih / 2;
        var ico = (sp.icon === "link") ? linkIcon(c, "FX_Icon", ix, iy, ih) : pdfIcon(c, "FX_Icon", ix, iy, ih);
        var textX = ix + ico.w + 30;
        if (two) { var b1 = top + padT + capA; t1.property("Position").setValue([textX, b1]); t2.property("Position").setValue([textX + 2, b1 + desc1 + gapL + capB]); }
        else t1.property("Position").setValue([textX, cyC + s1 * 0.364]);
        var pw = (textX - 96) + Math.max(w1, w2) + 52;
        var bar = rrect(c, "CARD_Bar", pw, H, 28, C.lcard, 96 + pw / 2, cyC, { opa: 0 }); shadow(bar, 14, 44, 42); cardIn(x, bar, bt);
        for (i = 0; i < ico.l.length; i++) { ico.l[i].moveToBeginning(); show(x, ico.l[i], bt + 0.12, { dy: 20, pop: i === 0 }); }
        t1.moveToBeginning(); show(x, t1, bt + 0.2, { dy: 20 }); if (t2) { t2.moveToBeginning(); show(x, t2, bt + 0.28, { dy: 20 }); }
    };
    // definition card like the user's TAM card: dark tag pill (term) + burgundy definition, wrapped; card left 96, bottom 922
    T.DEF = function (x, sp) {
        var c = x.c, bt = x.t0 + 0.05, i, ds = 52, lead = 64, maxW = 1000, pad = 34;
        var tg = text(c, "TXT_Tag", sp.tag, 34, C.white, 0, 0, { font: SANS, track: -7 }), tgw = tw(tg) + 56;
        var lines = wrap(sp.text, ds, maxW, -30), mw = 0;
        for (i = 0; i < lines.length; i++) mw = Math.max(mw, measure(lines[i], ds, -30));
        var H = pad + 76 + 26 + ds * 0.727 + (lines.length - 1) * lead + ds * 0.22 + pad, bottom = 922, top = bottom - H, pw = pad * 2 + Math.max(tgw, mw);
        var bar = rrect(c, "CARD_Bar", pw, H, 28, C.lcard, 96 + pw / 2, (top + bottom) / 2, { opa: 0 }); shadow(bar, 14, 44, 42); cardIn(x, bar, bt);
        var pill = rrect(c, "CARD_Tag", tgw, 76, 38, C.pill, 96 + pad + tgw / 2, top + pad + 38); show(x, pill, bt + 0.12, { dy: 20 });
        tg.property("Position").setValue([96 + pad + 28, top + pad + 38 + 34 * 0.364]); tg.moveToBeginning(); show(x, tg, bt + 0.14, { dy: 20 });
        var y1 = top + pad + 76 + 26 + ds * 0.727;
        for (i = 0; i < lines.length; i++) { var dl = text(c, "TXT_Def" + i, lines[i], ds, C.bur, 96 + pad, y1 + i * lead, { track: -30 }); dl.moveToBeginning(); show(x, dl, bt + 0.22 + i * 0.05, { dy: 18 }); }
    };

    // stand-alone two-colour wipe (0.84 s, full cover at 0.42 s) for board <-> camera switches
    T.WIPE = function (x, sp) { sweep(x, x.t0 + 0.37); };
    // a small burgundy arrow that travels from video dot to video dot on the board (points at each dot from the hub side)
    T.ARROWPATH = function (x, sp) {
        var c = x.c, P = sp.pts, hub = sp.hub, n = P.length, i, t = x.t0 + 0.15, step = sp.step || 0.5, off = sp.off || 64;
        var a = c.layers.addShape(); a.name = "FX_Arrow"; a.property("Position").setValue([0, 0]);
        var g = a.property("Contents").addProperty("ADBE Vector Group"), pth = g.property("Contents").addProperty("ADBE Vector Shape - Group"), s = new Shape();
        s.vertices = [[0, 0], [-54, -32], [-40, 0], [-54, 32]]; s.closed = true; pth.property("Path").setValue(s);   // tip at the origin, pointing +x
        g.property("Contents").addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(C.bur);
        var st = g.property("Contents").addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(C.white); st.property("Stroke Width").setValue(5);
        var posK = [], rotK = [];
        for (i = 0; i < n; i++) {
            var dx = P[i][0] - hub[0], dy = P[i][1] - hub[1], dl = Math.sqrt(dx * dx + dy * dy), ux = dx / dl, uy = dy / dl;
            var tip = [P[i][0] - ux * off * 0.55, P[i][1] - uy * off * 0.55], ang = Math.atan2(uy, ux) * 180 / Math.PI;
            posK.push([t + i * step, tip]); rotK.push([t + i * step, ang]);
        }
        K(a.property("Position"), posK, 55); K(a.property("Rotation"), rotK, 55);
        K(a.property("Opacity"), [[t - 0.001, 0], [t, 100]], 0);
        K(a.property("Scale"), [[t - 0.001, [40, 40]], [t + 0.2, [115, 115]], [t + 0.32, [100, 100]]], 70);
        x.CL.push(a);
    };
    // ---------------------------------------------------------------- driver
    MC = app.project.items.addComp("ZZ_MEASURE", 1920, 1080, 1, 1, 25);
    var built = 0, shots = 0;
    for (var s = 0; s < SPEC.length; s++) {
        var sp = SPEC[s];
        if (ONLY) { var ok = false; for (var o = 0; o < ONLY.length; o++) if (ONLY[o] === sp.id) ok = true; if (!ok) continue; }
        try {
            var x = new Ctx(sp);
            T[sp.tpl](x, sp);
            finish(x);
            if (NOFADE && x.scene) x.ramps = A1.stepify(x.c);
            x.c.comment = "scene " + sp.id + " | timeline start " + x.cT0.toFixed(3) + " end " + (x.cT0 + x.D).toFixed(3) + " | mode " + sp.mode + " | light" + (NOFADE && x.scene ? " | nofade" : "");
            built++;
            if (SHOTS && SHOTDIR && SHOTS[sp.id]) {
                for (var q = 0; q < SHOTS[sp.id].length; q++) {
                    var tt = x.t0 + SHOTS[sp.id][q]; if (tt >= x.D) tt = x.D - 0.04;
                    try { x.c.saveFrameToPng(tt, new File(SHOTDIR + sp.id + "_" + q + ".png")); shots++; } catch (e2) { ERR.push("shot " + sp.id + ": " + e2.toString()); }
                }
            }
            LOG.push(sp.id + " ok " + x.c.numLayers + " layers " + x.D.toFixed(2) + "s @" + x.cT0.toFixed(3));
        } catch (e) { ERR.push(sp.id + " (" + sp.tpl + "): " + e.toString() + " line " + e.line); }
    }
    try { MC.remove(); } catch (e3) {}
    try { app.project.save(new File("F:/Adobe PR X Claude/allegory1/ae/Pieree.aep")); LOG.push("saved"); } catch (e4) { ERR.push("save: " + e4); }
    return A1.ser({ ok: ERR.length === 0, built: built, shots: shots, log: LOG.length > 14 ? LOG.slice(0, 6).concat(["..."], LOG.slice(LOG.length - 3)) : LOG, errors: ERR });
})();
