// READ-ONLY inventory of Pieree_EDIT: one line per clip -> _pipeline/data/inv/<V|A><n>.txt   (name|start|end|in|out|dur|mediaPath)
var INV = {};
INV.DIR = "F:/Adobe PR X Claude/allegory1/_pipeline/data/inv/";
INV.seq = function () { for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === "Pieree_EDIT") return app.project.sequences[i]; return null; };
INV.dump = function (kind, idx) {
    var s = INV.seq(), T = (kind === "V") ? s.videoTracks[idx] : s.audioTracks[idx], L = [], f2 = function (x) { return Math.round(x * 1000) / 1000; };
    for (var k = 0; k < T.clips.numItems; k++) {
        var c = T.clips[k], mp = "";
        try { if (c.projectItem && c.projectItem.type === 1) mp = c.projectItem.getMediaPath(); } catch (e) {}
        L.push([c.name.replace(/\|/g, "/"), f2(c.start.seconds), f2(c.end.seconds), f2(c.inPoint.seconds), f2(c.outPoint.seconds), f2(c.end.seconds - c.start.seconds), mp.replace(/\\/g, "/")].join("|"));
    }
    var fo = new Folder(INV.DIR); if (!fo.exists) fo.create();
    var f = new File(INV.DIR + kind + (idx + 1) + ".txt"); f.encoding = "UTF-8"; f.open("w"); f.write(L.join("\n")); f.close();
    return kind + (idx + 1) + ": " + L.length + " clips";
};
