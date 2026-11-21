// end-state PNG of every HOOK_/BODY_ comp (duration - 0.3 s) -> _review/brief/
(function () {
    var dir = "F:/Adobe PR X Claude/If you dont know cash flow/_review/brief/", out = [];
    new Folder(dir).create();
    for (var k = 1; k <= app.project.numItems; k++) {
        var c = app.project.item(k);
        if (!(c instanceof CompItem) || !/^(HOOK|BODY)_\d\d[A-Z]?_[A-Z0-9_]+$/.test(c.name) || c.name === "HOOK_01_THESIS") continue;
        var t = Math.max(0, c.duration - 0.3);
        try { c.saveFrameToPng(t, new File(dir + c.name + ".png")); out.push(c.name); } catch (e) { out.push("ERR " + c.name + " " + e); }
    }
    return out.length + " stills | " + out.join(", ");
})();
