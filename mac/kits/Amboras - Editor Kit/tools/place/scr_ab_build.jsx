// scr_ab_build.jsx - Phase 6: the OpenAI Dots A/B test section (Main 8:48-10:26) rebuilt on the client's new recording
// `Screen Recording/drsquatchdotsabtest.mp4` (silent, 30 fps), in the Amboras 1 final standard:
//  - privacy = Mosaic (Num. Tiles 96) on a duplicate of the screen clip, cropped to the private item (no blur, no frost)
//  - red box #DA0000, 10 px at 4K, 22 px padding, rounded, draws on left -> right in 6 f, fades out over 7 f,
//    ~13 f after a zoom settles
//  - yellow #F0DD1B highlighter on the dark chat = the Amboras 1 "HL" recipe (copy of the screen, Invert -> Tint
//    white to #F0DD1B -> Levels), Crop Right wipe at reading pace, kept until the cut, 6 f fade
//  - zooms medium and subtle: 112 % on full pages, 140 % on the chat, 24 f moves, hard-cut out
//  - prompts appear word by word as he says them (covers in the input colour), the real send plays on the last word
// Same spans as Round 3 (gaze rule kept), plus 13951-14189 where he looks at the laptop while dictating the build prompt.
// Your trimmed V27 overlays (12965-13018 Dots chip, 13599-13911 pills) and the cross dissolve at 13009 are not touched.
// Needs scr_lib.jsx, scr_main_place.jsx, scr_r3_build.jsx (R3.pip). Usage: AB.run(); AB.bake()
var AB = {};
AB.FILE = "Screen Recording/drsquatchdotsabtest.mp4";
AB.RED = [218, 0, 0]; AB.STROKE = 10; AB.PAD = 22;
AB.Z1 = [1920, 1080, 1];
AB.CHAT = [1960, 1389, 1.4];          // dots chat column + input, left of the PiP
AB.DASH = [1920, 1080, 1];             // dashboard stays full frame (box on the menu item)
AB.STICKY_TOP = [1920, 1196, 1.12];    // variant 1 page-top + after-scroll halves
AB.STICKY_BAR = [2650, 1440, 1.4];     // the sticky add-to-cart bar, clear of the PiP
AB.BUYBOX = [1500, 720, 1.4];          // benefits table beside the buy button
AB.SHIP = [1500, 1100, 1.4];           // area under Add to Cart

AB.assets = function () {
    SC.assets();
    AB.D = SC.imp(SC.ROOT + AB.FILE, SC.rec);
};
AB.play = function (s, a, b, src) { var c = SC.put(s, SC.T.rec, AB.D, a, b, src); c.name = "AB PLAY " + src.toFixed(2); return c; };
AB.hold = function (s, a, b, still) { var c = SC.put(s, SC.T.rec, SC.still(still), a, b, null); c.name = "AB HOLD " + still; return c; };

// eased keys on a property: [[f, v], ...] with Bezier (3)
AB.ease = function (clip, prop, keys) { SC.keys(clip, prop, keys, 3); };

// Amboras 1 red box: white solid -> Rounded Crop -> Stroke (hide source) -> Crop (draw-on wipe); z = zoom it sits under
AB.box = function (s, f, endF, x0, y0, x1, y1, z) {
    var p = AB.PAD / z; x0 -= p; y0 -= p; x1 += p; y1 += p;
    var w = x1 - x0, h = y1 - y0, c = SC.put(s, SC.T.box, SC.solid("white"), f, endF, null); c.name = "BOX A1 @" + f;
    SC.fx(s, 0, c, "Rounded Crop"); SC.fx(s, 0, c, "Stroke");
    SC.set(c, "Rounded Crop", "Left", (SC.W - w) / 2 / 38.4); SC.set(c, "Rounded Crop", "Right", (SC.W - w) / 2 / 38.4);
    SC.set(c, "Rounded Crop", "Top", (SC.H - h) / 2 / 21.6); SC.set(c, "Rounded Crop", "Bottom", (SC.H - h) / 2 / 21.6);
    SC.set(c, "Rounded Crop", "Roundness", Math.min(100, 16 / z / (Math.min(w, h) / 2) * 100));
    SC.set(c, "Motion", "Position", [(x0 + x1) / 2 / SC.W, (y0 + y1) / 2 / SC.H]);
    var st = SC.comp(c, "Stroke");
    st.properties[8].setValue(AB.STROKE / z, 1);
    st.properties[11].setColorValue(255, AB.RED[0], AB.RED[1], AB.RED[2], 1);
    st.properties[18].setValue(true, 1);
    SC.fx(s, 0, c, "Crop");
    // Crop works on the solid before Motion moves it, where the box sits centred on the frame
    var sw = AB.STROKE / z + 2, l = ((SC.W - w) / 2 - sw) / 38.4, r = l;
    AB.ease(c, SC.prop(SC.comp(c, "Crop"), "Right"), [[f, 100 - l], [f + 6, Math.max(0, r)]]);
    SC.keys(c, SC.prop(SC.comp(c, "Opacity"), "Opacity"), [[endF - 7, 100], [endF, 0]], 3);
    return c;
};

