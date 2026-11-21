// Write the current 'Cashflow' timeline to data/timeline.json: V1 A-roll pieces (source in/out, edit start/end) + every AE comp clip on V2+.
// Seconds are exact multiples of 1/25 after the user's switch to 25 fps.
(function () {
    function seq() { for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === "Main") return app.project.sequences[i]; }
    function q(s) { return '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"'; }
    var s = seq(), V = s.videoTracks[0], out = [], comps = [];
    for (var i = 0; i < V.clips.numItems; i++) {
        var c = V.clips[i];
        out.push("[" + q(c.projectItem.name.replace(/\.mp4$/i, "")) + "," + c.start.seconds + "," + c.end.seconds + "," + c.inPoint.seconds + "]");
    }
    for (var t = 1; t < s.videoTracks.numTracks; t++) {
        var T = s.videoTracks[t];
        for (var j = 0; j < T.clips.numItems; j++) {
            var k = T.clips[j], nm = k.name.split("/")[0];
            comps.push("[" + q(nm) + "," + k.start.seconds + "," + k.end.seconds + "," + t + "," + k.inPoint.seconds + "]");
        }
    }
    var f = new File("F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/data/timeline.json");
    f.encoding = "UTF-8"; f.open("w"); f.write('{"fps":25,"aroll":[' + out.join(",") + '],"comps":[' + comps.join(",") + "]}"); f.close();
    return "aroll " + out.length + " comps " + comps.length;
})();
