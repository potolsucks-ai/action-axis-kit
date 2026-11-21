// Build "8 Levels - v2 refined" from PLAN (ppro/plan.jsx, written by py/refine.py): pieces of the sequence "Main nest".
// PLAN = [[nestIn frame, nestOut frame (exclusive), editIn frame], ...] at 60 fps. Every piece is the nest itself, so the dialogue
// comes from the nest's A2 (NEST_AUDIO) and follows any later audio swap (ppro/swap_audio.jsx).
// RF.make() clones "8 Levels - v1 cut (looser)" once (keeps its settings / tracks) and empties it; RF.place(i0, i1) in chunks; RF.check().
$.evalFile(new File("F:/Adobe PR X Claude/8 Levels/_pipeline/ppro/plan.jsx"));
var RF = {};
RF.TPF = 4233600000;   // ticks per frame at 60 fps
RF.SRC = "8 Levels - v1 cut (looser)";
RF.NAME = (typeof RF_NAME !== "undefined") ? RF_NAME : "8 Levels - v2 refined";
RF.seq = function (name) { for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === name) return app.project.sequences[i]; return null; };
RF.nest = function () { var s = RF.seq("Main nest"); return s ? s.projectItem : null; };
RF.make = function () {
    if (RF.seq(RF.NAME)) return RF.NAME + " exists";
    var src = RF.seq(RF.SRC); if (!src) return "no " + RF.SRC;
    var before = app.project.sequences.numSequences; src.clone();
    var c = null; for (var i = 0; i < app.project.sequences.numSequences; i++) { var s = app.project.sequences[i]; if (s.name === RF.SRC + " Copy" || (i >= before && s.name !== RF.SRC)) c = s; }
    if (!c) return "clone not found";
    c.name = RF.NAME; var n = 0;
    for (var t = 0; t < c.videoTracks.numTracks; t++) { var T = c.videoTracks[t]; for (var k = T.clips.numItems - 1; k >= 0; k--) { T.clips[k].remove(false, false); n++; } }
    for (var t2 = 0; t2 < c.audioTracks.numTracks; t2++) { var A = c.audioTracks[t2]; for (var k2 = A.clips.numItems - 1; k2 >= 0; k2--) { A.clips[k2].remove(false, false); n++; } }
    return "made " + c.name + " (emptied " + n + " clips)";
};
RF.place = function (i0, i1) {
    var s = RF.seq(RF.NAME), it = RF.nest(), n = 0, errs = [];
    if (!s || !it) return "missing sequence or nest item";
    for (var k = i0; k < Math.min(i1, PLAN.length); k++) {
        var p = PLAN[k];
        try { it.setInPoint(String(p[0] * RF.TPF), 4); it.setOutPoint(String(p[1] * RF.TPF), 4); s.overwriteClip(it, String(p[2] * RF.TPF), 0, 0); n++; }
        catch (e) { errs.push(k + ":" + e); }
    }
    try { it.clearInPoint(4); it.clearOutPoint(4); } catch (e2) {}
    return "placed " + n + " (" + i0 + "-" + (Math.min(i1, PLAN.length) - 1) + ")" + (errs.length ? " errs " + errs.slice(0, 5).join(";") : "");
};
RF.check = function () {
    var s = RF.seq(RF.NAME), V = s.videoTracks[0], A = s.audioTracks[0], bad = [];
    function f(t) { return Math.round(t.seconds * 60); }
    if (V.clips.numItems !== PLAN.length || A.clips.numItems !== PLAN.length) bad.push("count V" + V.clips.numItems + " A" + A.clips.numItems + " plan " + PLAN.length);
    for (var k = 0; k < Math.min(PLAN.length, V.clips.numItems); k++) {
        var p = PLAN[k], c = V.clips[k], a = A.clips[k];
        if (f(c.start) !== p[2] || f(c.end) - f(c.start) !== p[1] - p[0] || f(c.inPoint) !== p[0]) bad.push(k + " V st" + f(c.start) + "/" + p[2] + " in" + f(c.inPoint) + "/" + p[0]);
        if (a && (f(a.start) !== p[2] || f(a.inPoint) !== p[0])) bad.push(k + " A st" + f(a.start) + " in" + f(a.inPoint));
    }
    return "check " + bad.length + " issues" + (bad.length ? ": " + bad.slice(0, 8).join(" ; ") : "") + " | end " + (s.end / 254016000000).toFixed(2) + " s";
};
