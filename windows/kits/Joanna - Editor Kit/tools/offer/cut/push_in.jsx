// Slow constant push-in on A-roll clips (ref measured ~0.55 %/s): Scale keyed from its current value at the clip's in
// to value * (1 + 0.0055 * duration) at its out. Linear. Globals: P_TRACK (0 = V1, 1 = V2), P_FROM, P_TO (clip index range).
(function () {
    if (app.project.path.indexOf("Joanna_V2") < 0) return "ABORT project";
    var seq = app.project.activeSequence; if (!seq || seq.name !== "Main") return "ABORT seq";
    var tr = seq.videoTracks[P_TRACK], n = 0, skip = 0, RATE = 0.0055;
    for (var i = P_FROM; i < Math.min(P_TO, tr.clips.numItems); i++) {
        var c = tr.clips[i], mo = null;
        for (var k = 0; k < c.components.numItems; k++) if (c.components[k].displayName === "Motion") mo = c.components[k];
        if (!mo) { skip++; continue; }
        var sc = null; for (var p = 0; p < mo.properties.numItems; p++) if (mo.properties[p].displayName === "Scale") sc = mo.properties[p];
        if (!sc) { skip++; continue; }
        if (sc.isTimeVarying()) { skip++; continue; }          // already pushed (rerun-safe)
        var s0 = sc.getValue(), dur = c.end.seconds - c.start.seconds;
        var t0 = new Time(); t0.seconds = c.inPoint.seconds;
        var t1 = new Time(); t1.seconds = c.outPoint.seconds;
        sc.setTimeVarying(true);
        sc.addKey(t0); sc.setValueAtKey(t0, s0, 0);
        sc.addKey(t1); sc.setValueAtKey(t1, s0 * (1 + RATE * dur), 1);
        n++;
    }
    return "track V" + (P_TRACK + 1) + " " + P_FROM + "-" + P_TO + ": keyed " + n + " skipped " + skip + " of " + tr.clips.numItems;
})();
