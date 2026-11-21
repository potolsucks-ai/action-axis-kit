// Import one DL comp (globals P_N, P_AEP, P_T0, P_T1, P_TI = video track index) into _AE_GFX3 and drop it at P_T0..P_T1 on the user clock.
// Refuses if the slot is busy; nothing else on the timeline is touched.
(function () {
    if (app.project.path.indexOf("Joanna_V2") < 0) return "ABORT: project " + app.project.path;
    var seq = app.project.activeSequence; if (!seq || seq.name !== "Main") return "ABORT: sequence " + (seq ? seq.name : "none");
    var N = P_N, T0 = P_T0, T1 = P_T1, root = app.project.rootItem, bin = null;
    for (var i = 0; i < root.children.numItems; i++) if (root.children[i].name === "_AE_GFX3" && root.children[i].type === 2) bin = root.children[i];
    function inBin(n) { for (var i = 0; i < bin.children.numItems; i++) { var c = bin.children[i]; if (c.name === n || c.name.indexOf(n + "/") === 0) return c; } return null; }
    var it = inBin(N);
    if (!it) { app.project.importAEComps(P_AEP, [N], bin); it = inBin(N); }
    if (!it) return "import failed";
    var tr = seq.videoTracks[P_TI];
    for (var j = tr.clips.numItems - 1; j >= 0; j--) if (tr.clips[j].end.seconds > T0 + 0.01 && tr.clips[j].start.seconds < T1 - 0.01) return "ABORT: track busy " + tr.clips[j].name;
    var na = []; for (var a = 0; a < seq.audioTracks.numTracks; a++) na.push(seq.audioTracks[a].clips.numItems);
    tr.overwriteClip(it, T0);
    var out = "";
    for (var k = 0; k < tr.clips.numItems; k++) {
        var c = tr.clips[k];
        if (c.projectItem && c.projectItem.nodeId === it.nodeId) {
            if (Math.abs(c.end.seconds - T1) > 0.01) { var te = new Time(); te.seconds = T1; c.end = te; }
            out = "placed " + c.start.seconds.toFixed(3) + "-" + c.end.seconds.toFixed(3);
        }
    }
    for (var b = 0; b < seq.audioTracks.numTracks; b++) if (seq.audioTracks[b].clips.numItems !== na[b]) out += " | AUDIO CHANGED A" + (b + 1);
    var off = it.isOffline() ? " OFFLINE" : " online";
    app.project.save();
    return out + off + " | V" + (P_TI + 1) + " " + tr.clips.numItems + " | saved";
})();
