// scr_rev1.jsx - Frame.io Revision 01 (Action Axis) body notes. Needs chain.jsx. Usage: RV.<fix>()
var RV = {};
RV.key = function (c, pr, f, v, lin) {
    var t = new Time(); t.ticks = String(Number(c.inPoint.ticks) - Number(c.start.ticks) + Math.round(f * SC.TPF));
    pr.addKey(t); pr.setValueAtKey(t, v, 1); if (lin) pr.setInterpolationTypeAtKey(t, 0, 1);
};
RV.at = function (c, f) { var t = new Time(); t.ticks = String(Number(c.inPoint.ticks) - Number(c.start.ticks) + Math.round(f * SC.TPF)); return t; };
RV.clipOn = function (tr, f) { for (var i = 0; i < tr.clips.numItems; i++) { var c = tr.clips[i]; if (SC.fr(c.start) <= f && SC.fr(c.end) > f) return c; } return null; };

// 03:03:21-03:10:09 "show the prompt being loaded continuously" / "he said he's starting to see changes, but it's a blank
// page" / "the website should've loaded fully by now". The recording's preview stays blank from 5:50 to 9:18 and then
// shows the whole page at once (no in-between states exist). So the real loaded page (B_0918_00, first frame after it
// appears) builds into the preview top to bottom on the house curve from "we are starting to see some changes" (4418) to
// "done" (4530), over the live recording; it follows the recording's own zoom frame by frame, so it sits exactly in the
// preview panel (x >= 1156, y 73-2142). Fully loaded before "as a first pass" (4550).
RV.load = function () {
    var s = SC.seqByName("Main"), a = 4418, b = 4535, img = SC.still("B_0918_00");
    var c = SC.put(s, 2, img, a, b, null); c.name = "LOAD preview builds";
    SC.fx(s, 2, c, "Crop");
    var cr = SC.comp(c, "Crop"), L = SC.prop(cr, "Left"), T = SC.prop(cr, "Top"), Bo = SC.prop(cr, "Bottom"), R = SC.prop(cr, "Right");
    L.setValue(1156 / 38.4, 1); T.setValue(73 / 21.6, 1); R.setValue(0, 1);
    var mo = SC.comp(c, "Motion"), ps = SC.prop(mo, "Position"), sc = SC.prop(mo, "Scale");
    ps.setTimeVarying(true); sc.setTimeVarying(true); Bo.setTimeVarying(true);
    var V2 = s.videoTracks[1];
    for (var f = a; f < b; f++) {
        var src = RV.clipOn(V2, f), sm = SC.comp(src, "Motion"), sp = SC.prop(sm, "Position"), ss = SC.prop(sm, "Scale");
        var e = N3.house(Math.max(0, Math.min(1, (f - a) / (4530 - a)))), y = 73 + (2142 - 73) * e;
        RV.key(c, ps, f, sp.getValueAtTime(RV.at(src, f)), 1);
        RV.key(c, sc, f, ss.getValueAtTime(RV.at(src, f)), 1);
        RV.key(c, Bo, f, (SC.H - y) / 21.6, 1);
    }
    return c.name + " V3 " + SC.fr(c.start) + "-" + SC.fr(c.end);
};

// 03:16:10 "just show the website, not the prompt box" / "it looks empty". The two pages sat at 44 % (1690 px wide) with
// our page still inside the Amboras builder and a cream gap under both. Now both are cropped to the page itself at the
// same 1.30 aspect (ours: the preview panel x 1156-3840, y 73-2142; Dr. Squatch: x 300-3102, keeping its hero headline) and set 1800 px wide
// (1388 tall) with equal 80 px margins and gap, centred a little low (y 1120) so the frame isn't empty below. Their slide-in, fade and 2.5 % drift keys keep their timing and shape.
RV.side = function () {
    var s = SC.seqByName("Main"), out = [];
    var D = [[17, 4608, [300, 0, 3102, 2160], 980], [18, 4614, [1156, 73, 3840, 2142], 2860]], TY = 1120;
    for (var i = 0; i < D.length; i++) {
        var d = D[i], c = SC.clipAt(s.videoTracks[d[0]], d[1]), r = d[2], mo = SC.comp(c, "Motion");
        var ps = SC.prop(mo, "Position"), sc = SC.prop(mo, "Scale"), k = 1800 / (r[2] - r[0]);
        SC.prop(mo, "Crop Left").setValue(r[0] / 38.4, 1); SC.prop(mo, "Crop Top").setValue(r[1] / 21.6, 1);
        SC.prop(mo, "Crop Right").setValue((SC.W - r[2]) / 38.4, 1); SC.prop(mo, "Crop Bottom").setValue((SC.H - r[3]) / 21.6, 1);
        var cx = (r[0] + r[2]) / 2 - SC.W / 2, cy = (r[1] + r[3]) / 2 - SC.H / 2;
        var pk = ps.getKeys(), p0 = ps.getValueAtKey(pk[0]), nv = [];
        for (var j = 0; j < pk.length; j++) {
            var v = ps.getValueAtKey(pk[j]), z = k * sc.getValueAtTime(pk[j]) / 44;
            nv.push([(d[3] + (v[0] - p0[0]) * SC.W - cx * z) / SC.W, (TY + (v[1] - p0[1]) * SC.H - cy * z) / SC.H]);
        }
        for (j = 0; j < pk.length; j++) ps.setValueAtKey(pk[j], nv[j], 1);
        var sk = sc.getKeys();
        for (j = 0; j < sk.length; j++) sc.setValueAtKey(sk[j], sc.getValueAtKey(sk[j]) * k * 100 / 44, 1);
        out.push(c.name + " " + d[1] + " crop " + r.toString() + " x" + (k * 100).toFixed(1) + "%");
    }
    return out.join(" | ");
};

// 02:54:10, 03:53:00, 04:12:07, 04:45:20, 06:30:19 "don't highlight the prompt". The yellow highlighter on his own prompts
// is switched off (disabled, not removed): the 12 HL clips of the 5 prompt spots. Highlights on the AI's answers (brief
// products, colour scheme, prices, the Subscribe & Save option, the A/B test list) are not prompts and stay on.
RV.PROMPT_HL = [4080, 5426, 5995, 6838, 9346];
RV.noPromptHL = function () {
    var s = SC.seqByName("Main"), n = 0;
    for (var t = 2; t <= 12; t++) { var tr = s.videoTracks[t];
        for (var i = 0; i < tr.clips.numItems; i++) { var c = tr.clips[i], a = SC.fr(c.start);
            if (!/^HL/.test(c.name)) continue;
            for (var k = 0; k < RV.PROMPT_HL.length; k++) if (a >= RV.PROMPT_HL[k] && a < RV.PROMPT_HL[k] + 200) { c.disabled = true; n++; } } }
    return n + " prompt highlight clips disabled";
};

