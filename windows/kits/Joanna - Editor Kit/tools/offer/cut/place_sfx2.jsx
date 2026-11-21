// Rev 9 sound pass (client brand book p13: swooshes, risers, UI only; no beeps/clangs/cash register; music no lyrics).
// Main: A2 hook BGM (Pixabay 613585, 0-51.6 s), A3 swooshes, A4 step risers, A5 UI clicks. Events: _work/cut/sfx_events.json
// [[file, startSeconds, trackNumber, note], ...]. Files: assets/sfx/final2/*.wav (levels pre-set vs her voice). Log -> sfx2_log.txt
(function () {
    var seq = app.project.activeSequence, log = [];
    if (!seq || seq.name !== "Main" || app.project.path.indexOf("Joanna_V2") < 0) return;
    var R = "F:/Adobe PR X Claude/Joanna/";
    function rd(p) { var f = new File(p); f.open("r"); var j = eval("(" + f.read() + ")"); f.close(); return j; }
    var EV = rd(R + "_work/cut/sfx_events.json");
    if (seq.audioTracks.numTracks < 5) { app.enableQE(); qe.project.getActiveSequence().addTracks(0, seq.videoTracks.numTracks, 5 - seq.audioTracks.numTracks, 1, seq.audioTracks.numTracks, 0, 0); }
    for (var t = 1; t < 5; t++) if (seq.audioTracks[t].clips.numItems) { log.push("ABORT A" + (t + 1) + " not empty"); }
    if (!log.length) {
        var root = app.project.rootItem, bin = null;
        for (var i = 0; i < root.children.numItems; i++) if (root.children[i].name === "_SFX_REV9" && root.children[i].type === 2) bin = root.children[i];
        if (!bin) bin = root.createBin("_SFX_REV9");
        var files = ["whoosh_a", "whoosh_b", "step_riser", "ui_click"], paths = [];
        for (var k = 0; k < files.length; k++) paths.push(R + "assets/sfx/final2/" + files[k] + ".wav");
        paths.push(R + "assets/bgm/bgm_hook_613585.wav");
        if (!bin.children.numItems) app.project.importFiles(paths, true, bin, false);
        function item(n) { for (var q = 0; q < bin.children.numItems; q++) if (bin.children[q].name.indexOf(n) === 0) return bin.children[q]; return null; }
        seq.audioTracks[1].overwriteClip(item("bgm_hook_613585"), 0);
        var n = 0, miss = 0;
        for (var e = 0; e < EV.length; e++) {
            var it = item(EV[e][0]); if (!it) { miss++; continue; }
            seq.audioTracks[EV[e][2] - 1].overwriteClip(it, Math.max(0, EV[e][1])); n++;
        }
        app.project.save();
        log.push("placed " + n + " missing " + miss + " | A2 " + seq.audioTracks[1].clips.numItems + " A3 " + seq.audioTracks[2].clips.numItems + " A4 " + seq.audioTracks[3].clips.numItems + " A5 " + seq.audioTracks[4].clips.numItems + " | A1 " + seq.audioTracks[0].clips.numItems + " | saved");
    }
    var lg = new File(R + "_work/cut/sfx2_log.txt"); lg.open("w"); lg.write(log.join("\n")); lg.close();
})();
