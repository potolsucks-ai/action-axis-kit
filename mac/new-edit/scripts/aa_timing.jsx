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
            // 2026-12-18: a hidden opacity key (value 0, held) is not "on screen"; start = when opacity first leaves 0
            var opStart = function (p) {
                if (p.keyValue(1) > 0.5) return p.keyTime(1);
                for (var k = 2; k <= p.numKeys; k++) if (p.keyValue(k) > 0.5) return p.keyOutInterpolationType(k - 1) === KeyframeInterpolationType.HOLD ? p.keyTime(k) : p.keyTime(k - 1);
                return 1e9;
            };
            var k0 = 1e9; walk(L, function (p) { var kt = (p.matchName === "ADBE Opacity" && p.propertyGroup(1).matchName === "ADBE Transform Group") ? opStart(p) : p.keyTime(1); if (kt < k0) k0 = kt; });
            var start = k0 > 1e8 ? L.inPoint : Math.max(k0, L.inPoint);
            // words revealed by an expression on the spoken times ("var T=[...]" in a text animator selector): start = the first word
            if (L instanceof TextLayer) { try { var an = L.property("ADBE Text Properties").property("ADBE Text Animators");
                for (var ai = 1; ai <= an.numProperties; ai++) { var sels = an.property(ai).property("ADBE Text Selectors"); if (!sels) continue;
                    for (var si = 1; si <= sels.numProperties; si++) { var sl = sels.property(si); for (var pi = 1; pi <= sl.numProperties; pi++) { var pp2 = sl.property(pi);
                        if (pp2.propertyType === PropertyType.PROPERTY && pp2.canSetExpression && pp2.expressionEnabled && pp2.expression.indexOf("var T=[") >= 0) {
                            var t0w = parseFloat(pp2.expression.split("var T=[")[1]); if (!isNaN(t0w)) start = Math.max(start, t0w); } } } } } catch (eT) {} }
            var land = start;
            walk(L, function (p) {
                if (p.numKeys < 2) return; var a = p.keyTime(1), b = p.keyTime(2); if (a > start + 0.6) return;
                var isOp = p.matchName === "ADBE Opacity", lt = isOp ? b : a + 0.6 * (b - a);
                if (lt > land) land = lt;
            });
            // acts = every moment something changes on it (its own keys, its parents' transform keys, typing start): the static-scene gate
            var acts = {}; walk(L, function (p) { for (var kk = 1; kk <= p.numKeys; kk++) acts[p.keyTime(kk).toFixed(2)] = 1; });
            var Pp = L.parent; while (Pp) { walk(Pp.property("ADBE Transform Group"), function (p) { for (var kk = 1; kk <= p.numKeys; kk++) acts[p.keyTime(kk).toFixed(2)] = 1; }); Pp = Pp.parent; }
            if (L instanceof TextLayer) { try { var an2 = L.property("ADBE Text Properties").property("ADBE Text Animators");
                for (var a2 = 1; a2 <= an2.numProperties; a2++) { var sl2 = an2.property(a2).property("ADBE Text Selectors"); if (!sl2) continue;
                    for (var s2 = 1; s2 <= sl2.numProperties; s2++) { var sx2 = sl2.property(s2); for (var p2 = 1; p2 <= sx2.numProperties; p2++) { var e2 = sx2.property(p2);
                        if (e2.propertyType === PropertyType.PROPERTY && e2.canSetExpression && e2.expressionEnabled && e2.expression.indexOf("var t0=") >= 0) {
                            // typing over a span (t0..t1) counts as a visible change every second (static-scene gate)
                            var tt = parseFloat(e2.expression.split("var t0=")[1]); if (!isNaN(tt)) acts[tt.toFixed(2)] = 1;
                            var tz = parseFloat((e2.expression.split("t1=")[1] || "")); if (!isNaN(tt) && !isNaN(tz)) { for (var tk = tt + 1; tk < tz; tk += 1) acts[tk.toFixed(2)] = 1; acts[tz.toFixed(2)] = 1; } } } } } } catch (eA) {} }
            var actl = []; for (var ak in acts) actl.push(ak);
            var reveal = null, ep = L.property("ADBE Effect Parade");
            if (ep) walk(ep, function (p) { if (reveal === null && p.name === "Opacity" && p.numKeys >= 2) reveal = p.keyTime(1); });
            var tr = (L.outPoint < tEnd || L.inPoint > tEnd) ? Math.min(c.duration - 0.04, Math.max(0, start + 2.2)) : tEnd;
            var r = rectAt(L, tr);
            var full = r ? ((r[2] - r[0]) * (r[3] - r[1]) >= 0.8 * c.width * c.height) : false;
            var txt = "", src = "";
            if (ty === "text") { try { txt = L.property("ADBE Text Properties").property("ADBE Text Document").valueAtTime(tr, false).text; } catch (e2) {} }
            if (ty === "footage" && L.source.file) src = L.source.file.name;
            if (ty === "precomp") src = L.source.name;
            // a counter = text driven by a keyed slider on the same layer: count = when the number starts to change (aa_story_check.py)
            var count = null; if (ty === "text" && ep) { try { var sd = L.property("ADBE Text Properties").property("ADBE Text Document"); if (sd.expressionEnabled) walk(ep, function (p) { if (p.matchName === "ADBE Slider Control-0001" && p.numKeys >= 2 && (count === null || p.keyTime(1) < count)) count = p.keyTime(1); }); } catch (eC) {} }
            rows.push('{"i":' + l + ',"name":"' + esc(L.name) + '","type":"' + ty + '","text":"' + esc(txt) + '","src":"' + esc(src) +
                '","start":' + start.toFixed(3) + ',"land":' + land.toFixed(3) + ',"reveal":' + (reveal === null ? "null" : reveal.toFixed(3)) +
                ',"in":' + L.inPoint.toFixed(3) + ',"out":' + L.outPoint.toFixed(3) + ',"rect":' + (r ? "[" + r.join(",") + "]" : "null") + ',"count":' + (count === null ? "null" : count.toFixed(3)) + ',"full":' + full + ',"acts":[' + actl.join(",") + "]}");
        }
        out.push('"' + esc(c.name) + '":{"dur":' + c.duration.toFixed(3) + ',"w":' + c.width + ',"h":' + c.height + ',"layers":[' + rows.join(",") + "]}");
    }
    var f = new File(outPath); f.encoding = "UTF-8"; f.open("w"); f.write("{" + out.join(",\n") + "}"); f.close();
    return "timing dump: " + out.length + " comps -> " + outPath;
};
