// A-roll trim for sequence 'Cashflow'. Load via $.evalFile, then call CF.* (keep each call well under 45 s).
// PLAN comes from py/make_plan.py: [clipIndex, srcIn frame, srcOut frame (exclusive), editIn frame] at 60 fps.
$.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ppro/plan.jsx"));
var CF = {};
CF.TPF = 4233600000;   // ticks per frame at 60 fps (254016000000 / 60)
CF.SEQ = "Cashflow";
CF.CLIPS = ["2026-10-11 22-36-43.mp4", "2026-10-11 22-58-26.mp4"];
CF.seq = function (name) {
    for (var i = 0; i < app.project.sequences.numSequences; i++) { var s = app.project.sequences[i]; if (s.name === (name || CF.SEQ)) return s; }
    return null;
};
CF.item = function (name) {
    var q = [app.project.rootItem];
    while (q.length) {
        var b = q.shift();
        for (var i = 0; i < b.children.numItems; i++) {
            var c = b.children[i];
            if (c.type === 2) q.push(c); else if (c.name === name && c.type === 1) return c;
        }
    }
    return null;
};
CF.info = function () {
    var s = CF.seq(); if (!s) return "no seq";
    var o = [s.name + " end=" + (s.end / 254016000000).toFixed(3) + " plan=" + PLAN.length];
    for (var t = 0; t < s.videoTracks.numTracks; t++) o.push("V" + (t + 1) + " n=" + s.videoTracks[t].clips.numItems);
    for (var t = 0; t < s.audioTracks.numTracks; t++) o.push("A" + (t + 1) + " n=" + s.audioTracks[t].clips.numItems);
    return o.join(" | ");
};
// keep the untouched original as 'Cashflow_RAW'
CF.backup = function () {
    if (CF.seq("Cashflow_RAW")) return "backup exists";
    var s = CF.seq(); s.clone();
    var c = CF.seq("Cashflow Copy") || CF.seq(s.name + " Copy");
    if (!c) return "clone not found";
    c.name = "Cashflow_RAW";
    return "backup ok " + c.sequenceID;
};
CF.clear = function () {
    var s = CF.seq(), n = 0;
    for (var t = 0; t < s.videoTracks.numTracks; t++) { var T = s.videoTracks[t]; for (var i = T.clips.numItems - 1; i >= 0; i--) { T.clips[i].remove(false, false); n++; } }
    for (var t = 0; t < s.audioTracks.numTracks; t++) { var T = s.audioTracks[t]; for (var i = T.clips.numItems - 1; i >= 0; i--) { T.clips[i].remove(false, false); n++; } }
    return "removed " + n;
};
// clear only the A-roll (V1 + A1); graphics on V2+ stay
CF.clearAroll = function () {
    var s = CF.seq(), n = 0, T = s.videoTracks[0], A = s.audioTracks[0];
    for (var i = T.clips.numItems - 1; i >= 0; i--) { T.clips[i].remove(false, false); n++; }
    for (var j = A.clips.numItems - 1; j >= 0; j--) { A.clips[j].remove(false, false); n++; }
    return "removed " + n + " A-roll clips";
};
CF.place = function (i0, i1) {
    var s = CF.seq(), its = [CF.item(CF.CLIPS[0]), CF.item(CF.CLIPS[1])], n = 0, errs = [];
    if (!its[0] || !its[1]) return "missing project items";
    for (var k = i0; k < Math.min(i1, PLAN.length); k++) {
        var p = PLAN[k], it = its[p[0]];
        try {
            it.setInPoint(String(p[1] * CF.TPF), 4); it.setOutPoint(String(p[2] * CF.TPF), 4);
            s.overwriteClip(it, String(p[3] * CF.TPF), 0, 0);
            n++;
        } catch (e) { errs.push(k + ":" + e); }
    }
    for (var j = 0; j < 2; j++) { try { its[j].clearInPoint(4); its[j].clearOutPoint(4); } catch (e2) {} }
    return "placed " + n + " (" + i0 + "-" + (Math.min(i1, PLAN.length) - 1) + ") errs " + errs.length + (errs.length ? " " + errs.slice(0, 5).join(";") : "");
};
// compare every placed clip with PLAN (frames); returns mismatches
CF.check = function () {
    var s = CF.seq(), V = s.videoTracks[0], A = s.audioTracks[0], bad = [];
    function f(t) { return Math.round(t.seconds * 60); }
    if (V.clips.numItems !== PLAN.length || A.clips.numItems !== PLAN.length) bad.push("count V" + V.clips.numItems + " A" + A.clips.numItems + " plan " + PLAN.length);
    for (var k = 0; k < Math.min(PLAN.length, V.clips.numItems); k++) {
        var p = PLAN[k], c = V.clips[k], a = A.clips[k];
        var dur = p[2] - p[1];
        if (f(c.start) !== p[3] || f(c.end) - f(c.start) !== dur || f(c.inPoint) !== p[1]) bad.push(k + " V st" + f(c.start) + "/" + p[3] + " d" + (f(c.end) - f(c.start)) + "/" + dur + " in" + f(c.inPoint) + "/" + p[1]);
        if (a && (f(a.start) !== p[3] || f(a.inPoint) !== p[1])) bad.push(k + " A st" + f(a.start) + " in" + f(a.inPoint));
    }
    return "check " + bad.length + " issues" + (bad.length ? ": " + bad.slice(0, 8).join(" ; ") : "");
};
