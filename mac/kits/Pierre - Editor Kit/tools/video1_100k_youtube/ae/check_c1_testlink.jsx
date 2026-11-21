$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ae/lib.jsx"));
(function () {
    try {
        var c = app.project.items.addComp("TEST_LINK", 1920, 1080, 1, 5, 25);
        var sol = c.layers.addSolid(A1.hex("#550411"), "TEST_SOLID", 1920, 1080, 1, 5);
        var tl = c.layers.addText("TEST");
        var td = tl.property("Source Text").value;
        td.fontSize = 160; td.fillColor = [1, 1, 1]; td.justification = ParagraphJustification.CENTER_JUSTIFY;
        try { td.font = "Inter-SemiBold"; } catch (ef) {}
        tl.property("Source Text").setValue(td);
        tl.property("Position").setValue([960, 600]);
        var f = new File("F:/Adobe PR X Claude/allegory1/ae/Pieree.aep");
        app.project.save(f);
        return A1.ser({ ok: true, comp: { id: c.id, name: c.name, layers: c.numLayers }, font: tl.property("Source Text").value.font, proj: A1.projInfo(), modified: new File(f.fsName).modified.toString() });
    } catch (e) { return A1.ser({ ok: false, error: e.toString(), line: e.line }); }
})();
