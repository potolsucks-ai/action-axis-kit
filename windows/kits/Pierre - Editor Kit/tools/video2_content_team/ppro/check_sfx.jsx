// check_sfx.jsx -- which plan cues are on the timeline (lane track, start, name) -> returns count + first missing indices
(function () {
    var s = app.project.activeSequence;
    var f = new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/sfx_plan.json"); f.open("r"); var P = eval(f.read()); f.close();
    var miss = [], ok = 0, tot = 0;
    for (var t = 2; t < s.audioTracks.numTracks; t++) tot += s.audioTracks[t].clips.numItems;
    for (var i = 0; i < P.length; i++) {
        var tr = s.audioTracks[2 + P[i].lane], nm = P[i].local.split("/").pop(), hit = false;
        for (var k = 0; k < tr.clips.numItems; k++) { var c = tr.clips[k]; if (c.name === nm && Math.abs(c.start.seconds - P[i].start) < 0.021 && Math.abs(c.end.seconds - (P[i].start + P[i].len)) < 0.05) { hit = true; break; } }
        if (hit) ok++; else miss.push(i);
    }
    return "ok " + ok + "/" + P.length + " clipsOnSfxTracks " + tot + " missing " + miss.length + " first: " + miss.slice(0, 12).join(",") + " last: " + miss.slice(-5).join(",");
})();