// Amboras 1 privacy: duplicate of the screen media, Mosaic 96 tiles, cropped to the region
AB.MOSAIC = "Mosaic";
AB.pixFx = function (s, c, r) {
    var m = SC.fx(s, 0, c, AB.MOSAIC);
    AB.setByName(m, ["Num. Tiles", "Number of Tiles", "Horizontal Blocks"], 96);
    AB.setByName(m, ["Tile Height"], 80);
    AB.setByName(m, ["Tile Roundness"], 20);
    SC.fx(s, 0, c, "Crop"); SC.crop(c, r);
};
AB.setByName = function (comp, names, v) {
    for (var i = 0; i < comp.properties.numItems; i++) for (var k = 0; k < names.length; k++)
        if (comp.properties[i].displayName == names[k]) { comp.properties[i].setValue(v, 1); return true; }
    return false;
};
AB.pix = function (s, a, b, src, still, x0, y0, x1, y1) {
    var c = still ? SC.put(s, SC.T.blur, SC.still(still), a, b, null) : SC.put(s, SC.T.blur, AB.D, a, b, src);
    c.name = "PIXELATE private";
    AB.pixFx(s, c, SC.pct(x0, y0, x1, y1));
    return c;
};

// Amboras 1 "HL": copy of the held still, Crop -> Invert -> Tint (white -> #F0DD1B) -> Levels, wiped left -> right
AB.hl = function (s, f0, f1, endF, still, x0, y0, x1, y1) {
    var c = SC.put(s, SC.T.hl, SC.still(still), f0, endF, null); c.name = "HL @" + f0;
    SC.fx(s, 0, c, "Crop"); var r = SC.pct(x0 - 10, y0 - 6, x1 + 10, y1 + 6); SC.crop(c, r);
    SC.fx(s, 0, c, "Invert");
    var t = SC.fx(s, 0, c, "Tint");
    SC.prop(t, "Map Black To").setColorValue(255, 0, 0, 0, 1);
    SC.prop(t, "Map White To").setColorValue(255, 240, 221, 27, 1);              // #F0DD1B
    var lv = SC.fx(s, 0, c, "Levels");
    AB.setByName(lv, ["(RGB) White Input Level"], 209);
    AB.ease(c, SC.prop(SC.comp(c, "Crop"), "Right"), [[f0, 100 - r[0]], [Math.max(f1, f0 + 6), r[2]]]);
    SC.keys(c, SC.prop(SC.comp(c, "Opacity"), "Opacity"), [[endF - 6, 100], [endF, 0]], 3);
    return c;
};

// word-by-word reveal of one prompt line: a cover in the input colour whose Crop Left steps to each word's right edge
// on the frame he says it (hold keys); words = [[mainFrame, rightEdgeX], ...]
AB.type = function (s, a, b, x0, y0, x1, y1, words, col) {
    var c = SC.put(s, SC.T.cover, SC.solid(col || "363636"), a, b, null); c.name = "TYPE @" + words[0][0];
    SC.fx(s, 0, c, "Crop"); var r = SC.pct(x0, y0, x1, y1); SC.crop(c, r);
    var ks = [[a, r[0]]];
    for (var i = 0; i < words.length; i++) ks.push([words[i][0], Math.min(100 - r[2], (words[i][1] + 2) / 38.4)]);
    ks.push([words[words.length - 1][0] + 1, 100 - r[2]]);
    SC.keys(c, SC.prop(SC.comp(c, "Crop"), "Left"), ks, 4);
    return c;
};
// static patch (pointer clean-up) in a flat UI colour
AB.patch = function (s, a, b, x0, y0, x1, y1, col) {
    var c = SC.put(s, SC.T.cover, SC.solid(col), a, b, null); c.name = "PATCH pointer";
    SC.fx(s, 0, c, "Crop"); SC.crop(c, SC.pct(x0, y0, x1, y1)); return c;
};

