// AE side (rev 5): fresh project, build every scene in spec3.json, save as ae/Joanna_V3_gfx.aep -> out/v3.txt
(function () {
    var G = "F:/Adobe PR X Claude/Joanna/", log = [];
    try {
        app.beginSuppressDialogs();
        if (app.project) app.project.close(CloseOptions.SAVE_CHANGES);
        app.newProject();
        app.project.save(new File(G + "ae/Joanna_V3_gfx.aep"));
        J_SPEC = G + "_work/gfx/spec3.json";
        var f = new File(G + "_work/gfx/out/only_v3.json"); J_ONLY = null;
        if (f.exists) { f.open("r"); J_ONLY = eval("(" + f.read() + ")"); f.close(); }
        log.push($.evalFile(new File(G + "_work/gfx/ae/build_spec.jsx")));
        app.project.save();
        app.endSuppressDialogs(false);
    } catch (e) { log.push("ERROR " + e.toString() + " line " + e.line); }
    var o = new File(G + "_work/gfx/out/v3.txt"); o.open("w"); o.write("DONE | " + log.join(" || ")); o.close();
})();
