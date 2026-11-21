// Split Joanna_V3_gfx.aep into small per-group projects (Premiere imports small .aep fast). -> out/splits.txt
(function () {
    var G = "F:/Adobe PR X Claude/Joanna/", log = [];
    try {
        app.beginSuppressDialogs();
        var f = new File(G + "_work/gfx/out/v3_groups.json"); f.open("r"); var GR = eval("(" + f.read() + ")"); f.close();
        if (app.project) app.project.close(CloseOptions.SAVE_CHANGES);
        for (var k in GR) {
            app.open(new File(G + "ae/Joanna_V3_gfx.aep"));
            var keep = [], want = {}; for (var i = 0; i < GR[k].length; i++) want[GR[k][i]] = 1;
            for (var j = 1; j <= app.project.numItems; j++) { var it = app.project.item(j); if (it instanceof CompItem && want[it.name]) keep.push(it); }
            app.project.reduceProject(keep);
            app.project.save(new File(G + "ae/V3/Joanna_V3_" + k + ".aep"));
            log.push(k + ":" + keep.length);
            app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES);
        }
        app.endSuppressDialogs(false);
    } catch (e) { log.push("ERROR " + e.toString() + " line " + e.line); }
    var o = new File(G + "_work/gfx/out/splits.txt"); o.open("w"); o.write("DONE | " + log.join(" ")); o.close();
})();
