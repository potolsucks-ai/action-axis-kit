// scr_r2_build.jsx - Round 2 "Amboras build" (plan B14-B44), Main 00:02:11:14-00:08:18:04, built natively and
// directly on Main's own tracks (lane groups in SC.T); every frame number below is a Main frame.
// Sources: Rebuild recording seconds (30 fps). Holds are exact-frame stills (PR/Assets/Stills/B_mmss_ff.png).
// Word onsets: _review/data/main_words.json. Positions: OCR + ink-gap word boxes on the same stills (PR/Scripts/ph.py).
// Usage: $.evalFile(scr_lib.jsx); $.evalFile(this); R2.run(part)  (part 1..4 keeps each call short)
var R2 = {};
R2.part = [];

// ---------- part 1: B14-B21 ----------
R2.part[1] = function (s) {
    // B14  Muse brief -> pasted into Amboras on "put it into Amboras"
    SC.put(s, SC.T.rec, SC.still("M_0524_09"), 3158, 3214, null);
    SC.play(s, 3214, 3279, 52.9);
    // B15  brief ready; the five product images drop in on "product images"
    SC.hold(s, 3279, 3330, 53.6);
    SC.play(s, 3330, 3365, 90.6);
    SC.mask(s, 3330, 3365, 40, 1188, 870, 1230);                               // first-draft typed line (said later in B16)
    SC.blur(s, 3330, 3365, 90.6, false, 1080, 985, 1800, 1075);                // "OpenAI Playground….png" drag labels
    SC.blur(s, 3330, 3365, 90.6, false, 920, 1190, 1120, 1265);
    // B16  context prompt: real typing, jump-cut so the text never runs ahead of his words; send on the cut
    SC.hold(s, 3365, 3604, 124.5);
    var t16 = [[3604, 3612, 124.70], [3612, 3630, 126.0], [3630, 3636, 128.4], [3636, 3653, 132.1], [3653, 3671, 144.25],
               [3671, 3677, 145.25], [3677, 3684, 146.0], [3684, 3747, 146.6], [3747, 3752, 158.55]];
    for (var i = 0; i < t16.length; i++) SC.play(s, t16[i][0], t16[i][1], t16[i][2]);
    // B17  five-product confirmation; prices highlighted on "the products are there", then dollars -> pounds
    SC.play(s, 3752, 3782, 204.2);
    SC.hold(s, 3782, 3901, 205.6);
    var p17 = [[66, 306, 1364], [67, 290, 1398], [67, 303, 1437], [66, 320, 1476], [66, 288, 1509]];
    for (i = 0; i < p17.length; i++) SC.hl(s, 3782 + 6 * i, 3901, p17[i][0], p17[i][1], p17[i][2], 34, 8);
    SC.hl(s, 3818, 3901, 186, 307, 1559, 34, 6);            // "dollar prices"
    SC.hl(s, 3847, 3901, 880, 1018, 1559, 34, 6);           // "$8 became £8"
    // B18  Dr. Squatch homepage, screenshot snap on "screenshots", the five screenshots drop into the prompt
    SC.hold(s, 3901, 3966, 620.0);
    SC.play(s, 3966, 4005, 245.24);
    SC.flash(s, 3970);
    // B19  pasted layout prompt: line-by-line reveal of the real frame in sync with his words
    SC.play(s, 4005, 4031, 271.4);
    SC.hold(s, 4031, 4271, 272.6);
    SC.cover(s, 4031, 4031, 4047, 40, 1929, 1020, 1961);
    SC.cover(s, 4031, 4060, 4100, 40, 1962, 1102, 1995);
    SC.cover(s, 4031, 4232, 4256, 36, 1996, 745, 2028);
    SC.hl(s, 4080, 4271, 378, 564, 1978, 34, 8);            // "don't have videos,"
    SC.hl(s, 4100, 4271, 617, 1024, 1978, 34, 10);          // "I don't want you to add images just yet."
    SC.hl(s, 4252, 4271, 419, 732, 2012, 34, 8);            // "copy it as closely as possible."
    // B20  send on "send"
    SC.play(s, 4271, 4312, 276.19);
    SC.hold(s, 4312, 4330, 277.9);
    // B21  the run progressing (jump cuts through the real step counter)
    SC.play(s, 4330, 4400, 350.0); SC.play(s, 4400, 4470, 420.0); SC.play(s, 4470, 4535, 510.0);
};

