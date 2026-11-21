// Joanna Wiebe graphics library (ExtendScript ES3). Brand + motion values from _study/JOANNA_STYLE_BIBLE.md (1080p specs x2 for 4K).
// Rules: tan bg, Montserrat ExtraBold caps, one accent per phrase (blue = answer, red = problem), words CUT ON at the spoken
// frame (hold keys), slow constant push-in, 4-frame landing rise, expo-out entrances 14-20 f, no bounce/overshoot/glow/blur.
var J = J || {};
(function (A) {
    A.W = 3840; A.H = 2160; A.FPS = 24000 / 1001; A.FR = 1 / A.FPS;
    A.hex = function (h) { h = h.replace("#", ""); return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255]; };
    A.C = { tan: A.hex("#F6EFEA"), blue: A.hex("#2896FE"), red: A.hex("#F0023E"), dark: A.hex("#2E2C2A"), card: A.hex("#FDF8F3"),
            lblue: A.hex("#A8CFDC"), paper: A.hex("#EFE8E0"), rim: A.hex("#A39C93"), slot: A.hex("#E3DAD0"), white: [1, 1, 1], ghost: A.hex("#D9D0C7") };
    A.F = { bold: "Montserrat-ExtraBold", serif: "KazimirText-Regular", serifIt: "KazimirText-It" };
    A.snap = function (t) { return Math.round(t * A.FPS) / A.FPS; };
    A.ROOTDIR = "F:/Adobe PR X Claude/Joanna/";
    A.RECENTER = true;    // line stays centred: it snaps (hold key, no slide) to the new centre as each word lands

    A.folder = function (name) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FolderItem && it.name === name) return it; }
        return app.project.items.addFolder(name);
    };
    A.findComp = function (name) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name === name) return it; }
        return null;
    };
    A.footage = function (path) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FootageItem && it.file && it.file.fsName.replace(/\\/g, "/") === new File(path).fsName.replace(/\\/g, "/")) {
            A._rl = A._rl || {}; if (!A._rl[path]) { try { it.mainSource.reload(); } catch (e) {} A._rl[path] = 1; }   // pick up regenerated PNGs once per build
            return it; } }
        var f = app.project.importFile(new ImportOptions(new File(path))); f.parentFolder = A.folder("_assets"); return f;
    };
    // fresh comp (an existing comp of the same name is removed first so rebuilds are clean)
    A.comp = function (name, dur, bg) {
        var c = A.findComp(name);   // reuse the existing comp (keeps Premiere's Dynamic Link to it), clear its layers
        if (c) { while (c.numLayers > 0) c.layer(1).remove(); c.duration = dur; }
        else { c = app.project.items.addComp(name, A.W, A.H, 1, dur, A.FPS); c.parentFolder = A.folder("JOANNA_GFX"); }
        if (bg !== false) {
            var s = c.layers.addSolid(A.C.tan, "BG tan", A.W, A.H, 1); s.locked = false;
            var n = s.Effects.addProperty("ADBE Noise"); n.property(1).setValue(1.6); n.property(2).setValue(0);   // paper grain, mono
            s.moveToEnd();
        }
        return c;
    };
    // scene root: everything parents to it; slow constant push-in + landing rise on the cut
    A.root = function (c, opt) {
        opt = opt || {};
        var r = c.layers.addNull(c.duration); r.name = "ROOT"; r.property("Anchor Point").setValue([0, 0]); r.property("Position").setValue([A.W / 2, A.H / 2]);
        var sc = r.property("Scale"), push = opt.push === undefined ? 3.5 : opt.push;
        sc.setValueAtTime(0, [100, 100]); sc.setValueAtTime(c.duration, [100 + push, 100 + push]);
        return r;
    };
    // landing rise on the cut: call AFTER all layers are parented to the root (parenting at t=0 bakes the root's position)
    A.land = function (r) { };
    // scene push (ref: graphic -> graphic slides sideways, ~10 f, slow-fast-slow). inF/outF in frames at the start/end
    A.push = function (r, c, inF, outF) {
        var p = r.property("Position"), base = p.value, d = c.duration;
        if (inF) { p.setValueAtTime(0, [base[0] + A.W, base[1]]); p.setValueAtTime(inF * A.FR, base); A.easeInOut(p, p.nearestKeyIndex(0), p.nearestKeyIndex(inF * A.FR)); }
        if (outF) { var t1 = d - outF * A.FR; p.setValueAtTime(t1, base); p.setValueAtTime(d, [base[0] - A.W, base[1]]); A.easeInOut(p, p.nearestKeyIndex(t1), p.nearestKeyIndex(d)); }
    };
    // smooth ease-out between key k and k2 (ref measured: starts ~1.8x average speed, long soft settle; no overshoot)
    A.easeOut = function (prop, k, k2) { A.ease(prop, k, k2, 0, 50, 80); };   // user: smooth S-curve, gentle start + long soft settle
    // slow-fast-slow (scene pushes, moves between two rest states)
    A.easeInOut = function (prop, k, k2) { A.ease(prop, k, k2, 0, 70, 70); };
    A.ease = function (prop, k, k2, spMul, inflOut, inflIn) {
        var dims = prop.value instanceof Array ? prop.value.length : 1;
        if (prop.propertyValueType === PropertyValueType.TwoD_SPATIAL || prop.propertyValueType === PropertyValueType.ThreeD_SPATIAL) dims = 1;
        var v0 = prop.keyValue(k), v1 = prop.keyValue(k2), dt = prop.keyTime(k2) - prop.keyTime(k), dist = 0;
        if (v0 instanceof Array) { for (var i = 0; i < v0.length; i++) dist += (v1[i] - v0[i]) * (v1[i] - v0[i]); dist = Math.sqrt(dist); } else dist = Math.abs(v1 - v0);
        var outE = [], inE = [];
        for (var d = 0; d < dims; d++) { outE.push(new KeyframeEase(dist / dt * spMul, inflOut)); inE.push(new KeyframeEase(0, inflIn)); }
        prop.setTemporalEaseAtKey(k, prop.keyInTemporalEase(k), outE);
        prop.setTemporalEaseAtKey(k2, inE, prop.keyOutTemporalEase(k2));
    };
    // soft reveal for objects (not words): rise dy px + fade in over n frames from t (ref logos/badges rise in)
    A.reveal = function (l, t, o) {
        o = o || {}; t = A.snap(t); var n = o.n || 24, dy = o.dy === undefined ? 60 : o.dy;
        var op = l.property("Opacity"), ov = op.value;
        op.setValueAtTime(t, 0); op.setValueAtTime(t + Math.round(n * 0.6) * A.FR, ov);
        if (t > 0) { op.setValueAtTime(0, 0); }
        A.ease(op, op.nearestKeyIndex(t), op.nearestKeyIndex(t + Math.round(n * 0.6) * A.FR), 0, 33, 66);
        if (dy) {
            var p = l.property("Position");
            if (p.numKeys === 0) { var v = p.value; p.setValueAtTime(t, [v[0], v[1] + dy]); p.setValueAtTime(t + n * A.FR, v); A.easeOut(p, p.nearestKeyIndex(t), p.nearestKeyIndex(t + n * A.FR)); }
        }
        if (o.also) for (var i = 0; i < o.also.length; i++) { var q = o.also[i].property("Opacity"); q.setValueAtTime(0, 0); q.setValueAtTime(t, 0); q.setValueAtTime(t + Math.round(n * 0.6) * A.FR, 100); }
    };
    A.parent = function (l, r) { if (r) l.parent = r; return l; };
    // hold-cut opacity: hidden until t (on the spoken frame), optional cut-off at t2
    A.cutOn = function (l, t, t2) {
        var o = l.property("Opacity"); t = A.snap(t);
        if (t > 0) { o.setValueAtTime(0, 0); o.setValueAtTime(t, 100); }
        if (t2 !== undefined) o.setValueAtTime(A.snap(t2), 0);
        for (var k = 1; k <= o.numKeys; k++) o.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD);
    };
    A.text = function (c, str, o) {
        o = o || {};
        var l = c.layers.addText(str); var tp = l.property("Source Text"), td = tp.value;
        td.resetCharStyle(); td.font = o.font || A.F.bold; td.fontSize = o.size || 120; td.fillColor = o.color || A.C.dark;
        td.applyFill = true; td.applyStroke = false; td.tracking = o.tracking || 0;
        td.justification = o.just === "L" ? ParagraphJustification.LEFT_JUSTIFY : (o.just === "R" ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.CENTER_JUSTIFY);
        if (o.leading) { td.autoLeading = false; td.leading = o.leading; }
        tp.setValue(td); l.name = (o.name || str).substr(0, 40);
        return l;
    };
    A.width = function (l) { var r = l.sourceRectAtTime(0, false); return r.width; };
    // one line of words, each its own layer, cut on at its time. words: [[text, t, colorKey]]; align C/L/R about x; baseline y
    A.line = function (c, words, x, y, o) {
        o = o || {}; var size = o.size || 120, gap = size * 0.26, ls = [], ws = [], tot = 0;
        for (var i = 0; i < words.length; i++) {
            var w = words[i], col = w[2] ? (A.C[w[2]] || w[2]) : (o.color || A.C.dark);
            var l = A.text(c, w[0], { size: size, color: col, font: o.font, just: "L" });
            ls.push(l); ws.push(A.width(l)); tot += ws[i] + (i ? gap : 0);
        }
        var cx = o.align === "L" ? x : (o.align === "R" ? x - tot : x - tot / 2);
        var timed = true; for (var q = 0; q < words.length; q++) if (words[q][1] === null || words[q][1] === undefined) timed = false;
        var ctr = null;
        if (A.RECENTER && o.align !== "L" && o.align !== "R" && timed && words.length > 1) {   // (off: user wants plain text, words cut on in place)
            ctr = c.layers.addNull(c.duration); ctr.name = "line ctr"; ctr.property("Anchor Point").setValue([0, 0]); ctr.property("Position").setValue([0, 0]);
            A.parent(ctr, o.parent);
        }
        for (var j = 0; j < ls.length; j++) {
            var r = ls[j].sourceRectAtTime(0, false);
            ls[j].property("Position").setValue([cx - r.left, y]); cx += ws[j] + gap;
            A.parent(ls[j], ctr || o.parent);
            if (words[j][1] !== null && words[j][1] !== undefined) A.cutOn(ls[j], words[j][1], o.off);
        }
        if (ctr) {
            var cp = ctr.property("Position"), base = cp.value, acc = 0, prev = null;
            for (var k = 0; k < ls.length; k++) {
                acc += ws[k] + (k ? gap : 0);
                var off = (tot - acc) / 2, tk = A.snap(words[k][1]);
                var nxt = k + 1 < ls.length ? A.snap(words[k + 1][1]) : tk + 1;
                var n = Math.max(1, Math.min(6, Math.round((nxt - tk) * A.FPS) - 1));
                if (prev === null) { cp.setValueAtTime(0, [base[0] + off, base[1]]); }
                else { cp.setValueAtTime(tk, [base[0] + off, base[1]]); }
                prev = off;
            }
            for (var hk = 1; hk <= cp.numKeys; hk++) cp.setInterpolationTypeAtKey(hk, KeyframeInterpolationType.HOLD);   // instant, no motion
        }
        return { layers: ls, width: tot, ctr: ctr };
    };
    // rounded rect shape (centre x,y)
    A.rect = function (c, w, h, x, y, o) {
        o = o || {}; var l = c.layers.addShape(); l.name = o.name || "rect";
        var g = l.property("Contents").addProperty("ADBE Vector Group"), ct = g.property("Contents");
        var rr = ct.addProperty("ADBE Vector Shape - Rect"); rr.property("Size").setValue([w, h]); rr.property("Roundness").setValue(o.r === undefined ? h / 2 : o.r);
        if (o.stroke) { var st = ct.addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(o.stroke); st.property("Stroke Width").setValue(o.sw || 8); }
        if (o.fill !== false) { var fl = ct.addProperty("ADBE Vector Graphic - Fill"); fl.property("Color").setValue(o.fill || A.C.dark); }
        l.property("Position").setValue([x, y]);
        return l;
    };
    A.ellipse = function (c, d, x, y, o) {
        o = o || {}; var l = c.layers.addShape(); l.name = o.name || "circle";
        var g = l.property("Contents").addProperty("ADBE Vector Group"), ct = g.property("Contents");
        ct.addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([d, o.h || d]);
        if (o.stroke) { var st = ct.addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(o.stroke); st.property("Stroke Width").setValue(o.sw || 8); }
        if (o.fill !== false) ct.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(o.fill || A.C.dark);
        l.property("Position").setValue([x, y]); return l;
    };
    // dark pill with white caps label; returns {bg, tx}; appears (cut) at t
    A.pill = function (c, label, x, y, o) {
        o = o || {}; var size = o.size || 64;
        var tx = A.text(c, label, { size: size, color: o.tcolor || A.C.white });
        var w = A.width(tx) + size * 1.6, h = size * 2.0;
        var bg = A.rect(c, Math.max(w, o.minW || 0), h, x, y, { fill: o.fill || A.C.dark, r: o.r === undefined ? h / 2 : o.r, name: "pill " + label });
        var r = tx.sourceRectAtTime(0, false); tx.property("Position").setValue([x, y - r.top - r.height / 2]);
        tx.parent = bg; bg.moveAfter(tx);
        A.parent(bg, o.parent);
        if (o.t !== undefined) { if (o.t > 0) A.reveal(bg, o.t, { also: [tx], dy: o.dy }); if (o.off !== undefined) { A.cutOff(bg, o.off); A.cutOff(tx, o.off); } }
        return { bg: bg, tx: tx, w: Math.max(w, o.minW || 0), h: h };
    };
    // hold-cut off at t2 without touching earlier (eased) opacity keys
    A.cutOff = function (l, t2) {
        var o = l.property("Opacity"); t2 = A.snap(t2); var v = o.valueAtTime(t2 - A.FR / 2, false);
        o.setValueAtTime(t2 - A.FR, v); var k = o.nearestKeyIndex(t2 - A.FR);
        o.setValueAtTime(t2, 0);
        o.setInterpolationTypeAtKey(k, o.keyInInterpolationType(k), KeyframeInterpolationType.HOLD);
    };
    // colour change of a pill fill at time t (hold)
    A.recolor = function (p, col, t) {
        var fl = p.bg.property("Contents").property(1).property("Contents").property("ADBE Vector Graphic - Fill").property("Color");
        fl.setValueAtTime(0, fl.value); fl.setValueAtTime(A.snap(t), col);
        for (var k = 1; k <= fl.numKeys; k++) fl.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD);
    };
    A.image = function (c, path, x, y, hgt, o) {
        o = o || {}; var it = A.footage(path), l = c.layers.add(it);
        var s = hgt / it.height * 100; l.property("Scale").setValue([s, s]); l.property("Position").setValue([x, y]);
        A.parent(l, o.parent); if (o.t !== undefined && o.t > 0) A.reveal(l, o.t); if (o.off !== undefined) A.cutOff(l, o.off); return l;
    };
    // logo inside a dark circle
    A.logoCircle = function (c, png, x, y, d, o) {
        o = o || {}; var ci = A.ellipse(c, d, x, y, { fill: o.fill || A.C.dark, name: "logo bg" });
        var lg = A.image(c, png, x, y, d * (o.k || 0.56)); lg.parent = ci; ci.moveAfter(lg);
        A.parent(ci, o.parent);
        if (o.t !== undefined && o.t > 0) A.reveal(ci, o.t, { also: [lg] });
        return ci;
    };
    // number counting up between t0 and t0+dur (ease-out), formatted with thousands separators
    A.count = function (c, from, to, t0, dur, x, y, o) {
        o = o || {}; var l = A.text(c, "0", { size: o.size || 300, color: o.color || A.C.blue, font: o.font });
        l.property("Position").setValue([x, y]); A.parent(l, o.parent);
        var e = "var t0=" + t0 + ",d=" + dur + ",a=" + from + ",b=" + to + ";var p=Math.min(1,Math.max(0,(time-t0)/d));p=1-Math.pow(1-p,3);" +
                "var v=Math.round(a+(b-a)*p);var s=String(v).replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');'" + (o.pre || "") + "'+s+'" + (o.post || "") + "'";
        l.property("Source Text").expression = e;
        if (o.t !== undefined) A.cutOn(l, o.t);
        return l;
    };
    // open path through points (smooth), drawn on with trim paths from t0 to t1 (linear = constant speed)
    A.string = function (c, pts, t0, t1, o) {
        o = o || {}; var l = c.layers.addShape(); l.name = o.name || "string";
        var g = l.property("Contents").addProperty("ADBE Vector Group"), ct = g.property("Contents");
        var sh = new Shape(), v = [], it = [], ot = [];
        for (var i = 0; i < pts.length; i++) {
            v.push(pts[i]);
            var prev = pts[Math.max(0, i - 1)], next = pts[Math.min(pts.length - 1, i + 1)], k = o.smooth === undefined ? 0.22 : o.smooth;
            var tx = (next[0] - prev[0]) * k, ty = (next[1] - prev[1]) * k;
            it.push([-tx, -ty]); ot.push([tx, ty]);
        }
        sh.vertices = v; sh.inTangents = it; sh.outTangents = ot; sh.closed = false;
        ct.addProperty("ADBE Vector Shape - Group").property("Path").setValue(sh);
        var st = ct.addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(o.color || A.C.blue); st.property("Stroke Width").setValue(o.sw || 12);
        st.property("Line Cap").setValue(2);
        var tr = l.property("Contents").addProperty("ADBE Vector Filter - Trim"), e = tr.property("End");
        e.setValueAtTime(A.snap(t0), 0); e.setValueAtTime(A.snap(t1), 100);
        l.property("Anchor Point").setValue([0, 0]); l.property("Position").setValue([0, 0]);   // path vertices = comp coords
        A.parent(l, o.parent); return l;
    };
    // move a layer in from an offset (expo-out, n frames) starting at t
    A.slideIn = function (l, dx, dy, t, n) {
        var p = l.property("Position"), v = p.value; n = Math.round((n || 16) * 1.6); t = A.snap(t);   // slower, smoother slides
        p.setValueAtTime(t, [v[0] + dx, v[1] + dy]); p.setValueAtTime(t + n * A.FR, v);
        A.easeOut(p, p.nearestKeyIndex(t), p.nearestKeyIndex(t + n * A.FR));
        if (t > 0) A.cutOn(l, t);
    };
    // shield badge (paper, grey rim, blue offset edge, number); returns the group null
    A.badge = function (c, num, x, y, s, o) {
        o = o || {}; var w = 230 * s, h = 270 * s;
        var mk = function (col, stroke, dx, dy, nm) {
            var l = c.layers.addShape(); l.name = nm;
            var g = l.property("Contents").addProperty("ADBE Vector Group"), ct = g.property("Contents"), sh = new Shape();
            sh.vertices = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h * 0.12], [0, h / 2], [-w / 2, h * 0.12]]; sh.closed = true;
            ct.addProperty("ADBE Vector Shape - Group").property("Path").setValue(sh);
            ct.addProperty("ADBE Vector Filter - RC").property("Radius").setValue(26 * s);
            if (stroke) { var st = ct.addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(A.C.rim); st.property("Stroke Width").setValue(7 * s); }
            ct.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(col);
            l.parent = nl; l.property("Position").setValue([dx, dy]); return l;
        };
        var nl = c.layers.addNull(c.duration); nl.name = "BADGE " + num;
        A.parent(nl, o.parent); nl.property("Position").setValue(o.parent ? [x - A.W / 2, y - A.H / 2] : [x, y]);
        nl.property("Anchor Point").setValue([0, 0]);
        var edge = mk(A.C.blue, false, 12 * s, 12 * s, "badge edge " + num);
        var face = mk(A.C.paper, true, 0, 0, "badge face " + num);
        var n = A.text(c, (num < 10 ? "0" : "") + num, { size: 104 * s, color: A.C.dark });
        var r = n.sourceRectAtTime(0, false); n.parent = nl; n.property("Position").setValue([-r.left - r.width / 2, -r.top - r.height / 2 - 18 * s]);
        face.moveBefore(edge); n.moveBefore(face);
        return { n: nl, edge: edge, face: face, num: n };
    };
    A.setOpacity = function (g, v) { g.edge.property("Opacity").setValue(v); g.face.property("Opacity").setValue(v); g.num.property("Opacity").setValue(v); };
    A.save = function () { app.project.save(); };
})(J);
