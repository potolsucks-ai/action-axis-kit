// PNG stills of every graphics comp at given fractions of its duration -> _pipeline/review/
(function () {
    var dir = "F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/review/", out = [];
    new Folder(dir).create();
    var fr = (typeof STILL_AT !== "undefined") ? STILL_AT : [0.97];
    for (var k = 1; k <= app.project.numItems; k++) {
        var c = app.project.item(k);
        if (!(c instanceof CompItem) || !/^\d{2,3}[a-z]?_/.test(c.name)) continue;
        if (typeof STILL_ONLY !== "undefined" && STILL_ONLY && c.name.indexOf(STILL_ONLY) < 0) continue;
        for (var i = 0; i < fr.length; i++) {
            var t = Math.min(c.duration - 0.04, Math.max(0, fr[i] < 0 ? -fr[i] : c.duration * fr[i]));
            try { c.saveFrameToPng(t, new File(dir + c.name + "_" + i + ".png")); out.push(c.name); } catch (e) { out.push("ERR " + c.name + " " + e); }
        }
    }
    return out.length + " stills";
})();
