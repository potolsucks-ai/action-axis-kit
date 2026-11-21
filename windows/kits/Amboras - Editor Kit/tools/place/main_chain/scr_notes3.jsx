// scr_notes3.jsx - Phase 7 review notes (body). One function per note; each says which note it answers.
// Needs scr_lib.jsx, scr_main_place.jsx, scr_r3_build.jsx, scr_ab_build.jsx. Usage: N3.<fix>()
var N3 = {};

// 09:51:04-09:57:10 "keep the continuous screen recording running ... show the AI generating the response ... follow
// his interaction as he clicks into the image". The A/B recording plays straight on from the send (rec 165.9): Dots
// working ("...") under "now I'm just going to wait" (14176-14264, rec 165.9-169.6), easing out from the chat zoom to the
// full window over the last second, then the reply with the three previews (rec 538.9) on "so it's come back to me",
// his click into the first preview and the recording's own zoom, landing on the Quick Look at rec 542.0 = the hold at 14338.
// The hold now starts at full frame too and eases into its sticky-bar framing (no zoom jump on the cut).
N3.LIVE_IN = 542.0 - SC.sec(14338 - 14264);
N3.liveViews = function () {
    return [[13975, AB.CHAT, "h"], [14240, AB.CHAT, "s"], [14264, AB.Z1, "h"],
            [14338, AB.Z1, "s"], [14362, AB.STICKY_TOP, "h"], [14427, AB.STICKY_TOP, "s"], [14451, AB.STICKY_BAR, "h"],
            [14537, AB.Z1, "s"]];
};
N3.live = function () {
    AB.assets();
    var s = SC.seqByName("Main"), out = [], V2 = s.videoTracks[1];
    out.push(MP.unbake(AB.views(), 1, 1, 14176, 14177));
    out.push(MP.unbake(AB.views(), 1, 1, 14338, 14339));
    var c = SC.clipAt(V2, 14176);
    c.end = SC.time(14264);
    var r = AB.play(s, 14264, 14338, N3.LIVE_IN);
    out.push("V2 " + c.name + " " + SC.fr(c.start) + "-" + SC.fr(c.end) + ", " + r.name + " " + SC.fr(r.start) + "-" + SC.fr(r.end));
    out.push(MP.bake(N3.liveViews(), 1, 1, 14176, 14339));
    out.push(R3.pip(s, [[14189, 14338]]));
    return out.join(" | ");
};

