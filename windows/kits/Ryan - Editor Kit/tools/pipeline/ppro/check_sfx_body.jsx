// check_sfx_body.jsx -- every body cue (SFX_BODY) present on its track at its time with its clip gain; also flags SFX clips with no cue.
$.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ppro/place_sfx.jsx"));
$.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ppro/sfx_body.jsx"));
(function () {
    var s = SX.seq(), ok = 0, bad = [], used = {};
    for (var i = 0; i < SFX_BODY.length; i++) {
        var c = SFX_BODY[i], T = s.audioTracks[c.trk], t0 = Math.round(c.t * 25) / 25, hit = null;
        for (var k = 0; k < T.clips.numItems; k++) if (Math.abs(T.clips[k].start.seconds - t0) < 0.03 && T.clips[k].name === c.file) hit = T.clips[k];
        if (!hit) { bad.push(i + " missing " + c.why); continue; }
        used[c.trk + ":" + t0.toFixed(2)] = 1;
        var lv = null;
        for (var q = 0; q < hit.components.numItems; q++) { var cp = hit.components[q]; if (cp.displayName === "Volume") for (var p = 0; p < cp.properties.numItems; p++) if (cp.properties[p].displayName === "Level") lv = cp.properties[p].getValue(); }
        if (lv === null || Math.abs(lv - SX.level(c.gain)) > 1e-4) bad.push(i + " gain " + lv + " vs " + SX.level(c.gain)); else ok++;
    }
    var extra = 0;
    for (var t = 1; t <= 3; t++) { var TT = s.audioTracks[t]; for (var m = 0; m < TT.clips.numItems; m++) { var st = TT.clips[m].start.seconds; if (st > 50 && !used[t + ":" + (Math.round(st * 25) / 25).toFixed(2)]) extra++; } }
    return "body sfx ok " + ok + "/" + SFX_BODY.length + " extra " + extra + (bad.length ? " | " + bad.slice(0, 6).join("; ") : "");
})();
