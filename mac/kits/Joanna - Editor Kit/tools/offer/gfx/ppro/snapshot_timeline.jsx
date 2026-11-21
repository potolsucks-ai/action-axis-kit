// Snapshot sequence Main: every clip on every video track and every audio track -> JSON (tr, s, e, in, n). Global SNAP_OUT = output path.
// Run before EVERY placement: the senior editor ripples / deletes between turns. Diff with the previous snapshot; map times via A1 in-points.
(function () {
    var seq = app.project.activeSequence; if (!seq || seq.name !== "Main") return "active " + (seq ? seq.name : "none");
    var o = [];
    function add(tn, c, nm) { o.push('{"tr":"' + tn + '","s":' + c.start.seconds.toFixed(4) + ',"e":' + c.end.seconds.toFixed(4) + ',"in":' + c.inPoint.seconds.toFixed(4) + ',"n":"' + nm.replace(/"/g, "") + '"}'); }
    for (var t = 0; t < seq.videoTracks.numTracks; t++) { var tr = seq.videoTracks[t]; for (var j = 0; j < tr.clips.numItems; j++) add("V" + (t + 1), tr.clips[j], tr.clips[j].name.split("/")[0]); }
    for (var a = 0; a < seq.audioTracks.numTracks; a++) { var at = seq.audioTracks[a]; for (var k = 0; k < at.clips.numItems; k++) add("A" + (a + 1), at.clips[k], at.clips[k].name); }
    var f = new File(SNAP_OUT); f.encoding = "UTF-8"; f.open("w"); f.write("[" + o.join(",\n") + "]"); f.close();
    return "wrote " + o.length;
})();
