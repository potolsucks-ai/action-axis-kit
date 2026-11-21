// save_aep.jsx -- save the open AE project (only if it is Template.aep) and report.
(function () {
    if (!app.project.file || app.project.file.name !== "Template.aep") return "open project is " + (app.project.file ? app.project.file.fsName : "unsaved") + " - not saving";
    app.project.save(); return "saved " + app.project.file.fsName + " items " + app.project.numItems;
})();
