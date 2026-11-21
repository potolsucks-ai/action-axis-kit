// Levelled dialogue (audio/dialogue_leveled_16.wav from py/audio_rider.py, same length / sample positions as the camera audio) on a NEW bottom
// audio track with exactly the A1 cuts (start, in-point, duration); the camera audio on A1 is disabled, not deleted (user 2026-10-24).
// DS.prep() imports + adds the track; DS.place(i0, i1); DS.check(); DS.disableA1(); DS.sfx(db) raises every SFX clip on A2-A5 by db.
var DS = {};
DS.TPS = 254016000000;
DS.WAV = "F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/audio/dialogue_leveled_16.wav";   // kit copy: the original used single backslashes (broken escapes in a JS string); fixed to forward slashes
DS.seq = function () { for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === "Main") return app.project.sequences[i]; };
DS.bin = function () { var r = app.project.rootItem; for (var i = 0; i < r.children.numItems; i++) if (r.children[i].name === "_AUDIO" && r.children[i].type === 2) return r.children[i]; return r.createBin("_AUDIO"); };
DS.item = function () { var b = DS.bin(); for (var i = 0; i < b.children.numItems; i++) if (b.children[i].name === "dialogue_leveled_16.wav") return b.children[i]; return null; };
DS.trk = function () { var s = DS.seq(); return s.audioTracks.numTracks - 1; };
DS.prep = function () {
    if (!DS.item()) app.project.importFiles([DS.WAV], true, DS.bin(), false);
    var s = DS.seq(); app.project.activeSequence = s; app.enableQE();
    var last = s.audioTracks[s.audioTracks.numTracks - 1];
    if (last.clips.numItems > 0) qe.project.getActiveSequence().addTracks(0, 0, 1, 1, s.audioTracks.numTracks, 0, 0, 0);
    return "item " + (DS.item() ? "ok" : "MISSING") + " | dialogue track A" + (DS.trk() + 1) + " of " + s.audioTracks.numTracks;
};
DS.tk = function (sec) { return String(Math.round(sec * DS.TPS)); };
DS.place = function (i0, i1) {
    var s = DS.seq(), A = s.audioTracks[0], it = DS.item(), t = DS.trk(), n = 0, errs = [];
    for (var k = i0; k < Math.min(i1, A.clips.numItems); k++) {
        var c = A.clips[k]; if (c.disabled) continue;
        // in/out + 0.02 s = mid-frame: Premiere floors in-points to the 25 fps grid (else every piece lands one frame early)
        try { it.setInPoint(DS.tk(c.inPoint.seconds + 0.02), 4); it.setOutPoint(DS.tk(c.inPoint.seconds + 0.02 + (c.end.seconds - c.start.seconds)), 4); s.overwriteClip(it, DS.tk(c.start.seconds), 0, t); n++; }
        catch (e) { errs.push(k + ":" + e); }
    }
    try { it.clearInPoint(4); it.clearOutPoint(4); } catch (e2) {}
    return "placed " + n + " (" + i0 + "-" + (Math.min(i1, A.clips.numItems) - 1) + ")" + (errs.length ? " errs " + errs.slice(0, 3).join(";") : "");
};
DS.fix = function (i0, i1) {   // Premiere snaps project-item in-points unpredictably for audio-only media: set each placed piece's in / end from its A1 twin
    var s = DS.seq(), A = s.audioTracks[0], D = s.audioTracks[DS.trk()], n = 0, miss = 0;
    for (var k = i0; k < Math.min(i1, A.clips.numItems); k++) {
        var c = A.clips[k], d = null;
        for (var q = 0; q < D.clips.numItems; q++) if (Math.abs(D.clips[q].start.seconds - c.start.seconds) < 0.002) { d = D.clips[q]; break; }
        if (!d) { miss++; continue; }
        var ti = new Time(); ti.ticks = c.inPoint.ticks; d.inPoint = ti;
        var te = new Time(); te.ticks = c.end.ticks; d.end = te; n++;
    }
    return "fixed " + n + (miss ? " missing " + miss : "");
};
DS.check = function () {   // every A1 piece has a dialogue piece with the same start / end / in-point
    var s = DS.seq(), A = s.audioTracks[0], D = s.audioTracks[DS.trk()], bad = [], j = 0;
    for (var k = 0; k < A.clips.numItems; k++) {
        var c = A.clips[k], hit = null;
        for (var q = 0; q < D.clips.numItems; q++) { var d = D.clips[q]; if (Math.abs(d.start.seconds - c.start.seconds) < 0.002) { hit = d; break; } }
        if (!hit) { bad.push("missing@" + c.start.seconds.toFixed(2)); continue; }
        if (Math.abs(hit.end.seconds - c.end.seconds) > 0.002 || Math.abs(hit.inPoint.seconds - c.inPoint.seconds) > 0.0005)
            bad.push("diff@" + c.start.seconds.toFixed(2) + " in " + c.inPoint.seconds.toFixed(4) + "/" + hit.inPoint.seconds.toFixed(4) + " end " + c.end.seconds.toFixed(3) + "/" + hit.end.seconds.toFixed(3));
    }
    return "A1 " + A.clips.numItems + " dialogue " + D.clips.numItems + " | issues " + bad.length + (bad.length ? ": " + bad.slice(0, 5).join(" ; ") : "");
};
DS.clearD = function () { var D = DS.seq().audioTracks[DS.trk()], n = 0; for (var k = D.clips.numItems - 1; k >= 0; k--) { D.clips[k].remove(false, false); n++; } return "removed " + n; };
DS.disableA1 = function () { var A = DS.seq().audioTracks[0], n = 0; for (var k = 0; k < A.clips.numItems; k++) if (!A.clips[k].disabled) { A.clips[k].disabled = true; n++; } return "A1 disabled " + n; };
DS.sfx = function (db) {   // raise SFX clip gain by db (Premiere Volume Level is linear, 0 dB = 0.1778)
    var s = DS.seq(), n = 0, f = Math.pow(10, db / 20), top = 0;
    for (var t = 1; t < s.audioTracks.numTracks; t++) {
        if (t === DS.trk()) continue;
        var T = s.audioTracks[t];
        for (var k = 0; k < T.clips.numItems; k++) {
            var c = T.clips[k];
            for (var q = 0; q < c.components.numItems; q++) { var cp = c.components[q]; if (cp.displayName !== "Volume") continue;
                for (var p = 0; p < cp.properties.numItems; p++) if (cp.properties[p].displayName === "Level") { var v = cp.properties[p].getValue() * f; cp.properties[p].setValue(v, true); top = Math.max(top, v); n++; } }
        }
    }
    return "sfx clips raised " + n + " by " + db + " dB (max level now " + (20 * Math.log(top / 0.17783) / Math.LN10).toFixed(1) + " dB)";
};
