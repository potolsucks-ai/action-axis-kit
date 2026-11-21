// scr_notes4.jsx - Phase 8 review notes (body zooms). Needs scr_lib, scr_main_place, scr_r1_build, scr_r2_main,
// scr_r3_build, scr_ab_build, scr_notes2, scr_notes3. Usage: N4.<fix>()
var N4 = {};

// 00:02:30:04 "as it punches in, the left side is getting clipped ... maintain safe margins" and 00:03:02:23 "the zoom
// isn't working. Center the anchor point first and then zoom out from the middle so it scales evenly". Cause: N3.viewAt
// eased the view centre and the zoom separately, so mid-move the visible window slid past its target (at 3606 the chat's
// left edge was off screen although both end framings contain it). Now the visible rectangle itself is eased (left/top
// edge and width on the same curve): one fixed point, the frame scales evenly, every edge moves one way only, so
// nothing that is in both end framings ever leaves the frame.
N4.viewAt = function (views, f) {
    var k = -1;
    for (var i = 0; i < views.length; i++) if (views[i][0] <= f) k = i;
    if (k < 0) return [1920, 1080, 1, "h"];
    var v = views[k][1], m = views[k][2];
    if (m == "h" || k == views.length - 1) return [v[0], v[1], v[2], "h"];
    var w = views[k + 1][1], t = (f - views[k][0]) / (views[k + 1][0] - views[k][0]);
    var e = m == "e" ? N3.house(t) : m == "s" ? t * t * (3 - 2 * t) : t;
    var wa = SC.W / v[2], wb = SC.W / w[2], ha = SC.H / v[2], hb = SC.H / w[2];
    var la = v[0] - wa / 2, lb = w[0] - wb / 2, ta = v[1] - ha / 2, tb = w[1] - hb / 2;
    var wd = wa + (wb - wa) * e, l = la + (lb - la) * e, tp = ta + (tb - ta) * e, hd = hb + (ha - hb) * (1 - e);
    return [l + wd / 2, tp + hd / 2, SC.W / wd, m];
};
N4.OLD = N3.viewAt;
// unbake with the interpolation the clip was baked with, then bake with the new one
N4.rebake = function (oldViews, newViews, a, b) {
    N3.viewAt = N4.OLD;
    var u = N3.unbake(oldViews, a, b);
    N3.viewAt = N4.viewAt;
    var r = N3.bake(newViews, a, b);
    N3.viewAt = N4.OLD;
    return u + " | " + r;
};

// 00:01:17:12 "start zooming out from here until it's fully zoomed out. Then at 00:01:19:15 do a gentle zoom-in toward
// the chatbox since he starts chatting right there". After the highlights the brief framing (READ2) now holds, eases out
// to full frame 1860-1884 (the recording takes over at 1871 on the same framing, mid-move), holds full, then a gentle
// 1.25x push onto the message box 1911-1945 while he types, and eases out as before (1990-2015).
// 00:01:41:19 "do not need zoom in, stay zoomed out": 2417-2472 stays full frame (no bake).
// At full frame the recording shows the private activity panel (x 3290+), so it is pixelated 1871-1945 like the still.
N4.CHATBOX = [1700, 1300, 1.25];
N4.museViews = function () {
    var Z = MP.Z1, M = N3.MUSE;
    return [[1578, Z, "h"], [1590, Z, "e"], [1622, M.READ, "c"], [1836, M.READ2, "h"], [1860, M.READ2, "e"], [1884, Z, "h"],
            [1911, Z, "e"], [1945, N4.CHATBOX, "h"], [1990, N4.CHATBOX, "e"], [2015, Z, "h"]];
};
N4.muse = function (step) {
    AB.assets();
    var s = SC.seqByName("Main"), V = N3.museViews(), out = [];
    if (step == 1) {
        N3.viewAt = N4.OLD;
        out.push(N3.unbake(V.still, 1578, 1871));
        out.push(N3.unbake(V.rec, 1871, 2016));
        out.push(N3.unbake(V.again, 2417, 2472));
        var p = AB.pix(s, 1871, 1945, null, "M_0524_09", 3290, 0, SC.W, SC.H); p.name = "PIXELATE activity panel";
        out.push("pix 1871-1945");
    } else {
        N3.viewAt = N4.viewAt;
        out.push(N3.bake(N4.museViews(), 1578, 2016));
        N3.viewAt = N4.OLD;
    }
    return out.join(" | ");
};

