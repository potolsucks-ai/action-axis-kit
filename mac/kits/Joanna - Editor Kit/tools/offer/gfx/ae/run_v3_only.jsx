// AE side: rebuild named scenes (out/only_v3.json) inside the already-open Joanna_V3_gfx.aep -> out/v3.txt
(function () {
    var G = "F:/Adobe PR X Claude/Joanna/", log = [];
    try {
        app.beginSuppressDialogs();
        var pf = new File(G + "ae/Joanna_V3_gfx.aep");
        if (!app.project || !app.project.file || app.project.file.fsName !== pf.fsName) { if (app.project) app.project.close(CloseOptions.SAVE_CHANGES); app.open(pf); }
        J_SPEC = G + "_work/gfx/spec3.json";
        var f = new File(G + "_work/gfx/out/only_v3.json"); f.open("r"); J_ONLY = eval("(" + f.read() + ")"); f.close();
        log.push($.evalFile(new File(G + "_work/gfx/ae/build_spec.jsx")));
        app.endSuppressDialogs(false);
    } catch (e) { log.push("ERROR " + e.toString() + " line " + e.line); }
    var o = new File(G + "_work/gfx/out/v3.txt"); o.open("w"); o.write("DONE | " + log.join(" || ")); o.close();
})();
