// snap.jsx -- render comp frames to PNG: set SNAP = [[compName, time, outPath], ...] before evalFile
(function () {
    var o = [];
    for (var i = 0; i < SNAP.length; i++) {
        var c = null; for (var k = 1; k <= app.project.numItems; k++) { var it = app.project.item(k); if (it instanceof CompItem && it.name === SNAP[i][0]) { c = it; break; } }
        if (!c) { o.push(SNAP[i][0] + " missing"); continue; }
        try { c.saveFrameToPng(SNAP[i][1], new File(SNAP[i][2])); o.push(SNAP[i][0] + "@" + SNAP[i][1].toFixed(2) + " ok"); } catch (e) { o.push(SNAP[i][0] + " ERR " + e); }
    }
    return o.join(" | ");
})();