// ---------- part 2: B22-B30 ----------
R2.part[2] = function (s) {
    // B22  first render, then Dr. Squatch vs Stone Face side by side on "closely it's followed the layout"
    SC.play(s, 4535, 4608, 556.3);
    SC.put(s, SC.T.rec, SC.solid("cream"), 4608, 4737, null);
    R2.card(s, SC.T.box, 620.0, 4608, 4737, 980);
    R2.card(s, SC.T.box, 570.0, 4614, 4737, 2860);
    // B23  rounded (Squatch) vs sharp (ours), A/B swap with a box on each card on its word
    SC.hold(s, 4737, 4840, 570.0);
    SC.hold(s, 4840, 4900, 640.0); SC.box(s, 4848, 4900, 760, 795, 1330, 1714, 1);
    SC.hold(s, 4900, 5016, 570.0); SC.box(s, 4914, 5016, 1786, 1210, 2160, 1903, 1);   // re-measured on the card (review 03:25:12)
    // B24  Squatch card zoomed: title, price, button one by one, then the whole white card
    SC.hold(s, 5016, 5115, 640.0);
    SC.box(s, 5020, 5076, 762, 1388, 995, 1436, 2); SC.box(s, 5034, 5076, 762, 1442, 1062, 1488, 2);
    SC.box(s, 5049, 5076, 764, 1634, 1324, 1712, 2); SC.box(s, 5081, 5115, 760, 795, 1330, 1714, 2);
    // B25  A-roll (pill in the overlay layer)
    // B26  snap of the Squatch card, then the pasted card prompt revealed line by line; send on "send"
    SC.hold(s, 5223, 5290, 640.0); SC.flash(s, 5237);
    SC.hold(s, 5290, 5625, 732.5);
    SC.cover(s, 5290, 5334, 5381, 40, 1889, 975, 1927);
    SC.cover(s, 5290, 5397, 5440, 40, 1925, 1069, 1961);
    SC.cover(s, 5290, 5446, 5500, 40, 1962, 1103, 1995);
    SC.cover(s, 5290, 5514, 5600, 40, 1996, 1103, 2028);
    SC.hl(s, 5426, 5625, 471, 612, 1942, 34, 6);            // "entirely white"
    SC.hl(s, 5500, 5625, 783, 1095, 1978, 34, 8);           // "everything is contained within"
    SC.hl(s, 5588, 5625, 630, 917, 2012, 34, 8);            // "as close to this as possible"
    SC.play(s, 5625, 5653, 735.25);
    // B27  Squatch Start Exploring snap, pasted prompt revealed, queued on "cue"
    SC.hold(s, 5653, 5790, 748.0); SC.flash(s, 5785);
    SC.hold(s, 5790, 6050, 770.6);
    SC.cover(s, 5790, 5891, 5971, 40, 1960, 1064, 1991);
    SC.cover(s, 5790, 5991, 6025, 40, 1993, 511, 2027);
    SC.hl(s, 5995, 6050, 48, 498, 2009, 34, 32);            // "rounded corners, spacing, and the buttons."
    SC.play(s, 6050, 6089, 771.1);
    SC.box(s, 6062, 6089, 36, 1814, 178, 1868, 1.8);       // "Queue (1/1)" header (text x 72-160, y 1830-1850)
    // B28  Publish (no publish-click / full-preview footage exists in the recording: C6)
    SC.hold(s, 6089, 6189, 792.0); SC.box(s, 6106, 6189, 3676, 9, 3817, 63, 1);
    // B29  fixes landed: white rounded cards, then the Start Exploring tiles
    SC.hold(s, 6293, 6450, 792.0); SC.box(s, 6411, 6450, 1786, 782, 3196, 1484, 1);
    SC.hold(s, 6450, 6554, 1007.2); SC.box(s, 6458, 6554, 1814, 890, 3170, 1530, 1);
    // B30  proportions: boxes on fonts / cards, pasted prompt revealed, queued, then the 5 references scrolled into view
    SC.hold(s, 6554, 6755, 860.0);
    SC.box(s, 6686, 6755, 1530, 415, 1870, 600, 1); SC.box(s, 6736, 6755, 1786, 1212, 3196, 1944, 1);
    SC.hold(s, 6755, 6905, 922.4);
    SC.cover(s, 6755, 6795, 6845, 40, 1929, 1075, 1961);
    SC.cover(s, 6755, 6845, 6905, 40, 1962, 1086, 1995);
    SC.mask(s, 6755, 6905, 36, 1996, 930, 2028);
    SC.hl(s, 6838, 6905, 592, 915, 1945, 34, 8);            // "fonts may be slightly too small,"
    SC.hl(s, 6876, 6905, 276, 545, 1978, 34, 6);            // "Make sure, at full preview,"
    SC.play(s, 6905, 6928, 922.0);
    SC.hold(s, 6928, 7100, 1014.4);
};