// 2:30 and 3:02: same R2 view table, re-baked with the even-scaling interpolation (parts a and b of N3.r2).
N4.r2 = function (part) {
    var R = { a: [3214, 3752], b: [4390, 4535] }[part];
    return N4.rebake(N3.r2Views(), N3.r2Views(), R[0], R[1]);
};

// 00:10:03:03 "after the zoom in background is visible". On the D_0902 still (base = image pixels) the Quick Look window
// is x <= 3535, y 572-1950 (title bar 572-684), and the sticky bar is flush with its bottom edge (1815-1944). STICKY_TOP
// (1.12x) and STICKY_BAR (1.4x) both reached past the window, so the desktop showed right and below. Now one framing,
// 1.72x, inside the window content (no title bar, no desktop): x 1293-3527, y 688-1944. The red box around the sticky bar
// ran past the window's bottom edge; it now hugs the bar itself (Rounded Crop re-centres on Motion Position, so: crop
// 48.38 % top and bottom, Position y 0.9667 on its keys = screen y 2028-2148). The PiP flips bottom-left on the A-roll cut at 14466 (to 14525) so Add to Cart stays clear.
N4.QL = [2410, 1316, 1.72];
N4.qlViews = function () { return [[14338, AB.Z1, "s"], [14362, N4.QL, "h"], [14537, AB.Z1, "h"]]; };
N4.qlViews1 = function () {
    return [[14338, AB.Z1, "s"], [14362, [2340, 1252, 1.6], "h"], [14427, [2340, 1252, 1.6], "s"], [14451, [2340, 1268, 1.6], "h"], [14537, AB.Z1, "h"]];
};
N4.quickLook = function () {
    var s = SC.seqByName("Main"), out = [];
    N3.viewAt = N4.viewAt;
    out.push(N3.unbake(N4.qlViews1(), 14338, 14537));
    out.push(N3.bake(N4.qlViews(), 14338, 14537));
    N3.viewAt = N4.OLD;
    var bx = SC.clipAt(s.videoTracks[18], 14476);
    var rc = SC.comp(bx, "Rounded Crop");
    SC.prop(rc, "Top").setValue(48.38, 1); SC.prop(rc, "Bottom").setValue(48.38, 1);
    var bp = SC.prop(SC.comp(bx, "Motion"), "Position"), bk = bp.getKeys();
    for (var i = 0; i < bk.length; i++) { var bv = bp.getValueAtKey(bk[i]); bp.setValueAtKey(bk[i], [bv[0], 0.9667], 1); }
    out.push("box fitted " + bx.name);
    var pip = SC.clipAt(s.videoTracks[23], 14466);
    SC.set(pip, "Motion", "Position", [434 / SC.W, 1682 / SC.H]);
    out.push("PiP left " + SC.fr(pip.start) + "-" + SC.fr(pip.end));
    return out.join(" | ");
};