// 03:16:10 follow-up (user, Revision 01): "stack these two screenshots on top of each other on the left side - one up, one
// down - and add an orange border on both". Left column x 80-1980 (the PiP keeps the bottom right): Dr. Squatch on top
// (centre y 560), ours below (centre y 1600), 1900 x 960 each with an 80 px gap. Each page is cropped with Rounded Crop
// (which rounds the cropped box and re-centres it on Position) to the 1.98 aspect from its top: Dr. Squatch full width
// (header, hero, "What's at Squatch" and the card tops), ours the preview panel (header, hero, "What's at Stoneface").
// Border: an orange (#E8742C, the hook cards' stroke) plate under each card, 12 px larger on every side, same Rounded Crop
// roundness, carrying the card's own Position / Scale / Opacity keys, so it slides, fades and drifts with it.
RV.STACK = [[17, 4608, [0, 0, 3840, 1939], [1030, 560], 15], [18, 4614, [1156, 73, 3840, 1429], [1030, 1600], 16]];
RV.copyKeys = function (from, to, comp, name, fn) {
    var a = SC.prop(SC.comp(from, comp), name), b = SC.prop(SC.comp(to, comp), name);
    if (!a.isTimeVarying()) { b.setValue(fn ? fn(a.getValue(), null) : a.getValue(), 1); return; }
    b.setTimeVarying(true);
    var ks = a.getKeys(), off = Number(from.inPoint.ticks) - Number(from.start.ticks);
    for (var i = 0; i < ks.length; i++) {
        var f = (Number(ks[i].ticks) - off) / SC.TPF, v = a.getValueAtKey(ks[i]);
        RV.key(to, b, f, fn ? fn(v, ks[i]) : v, 1);   // the card keys are dense (one every 1-2 f), so linear between them
    }
};
RV.rcrop = function (c, r, pad, k) {
    var rc = SC.comp(c, "Rounded Crop"), p = pad / k;
    SC.prop(rc, "Left").setValue((r[0] - p) / 38.4, 1); SC.prop(rc, "Top").setValue((r[1] - p) / 21.6, 1);
    SC.prop(rc, "Right").setValue((SC.W - r[2] - p) / 38.4, 1); SC.prop(rc, "Bottom").setValue((SC.H - r[3] - p) / 21.6, 1);
};
RV.stack = function () {
    var s = SC.seqByName("Main"), out = [];
    for (var i = 0; i < RV.STACK.length; i++) {
        var d = RV.STACK[i], c = SC.clipAt(s.videoTracks[d[0]], d[1]), r = d[2], mo = SC.comp(c, "Motion");
        var ps = SC.prop(mo, "Position"), sc = SC.prop(mo, "Scale"), k = 1900 / (r[2] - r[0]);
        var n = ["Crop Left", "Crop Top", "Crop Right", "Crop Bottom"]; for (var q = 0; q < 4; q++) SC.prop(mo, n[q]).setValue(0, 1);
        RV.rcrop(c, r, 0, k);
        var pk = ps.getKeys(), p0 = ps.getValueAtKey(pk[0]), s0 = sc.getValueAtKey(sc.getKeys()[0]), nv = [];
        for (var j = 0; j < pk.length; j++) { var v = ps.getValueAtKey(pk[j]); nv.push([(d[3][0] + (v[0] - p0[0]) * SC.W) / SC.W, (d[3][1] + (v[1] - p0[1]) * SC.H) / SC.H]); }
        for (j = 0; j < pk.length; j++) ps.setValueAtKey(pk[j], nv[j], 1);
        var sk = sc.getKeys(), sv = [];
        for (j = 0; j < sk.length; j++) sv.push(k * 100 * sc.getValueAtKey(sk[j]) / s0);
        for (j = 0; j < sk.length; j++) sc.setValueAtKey(sk[j], sv[j], 1);
        // orange border plate one track below
        var pl = SC.put(s, d[4], SC.solid("orange"), SC.fr(c.start), SC.fr(c.end), null); pl.name = "BORDER orange " + d[1];
        SC.fx(s, d[4], pl, "Rounded Crop");
        SC.prop(SC.comp(pl, "Rounded Crop"), "Roundness").setValue(SC.prop(SC.comp(c, "Rounded Crop"), "Roundness").getValue(), 1);
        RV.rcrop(pl, r, 12, k);
        RV.copyKeys(c, pl, "Motion", "Position"); RV.copyKeys(c, pl, "Motion", "Scale"); RV.copyKeys(c, pl, "Opacity", "Opacity");
        out.push(c.name + " -> " + d[3].toString() + " x" + (k * 100).toFixed(1) + "% + " + pl.name + " V" + (SC.trackOf(s, pl) + 1));
    }
    return out.join(" | ");
};

// 03:16:10 hover version (user: "whichever screenshot he's talking about, punch it in just a tiny bit and have the orange
// border pop up; the other one stays borderless and slightly scaled down; super subtle, like a slick UI hover where the
// card lifts, no mouse pointer"). Replaces the RV.stack clips (those are disabled, kept): rounded page cards cut by
// hover_cards.py (B_1020_00_card / B_0930_00_card) plus an orange ring PNG each (12 px at screen size) on the track above.
// Per frame (linear keys every frame): entrance slide-up 40 px over 24 f + 10 f fade (house curve, same start frames),
// 2.5 % drift over the life, and the hover: the page he is on goes to 103 % with its ring fading in, the other to 97 %
// with no ring, 16 f on the house curve. Who he is on: ours on "it's followed" (4623), Dr. Squatch on "Dr. Squatch"
// (4661), ours again on "elements that I'd like to change" (4699); both neutral before 4623.
RV.HOVER = { end: 4737, cards: [
    { still: "B_1020_00", a: 4608, k: 0.4948, at: [1030, 560], states: [[4623, -1], [4661, 1], [4699, -1]] },
    { still: "B_0930_00", a: 4614, k: 0.7079, at: [1030, 1600], states: [[4623, 1], [4661, -1], [4699, 1]] }] };
RV.hoverAt = function (states, f) {      // -> [scale factor, ring 0..1]
    var v = 0, prev = 0;
    for (var i = 0; i < states.length; i++) {
        if (f < states[i][0]) break;
        var e = N3.house(Math.min(1, (f - states[i][0]) / 16));
        v = prev + (states[i][1] - prev) * e; prev = states[i][1];
    }
    return [1 + 0.03 * v, Math.max(0, v)];
};
RV.hover = function () {
    var s = SC.seqByName("Main"), H = RV.HOVER, out = [];
    // archive the stack version
    var old = [[17, 4608], [18, 4614], [15, 4608], [16, 4614]];
    for (var o = 0; o < old.length; o++) { var oc = SC.clipAt(s.videoTracks[old[o][0]], old[o][1]); if (oc) { oc.disabled = true; oc.name = "ARCHIVE " + oc.name.replace(/^ARCHIVE /, "") + " (stack v1)"; } }
    var free = function (from, a, b) { for (var t = from; t < 16; t++) { var tr = s.videoTracks[t], ok = true;
        for (var q = 0; q < tr.clips.numItems; q++) if (SC.fr(tr.clips[q].start) < b && SC.fr(tr.clips[q].end) > a) ok = false;
        if (ok) return t; } throw new Error("no free track"); };
    var t0 = 3;
    for (var i = 0; i < H.cards.length; i++) {
        var d = H.cards[i], ct = free(t0, d.a, H.end), card = SC.put(s, ct, SC.still(d.still + "_card"), d.a, H.end, null);
        card.name = "HOVER card " + d.still;
        var rt = free(ct + 1, d.a, H.end), ring = SC.put(s, rt, SC.still(d.still + "_ring"), d.a, H.end, null);
        ring.name = "HOVER ring " + d.still; t0 = rt + 1;
        var sh = SC.fx(s, ct, card, "Drop Shadow");
        var set = function (n, v) { for (var q = 0; q < sh.properties.numItems; q++) if (sh.properties[q].displayName == n) { sh.properties[q].setValue(v, 1); return; } };
        set("Opacity", 20); set("Direction", 180); set("Distance", 68); set("Softness", 250);
        var cl = [card, ring];
        for (var j = 0; j < 2; j++) {
            var mo = SC.comp(cl[j], "Motion"), ps = SC.prop(mo, "Position"), sc = SC.prop(mo, "Scale"), op = SC.prop(SC.comp(cl[j], "Opacity"), "Opacity");
            ps.setTimeVarying(true); sc.setTimeVarying(true); op.setTimeVarying(true);
            for (var f = d.a; f < H.end; f++) {
                var u = (f - d.a), hv = RV.hoverAt(d.states, f);
                var y = d.at[1] + 40 * (1 - N3.house(Math.min(1, u / 24)));
                var z = d.k * 100 * (1 + 0.025 * N3.house(u / (H.end - d.a))) * hv[0];
                var fade = 100 * N3.house(Math.min(1, u / 10));
                RV.key(cl[j], ps, f, [d.at[0] / SC.W, y / SC.H], 1);
                RV.key(cl[j], sc, f, z, 1);
                RV.key(cl[j], op, f, j == 0 ? fade : fade * hv[1], 1);
            }
        }
        out.push(card.name + " V" + (ct + 1) + " + ring V" + (rt + 1));
    }
    return out.join(" | ");
};

