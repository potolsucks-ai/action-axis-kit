// read_subs_gfx.jsx -- READ-ONLY: start/end of every "Graphic" clip on V4 (the user's upgraded subtitles) -> data/subs_gfx.json
(function () {
    var s = app.project.activeSequence, V = s.videoTracks[3], o = [];
    for (var i = 0; i < V.clips.numItems; i++) { var c = V.clips[i]; if (c.name === "Graphic") o.push("[" + c.start.seconds.toFixed(3) + "," + c.end.seconds.toFixed(3) + "]"); }
    var f = new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/subs_gfx.json"); f.open("w"); f.write("[" + o.join(",") + "]"); f.close();
    return o.length;
})();
