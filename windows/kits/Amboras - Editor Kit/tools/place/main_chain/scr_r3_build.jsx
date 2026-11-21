// scr_r3_build.jsx - Round 3 (plan B46-B54) + outro + CTA on Main, same method as Rounds 1-2: real recording stills
// on Main's own tracks (SC.T), callouts from solids, privacy blur, zooms baked per clip (MP.bake), webcam PiP copies,
// A-roll punch-ins, AE motion graphics (BD_R3_Overlays, OT_Outro, CTA_LinkedComp03) on the top track, beat markers.
// No recording of the Dots agent or of the A/B Testing page exists, so the screen shows only what was recorded:
// the Amboras dashboard (B 00:05) and the rebuilt product page (B 36:40.29). He faces the camera from "can create"
// (B49) and from "So AI has created" (B54): those stay A-roll (head-pose check, as for the cutaways).
// Needs scr_lib.jsx, scr_main_place.jsx. Usage: R3.run(); R3.bake(); R3.place()
var R3 = {};
R3.DASH = "B_0005_00"; R3.PDP = "B_3640_29";
R3.SIDE = [960, 540, 2.0];           // dashboard sidebar: store selector + A/B Testing (menu text 2x, readable)
R3.BUY = [2640, 900, 1.6];           // product page buy box (right edge = frame edge, clear of the PiP)
R3.ACCT = [0, 2050, 640, 2160];      // account name + hover URL bottom-left (private)

R3.build = function (s) {
    var hold = function (a, b, still) { return SC.put(s, SC.T.rec, SC.still(still), a, b, null); };
    var acct = function (a, b) { var c = SC.blur(s, a, b, R3.DASH, true, R3.ACCT[0], R3.ACCT[1], R3.ACCT[2], R3.ACCT[3]); c.name = "BLUR account"; return c; };
    var z = R3.SIDE[2];

    // B49 "look inside the Amboras dashboard and head to the A-B testing section"
    hold(12691, 12806, R3.DASH); acct(12691, 12806);
    SC.box(s, 12775, 12806, 16, 818, 196, 870, z);                       // A/B Testing
    // B51 "it has access to my store ... create three A-B tests ... the product page"
    hold(13197, 13373, R3.DASH); acct(13197, 13373);
    SC.box(s, 13217, 13296, 6, 82, 376, 146, z);                         // Stoneface store selector
    SC.box(s, 13300, 13373, 16, 818, 196, 870, z);                       // A/B Testing
    // B51-B52 the real product page; its three suggestions boxed on their words (pills: BD_R3_Overlays)
    hold(13373, 13911, R3.PDP);
    z = R3.BUY[2];
    SC.box(s, 13599, 13684, 2545, 814, 3271, 918, z);                    // sticky add to cart -> the Add to Cart button
    SC.box(s, 13684, 13809, 2545, 470, 3271, 728, z);                    // benefit summary beside the buy button
    SC.box(s, 13809, 13911, 2545, 922, 3271, 1178, z);                   // delivery and return information
    // B54 the variants: same page, same zones on his words
    hold(14338, 15017, R3.PDP);
    SC.box(s, 14346, 14520, 2545, 814, 3271, 918, z);                    // "sticky add to cart"
    SC.box(s, 14537, 14787, 2545, 470, 3271, 728, z);                    // "benefits"
    SC.box(s, 14836, 14960, 2545, 922, 3271, 1178, z);                   // "delivery and returns" / "bottom of the add to cart"
};

R3.views = function () {
    var Z = MP.Z1;
    return [[12691, Z, "h"], [12747, Z, "s"], [12771, R3.SIDE, "h"], [12806, Z, "h"],
            [13197, R3.SIDE, "h"], [13373, Z, "h"], [13580, Z, "s"], [13604, R3.BUY, "h"], [13911, Z, "h"],
            [14338, R3.BUY, "h"], [14950, R3.BUY, "s"], [14974, Z, "h"], [15017, Z, "h"]];
};
R3.SCREEN = [[12691, 12806], [13197, 13911], [14338, 15017]];
// punch-ins (118 %) on V1 clips, alternating with wide each sentence or two (Dots: every 3-4 s); the CTA rides a punch
R3.PUNCH = [12344, 12425, 12611, 12625, 12653, 13010, 13055, 13953, 14179, 14188, 14257, 15090, 15105, 15126,
            15647, 15850, 15867, 15912, 16103, 16127, 16163, 16280, 16453];
R3.MARKERS = [
    [12237, "B46", "CTA 1 (A1 Linked Comp 03)"], [12338, "B47", "Dots chip"], [12466, "B48", "Agent computer card (dashboard)"],
    [12691, "B49", "Dashboard, A/B Testing box; pills on A-roll from 12806"], [12947, "B50", "Dots chip, computer card"],
    [13197, "B51", "Dashboard: store + A/B boxes; PDP on 'product page'"], [13541, "B52", "PDP: 3 suggestions, boxes + pills"],
    [13911, "B53", "A-roll, pills held"], [14277, "B54", "PDP variants zones; A-roll from 15017"],
    [15245, "O1", "Recap GFX"], [15533, "O2", "Brand owners / Consumers"], [15735, "O3", "Built for AI / Older foundations"],
    [16015, "O4", "Adopt early line"], [16279, "O5", "CTA 2"], [16328, "O6", "End-screen space kept clear"], [16480, "O7", "Close"]];

