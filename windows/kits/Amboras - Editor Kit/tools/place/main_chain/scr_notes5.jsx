// scr_notes5.jsx - Phase 9 review notes. Needs scr_lib ... scr_notes4 (same load order). Usage: N5.<fix>()
var N5 = {};

// 00:09:58:08 "the frame stutters / hitches right here" and 00:10:01:10 "scroll down right when he says 'scroll down'.
// Sync the scroll movement exactly to the dialogue".
// Hitch: the V2 Quick Look hold (D_0902, 14338-14537) pushed in on a smoothstep baked as linear keys every 2 f, so its
// speed rose in stair steps and was still ~1.2 %/f when it stopped dead at 14362 (9:58:08 = 14360).
// Scroll: D_0902 is one static Quick Look of two panels side by side: the page top (left: product, price, options, Add to
// Cart) and "After one Page Down" (right: hero + the sticky add-to-cart bar). His recording never scrolls, so the scroll is
// built from the two panels: push in on the page top (house curve, per-frame keys, 14338-14370) while he says "check the
// sticky add to cart ... a screenshot of the top"; on "scroll" (onset 14430) the top panel scrolls up and out while the
// page-down panel scrolls up into place underneath it, one screen height on the house curve over 1 s (14430-14454), so the
// sticky bar is in place before "add to cart" (14447) and the red box on "button" (14476).
// The pointer on the page top is erased in D_0902_00_np.png (still_ptr.py). The old V2 hold is disabled, not removed.
N5.TOP = [750, 1132.5, 3840 / 1500];                         // still x 0-1500, y 711-1554 (nav bar to Add to Cart)
N5.PD = [2518.5, 1944 - 1080 / (3840 / 2031), 3840 / 2031];  // still x 1503-3534, bottom on the window edge 1944
N5.pos = function (v, offY) { return [(SC.W / 2 + (SC.W / 2 - v[0]) * v[2]) / SC.W, (SC.H / 2 + (SC.H / 2 - v[1]) * v[2] + (offY || 0)) / SC.H]; };
// Fixed-point zoom eased in log scale: N4.viewAt eases the visible width, so the scale (W / width) races at the end of a
// big zoom (2.56x here: still +7 %/f two frames before the stop = a new hitch). Here zoom = za * (zb/za)^e and the
// still point both framings show at the same screen spot stays put, so speed falls smoothly to zero on the house tail.
N5.zoomAt = function (A, B, e) {
    var z = A[2] * Math.pow(B[2] / A[2], e), r = [];
    for (var d = 0; d < 2; d++) { var p = (A[d] * A[2] - B[d] * B[2]) / (A[2] - B[2]); r.push(p - (p - A[d]) * A[2] / z); }
    r.push(z); return r;
};
N5.rezoom = function () {
    var s = SC.seqByName("Main"), z = SC.clipAt(s.videoTracks[2], 14338), mo = SC.comp(z, "Motion");
    SC.prop(mo, "Position").setTimeVarying(false); SC.prop(mo, "Scale").setTimeVarying(false);
    N5.bake(z, 14338, 14370, function (f) { return [N5.zoomAt(AB.Z1, N5.TOP, N3.house((f - 14338) / 32)), 0]; });
    var ps = SC.prop(mo, "Position"), t = new Time(); t.ticks = String(Number(z.inPoint.ticks) - Number(z.start.ticks) + Math.round(14429 * SC.TPF));
    ps.addKey(t); ps.setValueAtKey(t, N5.pos(N5.TOP, 0), 1);
    return z.name + " re-baked (log-scale fixed-point zoom)";
};
// per-frame Position/Scale keys from fn(f) -> [view, offY] over a..b (inclusive); linear keys, one per frame
N5.bake = function (c, a, b, fn) {
    var mo = SC.comp(c, "Motion"), ps = SC.prop(mo, "Position"), sc = SC.prop(mo, "Scale");
    ps.setTimeVarying(true); sc.setTimeVarying(true);
    var base = Number(c.inPoint.ticks) - Number(c.start.ticks);
    for (var f = a; f <= b; f++) {
        var r = fn(f), t = new Time(); t.ticks = String(base + Math.round(f * SC.TPF));
        try {
            ps.addKey(t); ps.setValueAtKey(t, N5.pos(r[0], r[1]), 1); sc.addKey(t); sc.setValueAtKey(t, r[0][2] * 100, 1);
            ps.setInterpolationTypeAtKey(t, 0, 1); sc.setInterpolationTypeAtKey(t, 0, 1);
        } catch (e) { if (f < b) throw e; }
    }
};
N5.ql = function () {
    SC.assets(); AB.assets();
    var s = SC.seqByName("Main"), out = [], img = SC.still("D_0902_00_np");
    var old = SC.clipAt(s.videoTracks[1], 14338); old.disabled = true; out.push("V2 " + old.name + " 14338-14537 disabled");
    var z = SC.put(s, 2, img, 14338, 14430, null); z.name = "QL TOP push-in";
    N5.bake(z, 14338, 14370, function (f) { return [N5.zoomAt(AB.Z1, N5.TOP, N3.house((f - 14338) / 32)), 0]; });
    var up = function (f) { return N3.house(Math.max(0, Math.min(1, (f - 14430) / 24))); };
    var a = SC.put(s, 3, img, 14430, 14454, null); a.name = "QL TOP scroll out";
    SC.fx(s, 3, a, "Crop"); SC.crop(a, SC.pct(0, 711, 1500, 1554));
    N5.bake(a, 14430, 14453, function (f) { return [N5.TOP, -SC.H * up(f)]; });
    var b = SC.put(s, 4, img, 14430, 14537, null); b.name = "QL PAGE DOWN scroll in";
    SC.fx(s, 4, b, "Crop"); SC.crop(b, SC.pct(1503, 802, 3534, 1944));
    N5.bake(b, 14430, 14454, function (f) { return [N5.PD, SC.H * (1 - up(f))]; });
    out.push(z.name + " V3 " + SC.fr(z.start) + "-" + SC.fr(z.end) + "; " + a.name + " V4 " + SC.fr(a.start) + "-" + SC.fr(a.end) + "; " + b.name + " V5 " + SC.fr(b.start) + "-" + SC.fr(b.end));
    return out.join(" | ");
};
// the 14476 red box hugged the sticky bar at the old 1.72x framing (N4.QL); same bar, new page-down framing:
// screen' = centre + (still - view) * z', i.e. an affine map of the old screen rect (Rounded Crop centres on Position)
N5.box = function () {
    var s = SC.seqByName("Main"), bx = SC.clipAt(s.videoTracks[18], 14476), o = N4.QL, n = N5.PD, k = n[2] / o[2];
    var map = function (p) { var X = p[0] * SC.W, Y = p[1] * SC.H;
        return [(SC.W / 2 + (o[0] - n[0]) * n[2] + (X - SC.W / 2) * k) / SC.W, (SC.H / 2 + (o[1] - n[1]) * n[2] + (Y - SC.H / 2) * k) / SC.H]; };
    var mo = SC.comp(bx, "Motion"), bp = SC.prop(mo, "Position"), bs = SC.prop(mo, "Scale");
    if (bp.isTimeVarying()) { var ks = bp.getKeys(); for (var i = 0; i < ks.length; i++) bp.setValueAtKey(ks[i], map(bp.getValueAtKey(ks[i])), 1); }
    else bp.setValue(map(bp.getValue()), 1);
    if (bs.isTimeVarying()) { var kz = bs.getKeys(); for (var j = 0; j < kz.length; j++) bs.setValueAtKey(kz[j], bs.getValueAtKey(kz[j]) * k, 1); }
    else bs.setValue(bs.getValue() * k, 1);
    return bx.name + " refit x" + k.toFixed(4);
};

