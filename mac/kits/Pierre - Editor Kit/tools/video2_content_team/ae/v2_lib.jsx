// v2_lib.jsx -- Pierre Video 2 scene engine (After Effects 26, driven through BridgeTalk from Premiere).
// Identity: Video 1 light theme (stage #E8E8E8, burgundy #550411, ink #141414, pills #2D2D2D, Inter).
// Motion: Matt Gray kit ported to that palette -- fast front-loaded entrances (5-8 frames, linear-out + 88 % ease-in on the
// landing key = expo-like ease-out), builds on the spoken word, slow push-in on stage scenes, exits on the cut.
// Every scene comp: 1920x1080, 25 fps, rebuilt IN PLACE (same name -> Dynamic Link stays valid), one CTRL_ null with the
// brand colours (Color Controls, linked to shape fills by expression) and any number that animates (Slider), live text layers.
var V2 = (function () {
    var L = {};
    L.FPS = 25; L.W = 1920; L.H = 1080; L.FR = 1 / 25;
    L.hex = function (h) { h = h.replace("#", ""); return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255]; };
    L.C = { stage: L.hex("e8e8e8"), bur: L.hex("550411"), bur2: L.hex("8a0a22"), ink: L.hex("141414"), pill: L.hex("2d2d2d"), white: [1, 1, 1],
            sec: L.hex("555555"), mut: L.hex("9b9b9b"), card: L.hex("f3f3f3"), line: L.hex("c4c4c4"), kick: L.hex("262626") };
    L.F = { bold: "Inter-Bold", semi: "Inter-SemiBold", med: "Inter-Medium", reg: "Inter-Regular" };
    L.log = [];

    // ------------------------------------------------------------ project structure
    L.folder = function (name) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FolderItem && it.name === name) return it; }
        return app.project.items.addFolder(name);
    };
    L.findComp = function (name) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name === name) return it; }
        return null;
    };
    L.comp = function (name, dur, folderName) {   // rebuild in place: same CompItem (keeps the Premiere Dynamic Link), layers cleared
        var c = L.findComp(name);
        if (c) { while (c.numLayers > 0) c.layer(1).remove(); c.duration = dur; c.frameRate = L.FPS; c.width = L.W; c.height = L.H; }
        else c = app.project.items.addComp(name, L.W, L.H, 1, dur, L.FPS);
        c.parentFolder = L.folder(folderName || "V2_SCENES"); c.bgColor = [0, 0, 0];
        return c;
    };
    L.footage = function (path) {
        var f = new File(path);
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); try { if (it instanceof FootageItem && it.file && it.file.fsName.toLowerCase() === f.fsName.toLowerCase()) return it; } catch (e) {} }
        var it2 = app.project.importFile(new ImportOptions(f)); it2.parentFolder = L.folder("V2_FOOTAGE"); return it2;
    };

    // ------------------------------------------------------------ keys and easing
    // K(prop, [[t, v], ...], mode): "out" = snappy expo-like ease-out into every key (house ease), "io" = smooth in-out,
    // "lin" = linear, "hold" = hold keys. Times are comp seconds.
    L.K = function (prop, arr, mode) {
        mode = mode || "out";
        var idx = [];
        for (var i = 0; i < arr.length; i++) { prop.setValueAtTime(Math.max(0, arr[i][0]), arr[i][1]); }
        for (var i2 = 0; i2 < arr.length; i2++) idx.push(prop.nearestKeyIndex(Math.max(0, arr[i2][0])));
        if (!arr.length) for (var a = 1; a <= prop.numKeys; a++) idx.push(a);   // K(prop, [], mode): re-ease every key
        var dims = 1, v = prop.value;
        if (v instanceof Array && prop.propertyValueType !== PropertyValueType.TwoD_SPATIAL && prop.propertyValueType !== PropertyValueType.ThreeD_SPATIAL) dims = v.length;
        function ez(sp, inf) { var e = []; for (var d = 0; d < dims; d++) e.push(new KeyframeEase(sp, inf)); return e; }
        for (var q = 0; q < idx.length; q++) {
            var k = idx[q];
            try {
                if (mode === "hold") { prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); continue; }
                if (mode === "lin") { prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR); continue; }
                if (mode === "io") { prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER); prop.setTemporalEaseAtKey(k, ez(0, 70), ez(0, 70)); continue; }
                // "out" (house ease, smoothed 2026-10-15): leave every key from rest with a short 40 % ramp (no velocity jump),
                // land with a long 88 % ease -> soft start, fast middle, long settle (was: linear out = jerky start)
                prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER); prop.setTemporalEaseAtKey(k, ez(0, 88), ez(0, 40));
            } catch (e) { L.log.push("ease " + prop.name + " k" + k + ": " + e); }
            try { if (prop.isSpatial) { prop.setSpatialAutoBezierAtKey(k, false); prop.setSpatialContinuousAtKey(k, false); } } catch (e2) {}
        }
        return prop;
    };
    L.tr = function (l, name) { return l.property("ADBE Transform Group").property(name); };
    L.pos = function (l) { return L.tr(l, "ADBE Position"); };
    L.scl = function (l) { return L.tr(l, "ADBE Scale"); };
    L.opa = function (l) { return L.tr(l, "ADBE Opacity"); };
    L.rot = function (l) { return L.tr(l, "ADBE Rotate Z"); };

    // ------------------------------------------------------------ controls
    L.ctrl = function (c, name, extra) {
        var n = c.layers.addNull(c.duration); n.name = "CTRL_" + name; n.label = 11;
        L.tr(n, "ADBE Position").setValue([60, 60]);
        var fx = n.property("ADBE Effect Parade"), cols = [["Accent", L.C.bur], ["Ink", L.C.ink], ["Card", L.C.card], ["Pill", L.C.pill], ["Stage", L.C.stage], ["Light", L.C.white]];
        for (var i = 0; i < cols.length; i++) { var e = fx.addProperty("ADBE Color Control"); e.name = cols[i][0]; e.property("ADBE Color Control-0001").setValue(cols[i][1]); }
        var s = fx.addProperty("ADBE Slider Control"); s.name = "Push-in %"; s.property("ADBE Slider Control-0001").setValue(3);
        if (extra) for (var j = 0; j < extra.length; j++) { var x = fx.addProperty("ADBE Slider Control"); x.name = extra[j][0]; x.property("ADBE Slider Control-0001").setValue(extra[j][1]); }
        L.CTRL = n.name; return n;
    };
    L.cref = function (eff) { return 'thisComp.layer("' + L.CTRL + '").effect("' + eff + '")("Color")'; };
    L.sref = function (eff) { return 'thisComp.layer("' + L.CTRL + '").effect("' + eff + '")("Slider")'; };
    L.camNull = function (c, name, cx, cy) {   // parent null at (cx, cy) with anchor 0 -> children use coords relative to (cx, cy)
        var n = c.layers.addNull(c.duration); n.name = name; L.tr(n, "ADBE Anchor Point").setValue([0, 0]); L.pos(n).setValue([cx, cy]); return n;
    };
    L.pushIn = function (n) {   // slow push across the comp, amount from the CTRL slider (house rule: every stage scene keeps moving)
        L.scl(n).expression = "var p = " + L.sref("Push-in %") + "; var s = linear(time, 0, thisComp.duration, 100, 100 + p); [s, s];";
    };
    L.parent = function (l, p) { l.parent = p; return l; };

    // ------------------------------------------------------------ shapes (positions are in the parent's space when parented)
    function grp(l) { var g = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"); return g; }
    function fill(gc, col, ref) { var f = gc.addProperty("ADBE Vector Graphic - Fill"); f.property("ADBE Vector Fill Color").setValue(col); if (ref) f.property("ADBE Vector Fill Color").expression = L.cref(ref); return f; }
    function stroke(gc, col, w, ref) { var s = gc.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Color").setValue(col); s.property("ADBE Vector Stroke Width").setValue(w); s.property("ADBE Vector Stroke Line Cap").setValue(2); s.property("ADBE Vector Stroke Line Join").setValue(2); if (ref) s.property("ADBE Vector Stroke Color").expression = L.cref(ref); return s; }
    L.rrect = function (c, name, w, h, r, col, x, y, o) {
        o = o || {}; var l = c.layers.addShape(); l.name = name; var g = grp(l), gc = g.property("ADBE Vectors Group");
        var rc = gc.addProperty("ADBE Vector Shape - Rect"); rc.property("ADBE Vector Rect Size").setValue([w, h]); rc.property("ADBE Vector Rect Roundness").setValue(r);
        if (o.stroke) stroke(gc, o.stroke, o.sw || 3, o.strokeRef);
        if (col) fill(gc, col, o.ref);
        if (o.parent) l.parent = o.parent;
        L.pos(l).setValue([x, y]); if (o.opa !== undefined) L.opa(l).setValue(o.opa);
        l.rect = l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Shape - Rect");   // re-fetch: adding props invalidates refs
        return l;
    };
    L.ellipse = function (c, name, d, col, x, y, o) {
        o = o || {}; var l = c.layers.addShape(); l.name = name; var g = grp(l), gc = g.property("ADBE Vectors Group");
        gc.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([d, d]);
        if (o.stroke) stroke(gc, o.stroke, o.sw || 3, o.strokeRef);
        if (col) fill(gc, col, o.ref);
        if (o.parent) l.parent = o.parent;
        L.pos(l).setValue([x, y]); return l;
    };
    // open/closed path (points in layer space; layer sits at 0,0 of its parent) + Trim Paths (l.trimEnd)
    L.path = function (c, name, pts, o) {
        o = o || {}; var l = c.layers.addShape(); l.name = name; var g = grp(l), gc = g.property("ADBE Vectors Group");
        var sh = new Shape(); sh.vertices = pts; sh.closed = !!o.closed;
        if (o.inT) sh.inTangents = o.inT; if (o.outT) sh.outTangents = o.outT;
        gc.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(sh);
        if (o.stroke) stroke(gc, o.stroke, o.sw || 3, o.strokeRef);
        if (o.fill) fill(gc, o.fill, o.ref);
        if (o.trim !== false) { gc.addProperty("ADBE Vector Filter - Trim"); l.trimEnd = l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Filter - Trim").property("ADBE Vector Trim End"); }
        if (o.parent) l.parent = o.parent;
        L.pos(l).setValue([0, 0]); L.tr(l, "ADBE Anchor Point").setValue([0, 0]);
        return l;
    };
    L.shadow = function (l, dist, soft, opa) {
        var e = l.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
        e.property("ADBE Drop Shadow-0001").setValue([0, 0, 0]); e.property("ADBE Drop Shadow-0002").setValue(opa * 2.55);
        e.property("ADBE Drop Shadow-0003").setValue(180); e.property("ADBE Drop Shadow-0004").setValue(dist); e.property("ADBE Drop Shadow-0005").setValue(soft);
        return e;
    };

    // ------------------------------------------------------------ text (live text layers; position = baseline anchor)
    L.text = function (c, name, str, size, col, x, y, o) {
        o = o || {}; if (o.caps) str = String(str).toUpperCase(); var l = c.layers.addText(str); l.name = name;
        var st = l.property("Source Text"), td = st.value;
        td.resetCharStyle(); td.resetParagraphStyle();
        td.font = o.font || L.F.bold; td.fontSize = size; td.applyFill = true; td.fillColor = col; td.applyStroke = false;
        td.tracking = (o.track === undefined ? -30 : o.track);
        td.justification = o.just === "C" ? ParagraphJustification.CENTER_JUSTIFY : (o.just === "R" ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.LEFT_JUSTIFY);
        st.setValue(td);
        if (o.parent) l.parent = o.parent;
        L.pos(l).setValue([x, y]);
        if (o.shadow) L.shadow(l, 0, 14, 45);
        return l;
    };
    L.tw = function (l) { return l.sourceRectAtTime(0, false).width; };

    // ------------------------------------------------------------ reusable precomps
    // TOKEN_Person (light chip, ink glyph) and TOKEN_PersonActive (burgundy chip, white glyph): the team motif of the video
    L.tokenComp = function (active) {
        var name = active ? "TOKEN_PersonActive" : "TOKEN_Person", c = L.findComp(name);
        if (c) { if (c.duration < 600) c.duration = 600; for (var il = 1; il <= c.numLayers; il++) if (c.layer(il).outPoint < c.duration) c.layer(il).outPoint = c.duration; return c; }   // long: token layers must last as long as any scene
        c = app.project.items.addComp(name, 160, 160, 1, 600, L.FPS); c.parentFolder = L.folder("V2_PRECOMPS");
        var bg = active ? L.C.bur : L.C.stage, fg = active ? L.C.white : L.C.ink;
        L.rrect(c, "CARD_Chip", 140, 140, 36, bg, 80, 80);
        L.ellipse(c, "FX_Head", 40, fg, 80, 58);
        L.rrect(c, "FX_Body", 76, 40, 20, fg, 80, 106);
        return c;
    };
    // a token instance (+ optional active twin that can be faded in) at x, y; returns {l, on}
    L.token = function (c, name, x, y, size, o) {
        o = o || {}; var s = size / 140 * 100;
        var l = c.layers.add(L.tokenComp(false)); l.outPoint = c.duration; l.name = "TOKEN_" + name; if (o.parent) l.parent = o.parent;
        L.pos(l).setValue([x, y]); L.scl(l).setValue([s, s]); L.shadow(l, 6, 24, 35);
        var on = null;
        if (o.active) { on = c.layers.add(L.tokenComp(true)); on.outPoint = c.duration; on.name = "TOKEN_" + name + "_Active"; if (o.parent) on.parent = o.parent; L.pos(on).setValue([x, y]); L.scl(on).setValue([s, s]); L.opa(on).setValue(0); }
        return { l: l, on: on, s: s };
    };
    L.finish = function (c) {   // motion blur on every layer that moves (2026-10-15 smoothing), then save
        try { c.motionBlur = true; c.shutterAngle = 180; c.shutterPhase = -90; } catch (e) {}
        for (var mb = 1; mb <= c.numLayers; mb++) { var ly = c.layer(mb), tg = ly.property("ADBE Transform Group"), mv = false;
            try { mv = tg.property("ADBE Position").numKeys > 0 || tg.property("ADBE Scale").numKeys > 0 || tg.property("ADBE Rotate Z").numKeys > 0 || tg.property("ADBE Position").expression !== ""; } catch (e2) {}
            if (mv) { try { ly.motionBlur = true; } catch (e3) {} } }
        if (L.NOSTEP) for (var ns = 1; ns <= c.numLayers; ns++) { var nl = c.layer(ns); if (L.NOSTEP[nl.name]) nl.enabled = false; }   // full-frame STEP scenes replace these
        app.project.save(); return c.name + " ok (" + c.numLayers + " layers, " + c.duration.toFixed(2) + " s)" + (L.log.length ? " | " + L.log.slice(0, 4).join("; ") : ""); };
    return L;
})();

// ================================================================ scene kit (added 2026-10-14, after-hook scenes)
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/out/word_times.jsx"));
(function (L) {
    // word time on the actual timeline (start, or end with e=1); falls back to the nearest kept word
    // scene cut between two words: frame-rounded midpoint of word a's end and word b's start (user re-cut 2026-10-15: no hard-coded times)
    L.mid = function (a, b) { return Math.round((L.w(a, 1) + L.w(b)) / 2 * 25) / 25; };
    L.SEQ_END = 1228.80;   // sequence end after the user's re-cut (read 2026-10-15)
    L.w = function (i, e) { for (var d = 0; d < 40; d++) { var a = WT[String(i + d)] || WT[String(i - d)]; if (a) return e ? a[1] : a[0]; } throw new Error("no word near " + i); };
    L.roundRect = function (x0, y0, x1, y1, r) {   // Shape: rounded rectangle in layer space
        var k = r * 0.5523, sh = new Shape();
        sh.vertices = [[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]];
        sh.inTangents = [[-k, 0], [0, 0], [0, -k], [0, 0], [k, 0], [0, 0], [0, k], [0, 0]];
        sh.outTangents = [[0, 0], [k, 0], [0, 0], [0, k], [0, 0], [-k, 0], [0, 0], [0, -k]]; sh.closed = true; return sh;
    };
    L.ellipseShape = function (cx, cy, rx, ry) {
        var k = 0.5523, sh = new Shape();
        sh.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
        sh.inTangents = [[-rx * k, 0], [0, -ry * k], [rx * k, 0], [0, ry * k]]; sh.outTangents = [[rx * k, 0], [0, ry * k], [-rx * k, 0], [0, -ry * k]]; sh.closed = true; return sh;
    };
    // light stage (V1 #E8E8E8 + soft lighter centre), visible behind the host as it shrinks
    L.stage = function (c) {
        var bg = c.layers.addSolid(L.C.stage, "CARD_Stage", L.W, L.H, 1, c.duration);
        var g = L.ellipse(c, "FX_StageGlow", 1500, [1, 1, 1], 1100, 520); L.opa(g).setValue(45);
        var gb = g.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2"); gb.property("ADBE Gaussian Blur 2-0001").setValue(260);
        return bg;
    };
    // the host: AROLL_MASTER (exact Premiere V1 replica) starts as the full frame and shrinks into a card/circle.
    // box = {x, y, w, h, r} on screen (circle: r = w/2), face = point of the source frame kept in the centre of the card.
    // tA..tB shrink, tC..tD grow back to the full frame (omit tC for a scene that ends on a cut). Comp time 0 = edit time cs.
    L.NOSTEP = { "TXT_Step": 1, "TXT_StepTitle": 1, "FX_StepRule": 1, "CARD_StepBg": 1, "FX_StepBorder": 1 };   // user 2026-10-15: steps get their own full-frame roadmap scenes
    L.CUT = true;   // user 2026-10-14: no A-roll -> card/circle shrink or grow-back (glitchy); host frame is static, straight cuts in and out
    L.host = function (c, cs, box, face, tA, tB, tC, tD, name) {
        if (L.CUT) { tA = -1; tB = -0.5; tC = null; tD = null; }
        var m = L.findComp("AROLL_MASTER"), l = c.layers.add(m); l.name = name || "HOST_Card"; l.startTime = -cs;
        try { l.audioEnabled = false; } catch (e) {}
        var s = Math.max(box.w / 1920, box.h / 1080) * 100 * (box.zoom || 1.6);   // crop into the face (1.6 x the cover scale)
        s = Math.min(s, 100);
        var sc = s / 100, hw = box.w / 2 / sc, hh = box.h / 2 / sc, fx = face[0], fy = face[1];
        var full = L.roundRect(0, 0, 1920, 1080, 0.01), crop = (box.circle ? L.ellipseShape(fx, fy, hw, hh) : L.roundRect(fx - hw, fy - hh, fx + hw, fy + hh, (box.r || 34) / sc));
        if (box.circle) full = L.ellipseShape(960, 540, 1400, 1400);
        var mk = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); var ms = mk.property("ADBE Mask Shape");
        L.tr(l, "ADBE Anchor Point").setValue([960, 540]);
        var pos = L.pos(l), scl = L.scl(l), anc = L.tr(l, "ADBE Anchor Point");
        L.K(anc, [[tA, [960, 540]], [tB, [fx, fy]]], "out"); L.K(pos, [[tA, [960, 540]], [tB, [box.x, box.y]]], "out");
        L.K(scl, [[tA, [100, 100]], [tB, [s, s]]], "out"); L.K(ms, [[tA, full], [tB, crop]], "out");
        if (tC !== undefined && tC !== null) {
            L.K(anc, [[tC, [fx, fy]], [tD, [960, 540]]], "out"); L.K(pos, [[tC, [box.x, box.y]], [tD, [960, 540]]], "out");
            L.K(scl, [[tC, [s, s]], [tD, [100, 100]]], "out"); L.K(ms, [[tC, crop], [tD, full]], "out");
        }
        var sh = L.shadow(l, 10, 50, 0); L.K(sh.property("ADBE Drop Shadow-0002"), [[tA, 0], [tB, 70]], "lin");
        if (tC !== undefined && tC !== null) L.K(sh.property("ADBE Drop Shadow-0002"), [[tC, 70], [tD, 0]], "lin");
        return l;
    };
    // burgundy border that draws around the host card (Matt Gray step card, V1 accent)
    L.border = function (c, box, t, sw) {
        var b = L.rrect(c, "FX_CardBorder", box.w + 26, box.h + 26, (box.r || 34) + 13, null, box.x, box.y, { stroke: L.C.bur, sw: sw || 12, strokeRef: "Accent" });
        var gc = b.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group"); gc.addProperty("ADBE Vector Filter - Trim");
        var te = b.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Filter - Trim").property("ADBE Vector Trim End");
        if (L.CUT) te.setValue(100); else L.K(te, [[t, 0], [t + 0.4, 100]], "out");
        return b;
    };
    // step header: "STEP 0N" grey + bold title, appears on the spoken words
    L.stepHeader = function (c, n, title, x, y, t) {
        var k = L.text(c, "TXT_Step", "Step " + (n < 10 ? "0" + n : n), 34, L.C.sec, x, y, { font: L.F.semi, track: 20 });
        var ti = L.text(c, "TXT_StepTitle", title, 76, L.C.ink, x, y + 92, { track: -40 });
        var hl = L.rrect(c, "FX_StepRule", 140, 6, 3, L.C.bur, x + 70, y + 132, { ref: "Accent" });
        L.tr(hl, "ADBE Anchor Point").setValue([-70, 0]); L.pos(hl).setValue([x, y + 132]);
        return [k, ti, hl];
    };
    // app window: rounded card + top bar with three dots + title
    L.window = function (c, name, x, y, w, h, title, o) {
        o = o || {}; var p = L.camNull(c, "WIN_" + name, x, y); if (o.parent) p.parent = o.parent;
        var bg = L.rrect(c, "CARD_" + name, w, h, 24, L.C.white, 0, 0, { parent: p }); L.shadow(bg, 8, 60, 22);
        var bar = L.rrect(c, "CARD_" + name + "_Bar", w, 54, 0, L.hex("f1f1f1"), 0, -h / 2 + 27, { parent: p });
        var mk = bar; // keep bar square-cornered under the rounded card: small inset
        for (var i = 0; i < 3; i++) L.ellipse(c, "FX_" + name + "_Dot" + i, 14, [L.hex("d6d6d6"), L.hex("d6d6d6"), L.hex("d6d6d6")][i], -w / 2 + 28 + i * 22, -h / 2 + 27, { parent: p });
        var t = title ? L.text(c, "TXT_" + name + "_Title", title, 22, L.C.sec, -w / 2 + 100, -h / 2 + 35, { font: L.F.semi, track: 0, parent: p }) : null;
        return { p: p, bg: bg, bar: bar, title: t };
    };
    // generic entrance used everywhere (opacity 2 f + slide/scale/rotation, house ease)
    L.appear = function (l, t, o) {
        o = o || {}; var d = o.d || 0.4, p = L.pos(l).value;   // smoothed 2026-10-15 (was 0.28 s / 0.09 s fade)
        L.K(L.opa(l), [[t - 0.01, 0], [t + 0.16, o.opa === undefined ? 100 : o.opa]], "lin");
        if (o.dx || o.dy) L.K(L.pos(l), [[t, [p[0] + (o.dx || 0), p[1] + (o.dy || 0)]], [t + d, p]], "out");
        if (o.from) { var s = L.scl(l).value; L.K(L.scl(l), [[t, [s[0] * o.from, s[1] * o.from]], [t + d, [s[0], s[1]]]], "out"); }
        if (o.rot) L.K(L.rot(l), [[t, o.rot], [t + d, 0]], "out");
        return l;
    };
    L.hide = function (l, t, d) { if (L.CUT && t > l.containingComp.duration - 0.7) return l;   // straight cut: nothing fades out at the end
        var v = L.opa(l).valueAtTime(Math.max(0, t), false); L.K(L.opa(l), [[t, v], [t + (d || 0.16), 0]], "lin"); return l; };
    L.hold0 = function (l, t) { L.K(L.opa(l), [[0, 0], [t, 0]], "hold"); };
})(V2);
