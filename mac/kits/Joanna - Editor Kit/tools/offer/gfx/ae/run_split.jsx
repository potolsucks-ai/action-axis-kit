// AE side: rebuild illustration comps inside Joanna_V2_illus.aep, then the rest inside Joanna_V2.aep (each saved). -> out/split.txt
(function () {
    function rd(p) { var f = new File(p); f.open("r"); var j = eval("(" + f.read() + ")"); f.close(); return j; }
    var log = [], G = "F:/Adobe PR X Claude/Joanna/";
    try {
        app.beginSuppressDialogs();
        var runs = [["ae/Joanna_V2_illus.aep", "_work/gfx/out/only_I.json"], ["ae/Joanna_V2.aep", "_work/gfx/out/only_main.json"]];
        for (var r = 0; r < runs.length; r++) {
            var pf = new File(G + runs[r][0]);
            if (!app.project || !app.project.file || app.project.file.fsName !== pf.fsName) { if (app.project) app.project.close(CloseOptions.SAVE_CHANGES); app.open(pf); }
            J_SPEC = G + "_work/gfx/spec.json"; J_ONLY = rd(G + runs[r][1]);
            var res = $.evalFile(new File(G + "_work/gfx/ae/build_spec.jsx"));
            log.push(runs[r][0] + ": " + res);
        }
        app.endSuppressDialogs(false);
    } catch (e) { log.push("ERROR " + e.toString() + " line " + e.line); }
    var f = new File(G + "_work/gfx/out/split.txt"); f.open("w"); f.write("DONE | " + log.join(" || ")); f.close();
})();
