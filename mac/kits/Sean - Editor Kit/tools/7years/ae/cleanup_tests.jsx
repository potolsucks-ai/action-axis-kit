// remove the template test comps (NN_T_*) built while checking the builders
(function () {
    var n = 0;
    for (var i = app.project.numItems; i >= 1; i--) { var it = app.project.item(i); if (it instanceof CompItem && /^\d\d_T_/.test(it.name)) { it.remove(); n++; } }
    app.project.save();
    return "removed " + n + " test comps";
})();
