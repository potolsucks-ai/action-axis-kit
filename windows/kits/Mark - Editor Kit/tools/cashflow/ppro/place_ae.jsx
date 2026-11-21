// Import AE comps from ae/Cashflow.aep (Dynamic Link) into bin _AE_COMPS and place them on a video track of sequence Cashflow.
// Requires cf_edit.jsx (CF.*) loaded first.
var PA = {};
PA.AEP = "F:\\Adobe PR X Claude\\If you dont know cash flow\\ae\\Cashflow.aep";
PA.bin = function (name) {
    var r = app.project.rootItem;
    for (var i = 0; i < r.children.numItems; i++) if (r.children[i].name === name && r.children[i].type === 2) return r.children[i];
    return r.createBin(name);
};
PA.inBin = function (bin, name) {
    for (var i = 0; i < bin.children.numItems; i++) { var c = bin.children[i]; if (c.name === name || c.name.indexOf(name + "/") === 0) return c; }
    return null;
};
PA.importComps = function (names) {
    var bin = PA.bin("_AE_COMPS"), need = [];
    for (var i = 0; i < names.length; i++) if (!PA.inBin(bin, names[i])) need.push(names[i]);
    var r = need.length ? app.project.importAEComps(PA.AEP, need, bin) : "none needed";
    var got = 0; for (var j = 0; j < names.length; j++) if (PA.inBin(bin, names[j])) got++;
    return "importAEComps(" + need.length + ") -> " + r + "; present " + got + "/" + names.length;
};
// list: [[name, editSeconds], ...] placed on video track vIdx (0-based) at the nearest frame; audio index aIdx must exist
PA.place = function (list, vIdx, aIdx) {
    var s = CF.seq(), bin = PA.bin("_AE_COMPS"), n = 0, errs = [];
    for (var i = 0; i < list.length; i++) {
        var it = PA.inBin(bin, list[i][0]);
        if (!it) { errs.push("missing " + list[i][0]); continue; }
        try { s.overwriteClip(it, String(Math.round(list[i][1] * 60) * CF.TPF), vIdx, aIdx); n++; } catch (e) { errs.push(list[i][0] + ": " + e); }
    }
    return "placed " + n + "/" + list.length + (errs.length ? " errs: " + errs.join("; ") : "");
};
PA.list = function (vIdx) {
    var T = CF.seq().videoTracks[vIdx], o = [];
    for (var i = 0; i < T.clips.numItems; i++) { var c = T.clips[i]; o.push(c.name + " " + c.start.seconds.toFixed(3) + "-" + c.end.seconds.toFixed(3)); }
    return "V" + (vIdx + 1) + ": " + o.join(" ; ");
};
PA.HOOK = [["HOOK_01_THESIS", 0.0], ["HOOK_02_PROFIT", 3.40], ["HOOK_03_NAMETAG", 9.30], ["HOOK_04_DISCLAIMER", 14.50], ["HOOK_05_TITLE", 22.30],
    ["HOOK_06_PNL", 29.30], ["HOOK_07_ROADMAP", 42.78], ["HOOK_08_CAPTION", 49.30]];
