// Save a PNG of each comp in JOANNA_GFX (or the names in J_ONLY) at J_AT (fraction of duration, default 0.92)
(function () {
    var at = (typeof J_AT !== "undefined") ? J_AT : 0.92, n = 0;
    var only = (typeof J_ONLY !== "undefined" && J_ONLY) ? J_ONLY : null;
    for (var i = 1; i <= app.project.numItems; i++) {
        var c = app.project.item(i);
        if (!(c instanceof CompItem) || !c.parentFolder || c.parentFolder.name !== "JOANNA_GFX") continue;
        if (only) { var ok = false; for (var k = 0; k < only.length; k++) if (only[k] === c.name) ok = true; if (!ok) continue; }
        var t = Math.floor(c.duration * at * c.frameRate) / c.frameRate;
        c.saveFrameToPng(t, new File("F:/Adobe PR X Claude/Joanna/_work/gfx/stills/" + c.name + ".png")); n++;
    }
    return "stills " + n;
})();
