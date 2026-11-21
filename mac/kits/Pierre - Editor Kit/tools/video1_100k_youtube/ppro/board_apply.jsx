// Apply the board camera (BRUNS/BSAMP from board_cam.jsx) as Motion Scale/Position keyframes on the Miro clips of V1. Keys use clip time = inPoint + (t - clipStart).
var BA = {};
BA.seq = function () { for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === "Pieree_EDIT") return app.project.sequences[i]; return null; };
BA.prop = function (c, name) { for (var i = 0; i < c.components.numItems; i++) if (c.components[i].displayName === "Motion") { var m = c.components[i]; for (var p = 0; p < m.properties.numItems; p++) if (m.properties[p].displayName === name) return m.properties[p]; } return null; };
BA.runSamples = function (r) { var o = []; for (var i = 0; i < BSAMP.length; i++) if (BSAMP[i][0] >= r[0] - 0.01 && BSAMP[i][0] <= r[1] + 0.01) o.push(BSAMP[i]); return o; };
BA.at = function (S, base, t) {   // linear between neighbouring samples; base outside
    if (!S.length || t <= S[0][0]) return [base[0], base[1], base[2]];
    for (var i = 1; i < S.length; i++) if (t <= S[i][0]) { var a = S[i - 1], b = S[i], u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u]; }
    return [base[0], base[1], base[2]];
};
BA.run = function (k) {
    var s = BA.seq(), T = s.videoTracks[0], r = BRUNS[k], S = BA.runSamples(r), base = BBASE[r[2]], n = 0, nk = 0, errs = [];
    for (var i = 0; i < T.clips.numItems; i++) {
        var c = T.clips[i], cs = c.start.seconds, ce = c.end.seconds;
        if (c.name.indexOf("2026-") !== 0 || ce <= r[0] || cs >= r[1]) continue;
        var ts = [cs]; for (var j = 0; j < S.length; j++) if (S[j][0] > cs + 0.001 && S[j][0] < ce - 0.001) ts.push(S[j][0]); ts.push(ce - 0.001);
        var allBase = true, vals = [];
        for (j = 0; j < ts.length; j++) { var v = BA.at(S, base, ts[j]); vals.push(v); if (Math.abs(v[0] - base[0]) > 0.01) allBase = false; }
        if (allBase) continue;
        try {
            var sc = BA.prop(c, "Scale"), po = BA.prop(c, "Position"), ip = c.inPoint.seconds;
            sc.setTimeVarying(true); po.setTimeVarying(true);
            for (j = 0; j < ts.length; j++) { var tk = ip + (ts[j] - cs); sc.addKey(tk); sc.setValueAtKey(tk, vals[j][0], true); po.addKey(tk); po.setValueAtKey(tk, [vals[j][1], vals[j][2]], true); nk++; }
            n++;
        } catch (e) { errs.push(i + ":" + e); }
    }
    return "run " + k + " (" + r[0] + "-" + r[1] + ") clips keyed " + n + " keys " + nk + (errs.length ? " ERR " + errs.slice(0, 3).join(";") : "");
};