// ---------- part 3: B31-B37 ----------
R2.part[3] = function (s) {
    // B31  result
    SC.hold(s, 7100, 7246, 1295.0);
    // B32  Dr. Squatch Mystery Offer popup: box the tiles on "discount", the email field on "email" (his autofill email blurred)
    SC.play(s, 7246, 7400, R2.POP - SC.sec(7366 - 7246));
    SC.hold(s, 7400, 7530, 180.0); SC.box(s, 7427, 7530, 1680, 1196, 2172, 1380, 1);
    SC.hold(s, 7530, 7629, 190.0); SC.box(s, 7530, 7629, 1545, 1205, 2300, 1300, 1);
    SC.blur(s, 7530, 7629, 190.0, true, 1690, 1420, 2010, 1560);
    // B33  popup prompt: snap of the Squatch popup, then the real typing jump-cut to his reading (typos kept); send at the end
    SC.hold(s, 7629, 7700, 180.0); SC.flash(s, 7696);
    SC.hold(s, 7700, 7822, 1052.4);
    var t33 = [[7822, 7834, 1053.6], [7834, 7849, 1055.0], [7849, 7862, 1056.6], [7862, 7875, 1058.5], [7875, 7889, 1060.2],
               [7889, 7904, 1063.4], [7904, 7915, 1065.5], [7915, 7926, 1066.6], [7926, 7944, 1069.8], [7944, 7952, 1094.6],
               [7952, 7958, 1096.5], [7958, 8013, 1123.4], [8013, 8024, 1131.0], [8024, 8034, 1133.2], [8034, 8049, 1135.0],
               [8049, 8069, 1137.7]];            // one continuous take to the send (review 05:35:22: the 1 s jump at 8062 read as a glitch)
    for (var i = 0; i < t33.length; i++) SC.play(s, t33[i][0], t33[i][1], t33[i][2]);
    // B34  A-roll (overlay layer)
    // B35  the Stone Face popup fades in on "our own Stone Face version"
    SC.hold(s, 8296, 8360, 1295.0);
    SC.play(s, 8360, 8443, 1487.3);
    // B36  campaign images drop on "campaign images", pasted line on "include", typed tail, queued
    SC.hold(s, 8443, 8490, 1519.0);
    SC.play(s, 8490, 8600, 1519.7); SC.play(s, 8600, 8640, 1527.6); SC.play(s, 8640, 8662, 1540.0);
    SC.play(s, 8662, 8695, 1544.5); SC.play(s, 8695, 8703, 1547.6);
    // B37  populated hero lands on "Okay, cool"; the hero box on "images"
    SC.play(s, 8703, 8992, 1621.2); SC.box(s, 8846, 8992, 1200, 190, 3800, 1000, 1);
};

