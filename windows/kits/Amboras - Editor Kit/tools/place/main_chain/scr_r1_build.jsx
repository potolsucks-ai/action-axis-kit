// scr_r1_build.jsx - Round 1 "Muse brief" (plan B01-B13), Main 00:00:55:01-00:02:11:14 (Main frames 1321-3158), built
// natively and directly on Main's own tracks (lane groups in SC.T), replacing the AE comp BD_R1_MuseBrief.
// Same source times, word frames, positions and views as AE/Scripts/bd_r1_build.jsx (now archived); A-roll pills,
// the Muse card and the Slack/Gmail chips stay motion graphics in AE (BD_R1_Overlays, top track).
// Sources: MuseTest.mp4 seconds (3560x2160, 30 fps): its 3200x1800 window is centred, so Motion Scale 120 fills 4K.
// Holds are exact-frame stills of that window conformed to 4K (PR/Assets/Stills/M_mmss_ff.png).
// Every position is a frame-space (4K, unzoomed) pixel; zooms come from R1.views via MP.bake.
// Usage: $.evalFile(scr_lib.jsx); $.evalFile(scr_main_place.jsx); $.evalFile(this); R1.run(); R1.bake()
var R1 = {};
R1.MS = 1.2;                                      // MuseTest scale to fill 4K
R1.HL = [236, 233, 34]; R1.INK = [28, 28, 28];    // #ECE922 highlighter, #1C1C1C ink (Muse's UI is dark)

// MuseTest play a..b from src seconds on track group vi (default the recording track)
R1.play = function (s, a, b, src, vi) {
    var c = SC.put(s, vi == null ? SC.T.rec : vi, R1.MU, a, b, src);
    SC.set(c, "Motion", "Scale", R1.MS * 100); c.name = "PLAY M " + src.toFixed(2);
    return c;
};
R1.hold = function (s, a, b, still, vi) { return SC.put(s, vi == null ? SC.T.rec : vi, SC.still(still), a, b, null); };
// media spec: { still: "M_0524_09" } or { seg: [segStartFrame, segSrcSeconds] } (a play segment, kept in sync)
R1.copy = function (s, vi, spec, a, b) {
    if (spec.still) return { c: R1.hold(s, a, b, spec.still, vi), w: SC.W, h: SC.H, sf: 1 };
    var d = SC.dims(R1.MU);
    return { c: R1.play(s, a, b, spec.seg[1] + SC.sec(a - spec.seg[0]), vi), w: d[0], h: d[1], sf: R1.MS };
};
// highlighter on the dark UI: a copy of the same frame, Tint (black -> yellow, white -> ink), cropped to the phrase
// and wiped left -> right from f over dur; stays on until endF, fading 8 f into it
R1.hl = function (s, spec, f, endF, x0, x1, yc, h, dur) {
    var k = R1.copy(s, SC.T.hl, spec, f, endF), c = k.c; c.name = "HL @" + f;
    var tn = SC.fx(s, 0, c, "Tint");
    SC.prop(tn, "Map Black To").setColorValue(255, R1.HL[0], R1.HL[1], R1.HL[2], 1);
    SC.prop(tn, "Map White To").setColorValue(255, R1.INK[0], R1.INK[1], R1.INK[2], 1);
    SC.prop(tn, "Amount to Tint").setValue(100, 1);
    SC.fx(s, 0, c, "Crop");
    var r = SC.pctSrc(x0 - 8, yc - h / 2, x1 + 8, yc + h / 2, k.w, k.h, k.sf); SC.crop(c, r);
    SC.keys(c, SC.prop(SC.comp(c, "Crop"), "Right"), [[f, 100 - r[0]], [f + dur, r[2]]]);
    if (endF - f > dur + 10) SC.keys(c, SC.prop(SC.comp(c, "Opacity"), "Opacity"), [[endF - 8, 100], [endF, 0]]);
    return c;
};
// privacy blur over a play segment: the same frames again, blurred, then cropped to the rect (SC.blurFx)
R1.blur = function (s, spec, a, b, x0, y0, x1, y1, name) {
    var k = R1.copy(s, SC.T.blur, spec, a, b), c = k.c; c.name = name || "BLUR private";
    SC.blurFx(s, c, SC.pctSrc(x0, y0, x1, y1, k.w, k.h, k.sf));
    return c;
};
// plays, plus the private blurs that fall inside each segment: blurs = [[a, b, x0, y0, x1, y1, name], ...]
R1.plays = function (s, list, blurs) {
    for (var i = 0; i < list.length; i++) {
        var a = list[i][0], b = list[i][1];
        R1.play(s, a, b, list[i][2]);
        for (var j = 0; j < blurs.length; j++) {
            var u = Math.max(a, blurs[j][0]), v = Math.min(b, blurs[j][1]);
            if (u < v) R1.blur(s, { seg: [a, list[i][2]] }, u, v, blurs[j][2], blurs[j][3], blurs[j][4], blurs[j][5], blurs[j][6]);
        }
    }
};

