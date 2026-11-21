$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ae/lib.jsx"));
(function () {
    try {
        return A1.ser({ ok: true, ae: app.version, proj: A1.projInfo(), items: A1.items() });
    } catch (e) { return A1.ser({ ok: false, error: e.toString(), line: e.line }); }
})();
