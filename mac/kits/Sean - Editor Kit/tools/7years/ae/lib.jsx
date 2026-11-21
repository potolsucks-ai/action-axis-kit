// "7 Years of Brutal Trading" AE helper library (theme + primitives). Loaded by ae/build_all.jsx via $.evalFile. ExtendScript (ES3).
// Brand (image (8).png): Black #0A0B0A, Charcoal #1C201C, Forest #173D18, Simply Green #52E700, Off White #F3F4EF.
// Display font Montserrat (Inter ExtraBold stands in when Montserrat is not installed), body font Inter.
// Motion = matt-gray-style: short front-loaded ease-outs, builds on the spoken word (layer markers), slow push-in, exits by cut / short fade.
// B2B brief: professional and clean -> no shakes, flashes or zoom-throughs.
var L = L || {};
(function (A) {
    A.ROOT = "F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/";
    A.FPS = 25; A.W = 1920; A.H = 1080;
    A.snap = function (t) { return Math.round(t * A.FPS) / A.FPS; };
    A.f = function (n) { return n / A.FPS; };   // frames -> seconds
    A.hex = function (h) { h = h.replace("#", ""); return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255]; };
    A.C = {
        black: A.hex("#0A0B0A"), chr: A.hex("#1C201C"), forest: A.hex("#173D18"), green: A.hex("#52E700"), off: A.hex("#F3F4EF")
    };
    A.hasFont = function (ps) { try { var r = app.fonts.getFontsByPostScriptName(ps); return !!(r && r.length); } catch (e) { return false; } };
    A.MONT = A.hasFont("Montserrat-ExtraBold");
    A.DISP = A.MONT ? "Montserrat-ExtraBold" : "Inter-ExtraBold";     // headlines, numbers
    A.DISP_B = A.MONT ? "Montserrat-Bold" : "Inter-Bold";
    A.BODY_B = "Inter-Bold"; A.BODY_S = "Inter-SemiBold"; A.BODY_M = "Inter-Medium"; A.BODY = "Inter-Regular";
    A.LOG = [];

    // ---- comps / folders
    A.folder = function (name) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FolderItem && it.name === name) return it; }
        return app.project.items.addFolder(name);
    };
    A.find = function (name) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name === name) return it; }
        return null;
    };
    // reuse an existing comp (keeps Premiere's Dynamic Link) or create it
    A.comp = function (name, dur, folder) {
        var c = A.find(name);
        dur = Math.max(2 / A.FPS, A.snap(dur));
        if (c) { while (c.numLayers > 0) { c.layer(1).locked = false; c.layer(1).remove(); } c.frameRate = A.FPS; c.duration = dur; }
        else c = app.project.items.addComp(name, A.W, A.H, 1, dur, A.FPS);
        c.bgColor = A.C.black;
        // Dynamic Link plays the WORK AREA: a reused comp keeps its old work area when its duration grows -> reset it
        c.workAreaStart = 0; c.workAreaDuration = c.duration;
        c.parentFolder = A.folder(folder || "GRAPHICS");
        return c;
    };
    // full-screen stage: Black with a soft Charcoal centre light + a faint Forest bloom low-left (Gradient Ramp, survives Dynamic Link)
    A.stage = function (c) {
        var s = c.layers.addSolid(A.C.black, "BG_STAGE", A.W, A.H, 1, c.duration);
        var g = s.property("Effects").addProperty("ADBE Ramp");
        g.property("ADBE Ramp-0001").setValue([960, 430]); g.property("ADBE Ramp-0002").setValue(A.C.chr);
        g.property("ADBE Ramp-0003").setValue([960 + 1150, 430 + 760]); g.property("ADBE Ramp-0004").setValue(A.C.black);
        g.property("ADBE Ramp-0005").setValue(2);
        s.locked = true; return s;
    };
    // null every content layer parents to: continuous push-in (100 -> 106, user 2026-10-18: no static screens)
    A.ctrl = function (c, name, x, y, s1) {
        var n = c.layers.addNull(c.duration); n.name = name || "CTRL_pushin";
        n.property("Anchor Point").setValue([50, 50]); n.property("Position").setValue([x === undefined ? 960 : x, y === undefined ? 540 : y]);
        var sc = n.property("Scale"); sc.setValueAtTime(0, [100, 100]); sc.setValueAtTime(c.duration, [s1 || 106, s1 || 106]);
        return n;
    };
    A.parent = function (layers, p) { for (var i = 0; i < layers.length; i++) layers[i].parent = p; };

    // ---- easing. User 2026-10-18: "animations are very fast, looks odd; ease in and out, smooth, eye pleasing".
    // Smooth ease-in-out (both keys eased, longer landing) and every short UI move (<= 14 frames) runs SPEED x longer.
    // Data-timed moves (line draws / fills sized to land on a spoken word) keep their exact length.
    A.KOUT = 55; A.KIN = 80; A.SPEED = 2.0;
    A.ease = function (prop, k1, k2, outInfl, inInfl) {
        var d = 1;
        if (prop.value instanceof Array && prop.propertyValueType !== PropertyValueType.TwoD_SPATIAL && prop.propertyValueType !== PropertyValueType.ThreeD_SPATIAL && prop.propertyValueType !== PropertyValueType.COLOR) d = prop.value.length;
        function e(i) { var a = []; for (var j = 0; j < d; j++) a.push(new KeyframeEase(0, i)); return a; }
        try { prop.setTemporalEaseAtKey(k1, prop.keyInTemporalEase(k1), e(outInfl)); prop.setTemporalEaseAtKey(k2, e(inInfl), prop.keyOutTemporalEase(k2)); } catch (x) { A.LOG.push("ease " + prop.name + " " + x); }
    };
    // animate prop v0 -> v1 from t over n frames. mode "io" = symmetric ease-in-out (exits), "lin" = linear
    A.anim = function (prop, t, n, v0, v1, mode) {
        t = Math.max(0, A.snap(t));
        if (n <= 14) n = n * A.SPEED;
        var t1 = Math.max(t + 1 / A.FPS, A.snap(t + A.f(n)));
        try { var cd = prop.propertyGroup(prop.propertyDepth).containingComp.duration; if (t1 > cd - 1 / A.FPS) t1 = Math.max(t + 1 / A.FPS, cd - 1 / A.FPS); } catch (x0) {}
        prop.setValueAtTime(t, v0); prop.setValueAtTime(t1, v1);
        var k1 = prop.nearestKeyIndex(t), k2 = prop.nearestKeyIndex(t1);
        if (mode === "io") A.ease(prop, k1, k2, 65, 65); else if (mode !== "lin") A.ease(prop, k1, k2, A.KOUT, A.KIN);
        return prop;
    };
    A.fadeIn = function (l, t, n) { A.anim(l.property("Opacity"), t, n || 5, 0, 100); };
    A.fadeOut = function (l, t, n) { A.anim(l.property("Opacity"), t, n || 5, 100, 0, "io"); };
    A.popIn = function (l, t, n, s0) { A.fadeIn(l, t, n || 5); A.anim(l.property("Scale"), t, n || 8, [s0 || 88, s0 || 88], [100, 100]); };
    A.slideUp = function (l, t, n, dy) { var p = l.property("Position").value; A.anim(l.property("Position"), t, n || 8, [p[0], p[1] + (dy || 30)], p); A.fadeIn(l, t, Math.min(n || 8, 5)); };
    A.slideX = function (l, t, n, dx) { var p = l.property("Position").value; A.anim(l.property("Position"), t, n || 8, [p[0] + dx, p[1]], p); A.fadeIn(l, t, 5); };
    // standard exit for overlays: fade + 96% over the last 5 frames
    A.exit = function (c, l, n) {
        var t = c.duration - A.f((n || 5) * A.SPEED);   // the move itself is stretched by A.anim
        A.anim(l.property("Opacity"), t, n || 5, 100, 0, "io");
        var s = l.property("Scale").valueAtTime(t, false); A.anim(l.property("Scale"), t, n || 5, s, [s[0] * 0.96, s[1] * 0.96], "io");
    };

    // ---- text
    A.text = function (c, name, str, size, color, x, y, o) {
        o = o || {};
        var l = c.layers.addText(str); l.name = name;
        var st = l.property("Source Text"), d = st.value;
        try { d.resetCharStyle(); } catch (e0) {}
        d.font = o.font || A.DISP; d.fontSize = size; d.fillColor = color; d.applyFill = true; d.applyStroke = false;
        d.tracking = (o.track === undefined ? -20 : o.track);
        d.justification = o.just === "L" ? ParagraphJustification.LEFT_JUSTIFY : (o.just === "R" ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.CENTER_JUSTIFY);
        if (o.leading) { d.autoLeading = false; d.leading = o.leading; }
        if (o.caps) { try { d.allCaps = true; } catch (e1) {} }
        st.setValue(d);
        l.property("Position").setValue([x, y]);
        return l;
    };
    A.kicker = function (c, name, str, x, y, o) {   // small green caps label ("LESSON 03")
        o = o || {};
        return A.text(c, name, String(str).toUpperCase(), o.size || 30, o.color || A.C.green, x, y, { font: A.BODY_B, track: 220, just: o.just });
    };
    A.rect = function (l, t) { return l.sourceRectAtTime(t || 0, false); };
    // word-by-word reveal: one layer marker per word (drag a marker in AE to retime that word). n = frames per word fade.
    A.words = function (l, times, n, o) {
        o = o || {};
        // markers must be distinct (two markers at one time collapse into one): each word >= 2 frames after the previous
        var tt = [], prev = -1;
        for (var q = 0; q < times.length; q++) { var v = A.snap(Math.max(0, times[q])); if (v < prev + A.f(2)) v = A.snap(prev + A.f(2)); tt.push(v); prev = v; }
        for (var i = 0; i < tt.length; i++) l.property("Marker").setValueAtTime(tt[i], new MarkerValue("w" + (i + 1)));
        var an = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"); an.name = "WORDS_ON_MARKERS";
        var pr = an.property("ADBE Text Animator Properties");
        pr.addProperty("ADBE Text Opacity").setValue(0);
        pr.addProperty("ADBE Text Scale 3D").setValue([o.scale || 92, o.scale || 92, 100]);
        if (o.dy !== 0) pr.addProperty("ADBE Text Position 3D").setValue([0, o.dy === undefined ? 10 : o.dy, 0]);
        var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
        try { sel.property("ADBE Text Range Type2").setValue(3); } catch (e) { A.LOG.push("basedOn " + e); }   // 3 = words
        sel.property("ADBE Text Expressible Amount").expression =
            "var m = thisLayer.marker, k = textIndex, D = " + A.f((n || 3) * 2 + 2).toFixed(3) + ";   // seconds per word fade (smooth: 2x + 2 frames)\n" +
            "if (k > m.numKeys) 100; else { var t0 = m.key(k).time; ease(time, t0, t0 + D, 100, 0); }";
        return an;
    };
    // number counter on a text layer: rolls a -> b between t0 and t1; thousands commas. Editable expression.
    A.counter = function (l, t0, t1, a, b, pre, post, dec, exact) {
        if (!exact && t1 - t0 < 1.2) t1 = t0 + (t1 - t0) * A.SPEED;   // short counters roll slower (smooth); exact = lands on a word
        l.property("Source Text").expression =
            "var t0 = " + A.snap(t0).toFixed(3) + ", t1 = " + A.snap(t1).toFixed(3) + ", a = " + a + ", b = " + b + ", d = " + (dec || 0) + ";\n" +
            "var v = ease(time, t0, t1, a, b), s = Math.abs(v).toFixed(d).replace(/\\B(?=(\\d{3})+(?!\\d))/g, \",\");\n" +
            "\"" + (pre || "") + "\" + s + \"" + (post || "") + "\";";
    };

    // ---- shapes
    A.shape = function (c, name) { var l = c.layers.addShape(); l.name = name; return l; };
    A.group = function (l, name) { var g = l.property("Contents").addProperty("ADBE Vector Group"); if (name) g.name = name; return g; };
    A.fill = function (g, col, opa) { var f = g.property("Contents").addProperty("ADBE Vector Graphic - Fill"); f.property("Color").setValue(col); if (opa !== undefined) f.property("Opacity").setValue(opa); return f; };
    A.stroke = function (g, col, w, o) {
        o = o || {}; var s = g.property("Contents").addProperty("ADBE Vector Graphic - Stroke");
        s.property("Color").setValue(col); s.property("Stroke Width").setValue(w); s.property("Line Cap").setValue(2); s.property("Line Join").setValue(2);
        if (o.sopa !== undefined) s.property("Opacity").setValue(o.sopa);
        if (o.dash) { var dp = s.property("Dashes"); dp.addProperty("ADBE Vector Stroke Dash 1").setValue(o.dash); dp.addProperty("ADBE Vector Stroke Gap 1").setValue(o.gap || o.dash); }
        return s;
    };
    A.trim = function (g) { return g.property("Contents").addProperty("ADBE Vector Filter - Trim"); };
    // rounded rect; anchor "C" centre (default), "L" left-middle, "B" bottom-centre
    A.rrect = function (c, name, w, h, r, fill, x, y, o) {
        o = o || {};
        var l = A.shape(c, name), g = A.group(l, "box");
        var rc = g.property("Contents").addProperty("ADBE Vector Shape - Rect"); rc.property("Size").setValue([w, h]); rc.property("Roundness").setValue(r);
        var off = [0, 0]; if (o.anchor === "L") off = [w / 2, 0]; else if (o.anchor === "B") off = [0, -h / 2];
        rc.property("Position").setValue(off);
        if (o.trim) A.trim(g);
        if (o.stroke) A.stroke(g, o.stroke, o.sw || 3, o);
        if (fill) A.fill(g, fill, o.fillOpa);
        l.property("Position").setValue([x, y]); if (o.opa !== undefined) l.property("Opacity").setValue(o.opa);
        // re-fetch: adding properties to a group invalidates earlier references
        var G = l.property("Contents").property("box").property("Contents");
        l.rectSize = G.property("ADBE Vector Shape - Rect").property("Size");
        if (o.trim) l.trimP = G.property("ADBE Vector Filter - Trim");
        return l;
    };
    A.circle = function (c, name, d, fill, x, y, o) {
        o = o || {};
        var l = A.shape(c, name), g = A.group(l, "dot");
        g.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([d, d]);
        if (o.trim) A.trim(g);
        if (o.stroke) A.stroke(g, o.stroke, o.sw || 3, o);
        if (fill) A.fill(g, fill, o.fillOpa);
        if (o.trim) l.trimP = l.property("Contents").property("dot").property("Contents").property("ADBE Vector Filter - Trim");
        l.property("Position").setValue([x, y]); if (o.opa !== undefined) l.property("Opacity").setValue(o.opa);
        return l;
    };
    A.path = function (g, pts, closed, inT, outT) {
        var p = g.property("Contents").addProperty("ADBE Vector Shape - Group"), s = new Shape();
        s.vertices = pts; s.closed = !!closed; if (inT) s.inTangents = inT; if (outT) s.outTangents = outT;
        p.property("Path").setValue(s); return p;
    };
    // open polyline drawn on with trim paths from t over n frames (points in comp coordinates)
    A.line = function (c, name, pts, col, w, t, n, o) {
        o = o || {};
        var l = A.shape(c, name), g = A.group(l, "line"); l.property("Position").setValue([0, 0]);
        A.path(g, pts, false); A.stroke(g, col, w, o);
        var tr = A.trim(g);
        if (t !== null && t !== undefined) A.anim(tr.property("End"), t, n || 10, 0, 100);
        l.trimP = tr; return l;
    };
    // check / cross marks (local coordinates ~ +-30), drawn on at t
    A.check = function (c, name, x, y, col, t, sz) {
        var l = A.shape(c, name), g = A.group(l, "check"); l.property("Position").setValue([x, y]);
        var k = (sz || 60) / 60;
        A.path(g, [[-24 * k, 2 * k], [-7 * k, 19 * k], [25 * k, -17 * k]], false); A.stroke(g, col, 9 * k);
        var tr = A.trim(g); A.anim(tr.property("End"), t, 7, 0, 100); return l;
    };
    A.cross = function (c, name, x, y, col, t, sz) {
        var l = A.shape(c, name), k = (sz || 60) / 60; l.property("Position").setValue([x, y]);
        var g1 = A.group(l, "a"); A.path(g1, [[-20 * k, -20 * k], [20 * k, 20 * k]], false); A.stroke(g1, col, 9 * k); A.anim(A.trim(g1).property("End"), t, 5, 0, 100);
        var g2 = A.group(l, "b"); A.path(g2, [[20 * k, -20 * k], [-20 * k, 20 * k]], false); A.stroke(g2, col, 9 * k); A.anim(A.trim(g2).property("End"), t + A.f(3), 5, 0, 100);
        return l;
    };
    // soft shadow without effects (feathered rounded mask on a solid) - safe through Dynamic Link
    A.softShadow = function (c, name, w, h, x, y, feather, opa, col) {
        var s = c.layers.addSolid(col || A.C.black, name, Math.round(w + feather * 2), Math.round(h + feather * 2), 1, c.duration);
        var m = s.Masks.addProperty("ADBE Mask Atom"); m.maskMode = MaskMode.ADD;
        var x0 = feather, y0 = feather, x1 = feather + w, y1 = feather + h, r = Math.min(40, Math.min(w, h) / 2), k = 0.5523 * r, sh = new Shape();
        sh.vertices = [[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]];
        sh.inTangents = [[-k, 0], [0, 0], [0, -k], [0, 0], [k, 0], [0, 0], [0, k], [0, 0]]; sh.outTangents = [[0, 0], [k, 0], [0, 0], [0, k], [0, 0], [-k, 0], [0, 0], [0, -k]]; sh.closed = true;
        m.property("ADBE Mask Shape").setValue(sh); m.property("ADBE Mask Feather").setValue([feather, feather]);
        s.property("Position").setValue([x, y]); s.property("Opacity").setValue(opa === undefined ? 35 : opa);
        return s;
    };
    // ---- continuous life (user 2026-10-18: "we don't want static screens"). Expressions, so they add to any keyframes.
    // float: soft vertical drift (amp px, period s), phase from seed, fades in over 0.6 s after t0
    A.float = function (l, t0, amp, period, seed) {
        l.property("Position").expression = "var t0 = " + A.snap(t0 || 0).toFixed(3) + ", a = " + (amp || 4) + ", p = " + (period || 3.2) + ", s = " + (seed || 0) + ";\n" +
            "var k = clamp((time - t0) / 0.6, 0, 1); value + [0, a * k * Math.sin((time - t0) * 2 * Math.PI / p + s)];";
        return l;
    };
    // ring: a thin ring that expands and fades from (x, y) every `period` s after t0 - marks the live / latest element
    A.ring = function (c, name, x, y, d, col, t0, period, once) {
        var r = A.circle(c, name, d, null, x, y, { stroke: col || A.C.green, sw: 3 });
        var P = (period || 1.8).toFixed(2), T = A.snap(t0 || 0).toFixed(3);
        if (once) { r.property("Scale").expression = "var t0 = " + T + ", p = " + P + "; var f = clamp((time - t0) / p, 0, 1); var s = 100 + 120 * (1 - Math.pow(1 - f, 2)); [s, s];";
            r.property("Opacity").expression = "var t0 = " + T + ", p = " + P + "; (time < t0 || time > t0 + p) ? 0 : 70 * (1 - (time - t0) / p);"; return r; }
        r.property("Scale").expression = "var t0 = " + T + ", p = " + P + "; if (time < t0) [100, 100]; else { var f = ((time - t0) % p) / p; var s = 100 + 120 * (1 - Math.pow(1 - f, 2)); [s, s]; }";
        r.property("Opacity").expression = "var t0 = " + T + ", p = " + P + "; if (time < t0) 0; else { var f = ((time - t0) % p) / p; 70 * (1 - f); }";
        return r;
    };
    // breathe: opacity breathing (placeholder elements waiting for their word) until t1
    A.breathe = function (l, t1, lo) {
        l.property("Opacity").expression = "var t1 = " + A.snap(t1).toFixed(3) + "; time < t1 ? value * (" + (lo || 0.7) + " + " + (1 - (lo || 0.7)) + " * (0.5 + 0.5 * Math.sin(time * 3.2))) : value;";
        return l;
    };
    A.save = function () { app.project.save(); return "saved " + app.project.file.fsName; };
})(L);
