// smoke test 3+4 (AE side): TEST_BRIDGE create/verify/delete, TEST_LINK create, save Pierre 2.aep, report mtimes
(function () {
    var p = app.project, f = p.file, log = [];
    var m0 = f.modified.getTime();
    var c = p.items.addComp("TEST_BRIDGE", 1920, 1080, 1, 10, 25);
    var found = false; for (var i = 1; i <= p.numItems; i++) if (p.item(i).name === "TEST_BRIDGE" && p.item(i) instanceof CompItem) found = true;
    log.push("TEST_BRIDGE created=" + found + " " + c.width + "x" + c.height + " " + c.frameRate + "fps");
    c.remove();
    found = false; for (var j = 1; j <= p.numItems; j++) if (p.item(j).name === "TEST_BRIDGE") found = true;
    log.push("TEST_BRIDGE after delete present=" + found);
    var L = p.items.addComp("TEST_LINK", 1920, 1080, 1, 5, 25);
    var t = L.layers.addText("TEST_LINK"); t.name = "TXT_Test";
    log.push("TEST_LINK created items=" + p.numItems);
    p.save();
    var m1 = new File(f.fsName).modified.getTime();
    log.push("saved; mtime changed=" + (m1 !== m0) + " (" + new Date(m0).toTimeString().slice(0, 8) + " -> " + new Date(m1).toTimeString().slice(0, 8) + ")");
    return log.join(" | ");
})();
