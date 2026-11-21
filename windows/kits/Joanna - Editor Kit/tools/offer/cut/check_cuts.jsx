(function () {
    var a = app.project.activeSequence; if (a.name !== "Main_rev6") return;
    var f = new File("F:/Adobe PR X Claude/Joanna/_work/gfx/pause_cuts_frames.json"); f.open("r"); var C = JSON.parse(f.read()); f.close();
    var FPS = 24000 / 1001, tr = [a.videoTracks[0], a.videoTracks[1], a.videoTracks[2], a.audioTracks[0]], o = [];
    for (var t = 0; t < 4; t++) {
        var T = tr[t], dur = 0, inside = 0, z = 0;
        for (var k = 0; k < T.clips.numItems; k++) {
            var c = T.clips[k], s = c.start.seconds * FPS, e = c.end.seconds * FPS; dur += (e - s) / FPS;
            while (z < C.length && C[z][1] < s + 0.6) z++;
            if (z < C.length && C[z][0] < e - 0.6) inside++;
        }
        o.push(["V1", "V2", "V3", "A1"][t] + " n=" + T.clips.numItems + " dur=" + dur.toFixed(1) + " overlapping=" + inside);
    }
    var lg = new File("F:/Adobe PR X Claude/Joanna/_work/cut/cut_log.txt"); lg.open("a"); lg.writeln("check: " + o.join(" | ")); lg.close();
})();
