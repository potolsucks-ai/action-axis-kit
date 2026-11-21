// ui.jsx -- premium "real UI" kit for the Template body (user 2026-10-21: "more in-depth premium animation, not just boxes", "real UI when he talks
// about YouTube / TikTok / any others"). Builds faithful platform UI (YouTube results / watch page / Studio, TikTok + Reels phone) as flat 2D canvases
// with the host's own footage inside, then a camera rig (anchor-point focus + overlapping eased moves + slow 3D drift + motion blur) glides over them.
// Eases = the user's five speed-graph presets (keyframe-guidelines: expoOut, easyEase, fastSettle, slowBuild, expoIn); 1 s between keys unless a move
// lands on a spoken word. Client brand (2026-10-22): white stage, black Inter, orange accent (C.lemon key) as a fill behind ink, soft shadows on panels, Apple-like text.
$.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/lib.jsx"));
var UI = UI || {};
(function (U) {
    var A = PL, C = PL.C;
    U.YT = { red: A.hex("#FF0000"), ink: A.hex("#0F0F0F"), grey: A.hex("#606060"), chip: A.hex("#F2F2F2"), line: A.hex("#E5E5E5"), blue: A.hex("#065FD4"), white: [1, 1, 1], search: A.hex("#D3D3D3"), hover: A.hex("#E5E5E5") };
    U.TT = { red: A.hex("#FE2C55"), cyan: A.hex("#25F4EE"), bg: A.hex("#121212") };
    U.IG = { pink: A.hex("#E1306C") };

    // ---------------------------------------------------------------- eases (keyframe-guidelines table: [K1 out speed x avg, K1 out influence, K2 in speed x avg, K2 in influence])
    // "camera" (user 2026-10-21: "ease in out, middle fast", smooth not rough): a strong symmetric ease, slow start, fast middle, soft landing
    U.EZ = { expoOut: [5, 3, 0, 95], easyEase: [0, 33.33, 0, 33.33], fastSettle: [0, 18, 0, 88], slowBuild: [0, 50, 0, 17], expoIn: [0, 50, 5, 3], camera: [0, 70, 0, 70] };
    U.ease = function (prop, k1, k2, name) {
        var e = U.EZ[name || "fastSettle"], t1 = prop.keyTime(k1), t2 = prop.keyTime(k2), v1 = prop.keyValue(k1), v2 = prop.keyValue(k2), dt = Math.max(0.001, t2 - t1);
        var vt = prop.propertyValueType, spatial = vt === PropertyValueType.TwoD_SPATIAL || vt === PropertyValueType.ThreeD_SPATIAL, col = vt === PropertyValueType.COLOR;
        function mk(avg) { return [new KeyframeEase(e[0] * avg, e[1]), new KeyframeEase(e[2] * avg, e[3])]; }
        var outs = [], ins = [];
        if (v1 instanceof Array && !spatial && !col) { for (var i = 0; i < v1.length; i++) { var m = mk(Math.abs(v2[i] - v1[i]) / dt); outs.push(m[0]); ins.push(m[1]); } }
        else {
            var avg = 0;
            if (col) avg = 0; else if (v1 instanceof Array) { var s = 0; for (var j = 0; j < v1.length; j++) s += Math.pow(v2[j] - v1[j], 2); avg = Math.sqrt(s) / dt; } else avg = Math.abs(v2 - v1) / dt;
            var m2 = mk(avg); outs = [m2[0]]; ins = [m2[1]];
        }
        try { prop.setTemporalEaseAtKey(k1, prop.keyInTemporalEase(k1), outs); prop.setTemporalEaseAtKey(k2, ins, prop.keyOutTemporalEase(k2)); } catch (x) { A.LOG.push("ease " + prop.name + " " + x); }
        if (spatial) { var z = v1.length === 3 ? [0, 0, 0] : [0, 0]; try { prop.setSpatialTangentsAtKey(k1, z, z); prop.setSpatialTangentsAtKey(k2, z, z); } catch (y) {} }   // straight paths, no auto-bezier wobble
    };
    // v0 -> v1 from t over d seconds with a named ease (default fastSettle)
    U.mv = function (prop, t, d, v0, v1, name) {
        t = Math.max(0, A.snap(t)); var t1 = Math.max(t + 1 / A.FPS, A.snap(t + d));
        prop.setValueAtTime(t, v0); prop.setValueAtTime(t1, v1);
        U.ease(prop, prop.nearestKeyIndex(t), prop.nearestKeyIndex(t1), name);
        return prop;
    };
    U.val = function (prop, t) { return prop.numKeys ? prop.valueAtTime(Math.max(0, t), false) : prop.value; };
    U.to = function (prop, t, d, v1, name) { return U.mv(prop, t, d, U.val(prop, t - 0.001), v1, name); };   // from wherever it is
    // element in / out (position offset + opacity [+ blur]), the Apple-UI move: from below (dy) with fastSettle
    U.inn = function (l, t, o) {
        o = o || {}; var d = Math.max(1.0, (o.d || 0.8) * 1.3), p = l.property("Position"), v = U.val(p, t + d + 0.01);   // user: slower, smoother (>= 1 s, keyframe rule)
        l.property("Opacity").setValue(0); U.mv(l.property("Opacity"), t, d * 0.6, 0, o.opa || 100, "easyEase");
        var dy = o.dy === undefined ? 30 : o.dy, dx = o.dx || 0;
        if (dy || dx) U.mv(p, t, d, [v[0] + dx, v[1] + dy], v, o.ease || "fastSettle");
        if (o.s0) { var sc = l.property("Scale"), s1 = U.val(sc, t + d + 0.01); U.mv(sc, t, d, [s1[0] * o.s0 / 100, s1[1] * o.s0 / 100], [s1[0], s1[1]], o.ease || "fastSettle"); }   // relative: footage layers keep their own scale
        return l;
    };
    U.out = function (l, t, o) {
        o = o || {}; var d = Math.max(0.7, (o.d || 0.5) * 1.3), p = l.property("Position"), v = U.val(p, t);
        U.mv(l.property("Opacity"), t, d * 0.8, U.val(l.property("Opacity"), t), 0, "easyEase");
        if (o.dy || o.dx) U.mv(p, t, d, v, [v[0] + (o.dx || 0), v[1] + (o.dy || 0)], "expoIn");
        return l;
    };
    U.stag = function (L, t, step, fn, o) { for (var i = 0; i < L.length; i++) fn(L[i], t + i * step, o); };

    // ---------------------------------------------------------------- primitives (in a flat canvas comp)
    U.txt = function (c, name, str, size, col, x, y, o) { o = o || {}; return A.text(c, name, str, size, col, x, y, { font: o.font || A.MED, track: o.track === undefined ? -10 : o.track, just: o.just, leading: o.leading }); };
    U.box = function (c, name, x, y, w, h, r, fill, o) { o = o || {}; return A.rrect(c, name, w, h, r, fill, x, y, { anchor: "TL", stroke: o.stroke, sw: o.sw, opa: o.opa, shadow: o.shadow }); };   // top-left anchored
    U.rmask = function (l, x0, y0, w, h, r) {   // rounded-rect mask in the layer's own space
        var m = l.Masks.addProperty("ADBE Mask Atom"); m.maskMode = MaskMode.ADD;
        var k = 0.5523 * r, s = new Shape(), X = x0, Y = y0;
        s.vertices = [[X + r, Y], [X + w - r, Y], [X + w, Y + r], [X + w, Y + h - r], [X + w - r, Y + h], [X + r, Y + h], [X, Y + h - r], [X, Y + r]];
        s.inTangents = [[-k, 0], [0, 0], [0, -k], [0, 0], [k, 0], [0, 0], [0, k], [0, 0]];
        s.outTangents = [[0, 0], [k, 0], [0, 0], [0, k], [0, 0], [-k, 0], [0, 0], [0, -k]]; s.closed = true;
        m.property("ADBE Mask Shape").setValue(s); return m;
    };
    // a frozen frame of the source recording, 16:9 fill into (x, y, w, h) with rounded corners; srcT = source seconds
    U.still = function (c, name, srcT, x, y, w, h, r) {
        var L = c.layers.add(A.footage()); L.name = name; L.audioEnabled = false;
        L.timeRemapEnabled = true; L.property("Time Remap").expression = String(srcT.toFixed(3));
        L.outPoint = c.duration;
        var sc = Math.max(w / 3840, h / 2160) * 100; L.property("Scale").setValue([sc, sc]); L.property("Position").setValue([x + w / 2, y + h / 2]);
        var fw = w / (sc / 100), fh = h / (sc / 100); U.rmask(L, 1920 - fw / 2, 1080 - fh / 2, fw, fh, r / (sc / 100));
        return L;
    };
    // vertical (9:16) crop of the recording centred on his face, playing from srcT (or frozen if frz)
    U.vert = function (c, name, srcT, cx, cy, w, h, frz, r) {
        var L = c.layers.add(A.footage()); L.name = name; L.audioEnabled = false;
        if (frz) { L.timeRemapEnabled = true; L.property("Time Remap").expression = String(srcT.toFixed(3)); L.outPoint = c.duration; }
        else { L.startTime = -srcT; L.inPoint = 0; L.outPoint = c.duration; }
        var sc = h / 2160 * 100; L.property("Anchor Point").setValue([2290, 1080]); L.property("Scale").setValue([sc, sc]); L.property("Position").setValue([cx, cy]);
        var fw = w / (sc / 100); U.rmask(L, 2290 - fw / 2, 0, fw, 2160, (r || 0) / (sc / 100));
        return L;
    };
    U.cursor = function (c, name, x, y) {
        var l = A.shape(c, name), g = A.group(l, "arrow"); A.path(g, [[0, 0], [0, 44], [11, 33], [19, 51], [27, 47], [19, 30], [34, 30]], true);
        A.stroke(g, U.YT.ink, 3); A.fill(g, C.white); l.property("Position").setValue([x, y]); l.property("Opacity").setValue(0); return l;
    };
    // cursor glides (fastSettle) to `to`, presses (scale dip) with a soft ripple at tClick; arrive = seconds of glide
    U.click = function (c, cur, from, to, tClick, o) {
        o = o || {}; var g = o.glide || 0.8, t0 = tClick - g - 0.08;
        if (from) { U.mv(cur.property("Opacity"), t0, 0.3, U.val(cur.property("Opacity"), t0), 100, "easyEase"); U.mv(cur.property("Position"), t0, g, from, to, "easyEase"); }
        else U.to(cur.property("Position"), t0, g, to, "easyEase");
        U.mv(cur.property("Scale"), tClick - 0.06, 0.12, [100, 100], [84, 84], "easyEase"); U.mv(cur.property("Scale"), tClick + 0.08, 0.25, [84, 84], [100, 100], "fastSettle");
        var rp = A.circle(c, cur.name + "_ripple" + Math.round(tClick * 25), 30, null, to[0], to[1], { stroke: o.col || U.YT.ink, sw: 3 }); rp.moveAfter(cur);
        rp.inPoint = A.snap(tClick); rp.outPoint = Math.min(c.duration, A.snap(tClick + 0.6));   // only exists for the press
        rp.property("Opacity").setValue(0); U.mv(rp.property("Opacity"), tClick, 0.5, 60, 0, "easyEase"); U.mv(rp.property("Scale"), tClick, 0.5, [40, 40], [220, 220], "expoOut");
        return rp;
    };

    // ---------------------------------------------------------------- icons (stroke style, centred on x, y, size ~s)
    U.icon = function (c, name, kind, x, y, s, col, o) {
        o = o || {}; col = col || U.YT.ink; var l = A.shape(c, name), k = s / 24, sw = (o.sw || 2) * k;
        function g(nm) { return A.group(l, nm); }
        function P(pts, closed, fill, it, ot) { var gg = g("p" + Math.random()); var q = []; for (var i = 0; i < pts.length; i++) q.push([pts[i][0] * k, pts[i][1] * k]); var a = null, b = null;
            if (it) { a = []; b = []; for (var j = 0; j < it.length; j++) { a.push([it[j][0] * k, it[j][1] * k]); b.push([ot[j][0] * k, ot[j][1] * k]); } }
            A.path(gg, q, closed, a, b); if (fill) A.fill(gg, col); else A.stroke(gg, col, sw); return gg; }
        function E(cx, cy, d, fill) { var gg = g("e" + Math.random()); var e = gg.property("Contents").addProperty("ADBE Vector Shape - Ellipse"); e.property("Size").setValue([d * k, d * k]); e.property("Position").setValue([cx * k, cy * k]); if (fill) A.fill(gg, col); else A.stroke(gg, col, sw); return gg; }
        if (kind === "search") { E(-2, -2, 13); P([[3, 3], [9, 9]], false); }
        else if (kind === "mic") { P([[-3, -8], [3, -8], [3, 2], [-3, 2]], true); P([[-7, 0], [-7, 3], [0, 8], [7, 3], [7, 0]], false); P([[0, 8], [0, 11]], false); }
        else if (kind === "bell") { P([[-7, 5], [-7, -2], [-4, -8], [0, -9], [4, -8], [7, -2], [7, 5], [9, 7], [-9, 7]], true); P([[-2, 10], [2, 10]], false); }
        else if (kind === "kebab") { E(0, -7, 3.6, true); E(0, 0, 3.6, true); E(0, 7, 3.6, true); }
        else if (kind === "back") { P([[8, 0], [-8, 0]], false); P([[-2, -6], [-8, 0], [-2, 6]], false); }
        else if (kind === "fwd") { P([[-8, 0], [8, 0]], false); P([[2, -6], [8, 0], [2, 6]], false); }
        else if (kind === "reload") { P([[7, -3], [6, -6], [3, -8], [-1, -9], [-5, -7], [-8, -3], [-8, 2], [-5, 7], [0, 8], [5, 7], [8, 3]], false); P([[7, -9], [7, -3], [1, -3]], false); }
        else if (kind === "like") { P([[-9, -2], [-9, 9], [-5, 9], [-5, -2]], true); P([[-5, -2], [-1, -9], [1, -9], [2, -6], [1, -2], [8, -2], [9, 0], [7, 8], [5, 9], [-5, 9]], true); }
        else if (kind === "dislike") { P([[-9, 2], [-9, -9], [-5, -9], [-5, 2]], true); P([[-5, 2], [-1, 9], [1, 9], [2, 6], [1, 2], [8, 2], [9, 0], [7, -8], [5, -9], [-5, -9]], true); }
        else if (kind === "share") { P([[-9, 8], [-9, 2], [-6, -2], [0, -3], [3, -3]], false); P([[3, -8], [9, -3], [3, 2]], false); }
        else if (kind === "heart") { P([[0, 9], [-9, 0], [-10, -5], [-7, -9], [-3, -9], [0, -6], [3, -9], [7, -9], [10, -5], [9, 0]], true, o.fill); }
        else if (kind === "comment") { P([[-10, -7], [10, -7], [10, 5], [-2, 5], [-7, 10], [-7, 5], [-10, 5]], true, o.fill); }
        else if (kind === "bookmark") { P([[-7, -10], [7, -10], [7, 10], [0, 5], [-7, 10]], true, o.fill); }
        else if (kind === "shareArrow") { P([[1, -10], [11, -1], [1, 8], [1, 3], [-6, 3], [-11, 9], [-10, 0], [-6, -4], [1, -4]], true, o.fill); }
        else if (kind === "home") { P([[-10, 0], [0, -9], [10, 0], [7, 0], [7, 9], [-7, 9], [-7, 0]], true, o.fill); }
        else if (kind === "user") { E(0, -5, 9); P([[-9, 10], [-8, 4], [-4, 1], [4, 1], [8, 4], [9, 10]], false); }
        else if (kind === "inbox") { P([[-10, -7], [10, -7], [10, 8], [-10, 8]], true); P([[-10, -7], [0, 1], [10, -7]], false); }
        else if (kind === "friends") { E(-4, -4, 8); E(5, -3, 6); P([[-11, 9], [-10, 4], [-6, 1], [-2, 1], [2, 4], [3, 9]], false); P([[5, 3], [9, 4], [11, 9]], false); }
        else if (kind === "play") { P([[-6, -9], [9, 0], [-6, 9]], true, true); }
        else if (kind === "pause") { P([[-6, -9], [-2, -9], [-2, 9], [-6, 9]], true, true); P([[2, -9], [6, -9], [6, 9], [2, 9]], true, true); }
        else if (kind === "next") { P([[-8, -8], [4, 0], [-8, 8]], true, true); P([[6, -8], [8, -8], [8, 8], [6, 8]], true, true); }
        else if (kind === "volume") { P([[-9, -3], [-5, -3], [0, -8], [0, 8], [-5, 3], [-9, 3]], true, true); P([[4, -5], [6, 0], [4, 5]], false); P([[7, -8], [10, 0], [7, 8]], false); }
        else if (kind === "notInterested") { E(0, 0, 18); P([[-6, -6], [6, 6]], false); }
        else if (kind === "noChannel") { E(0, 0, 18); P([[-8, 0], [8, 0]], false); }
        else if (kind === "check") { P([[-7, 0], [-2, 5], [8, -6]], false); }
        else if (kind === "plus") { P([[-7, 0], [7, 0]], false); P([[0, -7], [0, 7]], false); }
        else if (kind === "reels") { P([[-10, -10], [10, -10], [10, 10], [-10, 10]], true); P([[-10, -4], [10, -4]], false); P([[-4, -10], [0, -4]], false); P([[2, -10], [6, -4]], false); P([[-3, 0], [4, 4], [-3, 8]], true, true); }
        l.property("Position").setValue([x, y]);
        return l;
    };
    // YouTube logo: red rounded play badge + "YouTube" wordmark; (x, y) = left-middle, h = badge height
    U.ytLogo = function (c, name, x, y, h, wordmark) {
        var w = h * 1.42, b = A.rrect(c, name + "_badge", w, h, h * 0.24, U.YT.red, x + w / 2, y);
        var t = A.shape(c, name + "_tri"), g = A.group(t, "t"); A.path(g, [[-h * 0.16, -h * 0.22], [h * 0.24, 0], [-h * 0.16, h * 0.22]], true); A.fill(g, U.YT.white); t.property("Position").setValue([x + w / 2 + h * 0.02, y]);
        var L = [b, t];
        if (wordmark !== false) L.push(A.text(c, name + "_word", wordmark || "YouTube", h * 0.98, U.YT.ink, x + w + h * 0.12, y + h * 0.36, { font: A.BOLD, track: -60 }));
        return L;
    };

    // ---------------------------------------------------------------- camera rig: L = the canvas layer (3D, collapsed) in the scene comp
    // focus(t, d, [fx, fy] in canvas px, zoom, ease): canvas point lands in the comp centre at that zoom
    U.rig = function (scene, canvasComp, name) {
        var L = scene.layers.add(canvasComp); L.name = name || "CANVAS"; L.threeDLayer = true; L.collapseTransformation = true; L.motionBlur = true;
        try { L.audioEnabled = false; } catch (e) {}
        scene.motionBlur = true; try { scene.shutterAngle = 180; scene.shutterPhase = -90; } catch (e2) {}
        L.property("Position").setValue([scene.width / 2, scene.height / 2, 0]);
        // user 2026-10-21: camera was rough -> no rotation drift, one move at a time (never overlapping), each >= 1.2 s on the "camera" ease
        var R = { L: L, end: 0 };
        R.set = function (fx, fy, zoom) { L.property("Anchor Point").setValue([fx, fy, 0]); L.property("Scale").setValue([zoom * 100, zoom * 100, 100]); };
        R.focus = function (t, d, fx, fy, zoom) {
            t = Math.max(t, R.end + 0.08);   // starts only once the previous move has landed
            // long pans get more time (measured 2026-10-21: a 2000 px pan in 1.2 s peaked at ~290 px/frame): ~1100 screen px per extra second
            var a0 = U.val(L.property("Anchor Point"), t), z0 = U.val(L.property("Scale"), t)[0] / 100, zm = (z0 + zoom) / 2;
            var dist = Math.sqrt(Math.pow(fx - a0[0], 2) + Math.pow(fy - a0[1], 2)) * zm + Math.abs(zoom - z0) * 1500;
            d = Math.min(3.6, Math.max(1.2, d || 1.2, 0.9 + dist / 900));
            if (t + d > scene.duration - 0.1) { d = Math.max(0.8, scene.duration - 0.1 - t); if (d < 0.8) return; }
            var ap = L.property("Anchor Point"), sc = L.property("Scale");
            U.to(ap, t, d, [fx, fy, 0], "camera"); U.to(sc, t, d, [zoom * 100, zoom * 100, 100], "camera");
            R.end = t + d;
        };
        return R;
    };

    // ---------------------------------------------------------------- SFX cue log: builds call U.cue(edit seconds, kind, why); run_*.jsx writes U.CUES to data/premium_sfx.json
    U.CUES = [];
    U.cue = function (t, kind, why) { U.CUES.push('[' + (Math.round(t * 1000) / 1000) + ',"' + kind + '","' + String(why || "").replace(/"/g, "'") + '"]'); };
    U.writeCues = function (path) { var f = new File(path); f.encoding = "UTF-8"; f.open("w"); f.write("[" + U.CUES.join(",\n") + "]"); f.close(); return U.CUES.length + " cues"; };

    // ---------------------------------------------------------------- generic macOS app window; returns the content rect {x, y, w, h} + layers
    U.win = function (c, name, x, y, w, h, o) {
        o = o || {}; var tb = o.bar || 52, L = [];
        L.push(U.box(c, name + "_win", x, y, w, h, 20, o.bg || U.YT.white, { stroke: C.edge, sw: 2 }));
        L.push(U.box(c, name + "_bar", x + 1, y + 1, w - 2, tb - 1, 19, o.barCol || A.hex("#F3F3F3")));
        for (var d = 0; d < 3; d++) L.push(A.circle(c, name + "_dot" + d, 12, [A.hex("#FF5F57"), A.hex("#FEBC2E"), A.hex("#28C840")][d], x + 26 + d * 20, y + tb / 2));
        if (o.title) L.push(U.txt(c, name + "_title", o.title, 17, U.YT.grey, x + w / 2, y + tb / 2 + 6, { font: A.MED, just: "C", track: 0 }));
        return { x: x, y: y + tb, w: w, h: h - tb, L: L };
    };
    // ---------------------------------------------------------------- Google Docs (window + header + toolbar + grey canvas + white page)
    U.docs = function (c, name, x, y, w, h, title) {
        var Wn = U.win(c, name, x, y, w, h, { title: "docs.google.com" }), X = Wn.x, Yy = Wn.y, L = Wn.L;
        var ic = U.box(c, name + "_icon", X + 22, Yy + 16, 30, 40, 4, A.hex("#4285F4")); L.push(ic);
        for (var i = 0; i < 3; i++) L.push(A.rrect(c, name + "_iconL" + i, 16, 3, 1, U.YT.white, X + 30, Yy + 30 + i * 7, { anchor: "L" }));
        var tt = U.txt(c, name + "_docTitle", title, 20, U.YT.ink, X + 66, Yy + 34, { font: A.REG, track: 0 }); L.push(tt);
        L.push(U.txt(c, name + "_menu", "File    Edit    View    Insert    Format    Tools    Extensions    Help", 15, U.YT.grey, X + 66, Yy + 58, { font: A.REG, track: 0 }));
        L.push(U.box(c, name + "_share", X + w - 190, Yy + 18, 110, 40, 20, A.hex("#C2E7FF"))); L.push(U.txt(c, name + "_shareT", "Share", 16, U.YT.ink, X + w - 135, Yy + 44, { font: A.SEMI, just: "C", track: 0 }));
        L.push(A.circle(c, name + "_me", 36, A.hex("#7B5CD6"), X + w - 44, Yy + 38));
        L.push(U.box(c, name + "_tools", X + 16, Yy + 76, w - 32, 40, 20, A.hex("#EDF2FA")));
        for (var t = 0; t < 14; t++) L.push(A.rrect(c, name + "_tool" + t, t % 4 === 0 ? 2 : 18, t % 4 === 0 ? 20 : 14, 3, A.hex(t % 4 === 0 ? "#C7C7C7" : "#5F6368"), X + 44 + t * 34, Yy + 96, { opa: t % 4 === 0 ? 100 : 70 }));
        L.push(U.box(c, name + "_canvas", X + 1, Yy + 124, w - 2, h - 52 - 125, 0, A.hex("#F9FBFD")));
        var pw = Math.round(w * 0.6), px = X + (w - pw) / 2, py = Yy + 150;
        L.push(U.box(c, name + "_page", px, py, pw, h - 52 - 150, 0, U.YT.white, { stroke: A.hex("#E3E3E3"), sw: 1 }));
        return { L: L, title: tt, px: px + 70, py: py + 70, pw: pw - 140 };
    };
    // ---------------------------------------------------------------- Notion page (window + sidebar + title)
    U.notion = function (c, name, x, y, w, h, title, pages) {
        var Wn = U.win(c, name, x, y, w, h, { title: "notion.so" }), X = Wn.x, Yy = Wn.y, L = Wn.L;
        L.push(U.box(c, name + "_side", X + 1, Yy, 260, h - 53, 0, A.hex("#F7F7F5")));
        L.push(U.box(c, name + "_ws", X + 18, Yy + 18, 24, 24, 6, U.YT.ink)); L.push(U.txt(c, name + "_wsT", "Y", 15, U.YT.white, X + 30, Yy + 36, { font: A.SEMI, just: "C" }));
        L.push(U.txt(c, name + "_wsN", "Your Channel", 16, A.hex("#37352F"), X + 52, Yy + 36, { font: A.SEMI, track: 0 }));
        for (var i = 0; i < pages.length; i++) {
            if (i === 1) L.push(U.box(c, name + "_sel", X + 10, Yy + 66 + i * 34, 240, 30, 6, A.hex("#EBEBEA")));
            L.push(A.rrect(c, name + "_pg" + i, 14, 17, 2, null, X + 32, Yy + 81 + i * 34, { stroke: A.hex("#91918E"), sw: 1.5 }));
            L.push(U.txt(c, name + "_pgT" + i, pages[i], 15, A.hex("#5F5E5B"), X + 50, Yy + 86 + i * 34, { font: A.REG, track: 0 }));
        }
        L.push(U.txt(c, name + "_crumb", "Your Channel  /  Scripts  /  " + title, 14, A.hex("#787774"), X + 290, Yy + 32, { font: A.REG, track: 0 }));
        var tt = U.txt(c, name + "_title", title, 46, A.hex("#37352F"), X + 380, Yy + 160, { font: A.BOLD, track: -30 }); L.push(tt);
        return { L: L, x: X + 380, y: Yy + 210, title: tt };
    };
    // ---------------------------------------------------------------- Apple Notes card (overlay-sized)
    U.notes = function (c, name, x, y, w, h, title) {
        var L = [];
        L.push(U.box(c, name + "_card", x, y, w, h, 26, U.YT.white, { stroke: C.edge, sw: 2 }));
        L.push(U.icon(c, name + "_back", "back", x + 30, y + 40, 20, A.hex("#E0A800"), { sw: 2.6 })); L.push(U.txt(c, name + "_backT", "Notes", 19, A.hex("#E0A800"), x + 46, y + 47, { font: A.MED, track: 0 }));
        L.push(U.icon(c, name + "_more", "kebab", x + w - 30, y + 40, 18, A.hex("#E0A800")));
        L.push(U.txt(c, name + "_date", "21 October 2026 at 09:14", 13, A.hex("#8E8E93"), x + w / 2, y + 86, { font: A.REG, just: "C", track: 0 }));
        var tt = U.txt(c, name + "_title", title, 28, U.YT.ink, x + 28, y + 136, { font: A.BOLD, track: -20 }); L.push(tt);
        return { L: L, x: x + 28, y: y + 180, title: tt };
    };
    // Apple-style container morph: a pill (w0 x h0) grows into the card (w x h) around its centre; returns the layer (its Size/Roundness keyed)
    U.morphCard = function (c, name, cx, cy, w, h, t, o) {
        o = o || {}; var w0 = o.w0 || 170, h0 = o.h0 || 56, l = A.shape(c, name), g = A.group(l, "box"), rc = g.property("Contents").addProperty("ADBE Vector Shape - Rect");
        if (o.stroke !== false) A.stroke(g, o.stroke || C.edge, o.sw || 2); A.fill(g, o.fill || U.YT.white);
        rc = l.property("Contents").property("box").property("Contents").property("ADBE Vector Shape - Rect");   // adding stroke/fill invalidates the old ref
        l.property("Position").setValue([cx, cy]); rc.property("Roundness").setValue(h0 / 2);
        l.property("Opacity").setValue(0); U.mv(l.property("Opacity"), t, 0.25, 0, 100, "easyEase");
        U.mv(rc.property("Size"), t, o.d || 1.0, [w0, h0], [w, h], "camera"); U.mv(rc.property("Roundness"), t, o.d || 1.0, h0 / 2, o.r || 26, "camera");
        U.mv(l.property("Scale"), t, 0.9, [85, 85], [100, 100], "fastSettle");
        if (o.shadow !== false) A.shadow(l, o.shadowK || 1.4);
        return l;
    };
    // equalizer bars (Spotify "now playing"), animated by expression
    U.eq = function (c, name, x, y, col) {
        var L = [];
        for (var i = 0; i < 3; i++) { var b = A.rrect(c, name + i, 4, 16, 1, col, x + i * 6, y, {}); b.property("Scale").expression = "[100, 35 + 65 * Math.abs(Math.sin(time * " + (5 + i * 2.3) + " + " + i + "))]"; L.push(b); }
        return L;
    };
})(UI);
