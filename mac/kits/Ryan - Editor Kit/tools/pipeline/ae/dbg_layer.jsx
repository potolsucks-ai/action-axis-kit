// dbg_layer.jsx -- opacity / keys of layers matching DBG_MATCH in DBG_COMP at DBG_T.
(function () {
    var c = null; for (var j = 1; j <= app.project.numItems; j++) { var it = app.project.item(j); if (it instanceof CompItem && it.name === DBG_COMP) c = it; }
    if (!c) return "missing " + DBG_COMP;
    var o = [];
    for (var i = 1; i <= c.numLayers; i++) { var L = c.layer(i); if (!new RegExp(DBG_MATCH).test(L.name)) continue; var op = L.property("Opacity"), ks = [];
        for (var k = 1; k <= op.numKeys; k++) ks.push(op.keyTime(k).toFixed(2) + "=" + op.keyValue(k));
        o.push(L.name + " in " + L.inPoint.toFixed(2) + " op@" + DBG_T + "=" + op.valueAtTime(DBG_T, false) + " keys " + ks.join(",")); }
    return o.join(" | ");
})();