// words of each dictated prompt: [Main frame spoken, right edge x in the still]
AB.P1L1 = [[13264, 1425], [13275, 1491], [13290, 1592], [13306, 1636], [13309, 1700], [13317, 1738], [13323, 1777], [13333, 1826],
           [13338, 1837], [13343, 1898], [13348, 1920], [13351, 1950], [13354, 2010], [13366, 2041], [13373, 2085], [13376, 2181],
           [13383, 2250], [13392, 2316], [13396, 2349], [13400, 2396], [13402, 2459], [13408, 2470], [13413, 2534]];
AB.P1L2 = [[13418, 1392], [13425, 1444], [13430, 1518], [13434, 1619], [13448, 1656], [13456, 1810]];
AB.P2 = [[13470, 1445], [13475, 1470], [13480, 1512], [13488, 1550], [13498, 1589], [13510, 1687], [13516, 1760], [13523, 1816], [13530, 1922]];
AB.P3L1 = [[13955, 1404], [13961, 1481], [13968, 1528], [13970, 1574], [13974, 1655], [13982, 1715], [13990, 1783], [13996, 1880],
           [14006, 1948], [14014, 1991], [14018, 2034], [14023, 2118], [14031, 2204], [14041, 2280], [14054, 2399], [14064, 2412],
           [14069, 2471], [14072, 2518], [14074, 2551]];
AB.P3L2 = [[14077, 1405], [14081, 1446], [14083, 1589], [14094, 1618], [14101, 1661], [14103, 1756], [14110, 1802], [14114, 1880],
           [14123, 1914], [14126, 1926], [14129, 1972], [14132, 2041], [14140, 2107], [14148, 2153], [14153, 2222], [14157, 2274],
           [14160, 2360], [14165, 2423], [14167, 2455], [14171, 2520]];

// clips of the Round 3 build in these spans that the new build replaces: disabled, not removed
AB.retire = function (s) {
    var out = [], spans = [[12691, 12806], [13197, 13911], [14338, 15017]];
    for (var v = 2; v <= SC.LAST; v++) {
        var tr = s.videoTracks[v];
        for (var k = 0; k < tr.clips.numItems; k++) {
            var c = tr.clips[k], cs = SC.fr(c.start);
            for (var i = 0; i < spans.length; i++) if (cs >= spans[i][0] && cs < spans[i][1] && !c.disabled && c.name.indexOf("AB ") != 0) {
                c.disabled = true; out.push("V" + (v + 1) + " " + c.name + "@" + cs);
            }
        }
    }
    return out;
};

AB.build = function (s) {
    // B49 dashboard: the real Amboras home, click on A/B Testing on "head to the A-B testing section"
    AB.hold(s, 12691, 12720, "D_0017_00");
    AB.play(s, 12720, 12806, 17.0);
    AB.pix(s, 12691, 12720, null, "D_0017_00", 470, 1965, 760, 2045);            // account e-mail + hover URL
    AB.pix(s, 12720, 12806, 17.0, null, 430, 1965, 830, 2045);
    AB.box(s, 12771, 12806, 458, 1185, 642, 1226, 1);                            // A/B Testing

    // B51 empty chat -> prompt 1 typed word by word -> real send
    AB.hold(s, 13197, 13250, "D_0150_15");
    AB.hold(s, 13250, 13459, "D_0151_06");
    AB.type(s, 13250, 13459, 1336, 1864, 2545, 1898, AB.P1L1);
    AB.type(s, 13250, 13459, 1330, 1900, 1815, 1932, AB.P1L2);
    AB.patch(s, 13250, 13459, 1500, 1938, 1590, 2004, "363636");
    AB.patch(s, 13250, 13459, 1500, 2006, 1590, 2040, "171717");
    AB.play(s, 13459, 13466, 112.75);
    // prompt 2 "This is for my Dr. Squatch Stone Face brand." -> send on "brand" -> reply on "suggested"
    AB.hold(s, 13466, 13533, "D_0157_15");
    AB.type(s, 13466, 13533, 1372, 1948, 1930, 1986, AB.P2);
    AB.play(s, 13533, 13545, 117.55);
    AB.hold(s, 13545, 13911, "D_0220_00");                                       // reply lands on "suggested" (the
                                                                                 // recording's own arrival pops the dock)
    AB.patch(s, 13545, 13911, 1236, 1678, 1312, 1774, "171717");                 // pointer beside the reply
    // the three suggestions, highlighted as he reads each one (kept on until the cut)
    AB.hl(s, 13583, 13669, 13911, "D_0220_00", 1356, 1674, 2082, 1702);
    AB.hl(s, 13683, 13767, 13911, "D_0220_00", 1356, 1708, 2406, 1736);
    AB.hl(s, 13772, 13784, 13911, "D_0220_00", 1395, 1741, 1635, 1769);
    AB.hl(s, 13804, 13866, 13911, "D_0220_00", 1356, 1775, 2383, 1803);

    // B53 (new screen span, he looks at the laptop): build prompt typed word by word, real send on "go"
    AB.hold(s, 13951, 14176, "D_0245_14");
    AB.type(s, 13951, 14176, 1336, 1858, 2560, 1900, AB.P3L1);
    AB.type(s, 13951, 14176, 1336, 1900, 2530, 1932, AB.P3L2);
    AB.patch(s, 13951, 14176, 1660, 1938, 1740, 2004, "363636");
    AB.patch(s, 13951, 14176, 1660, 2006, 1740, 2045, "171717");
    AB.play(s, 14176, 14189, 165.9);

    // B54 the three variants dots sent back (its screenshots opened full size)
    AB.hold(s, 14338, 14537, "D_0903_00");
    AB.box(s, 14476, 14537, 1830, 1866, 3220, 1942, AB.STICKY_BAR[2]);           // sticky add-to-cart bar
    AB.hold(s, 14537, 14786, "D_0935_00");
    AB.box(s, 14580, 14700, 1242, 476, 1770, 632, AB.BUYBOX[2]);                 // benefits table
    AB.hold(s, 14786, 14949, "D_0931_06");
    AB.box(s, 14894, 14949, 1242, 1024, 1770, 1166, AB.SHIP[2]);                 // delivery & returns block under Add to Cart
    AB.hold(s, 14949, 15017, "D_0935_00");
    AB.box(s, 14969, 15017, 1242, 1008, 1770, 1072, AB.SHIP[2]);                 // the other variant: just the delivery line
};

