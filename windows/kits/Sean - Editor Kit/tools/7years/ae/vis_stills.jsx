// one still per comp at 85% of its VISIBLE length (pdur) -> review/vis/
(function () {
    var f = new File("F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/data/gfx_spec.json"); f.encoding = "UTF-8"; f.open("r"); var S = eval("(" + f.read() + ")"); f.close();
    var dir = "F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/review/vis/"; new Folder(dir).create(); var n = 0, by = {};
    for (var i = 0; i < S.cues.length; i++) by[S.cues[i].name] = S.cues[i];
    for (var k = 1; k <= app.project.numItems; k++) { var c = app.project.item(k); if (!(c instanceof CompItem) || !by[c.name]) continue;
        var q = by[c.name], v = q.pdur || q.dur; c.saveFrameToPng(Math.min(c.duration - 0.04, v * 0.85), new File(dir + c.name + ".png")); n++; }
    return n + " stills";
})();
