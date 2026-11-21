// Audio crossfades on A1 (dialogue) of Pieree_EDIT: Constant Power, centred on each butt cut. QE DOM needs Pieree_EDIT to be the ACTIVE sequence.
var XF = {};
XF.SEQ = "Pieree_EDIT";
XF.guard = function () {
    app.enableQE();
    var a = app.project.activeSequence, q = qe.project.getActiveSequence();
    if (!a || a.name !== XF.SEQ || !q || q.name !== XF.SEQ) return "GUARD: active sequence is " + (a ? a.name : "none") + " / QE " + (q ? q.name : "none") + ", not " + XF.SEQ;
    return "";
};
// add crossfades at the END of QE items k in [i0,i1) when the next item is an adjacent clip. dur = timecode string, e.g. "00:00:00:04"
XF.run = function (i0, i1, dur) {
    var g = XF.guard(); if (g) return g;
    var t = qe.project.getActiveSequence().getAudioTrackAt(0), tr = qe.project.getAudioTransitionByName("Constant Power");
    var n = 0, skip = 0, errs = [], N = t.numItems;
    for (var k = i0; k < Math.min(i1, N - 1); k++) {
        var it = t.getItemAt(k), nx = t.getItemAt(k + 1);
        if (it.type !== "Clip" || nx.type !== "Clip" || Math.abs(it.end.secs - nx.start.secs) > 0.001) { skip++; continue; }
        try { it.addTransition(tr, false, dur, "00:00:00:00", 0.5, false, false); n++; } catch (e) { errs.push(k + ":" + e); }
    }
    return "xfade items " + i0 + "-" + (Math.min(i1, N - 1) - 1) + " added " + n + " skipped " + skip + " errs " + errs.length + (errs.length ? " " + errs.slice(0, 4).join(";") : "") + " (QE items " + N + ")";
};
// read back transitions on A1: count, and duration in frames histogram
XF.report = function () {
    var s = null;
    for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === XF.SEQ) s = app.project.sequences[i];
    var T = s.audioTracks[0].transitions, h = {}, first = [];
    for (var j = 0; j < T.numItems; j++) {
        var f = Math.round((T[j].end.seconds - T[j].start.seconds) * 25);
        h[f] = (h[f] || 0) + 1;
        if (j < 3) first.push(T[j].start.seconds.toFixed(3) + "-" + T[j].end.seconds.toFixed(3));
    }
    var hs = []; for (var key in h) hs.push(key + "f x" + h[key]);
    return "A1 transitions " + T.numItems + " [" + hs.join(", ") + "] first " + first.join(" ");
};
