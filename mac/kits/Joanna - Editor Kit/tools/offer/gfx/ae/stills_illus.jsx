// AE side: PNG stills of the illustration comps at several points -> stills/<name>_<pct>.png, result -> out/illus_stills.txt
(function () {
    var names = ["I01_next_level", "I02_dread_meeting"], at = [0.08, 0.45, 0.95], n = 0;
    for (var i = 1; i <= app.project.numItems; i++) {
        var c = app.project.item(i);
        if (!(c instanceof CompItem)) continue;
        for (var k = 0; k < names.length; k++) if (c.name === names[k]) {
            for (var a = 0; a < at.length; a++) {
                var t = Math.floor(c.duration * at[a] * c.frameRate) / c.frameRate;
                c.saveFrameToPng(t, new File("F:/Adobe PR X Claude/Joanna/_work/gfx/stills/" + c.name + "_" + Math.round(at[a] * 100) + ".png")); n++;
            }
        }
    }
    var f = new File("F:/Adobe PR X Claude/Joanna/_work/gfx/out/illus_stills.txt"); f.open("w"); f.write("DONE | stills " + n); f.close();
})();