// 04:39:10 "mark with yellow" and 10:25:11 "use yellow": those two callout boxes (BOX @6686 on "fonts slightly too small",
// BOX A1 @14969 on the delivery info) go from red to the video's highlighter yellow #EBE720. Shape and timing unchanged.
RV.YELLOW = [235, 231, 32];
RV.yellow = function () {
    var s = SC.seqByName("Main"), out = [];
    var L = [[17, 6686], [17, 14969]];
    for (var i = 0; i < L.length; i++) {
        var c = SC.clipAt(s.videoTracks[L[i][0]], L[i][1]);
        SC.comp(c, "Stroke").properties[11].setColorValue(255, RV.YELLOW[0], RV.YELLOW[1], RV.YELLOW[2], 1);
        out.push(c.name + " yellow");
    }
    return out.join(" | ");
};
// 05:01:08 "maybe we were talking about the text spacing which was marked": the result never scrolls back up to the hero,
// so on "spacing" (7166) a yellow box (same build as the 4:39 one: A1 6 f draw-on left to right, 7 f fade out) marks the
// re-spaced text, the "WHAT'S AT STONEFACE" heading and its tabs, until the cut at 7246.
RV.box25 = function () {
    var s = SC.seqByName("Main"), f = 7166, e = 7246;
    var c = SC.box(s, f, e, 2020, 495, 2960, 750, 1);
    c.name = "BOX yellow @" + f;
    SC.comp(c, "Stroke").properties[11].setColorValue(255, RV.YELLOW[0], RV.YELLOW[1], RV.YELLOW[2], 1);
    CO.restyle(s, c);
    SC.comp(c, "Stroke").properties[11].setColorValue(255, RV.YELLOW[0], RV.YELLOW[1], RV.YELLOW[2], 1);
    return c.name + " V" + (SC.trackOf(s, c) + 1) + " " + SC.fr(c.start) + "-" + SC.fr(c.end);
};

// 04:55:06 "it should be delivered now and in the next frame show the result": the result (B_2135_00) came 13 f after
// "Perfect." (7088). The clip before it (6935-7100) is one the user re-trimmed by hand, so it is not touched: the same
// result still goes on V3 over 7087-7100, so the result is on screen the frame after the delivery.
RV.result24 = function () {
    var s = SC.seqByName("Main"), c = SC.put(s, 2, SC.still("B_2135_00"), 7087, 7100, null);
    c.name = "RESULT early B_2135_00 @7087";
    return c.name + " V" + (SC.trackOf(s, c) + 1);
};

// 04:32:04 "where's the product section": he lists "...the start exploring section and the product section" but the
// screen only ever showed Start Exploring. On "product section" (6504) the page that shows the re-done product cards
// (B_1654_12, the same post-fix page used at 4:51) goes on V3 until the 6554 cut, with a yellow box on the card row
// (A1 6 f draw-on, 7 f fade); the Start Exploring spotlight (SPOT @6458) now ends at 6504.
RV.product21 = function () {
    var s = SC.seqByName("Main"), out = [];
    var sp = SC.clipAt(s.videoTracks[17], 6450); sp.end = SC.time(6504); out.push(sp.name + " ends 6504");
    var c = SC.clipAt(s.videoTracks[2], 6504);
    if (!c) { c = SC.put(s, 2, SC.still("B_1654_12"), 6504, 6554, null); c.name = "PRODUCT SECTION B_1654_12 @6504"; }
    out.push(c.name + " V3");
    var b = SC.box(s, 6506, 6554, 1795, 350, 3190, 1080, 1); b.name = "BOX yellow @6506";
    CO.restyle(s, b);
    SC.comp(b, "Stroke").properties[11].setColorValue(255, RV.YELLOW[0], RV.YELLOW[1], RV.YELLOW[2], 1);
    out.push(b.name + " V" + (SC.trackOf(s, b) + 1));
    return out.join(" | ");
};

// 08:22:21 "while you're showing these screenshots, show the webpage only, not with the left prompt bar": the 5-shot
// recap montage 11990-12097 ("from a brand brief to the homepage and product page ... card spacing, imagery and buying
// options"). Each shot is re-framed on the preview panel only: scale 143 % puts the panel's left edge (x 1156) on the
// frame's left edge and its top (y 73, under the editor bar) on the frame's top, then a gentle 1.00 -> 1.03 push about
// the frame centre over the shot on the house curve (the old baked pushes are replaced; per-frame linear keys).
RV.pageOnly = function () {
    var s = SC.seqByName("Main"), tr = s.videoTracks[1], out = [], K = SC.W / (SC.W - 1156);
    var P = [-(1156 - SC.W / 2) * K, -(73 - SC.H / 2) * K];   // still point (1156, 73) -> screen (0, 0)
    for (var i = 0; i < tr.clips.numItems; i++) {
        var c = tr.clips[i], a = SC.fr(c.start), b = SC.fr(c.end);
        if (a < 11990 || a >= 12097) continue;
        var mo = SC.comp(c, "Motion"), ps = SC.prop(mo, "Position"), sc = SC.prop(mo, "Scale");
        ps.setTimeVarying(false); sc.setTimeVarying(false); ps.setTimeVarying(true); sc.setTimeVarying(true);
        for (var f = a; f < b; f++) {
            var z = 1 + 0.03 * N3.house((f - a) / (b - a - 1));
            RV.key(c, ps, f, [(SC.W / 2 + (P[0] - SC.W / 2) * z) / SC.W, (SC.H / 2 + (P[1] - SC.H / 2) * z) / SC.H], 1);
            RV.key(c, sc, f, K * 100 * z, 1);
        }
        out.push(c.name + " " + a + "-" + b);
    }
    return out.length + " shots page-only @" + (K * 100).toFixed(1) + "%: " + out.join(", ");
};

// 07:56:09 "show how it's sticky in this webpage as well": on "...aren't sticky like the Dr. Squatch page" the Dr. Squatch
// product page plays scrolling with its gallery staying put on the left (recording 37:28.5, the same stretch the 6:52
// section uses, real speed, no browser bars at that point) on V3 from "Dr." (11392) to "stay visible" (11466); then our
// page again for "I want the product images to stay visible whilst I scroll".
RV.sticky30 = function () {
    var s = SC.seqByName("Main"); SC.assets();
    var c = SC.put(s, 2, SC.B, 11392, 11466, 2248.5); c.name = "STICKY Dr Squatch 2248.50";
    return c.name + " V" + (SC.trackOf(s, c) + 1) + " " + SC.fr(c.start) + "-" + SC.fr(c.end);
};

