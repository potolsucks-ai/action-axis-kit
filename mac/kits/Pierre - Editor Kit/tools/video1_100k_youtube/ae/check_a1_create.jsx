$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ae/lib.jsx"));
(function () {
    try {
        var c = app.project.items.addComp("TEST_BRIDGE", 1920, 1080, 1, 5, 25);
        var found = A1.compsNamed("TEST_BRIDGE");
        var list = [];
        for (var i = 0; i < found.length; i++) list.push({ id: found[i].id, w: found[i].width, h: found[i].height, fps: found[i].frameRate, dur: found[i].duration });
        return A1.ser({ ok: true, createdId: c.id, testBridgeComps: list, proj: A1.projInfo() });
    } catch (e) { return A1.ser({ ok: false, error: e.toString(), line: e.line }); }
})();
