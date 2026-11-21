// export_frames.jsx -- set EF = {dir: "...", times: [..]} before evalFile; exports PNG stills of the active sequence via QE (exportFramePNG)
(function () {
    app.enableQE(); var q = qe.project.getActiveSequence(), o = [];
    for (var i = 0; i < EF.times.length; i++) {
        var t = EF.times[i], f = Math.round(t * 25), tc = Math.floor(f / 90000) + ":" + ("0" + Math.floor(f / 1500) % 60).slice(-2) + ":" + ("0" + Math.floor(f / 25) % 60).slice(-2) + ":" + ("0" + f % 25).slice(-2);
        var p = EF.dir + "/" + EF.prefix + "_" + t.toFixed(1).replace(".", "_");
        try { q.exportFramePNG(tc, p); o.push(p); } catch (e) { o.push("ERR " + t + " " + e); }
    }
    return o.length + " frames";
})();