// 09:58:12 "you cut off that part": the Quick Look push-in (Phase 9) landed on the left panel at 14370, so on "you can see
// on the right" (14374) the right half of the screenshot was already cut off. Now the whole screenshot holds (AB.Z1)
// through "on the right", and the push into the page top runs on "this is a screenshot of the top" (14399-14429, log-scale
// fixed-point zoom on the house curve, per-frame keys) and lands just before the scroll at 14430.
RV.ql33 = function () {
    var s = SC.seqByName("Main"), z = SC.clipAt(s.videoTracks[2], 14338), mo = SC.comp(z, "Motion");
    SC.prop(mo, "Position").setTimeVarying(false); SC.prop(mo, "Scale").setTimeVarying(false);
    N5.bake(z, 14338, 14429, function (f) {
        return [f < 14399 ? AB.Z1 : N5.zoomAt(AB.Z1, N5.TOP, N3.house((f - 14399) / 30)), 0];
    });
    return z.name + " holds full 14338-14399, push 14399-14429";
};
// The full still shows the black desktop around the Quick Look window (the Phase 8 "background is visible" note), so the
// hold is the window content only (still x 0-3535, y 684-1944, Crop) at 104 % as a card on cream, and the push runs from
// that framing. Built on two free tracks (cream, then the push clip); the V3 clip from Phase 9 is disabled and kept.
RV.QLH = [1767.5, 1314, 1.04];
RV.ql33b = function () {
    var s = SC.seqByName("Main"), a = 14338, b = 14430, out = [];
    var old = SC.clipAt(s.videoTracks[2], a); old.disabled = true; old.name = "ARCHIVE QL TOP push-in (Phase 9)";
    var free = function (from) { for (var t = from; t < 17; t++) { var tr = s.videoTracks[t], ok = true;
        for (var q = 0; q < tr.clips.numItems; q++) if (SC.fr(tr.clips[q].start) < b && SC.fr(tr.clips[q].end) > a) ok = false;
        if (ok) return t; } throw new Error("no free track"); };
    var t1 = free(3), bg = SC.put(s, t1, SC.solid("cream"), a, b, null); bg.name = "QL BG cream";
    var t2 = free(t1 + 1), z = SC.put(s, t2, SC.still("D_0902_00_np"), a, b, null); z.name = "QL TOP push-in v2";
    SC.fx(s, t2, z, "Crop"); SC.crop(z, SC.pct(0, 684, 3535, 1944));
    N5.bake(z, a, b - 1, function (f) { return [f < 14399 ? RV.QLH : N5.zoomAt(RV.QLH, N5.TOP, N3.house((f - 14399) / 30)), 0]; });
    return old.name + " | " + bg.name + " V" + (t1 + 1) + " | " + z.name + " V" + (t2 + 1);
};

// 00:00:29:00 #37 "sudden zoom in": the A-roll clip 688-726 (under the "Claims -> Substance" pills) was a hard 118 %
// punch-in out of the wide shot. It now stays wide (100 %), so the shot carries on unchanged into the 726 wipe.
RV.punch37 = function () {
    var s = SC.seqByName("Main"), c = SC.clipAt(s.videoTracks[0], 688);
    SC.set(c, "Motion", "Scale", 100); SC.set(c, "Motion", "Position", [0.5, 0.5]);
    return "V1 688-726 scale 100";
};
// 02:15:01 #11 "show Amboras on the A-roll": AE comp BD_Amboras_Logo (the Amboras logo pill rising in top right) on V27
// from "Amboras" (3225) to the cut back to the screen (3279), over the full-frame A-roll cutaway.
RV.logo11 = function () {
    var s = SC.seqByName("Main"), aep = SC.ROOT + "AE/Amboras 2.aep", it = null, r = app.project.rootItem;
    var bin = SC.bin("AE Rev01");
    for (var i = 0; i < bin.children.numItems; i++) if (bin.children[i].name.indexOf("BD_Amboras_Logo") == 0) it = bin.children[i];
    if (!it) { app.project.importAEComps(aep, ["BD_Amboras_Logo"], bin);
        for (i = 0; i < bin.children.numItems; i++) if (bin.children[i].name.indexOf("BD_Amboras_Logo") == 0) it = bin.children[i]; }
    if (!it) return "import failed";
    s.videoTracks[26].overwriteClip(it, SC.sec(3225));
    var c = SC.clipAt(s.videoTracks[26], 3225); if (SC.fr(c.end) != 3279) c.end = SC.time(3279);
    return c.name + " V27 " + SC.fr(c.start) + "-" + SC.fr(c.end);
};

// 06:41:04 #27 "the client didn't want the upper MacBook bar", 06:47:06 #28 "no need to show this page", 06:52:00 #29 "it's
// almost the same thing repeated" (user: trims are fine as long as there are no duplicate frames or repeated lines). He said
// the scent line twice: "You can actually see on the Dr. Squatch page as well. It looks great. It has all of the different
// scents you can choose from. And that's something we're going to implement as well in further prompts." and then "So if
// you look at this product page from Dr. Squatch, it allows you to choose your scent." The first take (A-roll 9598-9788,
// on its own edit points) is cut out on every track; what it showed (the reviews footer with the Mac menu / browser bars,
// then the Google results page) goes with it. It now reads "...and I'll send that now. Okay. So if you look at this
// product page from Dr. Squatch...". Everything after moves 190 f earlier, all tracks together. The Google play clip ran 2 f
// past the cut, so the next recording clip (PLAY 2247) is covered for those 2 f by the 2 recording frames just before it.
// Pre-cut state: _Backups/Amboras 2_20261103_Phase11_pre_aroll_cut.prproj.
RV.CUT = [9598, 9788];
RV.cut29 = function () {
    var s = SC.seqByName("Main"), A = RV.CUT[0], B = RV.CUT[1], d = B - A, out = [], n = 0, m = 0;
    var groups = [s.videoTracks, s.audioTracks];
    for (var g = 0; g < 2; g++) for (var t = 0; t < groups[g].numTracks; t++) {
        var tr = groups[g][t], kill = [], mv = [];
        for (var i = 0; i < tr.clips.numItems; i++) { var c = tr.clips[i], a = SC.fr(c.start), b = SC.fr(c.end);
            if (a >= A && a < B) kill.push(c); else if (a >= B) mv.push(c);
            else if (b > A) throw new Error((g ? "A" : "V") + (t + 1) + " clip spans the cut " + a + "-" + b); }
        for (i = 0; i < kill.length; i++) { kill[i].remove(false, false); n++; }
        mv.sort(function (x, y) { return Number(x.start.ticks) - Number(y.start.ticks); });
        var off = new Time(); off.ticks = String(-d * SC.TPF);
        for (i = 0; i < mv.length; i++) { mv[i].move(off); m++; }
    }
    out.push(n + " clips cut, " + m + " moved -" + d);
    var nx = SC.clipAt(s.videoTracks[1], B + 2 - d);
    if (nx) { var cv = SC.put(s, 1, SC.B, A, B + 2 - d, 2247 - 2 * 1001 / 24000); cv.name = "PLAY 2246.92 (2 f lead-in)";
        var mo = SC.comp(nx, "Motion"); SC.set(cv, "Motion", "Scale", SC.prop(mo, "Scale").getValue()); SC.set(cv, "Motion", "Position", SC.prop(mo, "Position").getValue());
        out.push(cv.name + " " + SC.fr(cv.start) + "-" + SC.fr(cv.end) + " before " + nx.name); }
    return out.join(" | ");
};
// After the cut the next shot (PLAY 2247, now from 9600) opened on 1.3 s of Chrome with the Mac menu and tab bars while he
// switched tabs (#27 again). Its first clean full-screen frame (B_3728_21, recording 37:28.70 = the frame the clip
// reaches at 9642) holds on V4 over 9598-9642, so the shot starts on the Dr. Squatch page and plays on from that frame.
// (A first try at 37:28.29 still had the bars; that V3 clip is disabled.)
RV.bars27 = function () {
    var s = SC.seqByName("Main"), old = SC.clipAt(s.videoTracks[2], 9598);
    if (old && old.name.indexOf("HOLD B_3728_09") == 0) { old.disabled = true; old.name = "ARCHIVE " + old.name; }
    var c = SC.put(s, 3, SC.still("B_3728_21"), 9598, 9642, null);
    c.name = "HOLD B_3728_21 (no Mac bar)";
    return c.name + " V4 " + SC.fr(c.start) + "-" + SC.fr(c.end);
};

