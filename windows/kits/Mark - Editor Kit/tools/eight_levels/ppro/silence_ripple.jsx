// Remove the pauses in data/silence_cuts.json (py/silence_cut.py) from sequence Main on EVERY track at once, so A-roll, comps (Dynamic Link)
// and SFX stay in sync: razor all tracks at both edges -> delete what is inside -> move every later clip left by the time removed before it.
// The music track (SR.SKIP_A, A6 "Change") is never razored (no skips in the music); SR.music() trims its end to the new time instead.
// Run in order: SR.razor(0, 40), SR.razor(40, 80) ... ; SR.del(); SR.shift(); SR.music(); SR.check().
var SR = {};
SR.TPS = 254016000000; SR.FPT = SR.TPS / 25; SR.SKIP_A = -1;   // 8 Levels: no music track yet
(function () { var f = new File("F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/data/silence_cuts.json"); f.open("r"); SR.cuts = eval("(" + f.read() + ")"); f.close(); })();
SR.seq = function () { for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === "Main") return app.project.sequences[i]; };
SR.tc = function (sec) {
    var f = Math.round(sec * 25), ff = f % 25, s = Math.floor(f / 25), ss = s % 60, m = Math.floor(s / 60), mm = m % 60, hh = Math.floor(m / 60);
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return p(hh) + ":" + p(mm) + ":" + p(ss) + ":" + p(ff);
};
SR.razor = function (i0, i1) {
    app.enableQE(); var q = qe.project.getActiveSequence(), s = SR.seq(), n = 0;
    for (var i = i0; i < Math.min(i1, SR.cuts.length); i++) {
        for (var e = 0; e < 2; e++) {
            var tc = SR.tc(SR.cuts[i][e]);
            for (var v = 0; v < s.videoTracks.numTracks; v++) { q.getVideoTrackAt(v).razor(tc); n++; }
            for (var a = 0; a < s.audioTracks.numTracks; a++) if (a !== SR.SKIP_A) { q.getAudioTrackAt(a).razor(tc); n++; }
        }
    }
    return "razor calls " + n + " (cuts " + i0 + "-" + (Math.min(i1, SR.cuts.length) - 1) + ")";
};
SR.inside = function (c) {   // clip lies inside one cut range
    var a = c.start.seconds, b = c.end.seconds;
    for (var i = 0; i < SR.cuts.length; i++) if (a >= SR.cuts[i][0] - 0.005 && b <= SR.cuts[i][1] + 0.005) return true;
    return false;
};
SR.tracks = function () { var s = SR.seq(), L = []; for (var v = 0; v < s.videoTracks.numTracks; v++) L.push(s.videoTracks[v]); for (var a = 0; a < s.audioTracks.numTracks; a++) if (a !== SR.SKIP_A) L.push(s.audioTracks[a]); return L; };
SR.del = function () {
    var L = SR.tracks(), n = 0;
    for (var t = 0; t < L.length; t++) for (var k = L[t].clips.numItems - 1; k >= 0; k--) if (SR.inside(L[t].clips[k])) { L[t].clips[k].remove(false, false); n++; }
    return "deleted " + n;
};
SR.before = function (sec) { var d = 0; for (var i = 0; i < SR.cuts.length; i++) if (SR.cuts[i][1] <= sec + 0.005) d += Math.round((SR.cuts[i][1] - SR.cuts[i][0]) * 25); return d; };   // frames removed before sec
SR.shift = function (t0, t1) {   // tracks t0..t1-1 of SR.tracks(); clips left to right, each moved once
    var L = SR.tracks(), n = 0, errs = [];
    for (var t = t0; t < Math.min(t1, L.length); t++) {
        var T = L[t], items = [];
        for (var k = 0; k < T.clips.numItems; k++) items.push(T.clips[k]);
        for (var j = 0; j < items.length; j++) {
            var d = SR.before(items[j].start.seconds); if (!d) continue;
            var tm = new Time(); tm.ticks = String(-d * SR.FPT);
            try { items[j].move(tm); n++; } catch (e) { errs.push(t + "/" + j + " " + e); }
        }
    }
    return "moved " + n + (errs.length ? " errs " + errs.slice(0, 3).join("; ") : "") + " (tracks " + t0 + "-" + (Math.min(t1, L.length) - 1) + " of " + L.length + ")";
};
SR.map = function (sec) { return sec - SR.before(sec) / 25; };
SR.music = function () {
    var T = SR.seq().audioTracks[SR.SKIP_A], o = [];
    for (var k = 0; k < T.clips.numItems; k++) { var c = T.clips[k], e0 = c.end.seconds, e1 = SR.map(e0); var tm = new Time(); tm.ticks = String(Math.round(e1 * 25) * SR.FPT); c.end = tm; o.push(c.name.substr(0, 20) + " end " + e0 + " -> " + c.end.seconds); }
    return o.join("; ");
};
SR.check = function () {   // overlaps / gaps on V1 and sequence end
    var s = SR.seq(), V = s.videoTracks[0], gaps = 0, ov = 0, last = 0;
    for (var k = 0; k < V.clips.numItems; k++) { var c = V.clips[k]; if (c.start.seconds > last + 0.01) gaps++; if (c.start.seconds < last - 0.01) ov++; last = c.end.seconds; }
    var o = []; for (var t = 0; t < s.videoTracks.numTracks; t++) o.push("V" + (t + 1) + "=" + s.videoTracks[t].clips.numItems); for (var a = 0; a < s.audioTracks.numTracks; a++) o.push("A" + (a + 1) + "=" + s.audioTracks[a].clips.numItems);
    return "V1 clips " + V.clips.numItems + " gaps " + gaps + " overlaps " + ov + " end " + last.toFixed(2) + " | " + o.join(" ");
};