// Smooth zoom baker. MP.bake gives Premiere two keys per move, and Premiere moves Position linearly, so pans read
// mechanical. Here every moving segment gets a key every 2 frames (linear between them) that follows the curve, with
// the default anchor: Position = c0 + (P - cv) z, Scale = sf z (P, sf = the clip's own static Motion). Segment modes:
// "e" = house curve cubic-bezier(0.25, 0, 0.10, 1) to the next key, "c" = linear creep, "s" = smoothstep, "h" = hold.
N3.house = function (x) {
    var u = x;
    for (var i = 0; i < 12; i++) {
        var xu = 3 * (1 - u) * (1 - u) * u * 0.25 + 3 * (1 - u) * u * u * 0.10 + u * u * u - x;
        var dx = 3 * (1 - u) * (1 - u) * 0.25 + 6 * (1 - u) * u * (0.10 - 0.25) + 3 * u * u * (1 - 0.10);
        if (Math.abs(dx) < 1e-6) break; u = Math.min(1, Math.max(0, u - xu / dx));
    }
    return 3 * (1 - u) * u * u + u * u * u;
};
N3.viewAt = function (views, f) {
    var k = -1;
    for (var i = 0; i < views.length; i++) if (views[i][0] <= f) k = i;
    if (k < 0) return [1920, 1080, 1, "h"];
    var v = views[k][1], m = views[k][2];
    if (m == "h" || k == views.length - 1) return [v[0], v[1], v[2], "h"];
    var w = views[k + 1][1], t = (f - views[k][0]) / (views[k + 1][0] - views[k][0]);
    var e = m == "e" ? N3.house(t) : m == "s" ? t * t * (3 - 2 * t) : t;
    return [v[0] + (w[0] - v[0]) * e, v[1] + (w[1] - v[1]) * e, v[2] + (w[2] - v[2]) * e, m];
};
N3.bakeClip = function (c, views) {
    var mo = SC.comp(c, "Motion"), ps = SC.prop(mo, "Position"), sc = SC.prop(mo, "Scale");
    var cs = SC.fr(c.start), ce = SC.fr(c.end), p0 = ps.getValue(), sf = sc.getValue() / 100, P = [p0[0] * SC.W, p0[1] * SC.H];
    var isKey = {};
    for (var i = 0; i < views.length; i++) isKey[views[i][0]] = true;
    ps.setTimeVarying(true); sc.setTimeVarying(true);
    var base = Number(c.inPoint.ticks) - Number(c.start.ticks), n = 0;
    for (var f = cs; f <= ce; f++) {
        var v = N3.viewAt(views, f), prev = f > cs ? N3.viewAt(views, f - 1) : null;
        var moving = v[3] != "h", lastMove = prev && prev[3] != "h";
        if (!(f == cs || isKey[f] || (moving && (f - cs) % 2 == 0) || (lastMove && !moving) || f == ce)) continue;
        var t = new Time(); t.ticks = String(base + Math.round(f * SC.TPF));
        try {
            ps.addKey(t); ps.setValueAtKey(t, [(SC.W / 2 + (P[0] - v[0]) * v[2]) / SC.W, (SC.H / 2 + (P[1] - v[1]) * v[2]) / SC.H], 1);
            sc.addKey(t); sc.setValueAtKey(t, sf * v[2] * 100, 1);
            ps.setInterpolationTypeAtKey(t, moving ? 0 : 4, 1); sc.setInterpolationTypeAtKey(t, moving ? 0 : 4, 1);
            n++;
        } catch (e) { if (f < ce) throw e; }                                   // a key on a still's last frame may be refused
    }
    return n;
};
// clips overlapping a..b, never a disabled one (those are your switches; they stay exactly as they are)
N3.inRange = function (c, a, b) { return !c.disabled && SC.fr(c.start) < b && SC.fr(c.end) > a; };
// MP.unbake, clip by clip, on the clips N3.inRange picks
N3.unbakeMP = function (views, a, b) {
    var s = SC.seqByName("Main"), n = 0;
    for (var v = 1; v <= SC.LAST; v++) {
        var tr = s.videoTracks[v], hit = [];
        for (var k = 0; k < tr.clips.numItems; k++) if (N3.inRange(tr.clips[k], a, b)) hit.push(SC.fr(tr.clips[k].start));
        for (var j = 0; j < hit.length; j++) n += parseInt(MP.unbake(views, v, v, hit[j], hit[j] + 1), 10);
    }
    return n + " clips unbaked (MP)";
};
// undo N3.bakeClip: the first key holds the view at the clip start, so P = cv + (X - c0) / z, sf = k / z
N3.unbakeClip = function (c, views) {
    var mo = SC.comp(c, "Motion"), ps = SC.prop(mo, "Position"), sc = SC.prop(mo, "Scale");
    if (!ps.isTimeVarying()) return 0;
    var k0 = ps.getKeys()[0], X = ps.getValueAtKey(k0), k = sc.getValueAtKey(k0) / 100, v = N3.viewAt(views, SC.fr(c.start));
    ps.setTimeVarying(false); sc.setTimeVarying(false);
    ps.setValue([(v[0] + (X[0] * SC.W - SC.W / 2) / v[2]) / SC.W, (v[1] + (X[1] * SC.H - SC.H / 2) / v[2]) / SC.H], 1);
    sc.setValue(k * 100 / v[2], 1);
    return 1;
};
N3.unbake = function (views, a, b) {
    var s = SC.seqByName("Main"), n = 0;
    for (var v = 1; v <= SC.LAST; v++) {
        var tr = s.videoTracks[v];
        for (var k = 0; k < tr.clips.numItems; k++) { var c = tr.clips[k]; if (N3.inRange(c, a, b)) n += N3.unbakeClip(c, views); }
    }
    return n + " clips unbaked";
};
// bake views into every clip on V2..V23 starting in a..b (skips clips with Motion keys, reported)
N3.bake = function (views, a, b) {
    var s = SC.seqByName("Main"), n = 0, skipped = [];
    for (var v = 1; v <= SC.LAST; v++) {
        var tr = s.videoTracks[v];
        for (var k = 0; k < tr.clips.numItems; k++) {
            var c = tr.clips[k], cs = SC.fr(c.start);
            if (!N3.inRange(c, a, b)) continue;
            var mo = SC.comp(c, "Motion");
            if (SC.prop(mo, "Position").isTimeVarying() || SC.prop(mo, "Scale").isTimeVarying()) { skipped.push(c.name + "@" + cs); continue; }
            N3.bakeClip(c, views); n++;
        }
    }
    return n + " clips baked smooth" + (skipped.length ? ", SKIPPED: " + skipped.join(" ") : "");
};

