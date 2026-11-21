// Build every comp in data/gfx_spec.json into AE\7 Years.aep (existing comps are rebuilt in place, so Dynamic Link stays valid).
// Optional: set ONLY = ["NAME", ...] before $.evalFile to rebuild a subset. Saves the project at the end.
(function () {
    var R = "F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/";
    $.evalFile(new File(R + "ae/lib.jsx")); $.evalFile(new File(R + "ae/builders.jsx")); $.evalFile(new File(R + "ae/builders2.jsx")); $.evalFile(new File(R + "ae/builders3.jsx"));
    L.LOG = [];
    var f = new File(R + "data/gfx_spec.json"); f.encoding = "UTF-8"; f.open("r"); var S = eval("(" + f.read() + ")"); f.close();
    var only = (typeof ONLY !== "undefined" && ONLY) ? ONLY : null, n = 0, names = [];
    app.beginUndoGroup("build 7 Years graphics");
    for (var i = 0; i < S.cues.length; i++) {
        var q = S.cues[i];
        if (only) { var hit = false; for (var j = 0; j < only.length; j++) if (only[j] === q.name) hit = true; if (!hit) continue; }
        var c = B.build(q); if (c) { n++; names.push(q.name); }
    }
    app.endUndoGroup();
    var sv = L.save();
    return "built " + n + "/" + (only ? only.length : S.cues.length) + " font=" + L.DISP + " | " + sv + (L.LOG.length ? " | LOG: " + L.LOG.join(" ; ") : "");
})();