// ---------- part 4: B38-B44 ----------
R2.part[4] = function (s) {
    // B38  Squatch PDP snap, refs drop, pasted PDP prompt revealed; send on "send"
    SC.hold(s, 8992, 9097, 2215.0); SC.flash(s, 9097);
    SC.play(s, 9097, 9180, 1619.8);
    SC.hold(s, 9180, 9575, 1637.3);
    SC.cover(s, 9180, 9289, 9355, 40, 1929, 1041, 1961);
    SC.cover(s, 9180, 9449, 9548, 40, 1962, 1036, 1995);
    SC.cover(s, 9180, 9556, 9562, 36, 1996, 154, 2028);
    SC.hl(s, 9346, 9575, 577, 910, 1945, 34, 8);            // "the rounded corners on buttons."
    SC.hl(s, 9479, 9575, 127, 343, 1978, 34, 6);            // "the different variants"
    SC.hl(s, 9529, 9575, 748, 845, 1978, 34, 5);            // "the fonts,"
    SC.play(s, 9575, 9598, 1637.2);
    // B39  Dr. Squatch PDP tour: scent picker, reviews
    SC.play(s, 9598, 9790, 2211.0);
    SC.play(s, 9790, 9960, 2247.0); SC.box(s, 9887, 9946, 2025, 140, 2470, 1280, 1);   // off as his sentence ends (review 06:54:11), 5 f fade
    SC.play(s, 9960, 10104, 2263.0);                                         // reviews: zoom-in, no box (review 06:59:22, R2M.views)
    // B40  our PDP: gallery, buying panel, sections; then the Subscribe & Save question, click on "click"
    SC.hold(s, 10104, 10370, 2200.97);                                         // reveal frame, before the page scrolls
    SC.box(s, 10148, 10250, 1680, 225, 2455, 885, 1); SC.box(s, 10160, 10250, 2520, 240, 3295, 1290, 1);
    SC.box(s, 10174, 10250, 1160, 1380, 3830, 2140, 1);
    SC.hl(s, 10302, 10370, 105, 363, 1875, 34, 8);          // "Yes, turn it on with 15% off"
    SC.play(s, 10370, 10405, 2225.7);
    // B41  single product page (no picker), then the Starter Pack with the scent picker
    SC.hold(s, 10405, 10750, 2620.0);
    SC.play(s, 10750, 10917, 2671.0); SC.box(s, 10837, 10917, 2540, 610, 3000, 1925, 1);
    // B42  A-roll (overlay layer)
    // B43  sticky prompt: real typing jump-cut to his words; send on "send"
    SC.play(s, 11252, 11400, 2687.0);
    SC.hold(s, 11400, 11570, 2701.5);
    var t43 = [[11570, 11590, 2702.4], [11590, 11612, 2704.6], [11612, 11642, 2707.3], [11642, 11660, 2709.6],
               [11660, 11679, 2711.1], [11679, 11783, 2712.5]];
    for (var i = 0; i < t43.length; i++) SC.play(s, t43[i][0], t43[i][1], t43[i][2]);
    // B44  sticky result, then the real demo scroll
    SC.play(s, 11783, 11830, 2814.6); SC.play(s, 11830, 11957, 2828.1);
};

R2.POP = 179.2;   // Squatch popup starts fading in (measured: luma step at 179.2 s, settled 179.6 s)

// side-by-side card: still in a rounded card (radius ~40 px), slide up 40 px + fade on the house rhythm
R2.card = function (s, ti, src, f, endF, cx) {
    var c = SC.put(s, ti, SC.still(src), f, endF, null), k = 0.44, cy = 760;
    SC.fx(s, ti, c, "Rounded Crop");
    SC.set(c, "Rounded Crop", "Roundness", 40 / k / 1080 * 100);
    SC.set(c, "Motion", "Scale", k * 100);
    SC.keys(c, SC.prop(SC.comp(c, "Motion"), "Position"), [[f, [cx / SC.W, (cy + 40) / SC.H]], [f + 24, [cx / SC.W, cy / SC.H]]]);
    SC.keys(c, SC.prop(SC.comp(c, "Opacity"), "Opacity"), [[f, 0], [f + 10, 100]]);
    return c;
};

R2.run = function (part) {
    SC.assets();
    var s = SC.seqByName("Main");
    if (part == 0) return "part 0 (clear) is not allowed on Main";
    R2.part[part](s);
    var n = 0; for (var v = 1; v <= SC.LAST; v++) n += s.videoTracks[v].clips.numItems;
    return "part " + part + " ok, V2-V23 clips " + n;
};