// the inbox reply sits above the brief on the M_0524_09 still: out of frame at the B03/B08 zoom, blurred anyway
R1.inbox = function (s, a, b) { return R1.blur(s, { still: "M_0524_09" }, a, b, 1150, 0, 2040, 340, "BLUR inbox"); };

R1.build = function (s) {
    var FROST = function (a, b) { return [a, b, 3290, 0, SC.W, SC.H, "FROST activity panel"]; };   // private task history, only seen when wide
    // private inbox content above the brief (PDF: hide private inbox results)
    var INBOX = function (a, b) { return [a, b, 1150, 0, 2040, 340, "BLUR inbox"]; };

    // B01-B02  typing the brief prompt (jump cuts keep the text behind his words), send on "send" 1564;
    // his Instagram handle in Muse's earlier reply is blurred while on screen
    R1.plays(s, [[1321, 1389, 197.4], [1389, 1452, 202.2], [1452, 1469, 217.7], [1469, 1483, 235.7],
                 [1483, 1514, 239.9], [1514, 1531, 246.8], [1531, 1559, 249.7], [1559, 1578, 255.22]],
             [[1321, 1469, 1420, 1140, 1625, 1192], [1469, 1559, 1420, 1118, 1625, 1170], [1559, 1578, 1420, 860, 1625, 1136],
              FROST(1321, 1354), FROST(1566, 1578)]);

    // B03-B04  the brief: hold M 05:24.3, products then prices highlighted on their words
    R1.hold(s, 1578, 1871, "M_0524_09");
    R1.inbox(s, 1578, 1871);
    var hl2 = [[1355, 1604, 828, 1613, 7], [1355, 1578, 1018, 1621, 7], [1355, 1591, 1203, 1634, 8], [1355, 1604, 1392, 1663, 8],
               [1316, 1526, 1581, 1683, 8], [1648, 1674, 828, 1765, 4], [1620, 1646, 1018, 1767, 4], [1631, 1657, 1205, 1769, 4],
               [1651, 1691, 1392, 1800, 4], [1565, 1735, 1581, 1804, 6], [1486, 1774, 1676, 1829, 10]];
    for (var i = 0; i < hl2.length; i++) R1.hl(s, { still: "M_0524_09" }, hl2[i][3], 1871, hl2[i][0], hl2[i][1], hl2[i][2], 40, hl2[i][4]);

    // B05  name + colour prompt, send on "send" 1997
    R1.plays(s, [[1871, 1924, 350.8], [1924, 1952, 353.3], [1952, 1964, 365.6], [1964, 1985, 368.4], [1985, 2016, 371.466]],
             [FROST(1871, 1895), FROST(2004, 2016), INBOX(1871, 2016)]);

    // B06  STONEFACE reply (plays until it settles, then holds M 06:46.7); colour rows, then "headings"
    R1.play(s, 2016, 2057, 405.0);
    R1.hold(s, 2057, 2187, "M_0646_21");
    SC.box(s, 2062, 2088, 1168, 727, 1450, 769, 1.55);                            // "Stone Face"
    var rows = [[1230, 2088], [1261, 2094], [1293, 2100], [1325, 2109], [1358, 2115]];  // ink bone orange green gray
    for (i = 0; i < rows.length; i++) R1.hl(s, { still: "M_0646_21" }, rows[i][1], 2187, 1205, 1905, rows[i][0], 32, 5);
    SC.box(s, 2150, 2187, 1168, 1772, 2012, 1884, 1.55);                          // "headings" (typography line)

    // B07  A-roll (card + pills: BD_R1_Overlays)
    // B08  "Muse has given us a brand brief" (same hold, slow push)
    R1.hold(s, 2417, 2472, "M_0524_09");
    R1.inbox(s, 2417, 2472);

    // B09  Slack / Gmail: the real email-draft exchange, reply lands on "send it for you"
    R1.play(s, 2472, 2549, 405.6); R1.play(s, 2549, 2601, 440.0); R1.play(s, 2601, 2663, 454.05);
    R1.hl(s, { seg: [2601, 454.05] }, 2643, 2663, 1518, 1735, 1963, 40, 8);

    // B10-B11  A-roll (pills: BD_R1_Overlays)
    // B12  the three reminder cards
    R1.play(s, 3017, 3090, 541.0);
    SC.box(s, 3058, 3090, 1165, 1200, 1700, 1990, 1.6);
    // B13  A-roll (pill: BD_R1_Overlays)
};

