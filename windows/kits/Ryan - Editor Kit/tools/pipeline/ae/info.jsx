// info.jsx: inventory of the open AE project (comps, footage, folders) -> string
(function () {
    var o = ["file " + (app.project.file ? app.project.file.fsName : "none") + " items " + app.project.numItems];
    for (var i = 1; i <= app.project.numItems; i++) {
        var it = app.project.item(i), k = it instanceof CompItem ? "COMP" : (it instanceof FolderItem ? "FOLDER" : "FOOT");
        o.push(k + " " + it.name + (it instanceof CompItem ? " " + it.width + "x" + it.height + " " + it.frameRate + "fps " + it.duration.toFixed(2) + "s L" + it.numLayers : "") + (it.parentFolder && it.parentFolder !== app.project.rootFolder ? " in " + it.parentFolder.name : ""));
        if (o.length > 80) { o.push("..."); break; }
    }
    return o.join("\n");
})();
