// Phase 7 audio: camera-mic dialogue on A1 only. Gentle chain per clip: Highpass ~80 Hz, light DeNoise, single-band compressor,
// +5.7 dB clip gain (measured: -19.7 LUFS -> ~-14), Hard Limiter ceiling -1.5 dBTP. OBS mic tracks A6/A7 stay muted (not deleted).
// Requires assemble_edit.jsx loaded (AS.*). Run chunked: AC.apply(i0, i1). Param names are logged on the first clip for verification.
var AC = {};
AC.CHAIN = ["Highpass", "DeNoise", "Single-band Compressor", "Hard Limiter"];
AC.GAIN_DB = 5.7;
AC.level = function (db) { return Math.pow(10, (db - 15) / 20); };
AC.apply = function (i0, i1) {
    var s = AS.seq(), T = s.audioTracks[AS.A_DIA], qs = qe.project.getActiveSequence(), qt = qs.getAudioTrackAt(AS.A_DIA), log = [], n = 0;
    var effs = [];
    for (var e = 0; e < AC.CHAIN.length; e++) { var fx = qe.project.getAudioEffectByName(AC.CHAIN[e]); effs.push(fx); if (!fx) log.push("effect not found: " + AC.CHAIN[e]); }
    for (var i = i0; i < Math.min(i1, T.clips.numItems); i++) {
        var c = T.clips[i];
        try {
            var qc = null;
            for (var j = 0; j < qt.numItems; j++) { var q = qt.getItemAt(j); if (q && q.type !== "Empty" && Math.abs(q.start.secs - c.start.seconds) < 0.03) { qc = q; break; } }
            for (var k = 0; k < effs.length; k++) if (effs[k] && qc) qc.addAudioEffect(effs[k]);
            for (var m = 0; m < c.components.numItems; m++) {
                var comp = c.components[m];
                if (comp.displayName === "Volume") for (var p = 0; p < comp.properties.numItems; p++) if (comp.properties[p].displayName === "Level") comp.properties[p].setValue(AC.level(AC.GAIN_DB), true);
                if (i === i0 && comp.displayName !== "Volume" && comp.displayName !== "Channel Volume" && comp.displayName !== "Panner") {
                    var pn = []; for (var p2 = 0; p2 < comp.properties.numItems; p2++) { var P = comp.properties[p2]; var v; try { v = P.getValue(); } catch (x) { v = "?"; } pn.push(P.displayName + "=" + v); }
                    log.push(comp.displayName + ": " + pn.slice(0, 8).join(", "));
                }
            }
            n++;
        } catch (e2) { log.push("clip " + i + ": " + e2); }
    }
    try { s.audioTracks[5].setMute(1); s.audioTracks[6].setMute(1); } catch (e3) { log.push("mute: " + e3); }
    return "audio chain on " + n + " A1 clips (" + i0 + "-" + (Math.min(i1, T.clips.numItems) - 1) + ") | " + log.join(" | ");
};
