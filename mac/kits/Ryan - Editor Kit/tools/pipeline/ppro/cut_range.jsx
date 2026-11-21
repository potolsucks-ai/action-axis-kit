// cut_range.jsx -- CR.cut(t1, t2): ripple-delete edit range [t1, t2) on EVERY track of Main (razor all tracks, drop the pieces inside, slide
// everything after left by t2 - t1) so V1/A1, graphics, SFX and the user's enhanced voice (A6) stay in sync. Times on the 25 fps grid.
var CR = {};
CR.tc = function (s) { var f = Math.round(s * 25), p = function (n) { return (n < 10 ? "0" : "") + n; }; return p(Math.floor(f / 90000)) + ";" + p(Math.floor(f / 1500) % 60) + ";" + p(Math.floor(f / 25) % 60) + ";" + p(f % 25); };
CR.cut = function (t1, t2) {
    t1 = Math.round(t1 * 25) / 25; t2 = Math.round(t2 * 25) / 25; var d = t2 - t1, s = app.project.activeSequence, E = 0.02, rm = 0, mv = 0;
    app.enableQE(); var q = qe.project.getActiveSequence(); q.razor(CR.tc(t1)); q.razor(CR.tc(t2));
    var groups = [s.videoTracks, s.audioTracks];
    for (var g = 0; g < 2; g++) for (var i = 0; i < groups[g].numTracks; i++) {
        var T = groups[g][i];
        for (var k = T.clips.numItems - 1; k >= 0; k--) { var c = T.clips[k]; if (c.start.seconds >= t1 - E && c.end.seconds <= t2 + E) { c.remove(false, false); rm++; } }
        for (var k2 = 0; k2 < T.clips.numItems; k2++) { var c2 = T.clips[k2]; if (c2.start.seconds >= t2 - E) { var tm = new Time(); tm.seconds = -d; c2.move(tm); mv++; } }
    }
    return "cut " + t1 + "-" + t2 + " (" + d.toFixed(2) + " s): removed " + rm + ", moved " + mv + ", end " + s.end / 254016000000;
};
