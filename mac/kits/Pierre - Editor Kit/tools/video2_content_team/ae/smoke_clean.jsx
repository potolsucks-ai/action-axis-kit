// smoke test cleanup (AE side): remove TEST_LINK, save, report
(function () {
    var p = app.project, n = 0;
    for (var i = p.numItems; i >= 1; i--) if (p.item(i).name === "TEST_LINK" || p.item(i).name === "TEST_BRIDGE") { p.item(i).remove(); n++; }
    p.save();
    return "removed " + n + " test comps; items now " + p.numItems + "; saved " + new File(p.file.fsName).modified.toTimeString().slice(0, 8);
})();
