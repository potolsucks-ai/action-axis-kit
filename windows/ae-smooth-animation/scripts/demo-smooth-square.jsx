// demo-smooth-square.jsx - rebuilds the beginner video's smooth square, then QC-reports it.
#include "smooth-lib.jsx"
(function () {
    app.beginUndoGroup("Smooth square demo");
    try {
        var fps = 30, c = app.project.items.addComp("Smooth Animation", 3840, 2160, 1, 10, fps);
        c.openInViewer();
        var L = c.layers.addShape(); L.name = "Square";
        var grp = L.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        var rect = grp.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
        rect.property("ADBE Vector Rect Size").setValue([600, 600]);
        var round = rect.property("ADBE Vector Rect Roundness");
        var fill = grp.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
        fill.property("ADBE Vector Fill Color").setValue([0.18, 0.47, 0.88, 1]);

        var pos = SMOOTH.separate(L), rot = L.property("ADBE Transform Group").property("ADBE Rotate Z");
        pos.y.setValue(1080);
        var t0 = 0, t1 = 20 / fps;                       // 20 frames
        pos.x.setValueAtTime(t0, 800);  pos.x.setValueAtTime(t1, 3040);
        rot.setValueAtTime(t0, 0);      rot.setValueAtTime(t1, 180);
        round.setValueAtTime(t0, 80);   round.setValueAtTime(t1, 300); // fully round

        var props = [pos.x, rot, round];
        SMOOTH.ease("smooth", props);                    // 70 / 70 middle curve in the speed graph
        SMOOTH.motionBlur([L]);                          // 270 / -90 / 16 / 128
        SMOOTH.extendTail(20, props);                    // the "real trick": 20f -> 40f glide
        SMOOTH.pingPong(2, false, props);                // loop: paste 2f later, time-reversed
        c.workAreaStart = 0; c.workAreaDuration = (40 * 2 + 2) / fps;

        SMOOTH.report(Folder.temp.fsName + "/smooth_report.json",
            { ok: true, comp: c.name, qc: [SMOOTH.qc(pos.x), SMOOTH.qc(rot), SMOOTH.qc(round)] });
    } catch (e) {
        SMOOTH.report(Folder.temp.fsName + "/smooth_report.json", { ok: false, error: e.toString(), line: e.line });
    } finally {
        app.endUndoGroup();
    }
})();
