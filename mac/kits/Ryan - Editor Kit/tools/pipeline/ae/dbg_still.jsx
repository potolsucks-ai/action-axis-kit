// dbg_still.jsx -- save one frame of a comp (globals DBG_COMP, DBG_T) to _review/dbg/ and list its layers whose name matches DBG_MATCH.
(function () {
    var c = null; for (var j = 1; j <= app.project.numItems; j++) { var it = app.project.item(j); if (it instanceof CompItem && it.name === DBG_COMP) c = it; }
    if (!c) return "missing " + DBG_COMP;
    new Folder("F:/Adobe PR X Claude/template/_review/dbg").create();
    c.saveFrameToPng(DBG_T, new File("F:/Adobe PR X Claude/template/_review/dbg/" + DBG_COMP + "_" + DBG_T + ".png"));
    var o = []; for (var i = 1; i <= c.numLayers; i++) if (new RegExp(DBG_MATCH).test(c.layer(i).name)) o.push(i + ":" + c.layer(i).name + "@" + c.layer(i).property("Position").value.join(","));
    return c.numLayers + " layers | " + o.slice(0, 40).join(" ");
})();
