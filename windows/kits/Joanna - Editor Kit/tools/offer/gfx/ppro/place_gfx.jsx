// Premiere side: Dynamic Link AE comps from Joanna_V2.aep into bin _AE_GFX and place them on V4 at their cue times.
// Globals: G_MODE = "import" | "place", G_ONLY (optional array of names)
(function () {
    if (app.project.path.indexOf("Joanna_V2") < 0) return "ABORT: active project is " + app.project.path;
    var seq = app.project.activeSequence; if (!seq || seq.name !== "Main") return "ABORT: active sequence " + (seq ? seq.name : "none");
    var AEP = "F:\\Adobe PR X Claude\\Joanna\\ae\\Joanna_V2.aep";
    function rd(p) { var f = new File(p); f.encoding = "UTF-8"; f.open("r"); var j = eval("(" + f.read() + ")"); f.close(); return j; }
    var cues = rd("F:/Adobe PR X Claude/Joanna/_work/gfx/cues.json");
    var only = (typeof G_ONLY !== "undefined" && G_ONLY) ? G_ONLY : null;
    function want(n) { if (!only) return true; for (var i = 0; i < only.length; i++) if (only[i] === n) return true; return false; }
    var root = app.project.rootItem, bin = null;
    for (var i = 0; i < root.children.numItems; i++) if (root.children[i].name === "_AE_GFX" && root.children[i].type === 2) bin = root.children[i];
    if (!bin) bin = root.createBin("_AE_GFX");
    function inBin(n) { for (var i = 0; i < bin.children.numItems; i++) { var c = bin.children[i]; if (c.name === n || c.name.indexOf(n + "/") === 0) return c; } return null; }
    if (G_MODE === "import") {
        var need = [];
        for (var k = 0; k < cues.length; k++) if (want(cues[k].name) && !inBin(cues[k].name)) need.push(cues[k].name);
        var r = need.length ? app.project.importAEComps(AEP, need, bin) : "none needed";
        return "import " + need.length + " -> " + r + " | bin now " + bin.children.numItems;
    }
    // place
    if (seq.videoTracks.numTracks < 7) { app.enableQE(); qe.project.getActiveSequence().addTracks(7 - seq.videoTracks.numTracks, seq.videoTracks.numTracks, 0, 1, seq.audioTracks.numTracks, 0, 0); }
    var TI = { full: 4, cap: 5, full2: 6 };   // V4 = constant A-roll bottom gradient; V5 scenes, V6 captions, V7 scenes pushed in over V5
    if (typeof G_CLEAR !== "undefined" && G_CLEAR) for (var ct = 4; ct <= 6; ct++) { var trc = seq.videoTracks[ct]; for (var cq = trc.clips.numItems - 1; cq >= 0; cq--) trc.clips[cq].remove(false, false); }
    var placed = 0, miss = [];
    for (var q = 0; q < cues.length; q++) {
        var cu = cues[q]; if (!want(cu.name)) continue;
        var tr = seq.videoTracks[TI[cu.track]];
        var it = inBin(cu.name); if (!it) { miss.push(cu.name); continue; }
        // remove an existing instance of this comp on V4 first (rebuilds)
        for (var j = tr.clips.numItems - 1; j >= 0; j--) if (tr.clips[j].projectItem && tr.clips[j].projectItem.nodeId === it.nodeId) tr.clips[j].remove(false, false);
        tr.overwriteClip(it, cu.t);
        for (var j2 = 0; j2 < tr.clips.numItems; j2++) {
            var c = tr.clips[j2];
            if (c.projectItem && c.projectItem.nodeId === it.nodeId && Math.abs(c.start.seconds - cu.t) < 0.05) {
                if (Math.abs(c.end.seconds - cu.end) > 0.02) { var te = new Time(); te.seconds = cu.end; c.end = te; }
            }
        }
        placed++;
    }
    // audio from DL comps (none expected) -> remove anything that landed on audio tracks beyond A1
    return "placed " + placed + " | missing " + miss.join(",") + " | V5 clips " + seq.videoTracks[4].clips.numItems + " | V6 clips " + seq.videoTracks[5].clips.numItems + " | V7 clips " + seq.videoTracks[6].clips.numItems + " | tracks V" + seq.videoTracks.numTracks + " A" + seq.audioTracks.numTracks;
})();
