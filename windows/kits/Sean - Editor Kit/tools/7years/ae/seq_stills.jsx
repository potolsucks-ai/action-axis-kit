// frames every STEP s of every V2 graphics comp -> review/seq/<comp>_<ms>.png (for the empty/static check)
(function () {
    var f = new File("F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/data/gfx_spec.json"); f.encoding = "UTF-8"; f.open("r"); var S = eval("(" + f.read() + ")"); f.close();
    var dir = "F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/review/seq/"; new Folder(dir).create();
    var want = {}; for (var i = 0; i < S.cues.length; i++) if (S.cues[i].track === 2) want[S.cues[i].name] = 1;
    var n = 0, STEP = 0.5;
    for (var k = 1; k <= app.project.numItems; k++) {
        var c = app.project.item(k);
        if (!(c instanceof CompItem) || !want[c.name]) continue;
        for (var t = 0.04; t < c.duration; t += STEP) { c.saveFrameToPng(t, new File(dir + c.name + "_" + ("00000" + Math.round(t * 1000)).slice(-6) + ".png")); n++; }
    }
    return n + " frames";
})();