// Review markers (user: replace each round's markers): the FIX4 markers are removed and one FIX5 marker goes on each
// Revision 01 fix, at its position after the 190 f cut at 9598.
RV.MARK = [[109, "#3 Stacker highlight on 'AI shopping agents'"], [180, "#2 Dots' own window (A/B recording)"], [390, "#4 Amboras admin A/B page"],
    [471, "#5 Jarvis for E-commerce"], [696, "#37 no punch-in, stays wide"], [728, "#38 Muse card in right after the wipe"], [852, "#6 #39 E-commerce, chips 50 px under cards"],
    [1104, "#7-#10 number spacing, orange card borders"], [3225, "#11 Amboras logo on the A-roll"], [4186, "#12 #19 #20 #23 #26 prompt highlights off (5 spots)"],
    [4418, "#13-#15 page builds in the preview"], [4608, "#16 #17 stacked pages + hover lift"], [6504, "#21 product section"], [6686, "#22 #34 yellow boxes"],
    [7087, "#24 result right after 'Perfect'"], [7166, "#25 yellow box on the re-spaced heading"], [9598, "#27-#29 repeated scent lines cut (190 f), no Mac bar"],
    [11202, "#30 Dr. Squatch sticky gallery"], [11800, "#31 website only, no prompt bar"], [12323, "#32 Dots computer on a board"], [14148, "#33 whole screenshot, then push to the top"],
    [15133, "#35 Brand card"], [15228, "#36 A/B card on 'suggest'"]];
RV.markers = function () {
    var s = SC.seqByName("Main"), m = s.markers, k = m.getFirstMarker(), dead = [], n = 0;
    while (k) { if (k.name.indexOf("FIX4") == 0) dead.push(k); k = m.getNextMarker(k); }
    for (var i = 0; i < dead.length; i++) m.deleteMarker(dead[i]);
    for (i = 0; i < RV.MARK.length; i++) { var mk = m.createMarker(SC.sec(RV.MARK[i][0])); mk.name = "FIX5 " + RV.MARK[i][1]; mk.comments = "Revision 01 (Action Axis)"; try { mk.setColorByIndex(3); } catch (e) {} n++; }
    return dead.length + " FIX4 removed, " + n + " FIX5 added";
};
// #32 in Premiere: after the AE board change, the V27 BD_R3 clip 12318-12501 (the user's trimmed piece, in 271) kept
// serving old frames for most of its length (board only in its last ~45 f) even after a media refresh. A fresh instance
// of the same comp with the same in/out (271-454) goes on V26 over 12318-12501; the V27 piece is disabled, not removed.
RV.board32 = function () {
    var s = SC.seqByName("Main"), old = SC.clipAt(s.videoTracks[26], 12318), it = old.projectItem, tr = s.videoTracks[25];
    for (var i = 0; i < tr.clips.numItems; i++) if (SC.fr(tr.clips[i].start) < 12501 && SC.fr(tr.clips[i].end) > 12318) return "V26 busy";
    it.setInPoint(271 * 1001 / 24000, 4); it.setOutPoint(454 * 1001 / 24000, 4);
    tr.overwriteClip(it, SC.sec(12318)); it.clearInPoint(); it.clearOutPoint();
    var c = SC.clipAt(tr, 12318); if (SC.fr(c.end) != 12501) c.end = SC.time(12501);
    old.disabled = true;
    return "V26 " + c.name + " " + SC.fr(c.start) + "-" + SC.fr(c.end) + " in" + SC.fr(c.inPoint) + "; V27 piece disabled";
};

// ===== Phase 12 (user notes after Revision 01; the user cut 40 f at ~6485-6554 after giving the times, so every note
// after 4:30 is 40 f earlier on the timeline now) =====
// 3:13:19 "pushed way too far left, move it closer to the center": the stacked hover cards + rings move from x 1030 to
// the frame centre 1920 (+890 px on every per-frame Position key). The webcam PiP (x 3006+) stays clear.
RV.centre12 = function () {
    var s = SC.seqByName("Main"), n = 0, dx = 890 / SC.W;
    for (var t = 3; t <= 7; t++) { var tr = s.videoTracks[t];
        for (var i = 0; i < tr.clips.numItems; i++) { var c = tr.clips[i]; if (c.name.indexOf("HOVER") != 0) continue;
            var ps = SC.prop(SC.comp(c, "Motion"), "Position"), ks = ps.getKeys(), v = [];
            for (var k = 0; k < ks.length; k++) v.push(ps.getValueAtKey(ks[k]));
            if (v[0][0] > 0.4) continue;
            for (k = 0; k < ks.length; k++) ps.setValueAtKey(ks[k], [v[k][0] + dx, v[k][1]], 1);
            n++; } }
    return n + " hover clips centred";
};

// 9:49:11 "revert this and keep it exactly as it was before": the Quick Look push goes back to the Phase 9 build. The
// Phase 9 clip is enabled again with its Phase 9 keys re-baked (log-scale push AB.Z1 -> N5.TOP over its first 32 f on the
// house curve, per-frame keys, TOP held to the scroll); the Revision 01 cream board + v2 push are disabled, not removed.
RV.qlRevert = function () {
    var s = SC.seqByName("Main"), z = null, out = [];
    for (var t = 1; t < 12; t++) { var tr = s.videoTracks[t];
        for (var i = 0; i < tr.clips.numItems; i++) { var c = tr.clips[i];
            if (c.name == "ARCHIVE QL TOP push-in (Phase 9)") z = c;
            if (c.name == "QL BG cream" || c.name == "QL TOP push-in v2") { c.disabled = true; c.name = "ARCHIVE " + c.name + " (rev01)"; out.push("off " + c.name); } } }
    if (!z) return "phase 9 clip not found";
    z.disabled = false; z.name = "QL TOP push-in";
    var a = SC.fr(z.start), mo = SC.comp(z, "Motion");
    SC.prop(mo, "Position").setTimeVarying(false); SC.prop(mo, "Scale").setTimeVarying(false);
    N5.bake(z, a, a + 32, function (f) { return [N5.zoomAt(AB.Z1, N5.TOP, N3.house((f - a) / 32)), 0]; });
    var ps = SC.prop(mo, "Position"), tt = new Time(); tt.ticks = String(Number(z.inPoint.ticks) - Number(z.start.ticks) + Math.round((a + 91) * SC.TPF));
    ps.addKey(tt); ps.setValueAtKey(tt, N5.pos(N5.TOP, 0), 1);
    out.push(z.name + " " + a + "-" + SC.fr(z.end) + " re-baked as Phase 9");
    return out.join(" | ");
};

