// place_sfx_prem.jsx -- swap the body SFX for the premium-scene cues (ppro/sfx_premium.jsx). Only SFX-palette clips on A2-A4 starting after 49.5 s are removed
// (the hook's SFX, including its 47.68 whoosh, stay). Call PREM.clearBody() then PREM.place(i0, i1) in batches, then PREM.check().
$.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ppro/place_sfx.jsx"));
$.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ppro/sfx_premium.jsx"));
var PREM = {};
PREM.clearBody = function () {
    var s = SX.seq(), n = 0, names = {}; for (var i = 0; i < SX.FILES.length; i++) names[SX.FILES[i]] = 1;
    for (var t = 1; t <= 3; t++) { var T = s.audioTracks[t]; for (var k = T.clips.numItems - 1; k >= 0; k--) if (names[T.clips[k].name] && T.clips[k].start.seconds > 49.5) { T.clips[k].remove(false, false); n++; } }
    return "removed " + n + " body sfx";
};
PREM.place = function (i0, i1) { SX.cues = SFX_PREM; return SX.place(i0, i1); };
PREM.check = function () {
    var s = SX.seq(), ok = 0, bad = [];
    for (var i = 0; i < SFX_PREM.length; i++) {
        var c = SFX_PREM[i], T = s.audioTracks[c.trk], t0 = Math.round(c.t * 25) / 25, hit = null;
        for (var k = 0; k < T.clips.numItems; k++) if (Math.abs(T.clips[k].start.seconds - t0) < 0.03 && T.clips[k].name === c.file) hit = T.clips[k];
        if (hit) ok++; else bad.push(i + " " + c.why);
    }
    var body = 0; for (var t = 1; t <= 3; t++) { var TT = s.audioTracks[t]; for (var m = 0; m < TT.clips.numItems; m++) if (TT.clips[m].start.seconds > 49.5) body++; }
    return "premium sfx " + ok + "/" + SFX_PREM.length + ", body clips on A2-A4 " + body + (bad.length ? " | missing " + bad.slice(0, 5).join("; ") : "") + " | " + SX.list();
};