// 01:06:00 / 01:41:04 / 08:19:01 "way over-zoomed on the Muse brief ... start with the full screen recording so the tool
// is obvious, then a gentle, subtle punch-in just enough to read ... show the prior chat and the incoming answer".
// 01:17:23 "bad in-out-in zoom ... after the highlight, smoothly scroll down to the bottom where the typing continues".
// M_0524_09: full frame, then 1.3x on the brief (prior message and the closing reply line stay in frame), a slow creep
// while the highlights run, then a house-curve pan down to the message box. The recording (PLAY M 350.80) takes over
// at 1871 on the same framing (MuseTest at 120 % lines up 1:1 with the still), holds through the typing, then eases out.
N3.MUSE = {
    READ: [1590, 1250, 1.3], READ2: [1600, 1240, 1.34], TS: [1640, 1312, 1.3], TR: [1640, 1312, 1.3]
};
N3.museViews = function () {
    var Z = MP.Z1, M = N3.MUSE;
    return {
        still: [[1578, Z, "h"], [1590, Z, "e"], [1622, M.READ, "c"], [1836, M.READ2, "e"], [1868, M.TS, "h"]],
        rec: [[1871, M.TR, "h"], [1990, M.TR, "e"], [2015, Z, "h"]],
        again: [[2417, Z, "h"], [2424, Z, "e"], [2456, M.READ, "c"], [2472, M.READ2, "h"]]
    };
};
N3.muse = function () {
    AB.assets();
    var s = SC.seqByName("Main"), out = [], V = N3.museViews();
    out.push(MP.unbake(R1.views(), 1, SC.LAST, 1578, 2016));
    out.push(MP.unbake(R1.views(), 1, SC.LAST, 2417, 2472));
    // the private activity panel (x 3290+) shows while the still is wide: pixelated like the inbox
    var p1 = AB.pix(s, 1578, 1871, null, "M_0524_09", 3290, 0, SC.W, SC.H); p1.name = "PIXELATE activity panel";
    var p2 = AB.pix(s, 2417, 2472, null, "M_0524_09", 3290, 0, SC.W, SC.H); p2.name = "PIXELATE activity panel";
    out.push(N3.bake(V.still, 1578, 1871));
    out.push(N3.bake(V.rec, 1871, 2016));
    out.push(N3.bake(V.again, 2417, 2472));
    return out.join(" | ");
};

// 08:18:05-08:24:01 "zooms not smooth ... way slower and softer, a very slow, continuous creeping zoom". The recap's six
// shots were each pushed to their own 1.45-1.5x framing with a short push, so the scale jumped on every cut. Now one
// continuous creep, full frame 1.00 -> 1.06 across 11957-12097, centred, linear: each cut continues the same move.
// The brief still is full frame here, so its inbox and activity panel get pixelated like at 01:06.
N3.recapViews = function () { return [[11957, MP.Z1, "c"], [12097, [1920, 1080, 1.06], "h"]]; };
N3.recap = function () {
    AB.assets();
    var s = SC.seqByName("Main"), out = [];
    out.push(MP.unbake(N2.views(), 1, SC.LAST, N2.A, N2.B));
    var p1 = AB.pix(s, 11957, 11990, null, "M_0524_09", 3290, 0, SC.W, SC.H); p1.name = "PIXELATE activity panel";
    var p2 = AB.pix(s, 11957, 11990, null, "M_0524_09", 1150, 0, 2040, 340); p2.name = "PIXELATE inbox";
    out.push(N3.bake(N3.recapViews(), N2.A, N2.B));
    return out.join(" | ");
};

