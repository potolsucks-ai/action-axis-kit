// Place Dynamic-Link AE comps and SFX into Pieree_EDIT. Requires assemble_edit.jsx (AS.*) loaded first.
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ppro/sfx_cues.jsx"));
var PL = {};
PL.AEP = "F:\\Adobe PR X Claude\\allegory1\\ae\\Pieree.aep";
PL.bin = function (name) {
    var r = app.project.rootItem;
    for (var i = 0; i < r.children.numItems; i++) if (r.children[i].name === name && r.children[i].type === 2) return r.children[i];
    return r.createBin(name);
};
PL.inBin = function (bin, prefix) {
    for (var i = 0; i < bin.children.numItems; i++) { var c = bin.children[i]; if (c.name === prefix || c.name.indexOf(prefix + "/") === 0) return c; }
    return null;
};
// import AE comps by name into bin _AE_COMPS (skips ones already imported)
PL.importComps = function (names) {
    var bin = PL.bin("_AE_COMPS"), need = [];
    for (var i = 0; i < names.length; i++) if (!PL.inBin(bin, names[i])) need.push(names[i]);
    var r = need.length ? app.project.importAEComps(PL.AEP, need, bin) : "none needed";
    var got = 0; for (var j = 0; j < names.length; j++) if (PL.inBin(bin, names[j])) got++;
    return "importAEComps(" + need.length + ") -> " + r + "; present " + got + "/" + names.length;
};
// place comps: list of [name, editSeconds, videoTrackIndex]
PL.placeComps = function (list) {
    var s = AS.seq(), bin = PL.bin("_AE_COMPS"), n = 0, errs = [];
    for (var i = 0; i < list.length; i++) {
        var it = PL.inBin(bin, list[i][0]);
        if (!it) { errs.push("missing " + list[i][0]); continue; }
        // comps carry no audio; the audio index (A7) just has to exist
        try { s.overwriteClip(it, AS.ticks(list[i][1]), list[i][2], 6); n++; } catch (e) { errs.push(list[i][0] + ": " + e); }
    }
    return "placed comps " + n + "/" + list.length + (errs.length ? " errs: " + errs.join("; ") : "");
};
PL.level = function (db) { return Math.pow(10, (db - 15) / 20); };   // Premiere Volume.Level: 0 dB = 0.17783
PL.importSfx = function () {
    var bin = PL.bin("_SFX"), files = {}, list = [];
    for (var i = 0; i < SFX.length; i++) files[SFX[i].file] = 1;
    for (var f in files) {
        var nm = f.substring(f.lastIndexOf("/") + 1);
        if (!PL.inBin(bin, nm)) list.push(f.replace(/\//g, "\\"));
    }
    if (list.length) app.project.importFiles(list, true, bin, false);
    return "sfx imported " + list.length + ", bin now " + bin.children.numItems;
};
// generic versions for any cue array (e.g. SFXB from sfx_body_v2.jsx)
PL.importSfxList = function (arr) {
    var bin = PL.bin("_SFX"), files = {}, list = [];
    for (var i = 0; i < arr.length; i++) files[arr[i].file] = 1;
    for (var f in files) { var nm = f.substring(f.lastIndexOf("/") + 1); if (!PL.inBin(bin, nm)) list.push(f.replace(/\//g, "\\")); }
    if (list.length) app.project.importFiles(list, true, bin, false);
    return "sfx imported " + list.length + ", bin now " + bin.children.numItems;
};
PL.placeSfxList = function (arr, i0, i1) {
    var saved = SFX; SFX = arr;
    try { return PL.placeSfx(i0, i1); } finally { SFX = saved; }
};
PL.placeSfx = function (i0, i1) {
    var s = AS.seq(), bin = PL.bin("_SFX"), n = 0, errs = [];
    for (var i = i0; i < Math.min(i1, SFX.length); i++) {
        var c = SFX[i], nm = c.file.substring(c.file.lastIndexOf("/") + 1), it = PL.inBin(bin, nm);
        if (!it) { errs.push("missing " + nm); continue; }
        try {
            it.setInPoint(AS.ticks(0), 4); it.setOutPoint(AS.ticks(c.len), 4);
            s.overwriteClip(it, AS.ticks(c.t), 0, c.trk);
            var T = s.audioTracks[c.trk], placed = null;
            for (var k = 0; k < T.clips.numItems; k++) if (Math.abs(T.clips[k].start.seconds - c.t) < 0.03) placed = T.clips[k];
            if (placed) {
                for (var q = 0; q < placed.components.numItems; q++) {
                    var comp = placed.components[q];
                    if (comp.displayName === "Volume") for (var p = 0; p < comp.properties.numItems; p++) if (comp.properties[p].displayName === "Level") comp.properties[p].setValue(PL.level(c.gain), true);
                }
                n++;
            } else errs.push(i + ": not found after placing");
            it.clearInPoint(4); it.clearOutPoint(4);
        } catch (e) { errs.push(i + ": " + e); }
    }
    return "sfx placed " + n + " (" + i0 + "-" + (Math.min(i1, SFX.length) - 1) + ")" + (errs.length ? " errs " + errs.length + ": " + errs.slice(0, 4).join("; ") : "");
};