R3.audioSnap = function (s) {
    var m = {};
    for (var t = 0; t < s.audioTracks.numTracks; t++) for (var k = 0; k < s.audioTracks[t].clips.numItems; k++) m[s.audioTracks[t].clips[k].nodeId] = 1;
    return m;
};
R3.dropNewAudio = function (s, before) {
    var n = 0;
    for (var t = 0; t < s.audioTracks.numTracks; t++) for (var j = s.audioTracks[t].clips.numItems - 1; j >= 0; j--)
        if (!before[s.audioTracks[t].clips[j].nodeId]) { s.audioTracks[t].clips[j].remove(false, false); n++; }
    return n;
};
// webcam PiP: V1 copies on the PiP track (V24), Rounded Crop 800x880 r48 bottom-right (same values as Rounds 1-2)
R3.pip = function (s, ranges) {
    var V1 = s.videoTracks[0], T = s.videoTracks[23], placed = [], before = R3.audioSnap(s);
    var nest = V1.clips[0].projectItem, oi = nest.getInPoint().seconds, oo = nest.getOutPoint().seconds;
    for (var r = 0; r < ranges.length; r++) for (var k = 0; k < V1.clips.numItems; k++) {
        var c = V1.clips[k], cs = SC.fr(c.start), ce = SC.fr(c.end), a = ranges[r][0], b = ranges[r][1];
        if (ce <= a || cs >= b) continue;
        var x0 = Math.max(cs, a), x1 = Math.min(ce, b), inT = Number(c.inPoint.ticks) + (x0 - cs) * SC.TPF;
        nest.setInPoint(inT / SC.TPS, 4); nest.setOutPoint((inT + (x1 - x0) * SC.TPF) / SC.TPS, 4);
        T.overwriteClip(nest, SC.sec(x0)); placed.push([x0, x1]);
    }
    nest.setInPoint(oi, 4); nest.setOutPoint(oo, 4);
    var dropped = R3.dropNewAudio(s, before);
    for (var p = 0; p < placed.length; p++) {
        var pc = SC.clipAt(T, placed[p][0]);
        if (SC.fr(pc.end) != placed[p][1]) { try { pc.end = SC.time(placed[p][1]); } catch (e) {} }
        SC.set(pc, "Motion", "Scale", 45); SC.set(pc, "Motion", "Position", [3406 / SC.W, 1682 / SC.H]);
        SC.fx(s, 23, pc, "Rounded Crop");
        SC.set(pc, "Rounded Crop", "Left", 25.81); SC.set(pc, "Rounded Crop", "Right", 27.89);
        SC.set(pc, "Rounded Crop", "Top", 7.31); SC.set(pc, "Rounded Crop", "Bottom", 2.16, 0);
        SC.set(pc, "Rounded Crop", "Roundness", 11);
    }
    return "pip " + placed.length + " (audio dropped " + dropped + ")";
};

// AE comps on the top track: [comp, compStartMainFrame, mainA, mainB]
R3.OVER = [["CTA_LinkedComp03", 12275, 12275, 12367], ["BD_R3_Overlays", 12237, 12440, 12691], ["BD_R3_Overlays", 12237, 12874, 12947],
           ["BD_R3_Overlays", 12237, 12965, 13197], ["BD_R3_Overlays", 12237, 13599, 14277], ["OT_Outro", 15245, 15245, 15735],
           ["OT_Outro", 15245, 15826, 16015], ["OT_Outro", 15245, 16060, 16279], ["CTA_LinkedComp03", 16300, 16300, 16392]];
R3.place = function () {
    var s = SC.seqByName("Main"), bin = SC.bin("AE Overlays"), out = [];
    var need = ["BD_R3_Overlays", "OT_Outro", "CTA_LinkedComp03"], have = {};
    for (var j = 0; j < bin.children.numItems; j++) have[bin.children[j].name.split("/")[0]] = bin.children[j];
    var miss = []; for (j = 0; j < need.length; j++) if (!have[need[j]]) miss.push(need[j]);
    if (miss.length) {
        app.project.importAEComps(SC.ROOT + "AE/Amboras 2.aep", miss, bin);
        for (j = 0; j < bin.children.numItems; j++) have[bin.children[j].name.split("/")[0]] = bin.children[j];
    }
    var T = s.videoTracks[SC.T.ov], before = R3.audioSnap(s);
    for (var i = 0; i < R3.OVER.length; i++) {
        var o = R3.OVER[i], it = have[o[0]];
        it.setInPoint(SC.sec(o[2] - o[1]), 4); it.setOutPoint(SC.sec(o[3] - o[1]), 4);
        T.overwriteClip(it, SC.sec(o[2])); it.clearInPoint(); it.clearOutPoint();
        var c = SC.clipAt(T, o[2]); if (c && SC.fr(c.end) != o[3]) { try { c.end = SC.time(o[3]); } catch (e) {} }
        out.push(o[0] + " " + (c ? SC.fr(c.start) + "-" + SC.fr(c.end) : "MISSING"));
    }
    out.push("audio dropped " + R3.dropNewAudio(s, before));
    return out.join(" | ");
};

R3.run = function () {
    SC.assets();
    var s = SC.seqByName("Main"), out = [];
    R3.build(s);
    out.push(R3.pip(s, R3.SCREEN));
    out.push("punch " + MP.punch(R3.PUNCH));
    for (var i = 0; i < R3.MARKERS.length; i++) SC.marker(s, R3.MARKERS[i][0], R3.MARKERS[i][1], R3.MARKERS[i][2]);
    out.push("markers " + R3.MARKERS.length);
    out.push("V1 " + s.videoTracks[0].clips.numItems + " A1 " + s.audioTracks[0].clips.numItems + " A2 " + s.audioTracks[1].clips.numItems + " A3 " + s.audioTracks[2].clips.numItems);
    return out.join(" | ");
};
R3.bake = function () { return MP.bake(R3.views(), 1, SC.LAST, 12691, 15017); };
R3.unbake = function () { return MP.unbake(R3.views(), 1, SC.LAST, 12691, 15017); };
