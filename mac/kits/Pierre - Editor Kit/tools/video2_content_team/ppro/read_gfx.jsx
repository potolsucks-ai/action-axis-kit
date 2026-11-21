// read_gfx.jsx -- list every clip on V2/V3 (name, start, end, inPoint) -> data/gfx_clips.json (read-only)
(function () {
    var s = app.project.activeSequence, o = [];
    for (var t = 1; t < s.videoTracks.numTracks; t++) { var V = s.videoTracks[t];
        for (var i = 0; i < V.clips.numItems; i++) { var c = V.clips[i]; o.push('["' + c.name.split("/")[0] + '",' + c.start.seconds.toFixed(3) + ',' + c.end.seconds.toFixed(3) + ',' + c.inPoint.seconds.toFixed(3) + ',' + t + ']'); } }
    var f = new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/gfx_clips.json"); f.encoding = "UTF-8"; f.open("w"); f.write("[" + o.join(",") + "]"); f.close();
    return o.length + " clips";
})();
