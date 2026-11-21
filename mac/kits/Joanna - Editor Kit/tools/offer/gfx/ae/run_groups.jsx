// AE side: rebuild every comp inside its own small group project (ae/V3/Joanna_V3_<group>.aep), in place, then save. -> out/groups.txt
(function () {
    var G = "F:/Adobe PR X Claude/Joanna/", log = [];
    try {
        app.beginSuppressDialogs();
        var f = new File(G + "_work/gfx/out/v3_groups.json"); f.open("r"); var GR = eval("(" + f.read() + ")"); f.close();
        var only = null, of = new File(G + "_work/gfx/out/only_groups.json");
        if (of.exists) { of.open("r"); only = eval("(" + of.read() + ")"); of.close(); }
        for (var k in GR) {
            var list = GR[k];
            if (only) { var keep = []; for (var i = 0; i < list.length; i++) for (var j = 0; j < only.length; j++) if (only[j] === list[i]) keep.push(list[i]); list = keep; }
            if (!list.length) continue;
            if (app.project) app.project.close(CloseOptions.SAVE_CHANGES);
            app.open(new File(G + "ae/V3/Joanna_V3_" + k + ".aep"));
            J_SPEC = G + "_work/gfx/spec3.json"; J_ONLY = list;
            log.push(k + ": " + $.evalFile(new File(G + "_work/gfx/ae/build_spec.jsx")));
            app.project.save();
        }
        app.endSuppressDialogs(false);
    } catch (e) { log.push("ERROR " + e.toString() + " line " + e.line); }
    var o = new File(G + "_work/gfx/out/groups.txt"); o.open("w"); o.write("DONE | " + log.join(" || ")); o.close();
})();
