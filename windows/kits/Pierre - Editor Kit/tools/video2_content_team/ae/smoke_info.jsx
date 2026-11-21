// smoke test: which project is open in AE (read only)
(function () {
    var p = app.project, f = p.file;
    var comps = 0; for (var i = 1; i <= p.numItems; i++) if (p.item(i) instanceof CompItem) comps++;
    return "AE " + app.version + " | project " + (f ? f.fsName : "UNSAVED") + " | items " + p.numItems + " comps " + comps + " | dirty " + p.dirty;
})();