// 4:58:14 (now 7126) "keep the marked section highlighted and dim out the rest": SPOT3_heading.png (spot_rev2.py) under
// the yellow box over its span, 5 f fade in, 4 f fade out (Amboras 1 spotlight timing).
RV.spot12 = function () {
    var s = SC.seqByName("Main"), bx = null;
    for (var t = 15; t < 20; t++) { var tr = s.videoTracks[t]; for (var i = 0; i < tr.clips.numItems; i++) if (tr.clips[i].name == "BOX yellow @7166") bx = tr.clips[i]; }
    if (!bx) return "box not found";
    var a = SC.fr(bx.start), b = SC.fr(bx.end), it = SC.imp(SC.ROOT + "PR/Assets/Spotlight/SPOT3_heading.png", SC.bin("Spotlight", SC.bin("PR Assets")));
    var vt = -1; for (t = 16; t > 2; t--) { var tr2 = s.videoTracks[t], ok = true;
        for (i = 0; i < tr2.clips.numItems; i++) if (SC.fr(tr2.clips[i].start) < b && SC.fr(tr2.clips[i].end) > a) ok = false;
        if (ok) { vt = t; break; } }
    var c = SC.put(s, vt, it, a, b, null); c.name = "SPOT heading @" + a;
    SC.keys(c, SC.prop(SC.comp(c, "Opacity"), "Opacity"), [[a, 0], [a + 5, 100], [b - 4, 100], [b, 0]]);
    return c.name + " V" + (vt + 1) + " " + a + "-" + b;
};
// 3:13 follow-up "a little more to the left, midway between the PiP feed and the far left corner": the column centre goes
// to x 1503 (halfway between 0 and the PiP's left edge 3006), -417 px on every key; ~490 px of air each side.
RV.left12 = function () {
    var s = SC.seqByName("Main"), n = 0, dx = -417 / SC.W;
    for (var t = 3; t <= 7; t++) {
        var tr = s.videoTracks[t];
        for (var i = 0; i < tr.clips.numItems; i++) {
            var c = tr.clips[i]; if (c.name.indexOf("HOVER") != 0) continue;
            var ps = SC.prop(SC.comp(c, "Motion"), "Position"), ks = ps.getKeys(), v = [];
            for (var k = 0; k < ks.length; k++) v.push(ps.getValueAtKey(ks[k]));
            if (Math.abs(v[0][0] - 0.5) > 0.02) continue;
            for (k = 0; k < ks.length; k++) ps.setValueAtKey(ks[k], [v[k][0] + dx, v[k][1]], 1);
            n++;
        }
    }
    return n + " HOVER clips to x 1503";
};
// 4:55:07 "show sending the prompt; did we already show that?": the send (prompt -> "Queue (1/1)", rec 922.63 s) was at
// 6881 on "proportions" but fell inside the 180 -> 100 % zoom-out, so it never read. The zoom now holds 180 % on the input
// box for the whole PLAY clip (6865-6895) and hard-cuts to the full frame at 6895 (Amboras 1 hard-cut zoom levels).
// The send can't move to "Perfect" (7048): V2 6895-7060 already shows the later state (1014 s), so that would rewind.
RV.send955 = function () {
    var s = SC.seqByName("Main"), x = SC.clipAt(s.videoTracks[1], 6870), m = SC.comp(x, "Motion");
    var ps = SC.prop(m, "Position"), sc = SC.prop(m, "Scale");
    ps.setTimeVarying(false); sc.setTimeVarying(false); ps.setValue([0.89984375, 0.1], 1); sc.setValue(180, 1);
    x.name = "PLAY 922.00 (held zoom, send visible)";
    return x.name;
};
// 6:38:16-6:39:22 "you can't see it get sent, then it jumps to the webpage": V18 9528-9572 = the recording from 1636.885 s
// at the same 180 % input-box view; the paste is in, the send (1637.55 s) lands on "send" (9543), then it dissolves
// (opacity 100 -> 0 over 9557-9572) into the Dr. Squatch page (V4 HOLD) instead of the hard cut at 9558.
RV.send638 = function () {
    var s = SC.seqByName("Main"), a = 9528, b = 9572, it = SC.clipAt(s.videoTracks[1], 9540).projectItem;
    var c = SC.put(s, 17, it, a, b, 1637.55 - (9543 - a) * 1001 / 24000);
    c.name = "SEND 1637 zoom (send on \"send\" 9543, dissolve to page)";
    var m = SC.comp(c, "Motion"); SC.prop(m, "Scale").setValue(180, 1); SC.prop(m, "Position").setValue([0.89984375, 0.1], 1);
    SC.keys(c, SC.prop(SC.comp(c, "Opacity"), "Opacity"), [[9557, 100], [9572, 0]]);
    return c.name;
};
// "remove old marker use new": FIX5 out, FIX6 on the Phase 12 notes (current frames).
RV.MARK12 = [[159, "0:06 Dots image fills the card (no side bars)"], [409, "0:17 press headlines fill the gap"], [1104, "0:46 Muse card shows the real conversation"],
    [4627, "3:13 pages midway between left edge and webcam"], [6865, "4:47 prompt send held zoomed (Queue 1/1)"], [7126, "4:58 heading spotlight, rest dimmed"],
    [9528, "6:38 prompt submitted on 'send', dissolve to page"], [12293, "8:33 slow push on the Dots card"], [14107, "9:49 Quick Look reverted to before"]];
RV.markers12 = function () {
    var s = SC.seqByName("Main"), m = s.markers, k = m.getFirstMarker(), dead = [], n = 0;
    while (k) { if (k.name.indexOf("FIX5") == 0) dead.push(k); k = m.getNextMarker(k); }
    for (var i = 0; i < dead.length; i++) m.deleteMarker(dead[i]);
    for (i = 0; i < RV.MARK12.length; i++) { var mk = m.createMarker(SC.sec(RV.MARK12[i][0])); mk.name = "FIX6 " + RV.MARK12[i][1]; mk.comments = "Phase 12 notes"; try { mk.setColorByIndex(3); } catch (e) {} n++; }
    return dead.length + " FIX5 removed, " + n + " FIX6 added";
};

