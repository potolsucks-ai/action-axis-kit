// open Pierre 2.aep only if the current project is an empty Untitled one (never discards real work)
(function () {
    var P = "F:/Adobe PR X Claude/allegory1/V 2/ae/Pierre 2.aep";
    if (app.project.file && app.project.file.fsName.toLowerCase() === new File(P).fsName.toLowerCase()) return "already open";
    if (app.project.file) return "REFUSED: another saved project is open: " + app.project.file.fsName;
    if (app.project.numItems > 0) return "REFUSED: untitled project has " + app.project.numItems + " items";
    app.beginSuppressDialogs();
    try { app.open(new File(P)); } finally { app.endSuppressDialogs(false); }
    return "opened " + (app.project.file ? app.project.file.fsName : "?") + " items " + app.project.numItems;
})();
