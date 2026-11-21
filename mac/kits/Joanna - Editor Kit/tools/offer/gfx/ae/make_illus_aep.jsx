// Open Joanna_V2.aep, keep only the illustration comps (I##_*_s2) + their footage, save as Joanna_V2_illus.aep.
// The main .aep on disk is not overwritten (Save As goes to the new file). Result -> out/illus_aep.txt
(function () {
    var out = new File("F:/Adobe PR X Claude/Joanna/_work/gfx/out/illus_aep.txt");
    try {
        app.beginSuppressDialogs();
        app.open(new File("F:/Adobe PR X Claude/Joanna/ae/Joanna_V2.aep"));
        var keep = [];
        for (var i = 1; i <= app.project.numItems; i++) {
            var it = app.project.item(i);
            if (it instanceof CompItem && /^I\d\d_.*_s2$/.test(it.name)) keep.push(it);
        }
        var before = app.project.numItems;
        app.project.reduceProject(keep);
        app.project.save(new File("F:/Adobe PR X Claude/Joanna/ae/Joanna_V2_illus.aep"));
        var names = []; for (var k = 1; k <= app.project.numItems; k++) if (app.project.item(k) instanceof CompItem) names.push(app.project.item(k).name);
        out.open("w"); out.write("DONE | kept " + keep.length + " | items " + before + " -> " + app.project.numItems + " | comps: " + names.join(",")); out.close();
        app.endSuppressDialogs(false);
    } catch (e) { out.open("w"); out.write("ERROR " + e.toString() + " line " + e.line); out.close(); }
})();