// ===== Phase 13 (user notes on the Phase 12 sends; times are on the current timeline) =====
// A send in this app only empties the box into "Queue (1/1)": the prompt seems to vanish, so it never reads as sent.
// On the send frame we now cut from the typed box straight to the chat with that same prompt posted as a message
// (the moment the queue hands it to the agent), with its images. Overlays only; the V2 clips stay as they are.
RV.ZIN = [0.89984375, 0.1, 180];    // input box view (the old held zoom)
RV.ZCHAT = [0.70016, 0.70028, 140]; // chat top-left view: still x 0-2743, y 0-1543 (posted bubble + images)
RV.mo = function (c, v) { var m = SC.comp(c, "Motion"); SC.prop(m, "Position").setValue([v[0], v[1]], 1); SC.prop(m, "Scale").setValue(v[2], 1); };
RV.free = function (s, a, b, lo) {
    for (var t = lo; t < 23; t++) {
        var tr = s.videoTracks[t], ok = true;
        for (var i = 0; i < tr.clips.numItems; i++) if (SC.fr(tr.clips[i].start) < b && SC.fr(tr.clips[i].end) > a) ok = false;
        if (ok) return t;
    }
    return -1;
};
// 4:53:14 send + 4:54:04 continuity: the result shot (B_2135_00, rec 21:35) was taken after the NEXT prompt (the discount
// pop-up) had been sent, so its chat showed a different prompt. V3 over 6865-7206:
//   6865-7022 the typed box (still of rec 922.30, same frame as B_1522_12), 7022-7046 live into the send,
//   7046-7069 the proportions prompt posted in the chat (rec 980.9), 7069-7206 its real result (rec 1276: the same five
//   references, "Desktop proportions now track the reference", the updated page in the same layout as before).
RV.send13a = function () {
    SC.assets();
    var s = SC.seqByName("Main"), rec = SC.B, vi = 2, out = [];
    if (RV.free(s, 6865, 7206, 2) != 2) return "V3 busy";
    var c = SC.put(s, vi, SC.still("B_1522_09_typed"), 6865, 7022); c.name = "TYPED hold (rec 922.30)"; RV.mo(c, RV.ZIN); out.push(c.name);
    c = SC.put(s, vi, rec, 7022, 7046, 922.62 - 24 * 1001 / 24000); c.name = "SEND live (typed to the send frame)"; RV.mo(c, RV.ZIN); out.push(c.name);
    c = SC.put(s, vi, rec, 7046, 7069, 980.9); c.name = "SENT: proportions prompt posted (rec 980.9)"; RV.mo(c, RV.ZCHAT); out.push(c.name);
    c = SC.put(s, vi, rec, 7069, 7206, 1276.0); c.name = "RESULT of the proportions prompt (rec 1276)"; out.push(c.name);
    return out.join(" ; ");
};
// 6:37:00: the Phase 12 overlay began at rec 1636.885, one frame before the paste, so the box emptied and the prompt
// was pasted a second time; the send then only showed the empty queued box. Now (V19): 9532-9543 live from 1637.091
// (pasted, typed) to the send frame on "send", 9543-9572 the prompt posted in the chat (rec 1689.6) at the chat view,
// dissolving 9557-9572 into the Dr. Squatch page. The Phase 12 V18 clip is disabled, kept as ARCHIVE.
RV.send13b = function () {
    SC.assets();
    var s = SC.seqByName("Main"), old = SC.clipAt(s.videoTracks[17], 9528), rec = SC.B;
    var vi = RV.free(s, 9528, 9572, 18); if (vi < 0) return "no track";
    old.disabled = true; old.name = "ARCHIVE " + old.name + " (Phase 12)";
    var c = SC.put(s, vi, rec, 9532, 9543, 1637.55 - 11 * 1001 / 24000); c.name = "SEND live (typed to the send on 'send')"; RV.mo(c, RV.ZIN);
    var d = SC.put(s, vi, rec, 9543, 9572, 1689.6); d.name = "SENT: Recreate prompt posted (rec 1689.6), dissolve to page"; RV.mo(d, RV.ZCHAT);
    SC.keys(d, SC.prop(SC.comp(d, "Opacity"), "Opacity"), [[9557, 100], [9572, 0]]);
    return "V" + (vi + 1) + " " + c.name + " ; " + d.name;
};
// "Clear all the markers except for the fumble ones", then the Phase 13 markers last.
RV.MARK13 = [[7022, 7069, "FIX7 4:53 prompt sent on 'Perfect', posted in the chat"], [7069, 7206, "FIX7 4:54 result of that same prompt (continuity)"],
    [9532, 9572, "FIX7 6:37 prompt sent on 'send', no repeat, dissolve to page"]];
RV.markers13 = function () {
    var s = SC.seqByName("Main"), m = s.markers, k = m.getFirstMarker(), dead = [], n = 0;
    while (k) { if (k.name.indexOf("FUMBLE") != 0) dead.push(k); k = m.getNextMarker(k); }
    for (var i = 0; i < dead.length; i++) m.deleteMarker(dead[i]);
    for (i = 0; i < RV.MARK13.length; i++) {
        var mk = m.createMarker(SC.sec(RV.MARK13[i][0])); mk.name = RV.MARK13[i][2]; mk.comments = "Phase 13 notes";
        mk.end = SC.sec(RV.MARK13[i][1]); try { mk.setColorByIndex(3); } catch (e) {} n++;
    }
    return dead.length + " removed (fumble markers kept), " + n + " FIX7 added";
};

// ===== Phase 14 =====
// 4:54:04 / 6:37:00 "drop a zoom-out so it transitions and matches the next part": the posted-prompt shots ease from the
// 140 % chat view out to the full frame (log-scale fixed-point zoom, house curve, per-frame keys), so they land on the
// same 100 % framing as the shot after: the 4:54 result (cut on "Brilliant") and the Dr. Squatch page (dissolve).
RV.VCHAT = [1371, 771, 1.4]; RV.VFULL = [1920, 1080, 1];
RV.zoomOut = function (c, a, b) {
    N5.bake(c, a, b, function (f) { return [N5.zoomAt(RV.VCHAT, RV.VFULL, N3.house((f - a) / (b - a))), 0]; });
};
RV.zo14 = function () {
    var s = SC.seqByName("Main"), A = SC.clipAt(s.videoTracks[2], 7046), B = SC.clipAt(s.videoTracks[18], 9543);
    RV.zoomOut(A, 7050, 7069);
    RV.zoomOut(B, 9545, 9563);
    var op = SC.prop(SC.comp(B, "Opacity"), "Opacity"); op.setTimeVarying(false); op.setValue(100, 1);
    SC.keys(B, op, [[9561, 100], [9572, 0]]);
    return A.name + " 7050-7069 ; " + B.name + " 9545-9563, dissolve 9561-9572";
};
// 6:44:12 "the Mac menu bar is showing; pixelate any more throughout the video": swept every enabled clip on V2-V23
// (recordings sampled 8x/s for the black macOS bar in the top 40 px, stills checked, each hit grabbed on Main). The bar
// is on screen only in the Rebuild recording at 100 %: 3901-3945 (Chrome's bar while he opens the Dr. Squatch tab),
// 9687-9730, 9734-9773, 9829-9851 (Dr. Squatch page, bar showing; 9561-9598 is already under the V4 hold still).
// The dark tops of the Muse / Dots stills are their own dark UI, not the bar. Each range gets an Amboras 1 privacy clip:
// the same media and Motion on the first free track V21-V23, Mosaic 96/80/20, Motion crop to the top 40 px.
RV.MB = [[3901, 3945], [9687, 9730], [9734, 9773], [9829, 9851]];
RV.copyMo = function (src, dst) {
    var ms = SC.comp(src, "Motion"), md = SC.comp(dst, "Motion"), N = ["Position", "Scale"];
    for (var i = 0; i < 2; i++) {
        var p = SC.prop(ms, N[i]), q = SC.prop(md, N[i]);
        if (!p.isTimeVarying()) { q.setValue(p.getValue(), 1); continue; }
        // per-frame keys sampled from the source clip: its keys may be hold/bezier, which a plain key copy turns linear
        q.setTimeVarying(false); q.setTimeVarying(true);
        var base = Number(dst.inPoint.ticks) - Number(dst.start.ticks);
        for (var f = SC.fr(dst.start); f <= SC.fr(dst.end); f++) {
            var tt = new Time(); tt.ticks = String(base + Math.round(f * SC.TPF));
            q.addKey(tt); q.setValueAtKey(tt, p.getValueAtTime(tt), 1);
        }
    }
};
RV.menubar = function () {
    var s = SC.seqByName("Main"), out = [];
    for (var i = 0; i < RV.MB.length; i++) {
        var a = RV.MB[i][0] - 1, b = RV.MB[i][1] + 1, tr = s.videoTracks[1], src = null;
        for (var k = 0; k < tr.clips.numItems; k++) if (SC.fr(tr.clips[k].start) <= a + 1 && SC.fr(tr.clips[k].end) >= b - 1) src = tr.clips[k];
        if (!src) { out.push(a + " no source"); continue; }
        a = Math.max(a, SC.fr(src.start)); b = Math.min(b, SC.fr(src.end));
        var vi = RV.free(s, a, b, 20); if (vi < 0 || vi > 22) { out.push(a + " no free privacy track"); continue; }
        var c = SC.put(s, vi, src.projectItem, a, b, src.inPoint.seconds + (a - SC.fr(src.start)) * 1001 / 24000);
        c.name = "PIXELATE mac menu bar";
        RV.copyMo(src, c);
        var m = SC.fx(s, vi, c, "Mosaic");
        AB.setByName(m, ["Num. Tiles"], 96); AB.setByName(m, ["Tile Height"], 80); AB.setByName(m, ["Tile Roundness"], 20);
        // Crop effect after the Mosaic (clip space), so the band rides the clip's own moves
        SC.fx(s, vi, c, "Crop"); SC.set(c, "Crop", "Bottom", 100 * (1 - 40 / SC.H));
        out.push("V" + (vi + 1) + " " + a + "-" + b);
    }
    return out.join(" ; ");
};
RV.MARK14 = [[3901, 3946, "FIX8 2:42 Mac menu bar pixelated"], [7050, 7069, "FIX8 4:54 zoom-out into the result"], [9545, 9572, "FIX8 6:37 zoom-out, dissolve into Dr. Squatch"],
    [9686, 9730, "FIX8 6:44 Mac menu bar pixelated"], [9733, 9774, "FIX8 6:46 Mac menu bar pixelated"], [9828, 9852, "FIX8 6:50 Mac menu bar pixelated"]];
