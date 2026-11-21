// scr_fs_place.jsx - places the full-screen AE scenes (AE/Scripts/fs_scenes.jsx) on Main V26 and disables (does not
// remove) the V27 overlay clips they replace. Review notes 01:50:23-01:57:16 and 11:07:07-11:18:07.
var FS = {};
FS.LIST = [["FS_MuseTeam", 2655, 2824, [2696, 2824]], ["FS_AdoptEarly", 16007, 16280, [16060, 16279]]];
FS.run = function () {
    var TPF = 254016000000 * 1001 / 24000, ROOT = "/Volumes/1TB /Action Axis/Amboras/Amboras 2/";
    function fr(t) { return Math.round(Number(t.ticks) / TPF); }
    function sec(f) { return f * 1001 / 24000; }
    var s = null; for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name == "Main") s = app.project.sequences[i];
    var bin = null, root = app.project.rootItem;
    for (i = 0; i < root.children.numItems; i++) if (root.children[i].name == "AE Overlays") bin = root.children[i];
    function have() { var m = {}; for (var j = 0; j < bin.children.numItems; j++) m[bin.children[j].name.split("/")[0]] = bin.children[j]; return m; }
    var h = have(), miss = [];
    for (i = 0; i < FS.LIST.length; i++) if (!h[FS.LIST[i][0]]) miss.push(FS.LIST[i][0]);
    if (miss.length) { app.project.importAEComps(ROOT + "AE/Amboras 2.aep", miss, bin); h = have(); }
    var T = s.videoTracks[25], O = s.videoTracks[26], out = [];
    for (i = 0; i < FS.LIST.length; i++) {
        var L = FS.LIST[i], it = h[L[0]];
        it.setInPoint(0, 4); it.setOutPoint(sec(L[2] - L[1]), 4);
        T.overwriteClip(it, sec(L[1])); it.clearInPoint(); it.clearOutPoint();
        for (var k = 0; k < T.clips.numItems; k++) { var c = T.clips[k]; if (fr(c.start) == L[1]) out.push(L[0] + " " + fr(c.start) + "-" + fr(c.end)); }
        for (k = 0; k < O.clips.numItems; k++) { var o = O.clips[k]; if (fr(o.start) == L[3][0] && fr(o.end) == L[3][1]) { o.disabled = true; out.push("disabled V27 " + o.name + " " + L[3].join("-")); } }
    }
    app.project.save();
    return out.join(" | ");
};
