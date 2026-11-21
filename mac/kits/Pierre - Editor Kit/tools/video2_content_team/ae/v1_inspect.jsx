// v1_inspect.jsx -- Phase 3 style study. Imports the Video 1 project READ-ONLY into the open Pierre 2.aep as folder V1_REFERENCE
// (never opens or saves Pieree.aep), then dumps every comp's typography / colours / shapes / easing / effects to JSON.
// Result file: V 2\_pipeline\data\v1_inspect.json. Returns a one-line summary.
(function () {
    var SRC = "F:/Adobe PR X Claude/allegory1/ae/Pieree.aep", OUT = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/v1_inspect.json";
    var p = app.project, ref = null, i, log = [];
    for (i = 1; i <= p.numItems; i++) if (p.item(i) instanceof FolderItem && p.item(i).name === "V1_REFERENCE") ref = p.item(i);
    if (!ref) {
        app.beginSuppressDialogs();
        try { ref = p.importFile(new ImportOptions(new File(SRC))); ref.name = "V1_REFERENCE"; }
        catch (e) { app.endSuppressDialogs(false); return "IMPORT_ERROR " + e.toString(); }
        app.endSuppressDialogs(false);
        log.push("imported");
    } else log.push("already imported");
    function hex(c) { function h(v) { var s = Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16); return s.length < 2 ? "0" + s : s; } return "#" + h(c[0]) + h(c[1]) + h(c[2]); }
    function comps(folder, acc) {
        for (var k = 1; k <= folder.numItems; k++) { var it = folder.item(k); if (it instanceof FolderItem) comps(it, acc); else if (it instanceof CompItem) acc.push(it); }
        return acc;
    }
    function walkShapes(grp, out, depth) {
        for (var k = 1; k <= grp.numProperties; k++) {
            var pr = grp.property(k), mn = pr.matchName;
            try {
                if (mn === "ADBE Vector Graphic - Fill") out.push({ t: "fill", c: hex(pr.property("ADBE Vector Fill Color").value), o: pr.property("ADBE Vector Fill Opacity").value });
                else if (mn === "ADBE Vector Graphic - Stroke") out.push({ t: "stroke", c: hex(pr.property("ADBE Vector Stroke Color").value), w: pr.property("ADBE Vector Stroke Width").value });
                else if (mn === "ADBE Vector Shape - Rect") out.push({ t: "rect", sz: pr.property("ADBE Vector Rect Size").value, r: pr.property("ADBE Vector Rect Roundness").value });
                else if (mn === "ADBE Vector Shape - Ellipse") out.push({ t: "ellipse", sz: pr.property("ADBE Vector Ellipse Size").value });
                else if (mn === "ADBE Vector Shape - Group") out.push({ t: "path" });
                else if (mn === "ADBE Vector Filter - Trim") out.push({ t: "trim" });
            } catch (e1) {}
            if (pr.propertyType !== PropertyType.PROPERTY && depth < 8) walkShapes(pr, out, depth + 1);
        }
    }
    function keys(prop, out, label) {
        if (!prop || !prop.numKeys) return;
        for (var k = 1; k <= prop.numKeys; k++) {
            var r = { p: label, t: Math.round(prop.keyTime(k) * 1000) / 1000 };
            try {
                r.ii = prop.keyInInterpolationType(k); r.oi = prop.keyOutInterpolationType(k);
                var ein = prop.keyInTemporalEase(k), eout = prop.keyOutTemporalEase(k);
                r.inf = [Math.round(ein[0].influence), Math.round(eout[0].influence)]; r.spd = [Math.round(ein[0].speed * 10) / 10, Math.round(eout[0].speed * 10) / 10];
            } catch (e2) {}
            out.push(r);
        }
    }
    var C = comps(ref, []), D = [];
    for (i = 0; i < C.length; i++) {
        var c = C[i], d = { n: c.name, w: c.width, h: c.height, fps: Math.round(c.frameRate * 100) / 100, dur: Math.round(c.duration * 100) / 100, bg: hex(c.bgColor), L: [] };
        for (var l = 1; l <= c.numLayers; l++) {
            var ly = c.layer(l), r = { n: ly.name, en: ly.enabled, ip: Math.round(ly.inPoint * 100) / 100, op: Math.round(ly.outPoint * 100) / 100 };
            try { r.par = ly.parent ? ly.parent.name : null; } catch (e3) {}
            try { r.bm = ly.blendingMode; r.tm = ly.trackMatteType; r.three = ly.threeDLayer; } catch (e3b) {}
            if (ly instanceof TextLayer) {
                r.k = "text";
                try {
                    var td = ly.property("Source Text").value;
                    r.font = td.font; r.size = td.fontSize; r.trk = td.tracking; r.lead = td.leading; r.just = String(td.justification); r.caps = td.allCaps;
                    r.fill = td.applyFill ? hex(td.fillColor) : null; r.stroke = td.applyStroke ? hex(td.strokeColor) : null; r.txt = String(td.text).substr(0, 60);
                    r.box = td.boxText ? 1 : 0;
                } catch (e4) { r.err = String(e4); }
            } else if (ly instanceof ShapeLayer) {
                r.k = "shape"; r.sh = []; try { walkShapes(ly.property("ADBE Root Vectors Group"), r.sh, 0); } catch (e5) {}
            } else if (ly instanceof AVLayer) {
                var s = ly.source;
                if (s && s.mainSource && s.mainSource instanceof SolidSource) { r.k = "solid"; r.c = hex(s.mainSource.color); r.sz = [s.width, s.height]; }
                else if (s instanceof CompItem) { r.k = "precomp"; r.src = s.name; }
                else if (s) { r.k = "footage"; r.src = s.name; } else r.k = "av";
                if (ly.nullLayer) r.k = "null";
                try { r.masks = ly.property("ADBE Mask Parade").numProperties; } catch (e6) {}
            } else if (ly instanceof CameraLayer) r.k = "camera"; else if (ly instanceof LightLayer) r.k = "light";
            r.fx = []; try { var ef = ly.property("ADBE Effect Parade"); for (var f = 1; f <= ef.numProperties; f++) r.fx.push(ef.property(f).matchName); } catch (e7) {}
            r.keys = [];
            try {
                var tr = ly.property("ADBE Transform Group");
                keys(tr.property("ADBE Position"), r.keys, "pos"); keys(tr.property("ADBE Scale"), r.keys, "scale"); keys(tr.property("ADBE Opacity"), r.keys, "op");
                keys(tr.property("ADBE Rotate Z"), r.keys, "rot");
                try { keys(tr.property("ADBE Position_0"), r.keys, "posx"); keys(tr.property("ADBE Position_1"), r.keys, "posy"); } catch (e8) {}
            } catch (e9) {}
            try { if (ly.property("ADBE Transform Group").property("ADBE Position").expressionEnabled) r.expr = 1; } catch (e10) {}
            d.L.push(r);
        }
        D.push(d);
    }
    var f = new File(OUT); f.encoding = "UTF-8"; f.open("w");
    // AE's JSON may be broken on this machine (another script replaced it): serialise by hand
    function ser(v) {
        if (v === null || v === undefined) return "null";
        if (typeof v === "number") return isFinite(v) ? String(v) : "null";
        if (typeof v === "boolean") return v ? "true" : "false";
        if (typeof v === "string") return '"' + v.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r/g, "\\r").replace(/\n/g, "\\n").replace(/[\x00-\x1f]/g, " ") + '"';
        if (v instanceof Array) { var a = []; for (var q = 0; q < v.length; q++) a.push(ser(v[q])); return "[" + a.join(",") + "]"; }
        var o = []; for (var key in v) if (v.hasOwnProperty(key)) o.push(ser(key) + ":" + ser(v[key])); return "{" + o.join(",") + "}";
    }
    f.write(ser(D)); f.close();
    return log.join(", ") + " | comps " + D.length + " -> " + OUT;
})();
