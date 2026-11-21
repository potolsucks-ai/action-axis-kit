$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ae/lib.jsx"));
(function () {
    try {
        var removed = [];
        var comps = A1.compsNamed("TEST_LINK");
        for (var i = 0; i < comps.length; i++) { removed.push("comp " + comps[i].id); comps[i].remove(); }
        // remove the test solid and the Solids folder if it is now empty
        for (var j = app.project.numItems; j >= 1; j--) {
            var it = app.project.item(j);
            if (it instanceof FootageItem && it.name === "TEST_SOLID") { removed.push("solid " + it.id); it.remove(); }
        }
        for (var k = app.project.numItems; k >= 1; k--) {
            var f = app.project.item(k);
            if (f instanceof FolderItem && f.name === "Solids" && f.numItems === 0) { removed.push("folder " + f.id); f.remove(); }
        }
        app.project.save(new File("F:/Adobe PR X Claude/allegory1/ae/Pieree.aep"));
        return A1.ser({ ok: true, removed: removed, items: A1.items(), proj: A1.projInfo(), modified: new File("F:/Adobe PR X Claude/allegory1/ae/Pieree.aep").modified.toString() });
    } catch (e) { return A1.ser({ ok: false, error: e.toString(), line: e.line }); }
})();
