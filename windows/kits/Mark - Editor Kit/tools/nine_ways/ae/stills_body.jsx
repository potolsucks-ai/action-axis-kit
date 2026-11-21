// end-state PNG of every body comp (duration - 0.45 s) -> _review/body/
(function () {
    var dir = "F:/Adobe PR X Claude/9 ways/_review/body/", out = [];
    new Folder(dir).create();
    for (var k = 1; k <= app.project.numItems; k++) {
        var c = app.project.item(k);
        if (!(c instanceof CompItem) || !/^B\d\d_/.test(c.name)) continue;
        try { c.saveFrameToPng(Math.max(0, c.duration - 0.45), new File(dir + c.name + ".png")); out.push(c.name); } catch (e) { out.push("ERR " + c.name); }
    }
    return out.length + " stills";
})();
