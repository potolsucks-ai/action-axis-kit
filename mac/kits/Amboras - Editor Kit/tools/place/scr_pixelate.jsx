// scr_pixelate.jsx - Phase 6: privacy blur -> Amboras 1 pixelation on every enabled privacy clip of Main.
// Amboras 1 final standard: duplicate of the screen media, Mosaic (Num. Tiles 96, Tile Height 80, Roundness 20), the
// private region set with Motion's own Crop L/T/R/B (applied after the effects, so the mosaic is computed on the full
// frame and its blocks stay crisp at the region's edge). The region (and any tracking keys) is moved from the Crop
// effect into Motion crop; the blur and the Crop effect are removed. Disabled clips are left exactly as they are.
// Needs scr_lib.jsx and scr_ab_build.jsx (AB.setByName). Usage: PX.run()
var PX = {};
PX.SIDES = ["Left", "Top", "Right", "Bottom"];
PX.convert = function (s, v, c) {
    var cr = SC.comp(c, "Crop"), mo = SC.comp(c, "Motion"), base = Number(c.inPoint.ticks) - Number(c.start.ticks);
    for (var i = 0; i < 4; i++) {
        var src = SC.prop(cr, PX.SIDES[i]), dst = SC.prop(mo, "Crop " + PX.SIDES[i]);
        if (src.isTimeVarying()) {
            var ks = src.getKeys(); dst.setTimeVarying(true);
            for (var k = 0; k < ks.length; k++) { dst.addKey(ks[k]); dst.setValueAtKey(ks[k], src.getValueAtKey(ks[k]), 1); dst.setInterpolationTypeAtKey(ks[k], 0, 1); }
        } else dst.setValue(src.getValue(), 1);
    }
    app.enableQE();
    var qc = SC.qeClipAt(qe.project.getActiveSequence(), v, SC.fr(c.start));
    for (var j = qc.numComponents - 1; j >= 0; j--) {
        var nm = qc.getComponentAt(j).name;
        if (nm == "Crop" || nm == SC.BLUR || nm == "Gaussian Blur") qc.getComponentAt(j).remove();
    }
    var m = SC.fx(s, v, c, "Mosaic");
    AB.setByName(m, ["Num. Tiles"], 96); AB.setByName(m, ["Tile Height"], 80); AB.setByName(m, ["Tile Roundness"], 20);
    c.name = c.name.replace("BLUR", "PIXELATE");
};
PX.run = function () {
    var s = SC.seqByName("Main"), out = [];
    app.project.activeSequence = s;
    for (var v = 0; v < s.videoTracks.numTracks; v++) {
        var t = s.videoTracks[v];
        for (var k = 0; k < t.clips.numItems; k++) {
            var c = t.clips[k];
            if (c.disabled || !SC.comp(c, SC.BLUR)) continue;
            PX.convert(s, v, c);
            out.push("V" + (v + 1) + "@" + SC.fr(c.start));
        }
    }
    return out.length + " converted: " + out.join(" ");
};
// the two PIXELATE clips made by scr_ab_build use the Crop effect after Mosaic: move them to Motion crop as well
PX.fixAB = function () {
    var s = SC.seqByName("Main"), n = 0;
    app.project.activeSequence = s;
    for (var v = 0; v < s.videoTracks.numTracks; v++) {
        var t = s.videoTracks[v];
        for (var k = 0; k < t.clips.numItems; k++) {
            var c = t.clips[k];
            if (c.disabled || c.name != "PIXELATE private" || !SC.comp(c, "Crop")) continue;
            var cr = SC.comp(c, "Crop"), mo = SC.comp(c, "Motion");
            for (var i = 0; i < 4; i++) SC.prop(mo, "Crop " + PX.SIDES[i]).setValue(SC.prop(cr, PX.SIDES[i]).getValue(), 1);
            app.enableQE();
            var qc = SC.qeClipAt(qe.project.getActiveSequence(), v, SC.fr(c.start));
            for (var j = qc.numComponents - 1; j >= 0; j--) if (qc.getComponentAt(j).name == "Crop") qc.getComponentAt(j).remove();
            n++;
        }
    }
    return n + " AB pixelate clips moved to Motion crop";
};
