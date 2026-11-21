// sfx_gain.jsx -- re-apply plan gains (data/sfx_plan.json) to the placed SFX clips listed in data/sfx_adj.json
(function () {
    var s = app.project.activeSequence;
    function rd(p) { var f = new File(p); f.open("r"); var v = eval(f.read()); f.close(); return v; }
    var P = rd("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/sfx_plan.json"), A = rd("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/sfx_adj.json"), n = 0;
    for (var i = 0; i < A.length; i++) {
        var c = P[A[i]], tr = s.audioTracks[2 + c.lane], nm = c.local.split("/").pop();
        for (var k = 0; k < tr.clips.numItems; k++) { var cl = tr.clips[k]; if (cl.name === nm && Math.abs(cl.start.seconds - c.start) < 0.021) {
            var cs = cl.components; for (var m = 0; m < cs.numItems; m++) if (cs[m].displayName === "Volume") { var pr = cs[m].properties; for (var q = 0; q < pr.numItems; q++) if (pr[q].displayName === "Level") { pr[q].setValue(Math.pow(10, (c.gain - 15) / 20), true); n++; } } } }
    }
    return "levels set " + n + "/" + A.length;
})();
