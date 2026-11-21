// A-roll assembly for sequence 'Main_v2' (25 fps). Load via $.evalFile, then call SV.* (keep each call well under 45 s).
// PLAN (ppro/plan.jsx, written by py/cut.py build): [srcIn ticks, srcOut ticks, editIn frame (25 fps)] for the one footage clip.
var SV = {};
SV.ROOT = "F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/";
SV.TPS = 254016000000;          // ticks per second
SV.TPF = 10160640000;           // ticks per 25 fps frame
SV.SEQ = "Main_v2";
SV.CLIP = "2026-10-17 10-45-55.mp4";
SV.loadPlan = function () { $.evalFile(new File(SV.ROOT + "ppro/plan.jsx")); return PLAN.length; };
SV.seq = function (name) {
    for (var i = 0; i < app.project.sequences.numSequences; i++) { var s = app.project.sequences[i]; if (s.name === (name || SV.SEQ)) return s; }
    return null;
};
SV.item = function (name) {
    var q = [app.project.rootItem];
    while (q.length) {
        var b = q.shift();
        for (var i = 0; i < b.children.numItems; i++) {
            var c = b.children[i];
            if (c.type === 2) q.push(c); else if (c.name === name && c.type === 1) return c;
        }
    }
    return null;
};
SV.info = function () {
    var s = SV.seq(); if (!s) return "no seq";
    var o = [s.name + " end=" + (s.end / SV.TPS).toFixed(3)];
    for (var t = 0; t < s.videoTracks.numTracks; t++) o.push("V" + (t + 1) + " n=" + s.videoTracks[t].clips.numItems);
    for (var u = 0; u < s.audioTracks.numTracks; u++) o.push("A" + (u + 1) + " n=" + s.audioTracks[u].clips.numItems);
    return o.join(" | ");
};
// clear only the A-roll (V1 + A1) of Main_v2; anything on V2+/A2+ stays
SV.clearAroll = function () {
    var s = SV.seq(), n = 0, T = s.videoTracks[0], A = s.audioTracks[0];
    for (var i = T.clips.numItems - 1; i >= 0; i--) { T.clips[i].remove(false, false); n++; }
    for (var j = A.clips.numItems - 1; j >= 0; j--) { A.clips[j].remove(false, false); n++; }
    return "removed " + n + " A-roll clips";
};
SV.place = function (i0, i1) {
    var s = SV.seq(), it = SV.item(SV.CLIP), n = 0, errs = [];
    if (!it) return "missing project item";
    for (var k = i0; k < Math.min(i1, PLAN.length); k++) {
        var p = PLAN[k];
        try {
            it.setInPoint(String(p[0]), 4); it.setOutPoint(String(p[1]), 4);
            s.overwriteClip(it, String(p[2] * SV.TPF), 0, 0);
            n++;
        } catch (e) { errs.push(k + ":" + e); }
    }
    try { it.clearInPoint(4); it.clearOutPoint(4); } catch (e2) {}
    return "placed " + n + " (" + i0 + "-" + (Math.min(i1, PLAN.length) - 1) + ") errs " + errs.length + (errs.length ? " " + errs.slice(0, 5).join(";") : "");
};
// compare every placed clip with PLAN; returns mismatches (frames at 25 fps, source in at 1 ms)
SV.check = function () {
    var s = SV.seq(), V = s.videoTracks[0], A = s.audioTracks[0], bad = [];
    function f(t) { return Math.round(t.seconds * 25); }
    if (V.clips.numItems !== PLAN.length || A.clips.numItems !== PLAN.length) bad.push("count V" + V.clips.numItems + " A" + A.clips.numItems + " plan " + PLAN.length);
    for (var k = 0; k < Math.min(PLAN.length, V.clips.numItems); k++) {
        var p = PLAN[k], c = V.clips[k], a = A.clips[k];
        var nxt = (k + 1 < PLAN.length) ? PLAN[k + 1][2] : p[2] + Math.floor((p[1] - p[0]) / SV.TPF);
        var dur = nxt - p[2];   // timeline length = up to the next clip (the last one: whole frames of its source range)
        var inErr = Math.abs(c.inPoint.seconds - p[0] / SV.TPS);
        if (f(c.start) !== p[2] || f(c.end) - f(c.start) !== dur || inErr > 0.034) bad.push(k + " V st" + f(c.start) + "/" + p[2] + " d" + (f(c.end) - f(c.start)) + "/" + dur + " in" + c.inPoint.seconds.toFixed(3));
        if (a && (f(a.start) !== p[2] || Math.abs(a.inPoint.seconds - p[0] / SV.TPS) > 0.034)) bad.push(k + " A st" + f(a.start) + " in" + a.inPoint.seconds.toFixed(3));
    }
    return "check " + bad.length + " issues" + (bad.length ? ": " + bad.slice(0, 8).join(" ; ") : "");
};
// write the placed A-roll to data/timeline.json: [editStart, editEnd, srcIn] seconds per V1 clip
SV.export = function () {
    var s = SV.seq(), V = s.videoTracks[0], o = [];
    for (var i = 0; i < V.clips.numItems; i++) { var c = V.clips[i]; o.push("[" + c.start.seconds + "," + c.end.seconds + "," + c.inPoint.seconds + "]"); }
    var f = new File(SV.ROOT + "data/timeline.json"); f.encoding = "UTF-8"; f.open("w"); f.write('{"fps":25,"aroll":[' + o.join(",") + "]}"); f.close();
    return "exported " + o.length;
};
SV.save = function () { app.project.save(); return "saved " + app.project.path; };
