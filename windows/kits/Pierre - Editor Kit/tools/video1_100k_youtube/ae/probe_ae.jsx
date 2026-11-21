// READ-mostly probe of this AE build: API availability + fonts. Creates and removes one scratch comp.
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ae/lib.jsx"));
(function () {
    var R = {};
    try {
        R.version = app.version;
        var c = app.project.items.addComp("ZZ_PROBE", 1920, 1080, 1, 2, 25);
        R.saveFrameToPng = (typeof c.saveFrameToPng);
        R.setTrackMatte = (function () { var l = c.layers.addSolid([1, 1, 1], "a", 100, 100, 1, 2); return typeof l.setTrackMatte; })();
        var fonts = {};
        var names = ["Inter-SemiBold", "Inter-Bold", "Inter-ExtraBold", "Inter-Black", "Inter-Medium", "Inter-Regular", "InterTight-Bold", "InterTight-SemiBold", "Consolas"];
        for (var i = 0; i < names.length; i++) {
            var t = c.layers.addText("Test"); var st = t.property("Source Text"), d = st.value; d.font = names[i]; st.setValue(d);
            fonts[names[i]] = st.value.font; t.remove();
        }
        R.fonts = fonts;
        try { R.fontsApi = (app.fonts ? "app.fonts exists" : "no app.fonts"); } catch (e) { R.fontsApi = "ERR " + e; }
        // dashed stroke test
        var sh = c.layers.addShape(); var g = sh.property("Contents").addProperty("ADBE Vector Group");
        var st2 = g.property("Contents").addProperty("ADBE Vector Graphic - Stroke");
        try { var dsh = st2.property("Dashes").addProperty("ADBE Vector Stroke Dash 1"); dsh.setValue(12); R.dash = "ok " + st2.property("Dashes").numProperties; } catch (e2) { R.dash = "ERR " + e2.toString(); }
        // ellipse + mask feather test
        try { var mk = c.layers.addSolid([1, 0, 0], "m", 400, 400, 1, 2); var m = mk.Masks.addProperty("ADBE Mask Atom"); R.mask = "ok"; } catch (e3) { R.mask = "ERR " + e3; }
        // layer ref track matte multi-use
        try { var a1 = c.layers.addSolid([1, 1, 1], "u1", 100, 100, 1, 2), a2 = c.layers.addSolid([1, 1, 1], "u2", 100, 100, 1, 2), mt = c.layers.addSolid([1, 1, 1], "mt", 100, 100, 1, 2); a1.setTrackMatte(mt, TrackMatteType.ALPHA); a2.setTrackMatte(mt, TrackMatteType.ALPHA); R.sharedMatte = "ok " + a1.hasTrackMatte + "/" + a2.hasTrackMatte; } catch (e4) { R.sharedMatte = "ERR " + e4.toString(); }
        c.remove();
    } catch (e) { R.error = e.toString() + " line " + e.line; }
    return A1.ser(R);
})();
