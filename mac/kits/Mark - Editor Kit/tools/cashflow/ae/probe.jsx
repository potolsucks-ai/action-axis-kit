(function () {
    var r = [];
    r.push("file=" + (app.project.file ? app.project.file.fsName : "UNSAVED"));
    r.push("items=" + app.project.numItems);
    for (var i = 1; i <= Math.min(app.project.numItems, 30); i++) { var it = app.project.item(i); r.push(i + ":" + it.name + "(" + it.typeName + ")"); }
    r.push("version=" + app.version);
    return r.join(" | ");
})();