// 00:01:19:07 "the audio drops low here. Boost it a bit and level it out with the rest of the clip". His voice falls
// away on "...a name and a colour scheme." (scheme 1901-1906: -33 to -42 dB per frame vs -20 to -23 dB for the rest of
// the line) and stays low on "so" after the cut (1911-1914: -26 to -35 dB). Clip volume keys on A1 only (nest untouched):
// 1871-1911 +10 dB on "scheme" (2 f ramps either side), 1911-1992 +6 dB on "so", back to 0 dB by 1915.
N5.audio = function () {
    var s = SC.seqByName("Main"), A1 = s.audioTracks[0], out = [];
    var key = function (c, pr, f, d) { var t = new Time(); t.ticks = String(Number(c.inPoint.ticks) - Number(c.start.ticks) + Math.round(f * SC.TPF)); pr.addKey(t); pr.setValueAtKey(t, N4.db(d), 1); };
    var c1 = SC.clipAt(A1, 1871), l1 = SC.prop(SC.comp(c1, "Volume"), "Level");
    if (l1.isTimeVarying()) return "SKIP: 1871 clip already has volume keys";
    l1.setTimeVarying(true); key(c1, l1, 1871, 0); key(c1, l1, 1899, 0); key(c1, l1, 1901, 10); key(c1, l1, 1906, 10); key(c1, l1, 1908, 0);
    var c2 = SC.clipAt(A1, 1911), l2 = SC.prop(SC.comp(c2, "Volume"), "Level");
    if (l2.isTimeVarying()) return "SKIP: 1911 clip already has volume keys";
    l2.setTimeVarying(true); key(c2, l2, 1911, 6); key(c2, l2, 1913, 6); key(c2, l2, 1915, 0);
    out.push("A1 1871-1911 +10 dB 1901-1906; 1911-1992 +6 dB 1911-1913");
    return out.join(" | ");
};