AB.views = function () {
    var Z = AB.Z1;
    return [[12691, Z, "h"], [12806, Z, "h"],
            [13197, Z, "s"], [13221, AB.CHAT, "h"], [13911, Z, "h"],
            [13951, Z, "s"], [13975, AB.CHAT, "h"], [14189, Z, "h"],
            [14338, AB.STICKY_TOP, "h"], [14427, AB.STICKY_TOP, "s"], [14451, AB.STICKY_BAR, "h"],
            [14537, Z, "s"], [14561, AB.BUYBOX, "h"],
            [14786, Z, "s"], [14810, AB.SHIP, "h"], [14949, AB.SHIP, "h"], [15017, Z, "h"]];
};
AB.SCREEN_NEW = [[13951, 14189]];

AB.run = function () {
    AB.assets();
    var s = SC.seqByName("Main"), out = [];
    out.push("retired: " + AB.retire(s).join(", "));
    AB.build(s);
    out.push(R3.pip(s, AB.SCREEN_NEW));
    return out.join(" | ");
};
// first-pass fix: boxes re-made with the corrected draw-on crop, the 13533-13911 chat pieces re-laid (no dock), sticky
// zoom re-aimed. Only clips this script made are removed; everything is then re-baked (already-keyed clips are skipped).
AB.fix1 = function () {
    AB.assets();
    var s = SC.seqByName("Main"), n = 0;
    for (var v = 1; v <= SC.LAST; v++) {
        var tr = s.videoTracks[v];
        for (var k = tr.clips.numItems - 1; k >= 0; k--) {
            var c = tr.clips[k], cs = SC.fr(c.start), nm = c.name;
            var mine = nm.indexOf("BOX A1 @") == 0 || (cs >= 13533 && cs < 13911 && (nm == "AB PLAY 117.55" || nm == "AB PLAY 128.00" || nm == "AB HOLD D_0220_00"))
                       || (cs >= 14338 && cs < 14537 && nm == "AB HOLD D_0903_00");
            if (mine && cs >= 12691 && cs < 15017) { c.remove(false, false); n++; }
        }
    }
    AB.play(s, 13533, 13545, 117.55);
    AB.hold(s, 13545, 13911, "D_0220_00");
    AB.patch(s, 13545, 13911, 1236, 1678, 1312, 1774, "171717");
    AB.hold(s, 14338, 14537, "D_0903_00");
    AB.box(s, 12771, 12806, 458, 1185, 642, 1226, 1);
    AB.box(s, 14476, 14537, 1830, 1866, 3220, 1942, AB.STICKY_BAR[2]);
    AB.box(s, 14580, 14700, 1242, 476, 1770, 632, AB.BUYBOX[2]);
    AB.box(s, 14894, 14949, 1242, 1024, 1770, 1166, AB.SHIP[2]);
    AB.box(s, 14969, 15017, 1242, 1008, 1770, 1072, AB.SHIP[2]);
    return "removed " + n + " | " + AB.bake();
};
AB.bake = function () { return MP.bake(AB.views(), 1, SC.LAST, 12691, 15017); };
