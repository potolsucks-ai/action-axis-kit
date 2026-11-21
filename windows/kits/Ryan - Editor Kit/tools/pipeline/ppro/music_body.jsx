// music_body.jsx -- extend the hook music ("Days Of Forever", A5, src 108.64-156.96 under 0-48.32) through the body to the end of Main.
// It continues at src 156.96, then loops at the song's own breaks (quiet dips at src ~67.5 / ~95 / ~49 in the 1 s RMS map), so every join lands in a dip.
// Same clip gain as the hook clip (0 dB, Level 0.17783); the last piece ends with a 2.5 s fade-out. Only touches A5 after 48.32.
(function () {
    var TPS = 254016000000, s = null;
    for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === "Main") s = app.project.sequences[i];
    var A5 = s.audioTracks[4], hook = A5.clips[0];
    if (A5.clips.numItems !== 1 || Math.abs(hook.end.seconds - 48.32) > 0.01) return "A5 not as expected (" + A5.clips.numItems + " clips) - stop";
    var it = hook.projectItem, END = s.end ? Number(s.end) / TPS : 495.76;
    for (var v = 0; v < s.videoTracks[0].clips.numItems; v++) END = Math.max(END, s.videoTracks[0].clips[v].end.seconds);
    function fr(x) { return Math.round(x * 25) / 25; }
    function tk(x) { var t = new Time(); t.ticks = String(Math.round(x * 25) * (TPS / 25)); return t; }
    // [src in, src out wanted]; the edit position chains on; the last piece is cut to END
    var P = [[156.96, 204.0], [67.5, 204.0], [95.0, 204.0], [49.0, 207.8]], ed = 48.32, out = [];
    for (var k = 0; k < P.length && ed < END - 0.04; k++) {
        var len = Math.min(P[k][1] - P[k][0], END - ed), e1 = fr(ed + len); len = e1 - ed;
        it.setInPoint(P[k][0], 4); it.setOutPoint(P[k][0] + len, 4);
        s.overwriteClip(it, tk(ed).ticks, 0, 4);
        var c = null; for (var m = 0; m < A5.clips.numItems; m++) if (Math.abs(A5.clips[m].start.seconds - ed) < 0.03) c = A5.clips[m];
        if (!c) { out.push("piece " + k + " not found"); break; }
        c.end = tk(e1);
        for (var q = 0; q < c.components.numItems; q++) { var cp = c.components[q]; if (cp.displayName === "Volume") for (var p = 0; p < cp.properties.numItems; p++) if (cp.properties[p].displayName === "Level") {
            var L = cp.properties[p]; L.setValue(0.17782794, true);
            if (e1 >= END - 0.04) {   // fade the last 2.5 s (keyframe times are media time)
                var a = c.inPoint.seconds + (len - 2.5), b = c.inPoint.seconds + len;
                L.setTimeVarying(true); L.addKey(a); L.setValueAtKey(a, 0.17782794, true); L.addKey(b); L.setValueAtKey(b, 0, true);
            }
        } }
        out.push(ed.toFixed(2) + "-" + c.end.seconds.toFixed(2) + " src " + c.inPoint.seconds.toFixed(2) + "-" + c.outPoint.seconds.toFixed(2));
        ed = e1;
    }
    it.clearInPoint(4); it.clearOutPoint(4);
    // the overwrite also drops nothing on V1 (audio-only item), but check the A-roll is intact
    return "A5: " + out.join(" | ") + " || V1 " + s.videoTracks[0].clips.numItems + " A1 " + s.audioTracks[0].clips.numItems + " END " + END;
})();
