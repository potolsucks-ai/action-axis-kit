// place_v2.jsx -- import AE comps (Dynamic Link) into bin _AE_COMPS and place them on a video track of the EDIT sequence.
var PV = {};
PV.AEP = "F:\\Adobe PR X Claude\\allegory1\\V 2\\ae\\Pierre 2.aep";
PV.T = 254016000000;
PV.seq = function () { for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === "Pierre_500KContentTeam_02_EDIT") return app.project.sequences[i]; return null; };
PV.bin = function () { var r = app.project.rootItem; for (var i = 0; i < r.children.numItems; i++) if (r.children[i].name === "_AE_COMPS" && r.children[i].type === 2) return r.children[i]; return r.createBin("_AE_COMPS"); };
PV.item = function (bin, name) { for (var i = 0; i < bin.children.numItems; i++) { var c = bin.children[i]; if (c.name.split("/")[0] === name) return c; } return null; };
// list = [[compName, startSeconds, videoTrackIndex], ...]
PV.place = function (list) {
    var b = PV.bin(), need = [], s = PV.seq(), o = [];
    for (var i = 0; i < list.length; i++) if (!PV.item(b, list[i][0])) need.push(list[i][0]);
    if (need.length) app.project.importAEComps(PV.AEP, need, b);
    for (var j = 0; j < list.length; j++) {
        var it = PV.item(b, list[j][0]); if (!it) { o.push("MISSING " + list[j][0]); continue; }
        s.overwriteClip(it, String(Math.round(list[j][1] * PV.T)), list[j][2], 2);
        o.push(list[j][0] + "@" + list[j][1]);
    }
    return "imported " + need.length + " | placed " + o.join(", ");
};
// remove every clip of comp `name` from video track vIdx (no ripple); only our own AE comps are ever passed here
PV.remove = function (name, vIdx) {
    var V = PV.seq().videoTracks[vIdx], n = 0;
    for (var k = V.clips.numItems - 1; k >= 0; k--) { var c = V.clips[k]; if (c.name.split("/")[0] === name) { c.remove(false, false); n++; } }
    return "removed " + n + " " + name;
};
PV.report = function (vIdx) {
    var V = PV.seq().videoTracks[vIdx], o = [];
    for (var k = 0; k < V.clips.numItems; k++) { var c = V.clips[k]; o.push(c.name.split("/")[0] + " " + c.start.seconds.toFixed(2) + "-" + c.end.seconds.toFixed(2)); }
    return o.join(" | ");
};
