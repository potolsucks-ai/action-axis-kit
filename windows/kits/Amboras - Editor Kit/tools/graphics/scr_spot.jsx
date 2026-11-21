// scr_spot.jsx - Phase 6b note: block / section emphasis the Amboras 1 way (dim the frame, keep the block lit, yellow
// frame). The 14 red boxes that frame a whole block (product cards, product rows, page sections, options column, the
// benefits and delivery tables) become SPOT clips: the matte from spot_mattes.py on the same track and span, with the
// box's own Motion (zoom) keys copied over, fading in over 5 f and out over 4 f (Amboras 1 total_hl_y timing).
// Back-to-back boxes hand the spotlight on without the dim dipping (chain). Small element callouts stay red boxes.
// The red box clips are rebuilt by their round scripts if ever needed. Needs scr_lib.jsx. Usage: SP.run()
var SP = {};
SP.LIST = [4848, 4914, 5081, 6411, 6458, 6736, 8846, 9887, 10148, 10160, 10174, 10837, 14580, 14894];
SP.CHAIN = { 6411: 6458, 10148: 10160, 10160: 10174 };       // box -> the box that takes the spotlight over
SP.MOTION = ["Position", "Scale", "Scale Width", "Rotation", "Anchor Point", "Anti-flicker Filter"];
SP.find = function (s, f) {
    for (var v = 17; v <= 19; v++) { var t = s.videoTracks[v]; for (var k = 0; k < t.clips.numItems; k++) { var c = t.clips[k]; if (!c.disabled && SC.fr(c.start) == f && c.name.indexOf("BOX") == 0) return [v, c]; } }
    return null;
};
SP.snap = function (c) {
    var m = SC.comp(c, "Motion"), out = [], base = Number(c.inPoint.ticks);
    for (var i = 0; i < SP.MOTION.length; i++) {
        var p = SC.prop(m, SP.MOTION[i]); if (!p) continue;
        var e = { n: SP.MOTION[i], tv: p.isTimeVarying(), keys: [] };
        if (e.tv) { var ks = p.getKeys(); for (var j = 0; j < ks.length; j++) e.keys.push([Number(ks[j].ticks) - base, p.getValueAtKey(ks[j])]); }
        else e.v = p.getValue();
        out.push(e);
    }
    return out;
};
SP.apply = function (c, snap) {
    var m = SC.comp(c, "Motion"), base = Number(c.inPoint.ticks);
    for (var i = 0; i < snap.length; i++) {
        var p = SC.prop(m, snap[i].n), e = snap[i]; if (!p) continue;
        if (!e.tv) { p.setValue(e.v, 1); continue; }
        p.setTimeVarying(true);
        for (var j = 0; j < e.keys.length; j++) { var t = new Time(); t.ticks = String(base + e.keys[j][0]); p.addKey(t); p.setValueAtKey(t, e.keys[j][1], 1); p.setInterpolationTypeAtKey(t, 0, 1); }
    }
};
SP.run = function () {
    var s = SC.seqByName("Main"), out = [], bin = SC.bin("Spotlight", SC.bin("PR Assets")), into = {};
    app.project.activeSequence = s;
    for (var k in SP.CHAIN) into[SP.CHAIN[k]] = true;
    for (var i = 0; i < SP.LIST.length; i++) {
        var f = SP.LIST[i], hit = SP.find(s, f);
        if (!hit) { out.push(f + " NOT FOUND"); continue; }
        var v = hit[0], old = hit[1], end = SP.CHAIN[f] || SC.fr(old.end), snap = SP.snap(old);
        old.remove(false, false);
        var c = SC.put(s, v, SC.imp(SC.ROOT + "PR/Assets/Spotlight/SPOT_" + f + ".png", bin), f, end, null);
        c.name = "SPOT @" + f;
        SP.apply(c, snap);
        var ks = into[f] ? [[f, 100]] : [[f, 0], [f + 5, 100]];
        if (!SP.CHAIN[f]) ks.push([end - 4, 100], [end, 0]);
        SC.keys(c, SC.prop(SC.comp(c, "Opacity"), "Opacity"), ks, 3);
        out.push("V" + (v + 1) + " " + f + "-" + end);
    }
    return out.length + " spots: " + out.join(" ");
};
// v2 (your note "only the web page dims, the chat sidebar stays clean"): screen-space mattes SPOT2_<f>.png from
// spot_mattes.py dim only the page area. The SPOT clips are re-placed on the same track and span with default Motion
// (the mattes are already in screen space) and the same 5 f in / 4 f out (chained spots hand over without a dip).
SP.v2 = function () {
    var s = SC.seqByName("Main"), out = [], bin = SC.bin("Spotlight", SC.bin("PR Assets")), into = {};
    app.project.activeSequence = s;
    for (var k in SP.CHAIN) into[SP.CHAIN[k]] = true;
    var have = [];
    for (var v = 17; v <= 19; v++) { var t = s.videoTracks[v]; for (var j = t.clips.numItems - 1; j >= 0; j--) { var c = t.clips[j]; if (c.name.indexOf("SPOT @") == 0) { have.push([v, SC.fr(c.start), SC.fr(c.end)]); c.remove(false, false); } } }
    for (var i = 0; i < have.length; i++) {
        var h = have[i], f = h[1], end = h[2];
        var n = SC.put(s, h[0], SC.imp(SC.ROOT + "PR/Assets/Spotlight/SPOT2_" + f + ".png", bin), f, end, null);
        n.name = "SPOT @" + f;
        var ks = into[f] ? [[f, 100]] : [[f, 0], [f + 5, 100]];
        if (!SP.CHAIN[f]) ks.push([end - 4, 100], [end, 0]);
        SC.keys(n, SC.prop(SC.comp(n, "Opacity"), "Opacity"), ks, 3);
        out.push("V" + (h[0] + 1) + " " + f + "-" + end);
    }
    return out.length + " spots: " + out.join(" ");
};
