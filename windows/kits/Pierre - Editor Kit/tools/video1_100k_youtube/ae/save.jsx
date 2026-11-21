$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ae/lib.jsx"));
(function () {
    try {
        var f = new File("F:/Adobe PR X Claude/allegory1/ae/Pieree.aep");
        if (!app.project.file || app.project.file.fsName.toLowerCase() !== f.fsName.toLowerCase()) {
            return A1.ser({ ok: false, error: "Open AE project is not Pieree.aep: " + (app.project.file ? app.project.file.fsName : "UNSAVED") });
        }
        app.project.save(f);
        return A1.ser({ ok: true, proj: A1.projInfo(), modified: new File(f.fsName).modified.toString() });
    } catch (e) { return A1.ser({ ok: false, error: e.toString(), line: e.line }); }
})();
