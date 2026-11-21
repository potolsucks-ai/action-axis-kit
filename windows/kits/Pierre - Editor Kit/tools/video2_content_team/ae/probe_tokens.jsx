(function () {
    function comp(n) { for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name === n) return it; } }
    var c = comp("S11_MoveToThriving"), l = c.layer("TOKEN_Around0"), o = [];
    o.push("in " + l.inPoint + " out " + l.outPoint + " srcDur " + l.source.duration + " opa@44.6 " + l.property("ADBE Transform Group").property("ADBE Opacity").valueAtTime(44.6, false) + " enabled " + l.enabled + " idx " + l.index);
    var n = 0; for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name.indexOf("TOKEN_Person") === 0) { n++; o.push(it.name + " id " + it.id + " dur " + it.duration); } }
    return o.join(" | ");
})();
