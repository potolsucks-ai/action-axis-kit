// Refined A-roll for sequence "Main" (25 fps) from PLAN (ppro/plan.jsx, written by py/cut.py):
//   PLAN = [[source in frame @25 grid, duration in sequence frames @25, sequence start frame @25], ...]
// AR.backup() clones Main -> "Main_RAW" once (the untouched recording); AR.clear() empties V1/A1 of Main; AR.place(i0, i1) in chunks; AR.check().
$.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ppro/plan.jsx"));
var AR = {};
AR.TPS = 254016000000;
// Source is 29.9985 fps. Premiere floors a set in/out point to the source frame, then to the 25 fps grid: an exact 25-grid time
// (e.g. 18.04 = source frame 541.17) came out 1 frame (40 ms) early. Aim at the middle of the first source frame at/after the time.
AR.FPS = null;
AR.snap = function (t) { if (!AR.FPS) AR.FPS = AR.item().getFootageInterpretation().frameRate; return (Math.ceil(t * AR.FPS - 1e-6) + 0.5) / AR.FPS; };
AR.seq = function (name) { for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === (name || "Main")) return app.project.sequences[i]; return null; };
AR.item = function () {
    var q = [app.project.rootItem];
    while (q.length) { var b = q.shift(); for (var i = 0; i < b.children.numItems; i++) { var c = b.children[i]; if (c.type === 2) q.push(c); else if (/.mp4$/i.test(c.name)) return c; } }
    return null;
};
AR.tk = function (sec) { return String(Math.round(sec * AR.TPS)); };
AR.backup = function () {
    if (AR.seq("Main_RAW")) return "Main_RAW exists";
    var s = AR.seq(), before = app.project.sequences.numSequences; s.clone();
    for (var i = 0; i < app.project.sequences.numSequences; i++) { var c = app.project.sequences[i]; if (c.name === "Main Copy" || (i >= before && c.name !== "Main")) { c.name = "Main_RAW"; return "backup Main_RAW"; } }
    return "clone not found";
};
AR.clear = function () {
    var s = AR.seq(), n = 0, T = s.videoTracks[0], A = s.audioTracks[0];
    for (var i = T.clips.numItems - 1; i >= 0; i--) { T.clips[i].remove(false, false); n++; }
    for (var j = A.clips.numItems - 1; j >= 0; j--) { A.clips[j].remove(false, false); n++; }
    return "removed " + n;
};
AR.place = function (i0, i1) {
    var s = AR.seq(), it = AR.item(), n = 0, errs = [];
    if (!it) return "footage mp4 not in project";
    for (var k = i0; k < Math.min(i1, PLAN.length); k++) {
        var p = PLAN[k], a = p[0] / 25, b = a + p[1] / 25;
        try { it.setInPoint(AR.tk(AR.snap(a)), 4); it.setOutPoint(AR.tk(AR.snap(b)), 4); s.overwriteClip(it, AR.tk(p[2] / 25), 0, 0); n++; }
        catch (e) { errs.push(k + ":" + e); }
    }
    try { it.clearInPoint(4); it.clearOutPoint(4); } catch (e2) {}
    return "placed " + n + " (" + i0 + "-" + (Math.min(i1, PLAN.length) - 1) + ")" + (errs.length ? " errs " + errs.slice(0, 4).join(";") : "");
};
AR.check = function () {
    var s = AR.seq(), V = s.videoTracks[0], A = s.audioTracks[0], bad = [];
    function f(t) { return Math.round(t.seconds * 25); }
    if (V.clips.numItems !== PLAN.length || A.clips.numItems !== PLAN.length) bad.push("count V" + V.clips.numItems + " A" + A.clips.numItems + " plan " + PLAN.length);
    for (var k = 0; k < Math.min(PLAN.length, V.clips.numItems); k++) {
        var p = PLAN[k], c = V.clips[k];
        if (f(c.start) !== p[2] || f(c.end) - f(c.start) !== p[1] || Math.abs(c.inPoint.seconds - p[0] / 25) > 0.02) bad.push(k + " st" + f(c.start) + "/" + p[2] + " d" + (f(c.end) - f(c.start)) + "/" + p[1] + " in" + c.inPoint.seconds.toFixed(3) + "/" + (p[0] / 25).toFixed(3));
    }
    for (var j = 1; j < V.clips.numItems; j++) if (Math.abs(V.clips[j].start.seconds - V.clips[j - 1].end.seconds) > 0.001) { bad.push("gap at " + V.clips[j].start.seconds.toFixed(2)); break; }
    return "check " + bad.length + " issues" + (bad.length ? ": " + bad.slice(0, 6).join(" ; ") : "") + " | end " + (s.end / AR.TPS).toFixed(2);
};
