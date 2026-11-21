// amb_snap.jsx - targeted timing edit so a V7 clip can start/end exactly on an A-roll cut.
// Reads snap_cfg.txt lines "Comp|shiftFrames|newDurFrames":
//   shiftFrames > 0 moves every animated layer later inside the comp (clip will start that many frames earlier on the
//   timeline, so all animations stay on their words); newDurFrames sets the comp length (held layers follow the end).
// BG solids and the drift null are stretched, not shifted. Nothing is deleted or rebuilt.
var SCR = "/Volumes/1TB /Action Axis/Amboras/AE/scripts/";
function findItem(n) { for (var i = 1; i <= app.project.numItems; i++) if (app.project.item(i).name == n) return app.project.item(i); return null; }
var LOG = [];
var f = new File(SCR + "snap_cfg.txt"); f.open("r"); var lines = f.read().split("\n"); f.close();
app.beginUndoGroup("snap to cuts");
for (var q = 0; q < lines.length; q++) {
    if (!lines[q]) continue;
    var p = lines[q].split("|"), c = findItem(p[0]);
    if (!c) { LOG.push(p[0] + " missing"); continue; }
    var fd = c.frameDuration, sh = (+p[1]) * fd, nd = (+p[2]) * fd, od = c.duration;
    var held = [];
    for (var i = 1; i <= c.numLayers; i++) { var L = c.layer(i); if (Math.abs(L.outPoint - od) < fd / 2) held.push(L); }
    if (nd > od) c.duration = nd;
    for (i = 1; i <= c.numLayers; i++) {
        var L = c.layer(i);
        if (L.name == "BG" || L.name == "drift") continue;
        if (sh) L.startTime += sh;
    }
    if (nd < od) c.duration = nd;
    for (i = 0; i < held.length; i++) { try { held[i].outPoint = c.duration; } catch (e) {} }
    for (i = 1; i <= c.numLayers; i++) {
        var L = c.layer(i);
        if (L.name == "BG") { L.inPoint = 0; L.outPoint = c.duration; }
        if (L.name == "drift") {
            var s = L.transform.scale; if (s.numKeys >= 2) {
                var v0 = s.keyValue(1), v1 = s.keyValue(s.numKeys), t0 = s.keyTime(1), t1 = s.keyTime(s.numKeys);
                var rate = (v1[0] - v0[0]) / (t1 - t0);
                while (s.numKeys) s.removeKey(1);
                s.setValueAtTime(0, v0); s.setValueAtTime(c.duration, [v0[0] + rate * c.duration, v0[1] + rate * c.duration]);
            }
            L.inPoint = 0; L.outPoint = c.duration;
        }
    }
    LOG.push(c.name + " shift " + p[1] + "f dur " + Math.round(od / fd) + "->" + Math.round(c.duration / fd) + "f");
}
app.endUndoGroup(); app.project.save();
var lf = new File(SCR + "snap_log.txt"); lf.open("w"); lf.write(LOG.join("\n")); lf.close();