// Round 2 zoom notes. The new table is R2M.views with these changes, baked smooth on the clips each change touches:
//  02:16:17 "stay completely zoomed out first, and zoom in as soon as the chatting starts" + 02:29:19 "start the zoom-in
//    here": full frame from 3214 through the image drops, easing into the chat on 3595 ("telling it, just use it as
//    context") and holding there to the five-product reply.
//  03:04:07 "should be fully zoomed out, because he talks about changes on the right side": the prompt framing eases out
//    on "on the right hand side" (4390-4414) and stays out to 4535; the PiP flips bottom-left on the A-roll cut at 4423
//    so the right-hand preview is clear.
//  04:47:18 "shouldn't this just zoom out from here? why scroll up instead of zooming out?": agreed; the prompt framing
//    eases out to full frame on 6906 (was a pan up to the reference card) and the sent message holds full frame.
N3.r2Views = function () {
    var Z = MP.Z1, P = MP.PROMPT;
    return [[3158, R2M.MUSE, "h"], [3214, Z, "h"], [3595, Z, "e"], [3620, R2M.CHAT, "h"], [3752, R2M.RES17, "h"], [3901, Z, "h"],
            [3966, Z, "s"], [3990, P, "h"], [4390, P, "e"], [4414, Z, "h"], [4535, Z, "h"],
            [6755, Z, "s"], [6779, P, "h"], [6906, P, "e"], [6930, Z, "h"], [7100, Z, "h"]];
};
N3.r2 = function (part) {
    var s = SC.seqByName("Main"), V = N3.r2Views(), out = [];
    var R = { a: [3214, 3752], b: [4390, 4535], c: [6906, 7100] }[part];
    out.push(N3.unbakeMP(R2M.views(), R[0], R[1]));
    out.push(N3.bake(V, R[0], R[1]));
    if (part == "b") {
        var T = s.videoTracks[23], n = 0;
        for (var k = 0; k < T.clips.numItems; k++) { var c = T.clips[k], cs = SC.fr(c.start); if (cs >= 4423 && cs < 4535) { SC.set(c, "Motion", "Position", [434 / SC.W, 1682 / SC.H]); n++; } }
        out.push("PiP left " + n);
    }
    return out.join(" | ");
};

// 02:42:13 "include the recording's navigation to the Dr Squatch webpage instead of an abrupt cut". The B_1020_00 still
// (Squatch home, rec 620.0) is replaced by the recording itself from rec 617.29: our Stone Face page, his switch to the
// Squatch tab on "now I'm going to go into", the page jumping to its top, landing on rec 620.0 at 3966 where the held
// still takes over (same frame). The replaced still is kept, disabled, on V26 as an archive.
N3.nav = function () {
    SC.assets();
    var s = SC.seqByName("Main"), V2 = s.videoTracks[1], old = SC.clipAt(V2, 3901), out = [];
    var ar = SC.put(s, 25, old.projectItem, 3901, 3966, null); ar.name = "ARCHIVE B_1020_00 (replaced by the navigation play)"; ar.disabled = true;
    var c = SC.play(s, 3901, 3966, 620.0 - SC.sec(65));
    out.push(c.name + " " + SC.fr(c.start) + "-" + SC.fr(c.end) + ", archive V26 " + SC.fr(ar.start) + "-" + SC.fr(ar.end));
    var nx = SC.clipAt(V2, 3966); out.push("next " + nx.name + " " + SC.fr(nx.start));
    return out.join(" | ");
};

