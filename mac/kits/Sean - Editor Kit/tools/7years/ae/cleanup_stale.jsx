// remove NN_* graphics comps that are no longer in data/gfx_spec.json (renamed / dropped cues)
(function () {
    var f = new File("F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/data/gfx_spec.json"); f.encoding = "UTF-8"; f.open("r"); var S = eval("(" + f.read() + ")"); f.close();
    var keep = {}; for (var i = 0; i < S.cues.length; i++) keep[S.cues[i].name] = 1;
    var n = 0, names = [];
    for (var j = app.project.numItems; j >= 1; j--) { var it = app.project.item(j); if (it instanceof CompItem && /^\d{2,3}_/.test(it.name) && !keep[it.name]) { names.push(it.name); it.remove(); n++; } }
    return "removed " + n + " stale comps";
})();