// zooms (same framing as the AE rig): every prompt / brief / reply is zoomed, eased ("s") or held ("h");
// push-ins 24 f S-curve, zoom-outs 12 f, as in the Dots reference
R1.views = function () {
    var Z = MP.Z1, P = [1704, 1560, 1.8], MB = [1600, 1180, 1.45], EM = [1600, 1485, 1.6], EM2 = [1600, 1485, 1.63];
    return [[1321, Z, "h"], [1330, Z, "s"], [1354, P, "h"], [1565, P, "s"], [1577, Z, "h"],
            [1578, MB, "h"], [1586, MB, "s"], [1610, [1600, 1250, 1.9], "h"],
            [1871, Z, "s"], [1895, P, "h"], [2004, P, "s"], [2015, Z, "h"],
            [2016, [1600, 1050, 1.55], "h"], [2122, [1600, 1050, 1.55], "s"], [2146, [1600, 1463, 1.55], "h"], [2187, Z, "h"],
            [2417, MB, "s"], [2471, [1600, 1180, 1.5], "h"],
            [2472, EM, "s"], [2548, EM2, "h"], [2549, EM, "s"], [2600, EM2, "h"], [2601, EM, "s"], [2662, EM2, "h"], [2663, Z, "h"],
            [3017, [1600, 1463, 1.55], "s"], [3041, [1600, 1480, 1.6], "h"], [3090, Z, "h"]];
};

R1.run = function () {
    SC.assets();
    R1.MU = SC.imp(SC.ROOT + "Screen Recording/MuseTest.mp4", SC.rec);
    var s = SC.seqByName("Main");
    R1.build(s);
    var n = 0;
    for (var v = 1; v <= SC.LAST; v++) { var tr = s.videoTracks[v]; for (var k = 0; k < tr.clips.numItems; k++) if (SC.fr(tr.clips[k].start) >= 1321 && SC.fr(tr.clips[k].start) < 3158) n++; }
    return "R1 built, clips " + n;
};
R1.bake = function () { return MP.bake(R1.views(), 1, SC.LAST, 1321, 3158); };
R1.unbake = function () { return MP.unbake(R1.views(), 1, SC.LAST, 1321, 3158); };
