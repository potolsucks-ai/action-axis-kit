// scr_a1_callouts.jsx - Phase 6: the existing red boxes on Main (SC.box: #C80001, 5 f fade-on, no exit) re-styled to the
// Amboras 1 final standard: #DA0000, draws on left -> right in 6 f (Crop wipe after the Stroke), fades out over its
// last 7 f. Geometry, timing, stroke width and zoom keys are unchanged. Disabled boxes are left as they are.
// Needs scr_lib.jsx, scr_ab_build.jsx. Usage: CO.run()
var CO = {};
CO.restyle = function (s, c) {
    var f = SC.fr(c.start), endF = SC.fr(c.end);
    var st = SC.comp(c, "Stroke"), rc = SC.comp(c, "Rounded Crop"), sz = st.properties[8].getValue();
    st.properties[11].setColorValue(255, AB.RED[0], AB.RED[1], AB.RED[2], 1);
    var op = SC.prop(SC.comp(c, "Opacity"), "Opacity");
    op.setTimeVarying(false); op.setValue(100, 1);
    if (endF - f > 14) SC.keys(c, op, [[endF - 7, 100], [endF, 0]], 3);
    if (!SC.comp(c, "Crop")) SC.fx(s, 0, c, "Crop");
    var l = SC.prop(rc, "Left").getValue(), r = SC.prop(rc, "Right").getValue(), pad = (sz + 2) / 38.4;
    AB.ease(c, SC.prop(SC.comp(c, "Crop"), "Right"), [[f, 100 - l + pad], [f + 6, Math.max(0, r - pad)]]);
};
CO.run = function () {
    var s = SC.seqByName("Main"), out = [];
    app.project.activeSequence = s;
    for (var v = 17; v <= 19; v++) {
        var t = s.videoTracks[v];
        for (var k = 0; k < t.clips.numItems; k++) {
            var c = t.clips[k];
            if (c.disabled || c.name.indexOf("BOX @") != 0 || !SC.comp(c, "Stroke")) continue;
            CO.restyle(s, c); out.push("V" + (v + 1) + "@" + SC.fr(c.start));
        }
    }
    return out.length + " boxes re-styled: " + out.join(" ");
};
