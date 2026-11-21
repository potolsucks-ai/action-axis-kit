// music_fix1.jsx -- re-place the first body music piece so it continues exactly at src 156.96 (Premiere floored the in-point one frame early -> 40 ms repeat).
(function () {
    var TPS = 254016000000, s = app.project.activeSequence, A5 = s.audioTracks[4], c = A5.clips[1];
    if (Math.abs(c.start.seconds - 48.32) > 0.01) return "piece 1 not at 48.32 - stop";
    var it = c.projectItem, e1 = c.end.seconds; c.remove(false, false);
    function tk(x) { var t = new Time(); t.ticks = String(Math.round(x * 25) * (TPS / 25)); return t; }
    it.setInPoint(156.962, 4); it.setOutPoint(156.962 + (e1 - 48.32), 4);
    s.overwriteClip(it, tk(48.32).ticks, 0, 4); it.clearInPoint(4); it.clearOutPoint(4);
    var n = null; for (var m = 0; m < A5.clips.numItems; m++) if (Math.abs(A5.clips[m].start.seconds - 48.32) < 0.03) n = A5.clips[m];
    n.end = tk(e1);
    for (var q = 0; q < n.components.numItems; q++) { var cp = n.components[q]; if (cp.displayName === "Volume") for (var p = 0; p < cp.properties.numItems; p++) if (cp.properties[p].displayName === "Level") cp.properties[p].setValue(0.17782794, true); }
    return "piece 1 " + n.start.seconds.toFixed(3) + "-" + n.end.seconds.toFixed(3) + " src " + n.inPoint.seconds.toFixed(4) + "-" + n.outPoint.seconds.toFixed(4) + " clips " + A5.clips.numItems;
})();
