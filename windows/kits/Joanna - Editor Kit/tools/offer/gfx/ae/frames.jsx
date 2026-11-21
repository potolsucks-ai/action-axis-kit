// AE side: PNG frames for QC. out/frames.json = [[comp, [frame numbers]], ...] -> stills/qc/<comp>_f<n>.png
(function () {
    var f = new File("F:/Adobe PR X Claude/Joanna/_work/gfx/out/frames.json"); f.open("r"); var L = eval("(" + f.read() + ")"); f.close(); var n = 0;
    for (var i = 1; i <= app.project.numItems; i++) {
        var c = app.project.item(i); if (!(c instanceof CompItem)) continue;
        for (var k = 0; k < L.length; k++) if (L[k][0] === c.name) for (var q = 0; q < L[k][1].length; q++) {
            var fr = Math.min(L[k][1][q], Math.floor(c.duration * c.frameRate) - 1);
            c.saveFrameToPng(fr / c.frameRate, new File("F:/Adobe PR X Claude/Joanna/_work/gfx/stills/qc/" + c.name + "_f" + L[k][1][q] + ".png")); n++;
        }
    }
    var fo = new File("F:/Adobe PR X Claude/Joanna/_work/gfx/out/frames.txt"); fo.open("w"); fo.write("DONE | frames " + n); fo.close();
})();
