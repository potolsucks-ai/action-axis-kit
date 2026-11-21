$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ae/lib.jsx"));
(function () {
    try {
        var found = A1.compsNamed("TEST_BRIDGE"), ids = [];
        for (var i = 0; i < found.length; i++) { ids.push(found[i].id); found[i].remove(); }
        return A1.ser({ ok: true, deletedIds: ids, remainingTEST_BRIDGE: A1.compsNamed("TEST_BRIDGE").length, items: A1.items(), proj: A1.projInfo() });
    } catch (e) { return A1.ser({ ok: false, error: e.toString(), line: e.line }); }
})();
