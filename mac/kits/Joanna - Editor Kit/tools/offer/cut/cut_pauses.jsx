// Rev 6: cut pauses out of the A-roll in sequence Main_rev6 (V1, V2, V3, A1). Words untouched (each cut keeps 0.10 s after
// the last word and 0.06 s before the next). Modes (global P_MODE): "razor" (cuts P_FROM..P_TO), "remove", "shift".
// Cuts: _work/gfx/pause_cuts_frames.json [[startFrame, endFrame], ...] on the pre-cut clock. Log -> _work/cut/cut_log.txt
(function () {
    var a = app.project.activeSequence; if (!a || a.name !== "Main_rev6") return;
    var f = new File("F:/Adobe PR X Claude/Joanna/_work/gfx/pause_cuts_frames.json"); f.open("r"); var C = JSON.parse(f.read()); f.close();
    var FPS = 24000 / 1001, out = "";
    function tc(fr) { var ff = fr % 24, s = Math.floor(fr / 24), ss = s % 60, m = Math.floor(s / 60) % 60, h = Math.floor(s / 3600);
        function p(n) { return (n < 10 ? "0" : "") + n; } return p(h) + ";" + p(m) + ";" + p(ss) + ";" + p(ff); }
    var tracks = [a.videoTracks[0], a.videoTracks[1], a.videoTracks[2], a.audioTracks[0]];
    if (P_MODE === "chunk") {   // razor + remove cuts P_FROM..P_TO, then save (crash-safe)
        app.enableQE(); var qq = qe.project.getActiveSequence();
        var qtt = [qq.getVideoTrackAt(0), qq.getVideoTrackAt(1), qq.getVideoTrackAt(2), qq.getAudioTrackAt(0)];
        var hi = Math.min(P_TO, C.length);
        for (var i0 = P_FROM; i0 < hi; i0++) for (var t0 = 0; t0 < 4; t0++) { qtt[t0].razor(tc(C[i0][0])); qtt[t0].razor(tc(C[i0][1])); }
        var rm0 = 0, lo = C[P_FROM][0] - 1, hiF = C[hi - 1][1] + 1;
        for (var tq = 0; tq < 4; tq++) {
            var trq = tracks[tq];
            for (var kq = trq.clips.numItems - 1; kq >= 0; kq--) {
                var cq = trq.clips[kq], sq = cq.start.seconds * FPS, eq = cq.end.seconds * FPS;
                if (eq < lo || sq > hiF) continue;
                for (var zq = P_FROM; zq < hi; zq++) if (sq >= C[zq][0] - 0.5 && eq <= C[zq][1] + 0.5) { cq.remove(false, false); rm0++; break; }
            }
        }
        app.project.save();
        out = "chunk " + P_FROM + "-" + hi + " removed " + rm0;
    } else if (P_MODE === "razor") {
        app.enableQE(); var q = qe.project.getActiveSequence();
        var qt = [q.getVideoTrackAt(0), q.getVideoTrackAt(1), q.getVideoTrackAt(2), q.getAudioTrackAt(0)];
        for (var i = P_FROM; i < Math.min(P_TO, C.length); i++) for (var t = 0; t < 4; t++) { qt[t].razor(tc(C[i][0])); qt[t].razor(tc(C[i][1])); }
        out = "razor " + P_FROM + "-" + P_TO;
    } else if (P_MODE === "remove") {
        var rm = 0;
        for (var t2 = 0; t2 < 4; t2++) {
            var tr = tracks[t2], ci = C.length - 1;
            for (var k = tr.clips.numItems - 1; k >= 0; k--) {
                var c = tr.clips[k], s = c.start.seconds * FPS, e = c.end.seconds * FPS;
                while (ci > 0 && C[ci][0] > e + 0.5) ci--;
                for (var z = Math.max(0, ci - 2); z <= Math.min(C.length - 1, ci + 2); z++)
                    if (s >= C[z][0] - 0.5 && e <= C[z][1] + 0.5) { c.remove(false, false); rm++; break; }
            }
        }
        out = "removed " + rm;
    } else if (P_MODE === "shift") {
        var cum = [0]; for (var u = 0; u < C.length; u++) cum.push(cum[u] + (C[u][1] - C[u][0]));
        var mv = 0;
        for (var t3 = P_TRACK; t3 <= P_TRACK; t3++) {
            var tr3 = tracks[t3], ci3 = 0;
            for (var k3 = 0; k3 < tr3.clips.numItems; k3++) {
                var c3 = tr3.clips[k3], s3 = Math.round(c3.start.seconds * FPS);
                while (ci3 < C.length && C[ci3][1] <= s3 + 0.5) ci3++;
                var off = cum[ci3]; if (!off) continue;
                var tm = new Time(); tm.seconds = -off / FPS; c3.move(tm); mv++;
            }
        }
        out = "track " + P_TRACK + " moved " + mv;
    }
    var lg = new File("F:/Adobe PR X Claude/Joanna/_work/cut/cut_log.txt"); lg.open("a"); lg.writeln(out); lg.close();
})();
