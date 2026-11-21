(function () {
    var c = null; for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name === "H07_Roadmap") c = it; }
    var o = [];
    for (var j = 1; j <= c.numLayers; j++) { var l = c.layer(j); if (l.name === "CONTENT_1" || l.name === "CONTENT_5") { var r = l.property("ADBE Transform Group").property("ADBE Rotate Z"); o.push(l.name + " keys " + r.numKeys + " t1=" + (r.numKeys ? r.keyTime(1).toFixed(2) + ":" + r.keyValue(1) : "") + " t2=" + (r.numKeys > 1 ? r.keyTime(2).toFixed(2) + ":" + r.keyValue(2) : "") + " @8.7=" + r.valueAtTime(8.7, false) + " parent=" + (l.parent ? l.parent.name : "none")); } }
    return o.join(" || ");
})();
