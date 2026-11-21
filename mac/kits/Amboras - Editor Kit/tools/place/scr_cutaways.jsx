// scr_cutaways.jsx - A-roll cutaways over the screen work where he talks straight to camera (your note: "whenever the
// speaker looks directly at the camera, we should cut to A-roll"). Full-frame copies of the V1 A-roll pieces on their
// own track above the PiP (V25 "cutaways"); V1 Motion (punch-ins) is copied; the nest audio the copy drops is removed.
// Windows come from a head-pose pass (Apple Vision yaw < 17 deg sustained), snapped to word boundaries / existing cuts.
// Needs scr_lib.jsx loaded first. Usage: CA.addTrack() once, then CA.run().
var CA = {};
CA.V = 24;                                               // 0-based: V25, above the PiP (V24), below HK19 / AE overlays
CA.WIN = [
    [2472, 2601],    // B09 "can also connect your Slack or Gmail to this. Muse will actually flag ... that you can" (Slack/Gmail chips stay on top)
    [3214, 3279],    // B14 "put it into Amboras to use agents within that workflow"
    [3406, 3536],    // B16 "I'm just going to give it context about my brand ... prompts that I'm going to do."
    [8992, 9050]     // B38 "that's the homepage done. Let's move onto the"
];
CA.addTrack = function () {
    app.enableQE(); qe.project.getActiveSequence().addTracks(1, CA.V - 1, 0);
    return SC.seqByName("Main").videoTracks.numTracks;
};
CA.audioSnap = function (s) {
    var m = {};
    for (var t = 0; t < s.audioTracks.numTracks; t++) for (var k = 0; k < s.audioTracks[t].clips.numItems; k++) m[s.audioTracks[t].clips[k].nodeId] = 1;
    return m;
};
CA.place = function (s, wins) {
    var V1 = s.videoTracks[0], T = s.videoTracks[CA.V], placed = [], before = CA.audioSnap(s);
    var nest = V1.clips[0].projectItem, oi = nest.getInPoint().seconds, oo = nest.getOutPoint().seconds;
    for (var w = 0; w < wins.length; w++) {
        var a = wins[w][0], b = wins[w][1];
        for (var k = 0; k < V1.clips.numItems; k++) {
            var c = V1.clips[k], cs = SC.fr(c.start), ce = SC.fr(c.end);
            if (ce <= a || cs >= b) continue;
            var x0 = Math.max(cs, a), x1 = Math.min(ce, b), inT = Number(c.inPoint.ticks) + (x0 - cs) * SC.TPF;
            nest.setInPoint(inT / SC.TPS, 4); nest.setOutPoint((inT + (x1 - x0) * SC.TPF) / SC.TPS, 4);
            T.overwriteClip(nest, SC.sec(x0));
            placed.push([x0, x1, c]);
        }
    }
    nest.setInPoint(oi, 4); nest.setOutPoint(oo, 4);
    var removed = 0;
    for (var t = 0; t < s.audioTracks.numTracks; t++) {
        var at = s.audioTracks[t];
        for (var j = at.clips.numItems - 1; j >= 0; j--) if (!before[at.clips[j].nodeId]) { at.clips[j].remove(false, false); removed++; }
    }
    for (var p = 0; p < placed.length; p++) {
        var pc = SC.clipAt(T, placed[p][0]);
        if (SC.fr(pc.end) != placed[p][1]) { try { pc.end = SC.time(placed[p][1]); } catch (e) {} }
        pc.name = "CUTAWAY A-Roll";
        var src = SC.comp(placed[p][2], "Motion"), dst = SC.comp(pc, "Motion");
        SC.prop(dst, "Scale").setValue(SC.prop(src, "Scale").getValue(), 1);
        SC.prop(dst, "Position").setValue(SC.prop(src, "Position").getValue(), 1);
        SC.prop(dst, "Anchor Point").setValue(SC.prop(src, "Anchor Point").getValue(), 1);
    }
    return "cutaways " + placed.length + ", stray audio removed " + removed;
};
CA.run = function () { return CA.place(SC.seqByName("Main"), CA.WIN); };
