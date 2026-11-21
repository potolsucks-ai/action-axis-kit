// Import pre-levelled SFX into bin _SFX and place them from sfx_cues.json on A2 (whooshes) / A3 (stingers). Rebuild-safe.
(function () {
    if (app.project.path.indexOf("Joanna_V2") < 0) return "ABORT: active project is " + app.project.path;
    var seq = app.project.activeSequence; if (!seq || seq.name !== "Main") return "ABORT: sequence";
    var f = new File("F:/Adobe PR X Claude/Joanna/_work/gfx/sfx_cues.json"); f.open("r"); var C = JSON.parse(f.read()); f.close();
    var root = app.project.rootItem, bin = null;
    for (var i = 0; i < root.children.numItems; i++) if (root.children[i].name === "_SFX" && root.children[i].type === 2) bin = root.children[i];
    if (!bin) bin = root.createBin("_SFX");
    var files = ["whoosh_a.wav", "whoosh_b.wav", "stinger.wav"], items = {};
    for (var k = 0; k < files.length; k++) {
        var found = null;
        for (var j = 0; j < bin.children.numItems; j++) if (bin.children[j].name === files[k]) found = bin.children[j];
        if (!found) { app.project.importFiles(["F:\\Adobe PR X Claude\\Joanna\\assets\\sfx\\final\\" + files[k]], true, bin, false);
            for (var j2 = 0; j2 < bin.children.numItems; j2++) if (bin.children[j2].name === files[k]) found = bin.children[j2]; }
        items[files[k]] = found;
    }
    // clear A2/A3 first (they only hold SFX)
    for (var t = 1; t <= 2; t++) { var tr = seq.audioTracks[t]; for (var q = tr.clips.numItems - 1; q >= 0; q--) tr.clips[q].remove(false, false); }
    var placed = 0, miss = 0;
    for (var c = 0; c < C.length; c++) {
        var it = items[C[c].file]; if (!it) { miss++; continue; }
        seq.audioTracks[C[c].track].overwriteClip(it, C[c].t); placed++;
    }
    return "placed " + placed + " missing " + miss + " | A2 " + seq.audioTracks[1].clips.numItems + " A3 " + seq.audioTracks[2].clips.numItems;
})();