// 06:33:15 "he starts saying 'Look at the' right here, but it shows way too early; sync it to when he starts that line".
// "Look at the" ends prompt line 1 (x 912-1041), so it was revealed with "...the rounded corners on buttons." at 9355.
// A second cover keeps those three words hidden until he says them (9442-9454); line 2 already follows his reading.
N3.lookAt = function () {
    SC.assets();
    var s = SC.seqByName("Main"), c = SC.cover(s, 9180, 9442, 9454, 912, 1929, 1041, 1961);
    c.name = "REVEAL @9442 Look at the";
    return SC.fr(c.start) + "-" + SC.fr(c.end) + " V" + (SC.trackOf(s, c) + 1) + " | " + MP.bake(R2M.views(), 1, SC.LAST, 9180, 9181);
};

// dense keys on one property: value eases v0 -> v1 over Main frames f0..f1 on the house curve ("e") or linearly ("c"),
// one key per frame (linear between), so Premiere plays the curve exactly. Vector values ease per component.
N3.dense = function (c, prop, f0, f1, v0, v1, mode, step) {
    prop.setTimeVarying(true);
    var base = Number(c.inPoint.ticks) - Number(c.start.ticks), st = step || 1;
    for (var f = f0; ; f = Math.min(f + st, f1)) {
        var x = (f - f0) / (f1 - f0), e = mode == "c" ? x : N3.house(x), v;
        if (v0 instanceof Array) { v = []; for (var d = 0; d < v0.length; d++) v.push(v0[d] + (v1[d] - v0[d]) * e); } else v = v0 + (v1 - v0) * e;
        var t = new Time(); t.ticks = String(base + Math.round(f * SC.TPF));
        prop.addKey(t); prop.setValueAtKey(t, v, 1); prop.setInterpolationTypeAtKey(t, 0, 1);
        if (f == f1) break;
    }
};
// 03:13:15 "the animation cards aren't moving smoothly and the drop shadow is missing". The Squatch / Stone Face cards
// (V18 B_1020_00 from 4608, V19 B_0930_00 6 f later) slid up 40 px on two linear Position keys. Now the house system:
// slide-up 40 px over 1 s on the house curve + 0.4 s fade, then a 2.5 % drift across the rest of their life, and a soft
// drop shadow under each (Drop Shadow after Rounded Crop, so it follows the rounded corners; values in source pixels
// because the effect runs before Motion's 44 %: 30 px drop and 110 px softness on screen, 20 %).
N3.side = function () {
    var s = SC.seqByName("Main"), out = [], L = [[17, 4608], [18, 4614]];
    for (var i = 0; i < L.length; i++) {
        var c = SC.clipAt(s.videoTracks[L[i][0]], L[i][1]), f0 = L[i][1], end = SC.fr(c.end);
        var mo = SC.comp(c, "Motion"), ps = SC.prop(mo, "Position"), sc = SC.prop(mo, "Scale"), op = SC.prop(SC.comp(c, "Opacity"), "Opacity");
        var p1 = ps.getValueAtKey(ps.getKeys()[ps.getKeys().length - 1]), p0 = [p1[0], p1[1] + 40 / SC.H];
        ps.setTimeVarying(false); op.setTimeVarying(false); sc.setTimeVarying(false);
        N3.dense(c, ps, f0, f0 + 24, p0, p1, "e");
        N3.dense(c, op, f0, f0 + 10, 0, 100, "e");
        N3.dense(c, sc, f0 + 24, end, 44, 44 * 1.025, "e", 3);
        var sh = SC.fx(s, L[i][0], c, "Drop Shadow");
        var set = function (n, v) { for (var k = 0; k < sh.properties.numItems; k++) if (sh.properties[k].displayName == n) { sh.properties[k].setValue(v, 1); return 1; } return 0; };
        var ok = set("Opacity", 20) + set("Direction", 180) + set("Distance", 68) + set("Softness", 250);
        out.push(c.name + " " + f0 + "-" + end + " shadow props " + ok);
    }
    return out.join(" | ");
};
