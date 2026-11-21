// Phase 2 (Premiere side): hook A-roll camera — constant purposeful movement (SOP) under SCENE01_Hook.
// Act 1 promise 0-7.16 s: 108->112 % slow push · Act 2 villain 7.16-17.0: 118->120 % (tension) · Act 3 reveal 17.0-28.56: 112->122 % accelerating.
// 4K source in a 1080 sequence: 100 % frame = scale 50. Requires assemble_edit.jsx + layout_circle.jsx (LC.keys) loaded.
var HF = {};
HF.ACTS = [[0.0, 7.16, 54, 56, 70], [7.16, 10.2, 59, 59.6, 50], [10.2, 17.0, 59.6, 60, 50], [17.0, 28.56, 56, 61, 20]];   // [start, end, scaleIn, scaleOut, easeInfl]
HF.apply = function () {
    var s = AS.seq(), T = s.videoTracks[AS.V_AROLL], out = [];
    for (var a = 0; a < HF.ACTS.length; a++) {
        var A = HF.ACTS[a], c = LC.clipAt(T, A[0]);
        if (!c) { out.push("no clip at " + A[0]); continue; }
        var sc = LC.param(LC.comp(c, "Motion"), "Scale"), t0 = c.inPoint.seconds, t1 = c.outPoint.seconds;
        LC.keys(sc, [[t0, A[2]], [t1, A[3]]]);
        out.push("act clip @" + A[0] + " " + A[2] + "->" + A[3]);
    }
    return out.join(" | ");
};
