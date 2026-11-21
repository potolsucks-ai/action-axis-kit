// build_subs.jsx -- client note 2026-10-12: small white subtitles, clean and minimal, only while the host is alone on full camera.
// One comp SUBS_HOST (1920x1080, full timeline length, transparent) with one text layer per line from data/subs.json (in/out points, no animation).
// Rebuilt in place when it exists (Dynamic Link kept).  Style: Inter Medium 42 px white, centred, baseline y 1004, soft shadow.
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ae/lib.jsx"));
(function () {
    var DUR = (typeof SUBS_DUR !== "undefined") ? SUBS_DUR : 1827.76, FPS = 25, SIZE = 42, Y = 1004, ERR = [];
    var f = new File("F:/Adobe PR X Claude/allegory1/_pipeline/data/subs.json"); f.encoding = "UTF-8"; f.open("r"); var S = eval("(" + f.read() + ")"); f.close();
    var old = A1.compsNamed("SUBS_HOST"), c;
    if (old.length) { c = old[0]; while (c.numLayers > 0) c.layer(1).remove(); c.duration = DUR; } else c = app.project.items.addComp("SUBS_HOST", 1920, 1080, 1, DUR, FPS);
    c.bgColor = [0, 0, 0];
    var made = 0;
    for (var i = S.length - 1; i >= 0; i--) {   // add from the end so the layer stack reads top = first line
        var s = S[i];
        try {
            var l = c.layers.addText(s.text); l.name = "SUB_" + (i + 1);
            var st = l.property("Source Text"), d = st.value;
            d.font = "Inter-Medium"; d.fontSize = SIZE; d.fillColor = [1, 1, 1]; d.applyFill = true; d.applyStroke = false; d.tracking = 0;
            d.justification = ParagraphJustification.CENTER_JUSTIFY; st.setValue(d);
            l.property("Position").setValue([960, Y]);
            var e = l.property("Effects").addProperty("ADBE Drop Shadow");
            e.property("Shadow Color").setValue([0, 0, 0]); e.property("Opacity").setValue(150); e.property("Direction").setValue(180); e.property("Distance").setValue(2); e.property("Softness").setValue(14);
            l.inPoint = s.s; l.outPoint = s.e;
            made++;
        } catch (e1) { ERR.push((i + 1) + ": " + e1.toString()); }
    }
    c.comment = "subtitles (host alone on full camera) " + made + " lines | data/subs.json | client revision 2026-10-12";
    try { app.project.save(new File("F:/Adobe PR X Claude/allegory1/ae/Pieree.aep")); } catch (e2) { ERR.push("save " + e2); }
    return A1.ser({ ok: ERR.length === 0, lines: made, of: S.length, errors: ERR.slice(0, 10) });
})();
