// Duck breaths/noise in every pause between words on A1 (-15 dB, 30 ms ramps; words untouched). Rev 5.
// Globals: D_FROM, D_TO (index range into _work/gfx/duck_new.json). Writes a line to _work/cut/duck_log.txt.
(function () {
    if (app.project.path.indexOf("Joanna_V2") < 0) return;
    var seq = app.project.activeSequence; if (!seq || seq.name !== "Main") return;
    var f = new File("F:/Adobe PR X Claude/Joanna/_work/gfx/duck_new.json"); f.open("r"); var Q = JSON.parse(f.read()); f.close();
    var tr = seq.audioTracks[0], n = 0, miss = 0, K = Math.pow(10, -15 / 20), R = 0.03;
    function lvl(c) {
        for (var i = 0; i < c.components.numItems; i++) if (c.components[i].displayName === "Volume") {
            var co = c.components[i]; for (var p = 0; p < co.properties.numItems; p++) if (co.properties[p].displayName === "Level") return co.properties[p];
        }
        return null;
    }
    var j = 0;
    for (var q = D_FROM; q < Math.min(D_TO, Q.length); q++) {
        var s = Q[q][0], e = Q[q][1], clip = null;
        while (j < tr.clips.numItems && tr.clips[j].end.seconds < s) j++;
        for (var k = Math.max(0, j - 1); k < Math.min(tr.clips.numItems, j + 2); k++) { var c = tr.clips[k]; if (c.start.seconds <= s && c.end.seconds >= e) clip = c; }
        if (!clip) { miss++; continue; }
        var L = lvl(clip); if (!L) { miss++; continue; }
        var base = clip.inPoint.seconds - clip.start.seconds, v0;
        if (!L.isTimeVarying()) { v0 = L.getValue(); L.setTimeVarying(true); var t0 = new Time(); t0.seconds = clip.inPoint.seconds; L.addKey(t0); L.setValueAtKey(t0, v0, 0); }
        else { var tq = new Time(); tq.seconds = base + s; v0 = L.getValueAtTime ? L.getValueAtTime(tq) : L.getValue(); }
        var ts = [s, s + R, e - R, e], vs = [v0, v0 * K, v0 * K, v0];
        for (var z = 0; z < 4; z++) { var tt = new Time(); tt.seconds = base + ts[z]; L.addKey(tt); L.setValueAtKey(tt, vs[z], (z === 3) ? 1 : 0); }
        n++;
    }
    var lg = new File("F:/Adobe PR X Claude/Joanna/_work/cut/duck_log.txt"); lg.open("a"); lg.writeln(D_FROM + "-" + D_TO + ": ducked " + n + " missed " + miss); lg.close();
})();
