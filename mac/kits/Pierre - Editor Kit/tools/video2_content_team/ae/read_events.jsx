// read_events.jsx -- READ-ONLY: list animation events of every scene comp (and the UI screen precomps inside them) -> ae/out/events.json
// event: [comp, layer, type, t0, t1, value]  types: appear, hide, move (value = px), scale (value = from% -> ratio), draw (trim 0->100),
// text (Source Text keys: value = count), expr (Source Text expression), rot (value = deg). Times are in the TOP comp's time.
(function () {
    var NAMES = EV_COMPS, out = [];
    function comp(n) { for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name === n) return it; } return null; }
    function esc(s) { return String(s).replace(/\\/g, "/").replace(/"/g, "'"); }
    function push(top, ln, ty, a, b, v) { out.push('["' + esc(top) + '","' + esc(ln) + '","' + ty + '",' + a.toFixed(3) + ',' + b.toFixed(3) + ',' + (typeof v === "number" ? v.toFixed(2) : '"' + esc(v) + '"') + ']'); }
    function dist(a, b) { var d = 0; for (var i = 0; i < Math.min(a.length, 2); i++) d += (a[i] - b[i]) * (a[i] - b[i]); return Math.sqrt(d); }
    function scan(c, top, off, depth) {
        for (var i = 1; i <= c.numLayers; i++) {
            var l = c.layer(i); if (!l.enabled) continue;
            var nm = l.name, tr = l.property("ADBE Transform Group");
            if (l.source instanceof CompItem && depth < 1 && l.source.name.indexOf("AROLL") !== 0 && l.source.name.indexOf("TOKEN") !== 0) scan(l.source, top, off + l.startTime, depth + 1);
            try { var op = tr.property("ADBE Opacity");
                for (var k = 1; k < op.numKeys; k++) { var a = op.keyValue(k), b = op.keyValue(k + 1);
                    if (a <= 10 && b >= 60) push(top, nm, "appear", off + op.keyTime(k), off + op.keyTime(k + 1), b);
                    if (a >= 60 && b <= 10) push(top, nm, "hide", off + op.keyTime(k), off + op.keyTime(k + 1), a); } } catch (e) {}
            try { var ps = tr.property("ADBE Position");
                for (var k2 = 1; k2 < ps.numKeys; k2++) { var d = dist(ps.keyValue(k2), ps.keyValue(k2 + 1)); if (d > 20) push(top, nm, "move", off + ps.keyTime(k2), off + ps.keyTime(k2 + 1), d); } } catch (e2) {}
            try { var sc = tr.property("ADBE Scale");
                for (var k3 = 1; k3 < sc.numKeys; k3++) { var s0 = sc.keyValue(k3)[0], s1 = sc.keyValue(k3 + 1)[0]; if (Math.abs(s1 - s0) > 12) push(top, nm, "scale", off + sc.keyTime(k3), off + sc.keyTime(k3 + 1), s0 / Math.max(1, s1)); } } catch (e3) {}
            try { var rt = tr.property("ADBE Rotate Z");
                for (var k4 = 1; k4 < rt.numKeys; k4++) { var r0 = rt.keyValue(k4), r1 = rt.keyValue(k4 + 1); if (Math.abs(r1 - r0) > 2) push(top, nm, "rot", off + rt.keyTime(k4), off + rt.keyTime(k4 + 1), r1 - r0); } } catch (e4) {}
            try { var st = l.property("Source Text");
                if (st) { if (st.numKeys > 1) push(top, nm, "text", off + st.keyTime(1), off + st.keyTime(st.numKeys), st.numKeys);
                    if (st.expressionEnabled && st.expression) push(top, nm, "expr", off, off, st.expression.substr(0, 60)); } } catch (e5) {}
            try { var cg = l.property("ADBE Root Vectors Group");
                if (cg) for (var g = 1; g <= cg.numProperties; g++) { var vg = cg.property(g).property("ADBE Vectors Group"); if (!vg) continue;
                    var tm = vg.property("ADBE Vector Filter - Trim"); if (!tm) continue; var te = tm.property("ADBE Vector Trim End");
                    for (var k5 = 1; k5 < te.numKeys; k5++) if (te.keyValue(k5) < 20 && te.keyValue(k5 + 1) > 80) push(top, nm, "draw", off + te.keyTime(k5), off + te.keyTime(k5 + 1), 1); } } catch (e6) {}
        }
    }
    for (var n = 0; n < NAMES.length; n++) { var c = comp(NAMES[n]); if (c) scan(c, NAMES[n], 0, 0); else out.push('["' + NAMES[n] + '","","missing",0,0,0]'); }
    var f = new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/out/events.json"); f.encoding = "UTF-8"; f.open("w"); f.write("[" + out.join(",\n") + "]"); f.close();
    return "events " + out.length;
})();
