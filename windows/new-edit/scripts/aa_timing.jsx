// aa_timing.jsx - AX.timingDump(compNames | null, outPath): the facts aa_timing.py needs to gate TIMING (Ryan 2, 2026-12-14:
// boxes / lines / photos on screen seconds before their words, text before its box, rows in random order - every comp had passed
// smoothCheck + textKeyCheck, which never look at timing). Load after aa_ae.jsx:
//   $.evalFile("S/aa_ae.jsx"); $.evalFile("S/aa_timing.jsx"); AX.timingDump(null, "PROJ/_axis/qc/timing_dump.json")
// null = every comp in the open project. Per enabled layer it writes:
//   name, type (text | footage | precomp | shape | solid | null | other), text (source text), src (footage file name),
//   start  = when it starts to show (first entrance key of opacity / TextEvo Strength / transform / effects, or inPoint),
//   reveal = first key of an EFFECT "Opacity" (mosaic clear) if any - the moment the name becomes readable,
//   land   = when its entrance has landed (opacity end, or 60 % through its longest move),
//   rect   = world rect [l, t, r, b] at the settled time (comp end - 0.05 s, or its own start + 2.2 s if it is gone by then),
//   full   = true if it covers >= 80 % of the frame (backgrounds / stages / photos behind everything).
// Read-only: changes nothing, saves nothing.
var AX = AX || {};
AX.timingDump = function (names, outPath) {
    var want = null;
    if (names) { want = {}; for (var w = 0; w < names.length; w++) want[names[w]] = 1; }
    var walk = function (G, fn) { var r = function (g) { for (var i = 1; i <= g.numProperties; i++) { var p = null; try { p = g.property(i); } catch (e) { continue; } if (!p) continue; if (p.propertyType === PropertyType.PROPERTY) { if (p.numKeys) fn(p); } else r(p); } }; r(G); };
    var mat = function (L, t) {
        var ch = []; var P = L; while (P) { ch.push(P); P = P.parent; }
        return function (x, y) {
            var q = [x, y];
            for (var i = 0; i < ch.length; i++) {
                var T = ch[i].property("ADBE Transform Group");
                var a = T.property("ADBE Anchor Point").valueAtTime(t, false), s = T.property("ADBE Scale").valueAtTime(t, false), pp = T.property("ADBE Position"), p;
                if (pp.dimensionsSeparated) p = [T.property("ADBE Position_0").valueAtTime(t, false), T.property("ADBE Position_1").valueAtTime(t, false)]; else p = pp.valueAtTime(t, false);
                q = [p[0] + s[0] / 100 * (q[0] - a[0]), p[1] + s[1] / 100 * (q[1] - a[1])];
            }
            return q;
        };
    };
    var rectAt = function (L, t) {
        var r = null; try { r = L.sourceRectAtTime(t, false); } catch (e) { r = null; }
        if ((!r || r.width <= 0) && L.source && L.source.width) r = { left: 0, top: 0, width: L.source.width, height: L.source.height };
        if (!r || r.width <= 0 || r.height <= 0) return null;
        var m = mat(L, t), a = m(r.left, r.top), b = m(r.left + r.width, r.top + r.height);
        return [Math.round(Math.min(a[0], b[0])), Math.round(Math.min(a[1], b[1])), Math.round(Math.max(a[0], b[0])), Math.round(Math.max(a[1], b[1]))];
    };
    var typeOf = function (L) {
        if (L instanceof TextLayer) return "text";
        if (L instanceof ShapeLayer) return "shape";
        if (L.nullLayer) return "null";
        if (L instanceof AVLayer && L.source) {
            if (L.source instanceof CompItem) return "precomp";
            if (L.source.mainSource && L.source.mainSource instanceof SolidSource) return "solid";
            return "footage";
        }
        return "other";
    };
    var esc = function (s) { return String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/[\r\n\u0003]+/g, " "); };
    var out = [];
    for (var q = 1; q <= app.project.numItems; q++) {
        var c = app.project.item(q);
        if (!(c instanceof CompItem)) continue;
        if (want && !want[c.name]) continue;
        if (!want && c.numLayers < 2) continue;
        var tEnd = Math.max(0, c.duration - 0.05), rows = [];
        for (var l = 1; l <= c.numLayers; l++) {
            var L = c.layer(l);
            if (!L.enabled || L.guideLayer || L.adjustmentLayer || (L instanceof CameraLayer) || (L instanceof LightLayer)) continue;
            var ty = typeOf(L); if (ty === "null" || ty === "other") continue;
            var k0 = 1e9; walk(L, function (p) { if (p.keyTime(1) < k0) k0 = p.keyTime(1); });
            var start = k0 > 1e8 ? L.inPoint : Math.max(k0, L.inPoint);
            var land = start;
            walk(L, function (p) {
                if (p.numKeys < 2) return; var a = p.keyTime(1), b = p.keyTime(2); if (a > start + 0.6) return;
                var isOp = p.matchName === "ADBE Opacity", lt = isOp ? b : a + 0.6 * (b - a);
                if (lt > land) land = lt;
            });
            var reveal = null, ep = L.property("ADBE Effect Parade");
            if (ep) walk(ep, function (p) { if (reveal === null && p.name === "Opacity" && p.numKeys >= 2) reveal = p.keyTime(1); });
            var tr = (L.outPoint < tEnd || L.inPoint > tEnd) ? Math.min(c.duration - 0.04, Math.max(0, start + 2.2)) : tEnd;
            var r = rectAt(L, tr);
            var full = r ? ((r[2] - r[0]) * (r[3] - r[1]) >= 0.8 * c.width * c.height) : false;
            var txt = "", src = "";
            if (ty === "text") { try { txt = L.property("ADBE Text Properties").property("ADBE Text Document").valueAtTime(tr, false).text; } catch (e2) {} }
            if (ty === "footage" && L.source.file) src = L.source.file.name;
            if (ty === "precomp") src = L.source.name;
            rows.push('{"i":' + l + ',"name":"' + esc(L.name) + '","type":"' + ty + '","text":"' + esc(txt) + '","src":"' + esc(src) +
                '","start":' + start.toFixed(3) + ',"land":' + land.toFixed(3) + ',"reveal":' + (reveal === null ? "null" : reveal.toFixed(3)) +
                ',"in":' + L.inPoint.toFixed(3) + ',"out":' + L.outPoint.toFixed(3) + ',"rect":' + (r ? "[" + r.join(",") + "]" : "null") + ',"full":' + full + "}");
        }
        out.push('"' + esc(c.name) + '":{"dur":' + c.duration.toFixed(3) + ',"w":' + c.width + ',"h":' + c.height + ',"layers":[' + rows.join(",") + "]}");
    }
    var f = new File(outPath); f.encoding = "UTF-8"; f.open("w"); f.write("{" + out.join(",\n") + "}"); f.close();
    return "timing dump: " + out.length + " comps -> " + outPath;
};
