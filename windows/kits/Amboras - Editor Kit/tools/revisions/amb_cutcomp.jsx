// amb_cutcomp.jsx - targeted retime after a dialogue cut: in comp C, every keyframe / in / out point at or after
// frame A moves N frames earlier and the comp gets N frames shorter. Keys before A are untouched.
// Reads cutcomp_cfg.txt lines "Comp|A|N". No layer is created or deleted.
var SCR = "/Volumes/1TB /Action Axis/Amboras/AE/scripts/";
function findItem(n) { for (var i = 1; i <= app.project.numItems; i++) if (app.project.item(i).name == n) return app.project.item(i); return null; }
var LOG = [], moved = 0;
function moveKeys(p, t0, d) {
    if (!p.numKeys) return;
    var ks = [];
    for (var k = p.numKeys; k >= 1; k--) {
        var t = p.keyTime(k); if (t < t0 - 1e-6) continue;
        var o = { t: t - d, v: p.keyValue(k), ii: p.keyInInterpolationType(k), oi: p.keyOutInterpolationType(k) };
        try { o.ie = p.keyInTemporalEase(k); o.oe = p.keyOutTemporalEase(k); } catch (e) {}
        try { if (p.isSpatial) { o.si = p.keyInSpatialTangent(k); o.so = p.keyOutSpatialTangent(k); } } catch (e) {}
        ks.push(o); p.removeKey(k);
    }
    for (var i = ks.length - 1; i >= 0; i--) {
        var o = ks[i], n = p.addKey(o.t); p.setValueAtKey(n, o.v);
        try { p.setInterpolationTypeAtKey(n, o.ii, o.oi); } catch (e) {}
        try { if (o.ie) p.setTemporalEaseAtKey(n, o.ie, o.oe); } catch (e) {}
        try { if (o.si) p.setSpatialTangentsAtKey(n, o.si, o.so); } catch (e) {}
        moved++;
    }
}
function walk(g, t0, d) {
    for (var i = 1; i <= g.numProperties; i++) {
        var p = g.property(i); if (!p) continue;
        if (p.propertyType == PropertyType.PROPERTY) { if (p.canVaryOverTime && p.numKeys) moveKeys(p, t0, d); }
        else walk(p, t0, d);
    }
}
var f = new File(SCR + "cutcomp_cfg.txt"); f.open("r"); var lines = f.read().split("\n"); f.close();
app.beginUndoGroup("cut comp");
for (var q = 0; q < lines.length; q++) {
    if (!lines[q]) continue;
    var a = lines[q].split("|"), c = findItem(a[0]); if (!c) { LOG.push(a[0] + " missing"); continue; }
    var fd = c.frameDuration, t0 = (+a[1]) * fd, d = (+a[2]) * fd, nd = c.duration - d;
    moved = 0;
    for (var i = 1; i <= c.numLayers; i++) {
        var L = c.layer(i);
        if (L.name == "drift") continue;
        walk(L, t0, d);
        var ip = L.inPoint, op = L.outPoint;
        if (ip >= t0 - 1e-6) { L.inPoint = ip - d; L.outPoint = op - d; }
        else if (op >= t0 - 1e-6) L.outPoint = Math.max(ip + fd, op - d);
    }
    c.duration = nd;
    for (i = 1; i <= c.numLayers; i++) {
        var L = c.layer(i);
        if (L.name == "BG") { L.inPoint = 0; L.outPoint = c.duration; }
        if (L.name == "drift") {
            var s = L.transform.scale;
            if (s.numKeys >= 2) { var v0 = s.keyValue(1), v1 = s.keyValue(s.numKeys), r = (v1[0] - v0[0]) / (s.keyTime(s.numKeys) - s.keyTime(1)); while (s.numKeys) s.removeKey(1); s.setValueAtTime(0, v0); s.setValueAtTime(c.duration, [v0[0] + r * c.duration, v0[1] + r * c.duration]); }
            L.inPoint = 0; L.outPoint = c.duration;
        }
    }
    LOG.push(c.name + " cut at " + a[1] + "f by " + a[2] + "f, keys moved " + moved + ", dur " + Math.round(c.duration / fd) + "f");
}
app.endUndoGroup(); app.project.save();
var lf = new File(SCR + "cutcomp_log.txt"); lf.open("w"); lf.write(LOG.join("\n")); lf.close();