RV.markers14 = function () {
    var s = SC.seqByName("Main"), m = s.markers, k = m.getFirstMarker(), dead = [], n = 0;
    while (k) { if (k.name.indexOf("FUMBLE") != 0) dead.push(k); k = m.getNextMarker(k); }
    for (var i = 0; i < dead.length; i++) m.deleteMarker(dead[i]);
    for (i = 0; i < RV.MARK14.length; i++) {
        var mk = m.createMarker(SC.sec(RV.MARK14[i][0])); mk.name = RV.MARK14[i][2]; mk.comments = "Phase 14 notes";
        mk.end = SC.sec(RV.MARK14[i][1]); try { mk.setColorByIndex(3); } catch (e) {} n++;
    }
    return dead.length + " removed (fumble markers kept), " + n + " FIX8 added";
};

// ===== Phase 15 =====
// 4:53:14 "abrupt cut: scroll to match the previous frame, then zoom out": the posted-prompt shots now open on the exact
// input-box view of the send shot before them (180 %, bottom-left), so the cut only swaps the typed box for the empty one,
// then ease out to the full frame (fixed point = the bottom-left corner). Same on the 6:37 send so both read alike.
RV.VIN = [1067, 1560, 1.8];
RV.fromInput = function (c, a, b) {
    var m = SC.comp(c, "Motion"); SC.prop(m, "Position").setTimeVarying(false); SC.prop(m, "Scale").setTimeVarying(false);
    N5.bake(c, a, b, function (f) { return [N5.zoomAt(RV.VIN, RV.VFULL, N3.house((f - a) / (b - a))), 0]; });
};
// "use the tab switch, whatever he's mentioning": he never changes tabs at the 6:37 send (fullscreen Amboras from 25:00
// to 36:51); the one real switch is at 37:27. On "Okay. So if you look at this product page from Dr. Squatch" the posted
// shot cuts at full frame (9563) to that switch (rec 2247.12: Chrome windowed on Amboras, the Dr. Squatch tab opens,
// then goes full screen) and runs into the existing page hold/recording at 9602 (rec 2248.75, continuous). The Mac menu
// bar shows for the whole switch: pixelated like the others.
RV.pixTop = function (s, src, a, b) {
    var vi = RV.free(s, a, b, 20); if (vi < 0 || vi > 22) return "no free privacy track";
    var c = SC.put(s, vi, src.projectItem, a, b, src.inPoint.seconds + (a - SC.fr(src.start)) * 1001 / 24000);
    c.name = "PIXELATE mac menu bar"; RV.copyMo(src, c);
    var m = SC.fx(s, vi, c, "Mosaic");
    AB.setByName(m, ["Num. Tiles"], 96); AB.setByName(m, ["Tile Height"], 80); AB.setByName(m, ["Tile Roundness"], 20);
    SC.fx(s, vi, c, "Crop"); SC.set(c, "Crop", "Bottom", 100 * (1 - 40 / SC.H));
    return "V" + (vi + 1) + " " + a + "-" + b;
};
RV.p15 = function () {
    SC.assets();
    var s = SC.seqByName("Main"), out = [];
    var A = SC.clipAt(s.videoTracks[2], 7046); RV.fromInput(A, 7049, 7069); out.push("4:53 " + A.name);
    var B = SC.clipAt(s.videoTracks[18], 9543), op = SC.prop(SC.comp(B, "Opacity"), "Opacity");
    op.setTimeVarying(false); op.setValue(100, 1);
    var T = SC.put(s, 18, SC.B, 9563, 9602, 2247.12); T.name = "TAB SWITCH Amboras to Dr. Squatch (rec 37:27)";
    RV.fromInput(B, 9546, 9563); out.push("6:37 " + B.name + " " + SC.fr(B.start) + "-" + SC.fr(B.end));
    out.push(T.name + " " + SC.fr(T.start) + "-" + SC.fr(T.end));
    out.push(RV.pixTop(s, T, 9563, 9600));
    return out.join(" ; ");
};
RV.MARK15 = [[7046, 7069, "FIX9 4:53 send cut matched, then zoom out"], [9543, 9563, "FIX9 6:37 send cut matched, then zoom out"],
    [9563, 9602, "FIX9 6:38 real tab switch to Dr. Squatch (menu bar pixelated)"]];
RV.markers15 = function () {
    var s = SC.seqByName("Main"), m = s.markers, k = m.getFirstMarker(), dead = [], n = 0;
    while (k) { if (k.name.indexOf("FUMBLE") != 0) dead.push(k); k = m.getNextMarker(k); }
    for (var i = 0; i < dead.length; i++) m.deleteMarker(dead[i]);
    for (i = 0; i < RV.MARK15.length; i++) {
        var mk = m.createMarker(SC.sec(RV.MARK15[i][0])); mk.name = RV.MARK15[i][2]; mk.comments = "Phase 15 notes";
        mk.end = SC.sec(RV.MARK15[i][1]); try { mk.setColorByIndex(3); } catch (e) {} n++;
    }
    return dead.length + " removed (fumble markers kept), " + n + " FIX9 added";
};
