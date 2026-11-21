// Import AE comps from ae/9 ways.aep (Dynamic Link) into bin _AE_COMPS and place them on V2 of sequence Main at their edit start.
// Lengths: overwriteClip uses the comp length; PA.place then sets each clip's end exactly (DL can report a stale length).
var PA = {};
PA.AEP = "F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/AE/8 Levels.aep";
PA.TPS = 254016000000;
PA.seq = function () { for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === "Main") return app.project.sequences[i]; };
PA.bin = function (name) { var r = app.project.rootItem; for (var i = 0; i < r.children.numItems; i++) if (r.children[i].name === name && r.children[i].type === 2) return r.children[i]; return r.createBin(name); };
PA.inBin = function (bin, name) { for (var i = 0; i < bin.children.numItems; i++) { var c = bin.children[i]; if (c.name === name || c.name.indexOf(name + "/") === 0) return c; } return null; };
PA.importComps = function (names) {
    var bin = PA.bin("_AE_COMPS"), need = [];
    for (var i = 0; i < names.length; i++) if (!PA.inBin(bin, names[i])) need.push(names[i]);
    var r = need.length ? app.project.importAEComps(PA.AEP, need, bin) : "none needed";
    var got = 0; for (var j = 0; j < names.length; j++) if (PA.inBin(bin, names[j])) got++;
    return "importAEComps(" + need.length + ") -> " + r + "; present " + got + "/" + names.length;
};
PA.tm = function (sec) { var t = new Time(); t.ticks = String(Math.round(sec * 25) * (PA.TPS / 25)); return t; };
// list: [[name, start, end], ...] edit seconds
// WARNING: re-placing a comp that was rebuilt SHORTER overwrites with the stale (old, longer) DL length first and eats the next clips on the
// track before the end is trimmed. After re-placing a shortened comp, re-place every neighbour it reached (2026-10-19: B15/B25/B26/B39).
PA.place = function (list, vIdx) {
    var s = PA.seq(), bin = PA.bin("_AE_COMPS"), n = 0, errs = [], T = s.videoTracks[vIdx];
    for (var i = 0; i < list.length; i++) {
        var it = PA.inBin(bin, list[i][0]); if (!it) { errs.push("missing " + list[i][0]); continue; }
        try {
            s.overwriteClip(it, PA.tm(list[i][1]).ticks, vIdx, s.audioTracks.numTracks - 1);   // comps carry no audio (host layers are muted)
            for (var k = 0; k < T.clips.numItems; k++) { var c = T.clips[k]; if (Math.abs(c.start.seconds - list[i][1]) < 0.03 && c.name.indexOf(list[i][0]) === 0) c.end = PA.tm(list[i][2]); }
            n++;
        } catch (e) { errs.push(list[i][0] + ": " + e); }
    }
    // the comps' (silent) linked audio lands on an audio track and can overwrite SFX there: remove it right away
    for (var a = 0; a < s.audioTracks.numTracks; a++) { var AT = s.audioTracks[a]; for (var m = AT.clips.numItems - 1; m >= 0; m--) if (AT.clips[m].name.indexOf(".aep") > 0) AT.clips[m].remove(false, false); }
    return "placed " + n + "/" + list.length + (errs.length ? " errs: " + errs.join("; ") : "") + " (place SFX AFTER comps)";
};
PA.list = function (vIdx) { var T = PA.seq().videoTracks[vIdx], o = []; for (var i = 0; i < T.clips.numItems; i++) { var c = T.clips[i]; o.push(c.name + " " + c.start.seconds.toFixed(2) + "-" + c.end.seconds.toFixed(2)); } return "V" + (vIdx + 1) + ": " + o.join(" ; "); };
