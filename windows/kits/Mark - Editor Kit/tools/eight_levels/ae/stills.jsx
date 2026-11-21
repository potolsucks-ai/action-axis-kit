// stills.jsx: save PNG frames of comps (global STILLS = [[compName, compSeconds], ...]) to _review/" + (typeof STILLS_DIR !== "undefined" ? STILLS_DIR : "hook") + "/<comp>_<t>.png
(function () {
    var out = [], dir = "F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_review/" + (typeof STILLS_DIR !== "undefined" ? STILLS_DIR : "hook") + "/";
    var L = (typeof STILLS !== "undefined") ? STILLS : [];
    for (var i = 0; i < L.length; i++) {
        var c = null;
        for (var k = 1; k <= app.project.numItems; k++) { var it = app.project.item(k); if (it instanceof CompItem && it.name === L[i][0]) { c = it; break; } }
        if (!c) { out.push("missing " + L[i][0]); continue; }
        var f = new File(dir + L[i][0] + "_" + L[i][1].toFixed(2) + ".png");
        try { c.saveFrameToPng(L[i][1], f); out.push("ok " + f.name); } catch (e) { out.push("ERR " + L[i][0] + " " + e); }
    }
    return out.join(" | ");
})();