// 00:03:18:13 "when he says 'if you look at the product cards the 2 pages...', show both product cards side by side".
// From "look" (4747) to the Dr. Squatch page cut (4840): the cream board (V17) with the real Dr. Squatch card (B_1040_00,
// the card the 4848 spotlight frames, rounded) left and our Stone Face card (B_0930_00, the 4914 one, sharp) right, each
// cropped to the card only and blown up to the same 1400 px height, so the corner difference reads at a glance. Same
// motion as the 3:13 cards: slide-up 40 px over 24 f on the house curve + 10 f fade, 2.5 % drift, soft drop shadow.
N4.cards = function () {
    SC.assets();
    var s = SC.seqByName("Main"), out = [], a = 4747, b = 4840;      // board from "look"; the page stays full 4737-4747
    var bg = SC.put(s, 16, SC.solid("cream"), a, b, null); bg.name = "CARDS BG cream";
    // card rects in still pixels (first card of each "What's hot" row: Bar Soap 6-Pack / Blackout Bar Soap), target x
    var L = [[17, "B_1040_00", 4747, [756, 795, 1329, 1713], 1350], [18, "B_0930_00", 4753, [1794, 1218, 2154, 1890], 2560]];
    for (var i = 0; i < L.length; i++) {
        var d = L[i], c = SC.put(s, d[0], SC.still(d[1]), d[2], b, null), r = d[3];
        c.name = "CARD " + d[1] + " @" + d[2];
        SC.fx(s, d[0], c, "Crop"); SC.crop(c, SC.pct(r[0], r[1], r[2], r[3]));
        var k = 1400 / (r[3] - r[1]) * 100, z = k / 100;
        var mo = SC.comp(c, "Motion"), ps = SC.prop(mo, "Position"), sc = SC.prop(mo, "Scale"), op = SC.prop(SC.comp(c, "Opacity"), "Opacity");
        var pc = [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];               // card centre -> target (anchor = frame centre)
        var p1 = [(d[4] - (pc[0] - SC.W / 2) * z) / SC.W, (SC.H / 2 - (pc[1] - SC.H / 2) * z) / SC.H], p0 = [p1[0], p1[1] + 40 / SC.H];
        N3.dense(c, ps, d[2], d[2] + 24, p0, p1, "e");
        N3.dense(c, op, d[2], d[2] + 10, 0, 100, "e");
        N3.dense(c, sc, d[2], b, k, k * 1.025, "e", 3);
        var sh = SC.fx(s, d[0], c, "Drop Shadow");
        var set = function (n, v) { for (var q = 0; q < sh.properties.numItems; q++) if (sh.properties[q].displayName == n) { sh.properties[q].setValue(v, 1); return 1; } return 0; };
        set("Opacity", 20); set("Direction", 180); set("Distance", 30 / (k / 100)); set("Softness", 110 / (k / 100));
        out.push(c.name + " " + d[2] + "-" + b + " scale " + k.toFixed(1));
    }
    return out.join(" | ");
};

// (00:09:57:01-00:09:58:20) "sound dB down here, please adjust with the other". His mic level drops on "and I can check
// the sticky add to cart. You can see on the right" (speech-active RMS on the Shure track: -30 dB for 14320-14389 vs
// -21 dB before and -24 / -23 dB after). The A1 clip 14277-14389 gets +8.5 dB from 14322 (4 f ramp from 0 dB at 14318);
// the next clip 14389-14466 gets +2 dB flat. Clip volume keys only; the A-Roll nest is not touched.
N4.db = function (d) { return Math.pow(10, (d - 15) / 20); };            // Premiere Volume Level: 0 dB = 0.1778
N4.audio = function () {
    var s = SC.seqByName("Main"), A1 = s.audioTracks[0], out = [];
    var key = function (c, pr, f, d) { var t = new Time(); t.ticks = String(Number(c.inPoint.ticks) - Number(c.start.ticks) + Math.round(f * SC.TPF)); pr.addKey(t); pr.setValueAtKey(t, N4.db(d), 1); };
    var c1 = SC.clipAt(A1, 14277), l1 = SC.prop(SC.comp(c1, "Volume"), "Level");
    l1.setTimeVarying(true); key(c1, l1, 14277, 0); key(c1, l1, 14318, 0); key(c1, l1, 14322, 8.5); key(c1, l1, 14388, 8.5);
    var c2 = SC.clipAt(A1, 14389), l2 = SC.prop(SC.comp(c2, "Volume"), "Level");
    l2.setValue(N4.db(2), 1);
    out.push(c1.name + " " + SC.fr(c1.start) + "-" + SC.fr(c1.end) + " +8.5 dB from 14322; " + SC.fr(c2.start) + "-" + SC.fr(c2.end) + " +2 dB");
    return out.join(" | ");
};
