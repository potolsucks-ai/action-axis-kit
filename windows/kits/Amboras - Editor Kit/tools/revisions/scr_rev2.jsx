// scr_rev2.jsx - Revision 02 (Frame.io PDF, Action Axis). Load after chain.jsx + scr_rev1.jsx. Times = current Main frames.
var R2 = {};
// Rebuild recording in windowed Chrome: macOS menu bar + Chrome bar at y 0-118, the page from y 120, window edge ~2130.
// Crop to the page = 107.5 % with the page's top on the frame top (y 120 -> 0, y 2130 -> 2160).
R2.PAGE = [0.5, 1032 / 2160, 107.5];
R2.arch = function (c, why) { c.disabled = true; c.name = "ARCHIVE " + c.name + " (" + why + ")"; };

// #12 6:39-6:49 crop to the web page; the Amboras builder (rec 2253.5-2263.5) no longer flashes in at 6:44.
//   V2 9553-9722 keeps playing to 9706 (rec 2253.42, last Squatch frame), cropped.
//   V3 9706-9866 continues the Squatch page from rec 2263.8: benefits land near "benefits" (9714), the reviews on
//   "review section" (9805 -> rec 2268.3).
// #14 6:50:12 the old V2 clip 9722-9866 slid the whole recording up from y +1080 (9823-9847), so the menu bar (and its
//   pixelate copy) crossed the middle of the frame. That clip is archived; the pixelates are not needed after the crop.
R2.n12 = function () {
    SC.assets();
    var s = SC.seqByName("Main"), v2 = s.videoTracks[1], out = [];
    if (RV.free(s, 9706, 9866, 2) != 2) return "V3 busy";
    var a = SC.clipAt(v2, 9553); RV.mo(a, [R2.PAGE[0], R2.PAGE[1], R2.PAGE[2]]); out.push(a.name + " cropped");
    var b = SC.clipAt(v2, 9722); R2.arch(b, "rev02 #12/#14: builder glimpse + slide"); out.push(b.name);
    var c = SC.put(s, 2, SC.B, 9706, 9866, 2263.8); c.name = "SQUATCH page cont. (rec 2263.8), cropped to page";
    RV.mo(c, R2.PAGE); out.push(c.name);
    var sp = SC.clipAt(s.videoTracks[17], 9649); RV.mo(sp, R2.PAGE); out.push(sp.name + " cropped to match");
    var P = [9678, 9725, 9820];
    for (var i = 0; i < P.length; i++) { var p = SC.clipAt(s.videoTracks[20], P[i]); if (p) { R2.arch(p, "rev02 #12 cropped instead"); out.push(p.name); } }
    return out.join(" ; ");
};
// n12 check: at rec 2253.25 and 2263.8-2264.2 Chrome shows an extra bar (page from y 168), and the tab switches to
// Google at 2269.3. Crop now y 170-2130 (110.2 %) on every span; the continuation (re-laid over the n12 one) starts at
// 2264.35, after the bar has closed (reviews settle at 2268.4 -> 9803, "review section" 9805), and the last clean
// reviews frame (rec 2269.2) holds 9822-9866 instead of running into the Google tab.
R2.PAGE = [0.5, 1002.8 / 2160, 110.2];
R2.n12b = function () {
    SC.assets();
    var s = SC.seqByName("Main"), out = [];
    var a = SC.clipAt(s.videoTracks[1], 9553); RV.mo(a, R2.PAGE);
    var c = SC.put(s, 2, SC.B, 9706, 9822, 2264.35); c.name = "SQUATCH page cont. (rec 2264.35), cropped to page"; RV.mo(c, R2.PAGE);
    var h = SC.put(s, 2, SC.still("B_3749_06_reviews"), 9822, 9866); h.name = "HOLD reviews (rec 2269.2, before the Google tab)"; RV.mo(h, R2.PAGE);
    var sp = SC.clipAt(s.videoTracks[17], 9649); RV.mo(sp, R2.PAGE);
    var tr = s.videoTracks[2];
    for (var i = 0; i < tr.clips.numItems; i++) { var k = tr.clips[i]; if (SC.fr(k.end) > 9700 && SC.fr(k.start) < 9870) out.push(SC.fr(k.start) + "-" + SC.fr(k.end) + " " + k.name + " in " + k.inPoint.seconds.toFixed(3)); }
    return out.join(" ; ");
};

// #11 2:43:00 Amboras builder + Squatch tab in windowed Chrome (bars to y 170 on the builder, y 136 on the Squatch tab)
//   until rec 619.10, when the Squatch page opens with no browser bar. Crop y 172+ (108.65 %) on 3901-3945, hold key
//   back to the full frame at 3946 (the picture changes completely on that frame anyway). V21 pixelate archived.
R2.n11 = function () {
    var s = SC.seqByName("Main"), c = SC.clipAt(s.videoTracks[1], 3901), m = SC.comp(c, "Motion");
    var P = SC.prop(m, "Position"), Z = SC.prop(m, "Scale");
    SC.keys(c, P, [[3901, [0.5, 986.6 / 2160]], [3946, [0.5, 0.5]]], 4);
    SC.keys(c, Z, [[3901, 108.65], [3946, 100]], 4);
    var p = SC.clipAt(s.videoTracks[20], 3901); if (p) R2.arch(p, "rev02 #11 cropped instead");
    return c.name + " keyed ; " + (p ? p.name : "no pixelate");
};

// #5 1:30:04 the Muse input box showed the email prompt before he types it. V2 2057-2187 now uses M_0646_21_noinput
//   (same frame, box empty with the "Message" placeholder) with the same Motion; the original still is kept, disabled,
//   on the first free track as ARCHIVE. The V3-V7 highlight crops are on the palette lines, not the box: unchanged.
R2.n5 = function () {
    var s = SC.seqByName("Main"), o = SC.clipAt(s.videoTracks[1], 2057);
    if (o.name.indexOf("noinput") >= 0) return "done already";
    var vi = RV.free(s, 2057, 2187, 7); if (vi < 0) return "no free track";
    var arc = SC.put(s, vi, o.projectItem, 2057, 2187); RV.copyMo(o, arc); R2.arch(arc, "rev02 #5 typed prompt showing");
    var c = SC.put(s, 1, SC.still("M_0646_21_noinput"), 2057, 2187); RV.copyMo(arc, c); c.name = "M_0646_21_noinput.png";
    return "V" + (vi + 1) + " " + arc.name + " ; V2 " + c.name + " " + SC.fr(c.start) + "-" + SC.fr(c.end);
};

// #1 0:30:12 "show upcoming section here like we did previously": the HK13b LATER IN THE VIDEO tease (AE) plus his
//   webcam PiP, bottom-left like Amboras 1 (the label sits centre-bottom), 726-856.
R2.n1 = function () {
    var s = SC.seqByName("Main");
    if (s.videoTracks[23].clips.numItems && SC.clipAt(s.videoTracks[23], 726)) return "V24 busy";
    var r = R3.pip(s, [[726, 856]]), c = SC.clipAt(s.videoTracks[23], 726);
    SC.set(c, "Motion", "Position", [434 / SC.W, 1682 / SC.H]); c.name = "PIP tease (bottom-left)";
    return r + " ; " + c.name + " " + SC.fr(c.start) + "-" + SC.fr(c.end);
};

// #16 8:38:21 "switching fast": the Dots board faded to the A-roll (board 12445-12453, card 12449-12453), 10 f of
//   A-roll, then the dashboard screen at 12463. The screen (V2 still, V22 privacy copy, V24 PiP) now starts at 12445 under
//   the board, so the board dissolves straight into the real Amboras dashboard (its own card shows the same page).
R2.n16 = function () {
    var s = SC.seqByName("Main"), out = [], T = [1, 21, 23];
    for (var i = 0; i < T.length; i++) {
        var c = SC.clipAt(s.videoTracks[T[i]], 12463); if (!c) { out.push("V" + (T[i] + 1) + " none"); continue; }
        var e = c.end.ticks; c.start = SC.time(12445);
        out.push("V" + (T[i] + 1) + " " + c.name + " " + SC.fr(c.start) + "-" + SC.fr(c.end) + (c.end.ticks == e ? "" : " END MOVED") + " in " + c.inPoint.seconds.toFixed(3));
    }
    return out.join(" ; ");
};

// #16 per the user ("don't fade out to the A-roll; hold the card until the screen recording starts, then cut"): n16 is
//   undone (V2 / V22 back to 12463; the 12445 PiP piece archived), the board's fades are gone in AE (hk_rev3e.jsx) and the
//   V26 board clip runs to 12463: board at full, hard cut to the dashboard screen.
R2.n16b = function () {
    var s = SC.seqByName("Main"), out = [];
    var T = [1, 21]; for (var i = 0; i < T.length; i++) { var c = SC.clipAt(s.videoTracks[T[i]], 12445); if (c) { c.start = SC.time(12463); out.push("V" + (T[i] + 1) + " " + SC.fr(c.start) + "-" + SC.fr(c.end)); } }
    var p = SC.clipAt(s.videoTracks[23], 12445); if (p) { R2.arch(p, "rev02 #16 dissolve dropped"); out.push(p.name); }
    var b = SC.clipAt(s.videoTracks[25], 12270); b.end = SC.time(12463); out.push("V26 " + b.name + " " + SC.fr(b.start) + "-" + SC.fr(b.end));
    return out.join(" ; ");
};

// #17 8:55:18 "Remove this typing part": the A-roll clip 12817-12863 (V1 + A1, source 1128.502) is him silently typing
//   between "open AI dots." (ends 12813) and "So I'm logged into" (starts 12864); both cuts sit on near-silent frames.
//   It is removed and every later clip on every track moves 46 f earlier (linked pairs checked so nothing moves twice).
//   The removed clip is kept in _Backups/Amboras 2_20261104_Phase17_rev02_pre_ripple17.prproj.
R2.n17 = function () {
    var s = SC.seqByName("Main"), A = 12817, B = 12863, D = B - A;
    var v = SC.clipAt(s.videoTracks[0], A), au = SC.clipAt(s.audioTracks[0], A);
    if (!v || SC.fr(v.end) != B) return "V1 clip not found / changed";
    var items = [], groups = [s.videoTracks, s.audioTracks];
    for (var g = 0; g < 2; g++) for (var t = 0; t < groups[g].numTracks; t++) { var tr = groups[g][t];
        for (var i = 0; i < tr.clips.numItems; i++) { var c = tr.clips[i]; if (SC.fr(c.start) >= B) items.push({ c: c, f: SC.fr(c.start), k: (g ? "A" : "V") + (t + 1) }); } }
    items.sort(function (x, y) { return x.f - y.f; });
    v.remove(false, false); if (au && SC.fr(au.end) == B) au.remove(false, false);
    var off = new Time(); off.ticks = String(-Math.round(D * SC.TPF)); var moved = 0, skip = 0, bad = [];
    for (var j = 0; j < items.length; j++) {
        var it = items[j], now = SC.fr(it.c.start);
        if (now == it.f - D) { skip++; continue; }
        if (now != it.f) { bad.push(it.k + "@" + it.f + "->" + now); continue; }
        it.c.move(off); moved++;
        if (SC.fr(it.c.start) != it.f - D) bad.push(it.k + "@" + it.f + " now " + SC.fr(it.c.start));
    }
    return "removed V1/A1 " + A + "-" + B + " ; " + items.length + " later clips: moved " + moved + ", linked " + skip + (bad.length ? " ; BAD " + bad.slice(0, 10).join(", ") : " ; all at -" + D);
};

// #10 0:00:03 grade washed out -> match Amboras 1. In the A-Roll nest (user's instruction): his V3 Lumetri layers (main
//   0-1560.56 on C3083, tail on C3084 shot after the light changed) are turned off, fresh adjustment layers with Lumetri go
//   on V4 over the same spans, set up the same way (Basic Correction + Creative sharpen + vignette), then graded to the
//   Amboras 1 render. V2 (the LogC -> Rec709 LUT layer) is not touched.
R2.LU = function (c) { return SC.comp(c, "Lumetri Color"); };
R2.LP = [14, 15, 16, 19, 20, 21, 22, 23, 24, 41, 42, 43, 110, 111, 112, 113];   // Lumetri property indices used here
R2.lset = function (c, vals) { var l = R2.LU(c); for (var k in vals) l.properties[Number(k)].setValue(vals[k], 1); };
R2.lget = function (c) { var l = R2.LU(c), o = []; for (var i = 0; i < R2.LP.length; i++) { var v = l.properties[R2.LP[i]].getValue(); o.push(R2.LP[i] + "=" + (typeof v == "number" ? Math.round(v * 100) / 100 : v)); } return o.join(" "); };
R2.nest = function () { return SC.seqByName("A-Roll"); };
R2.n10setup = function () {
    var n = R2.nest(), v3 = n.videoTracks[2], v4 = n.videoTracks[3], out = [];
    if (v4.clips.numItems) return "V4 not empty";
    for (var i = 0; i < v3.clips.numItems; i++) {
        var u = v3.clips[i], it = u.projectItem;
        it.setInPoint(0, 4); it.setOutPoint(u.end.seconds - u.start.seconds, 4);
        v4.overwriteClip(it, u.start.seconds); it.clearInPoint(); it.clearOutPoint();
    }
    for (i = 0; i < v4.clips.numItems; i++) {
        var c = v4.clips[i], u2 = v3.clips[i];
        if (Math.abs(c.end.seconds - u2.end.seconds) > 0.02) { try { c.end = u2.end; } catch (e) {} }
        SC.fx(n, 3, c, "Lumetri Color");
        var lu = R2.LU(u2), vals = {};
        for (var k = 0; k < R2.LP.length; k++) vals[R2.LP[k]] = lu.properties[R2.LP[k]].getValue();
        R2.lset(c, vals);
        c.name = (i ? "GRADE tail (rev02, match Amboras 1)" : "GRADE main (rev02, match Amboras 1)");
        out.push("V4 " + c.start.seconds.toFixed(2) + "-" + c.end.seconds.toFixed(2) + " " + c.name);
    }
    for (i = 0; i < v3.clips.numItems; i++) v3.clips[i].disabled = true;
    out.push("V3 x" + v3.clips.numItems + " disabled");
    return out.join(" ; ");
};
// frames of the nest for measuring the grade (QE export is asynchronous: the caller waits for the files)
R2.TM = [60, 250, 500, 800, 1100, 1400]; R2.TT = [1575, 1610, 1650, 1680];
R2.grab = function (dir, tag) {
    app.enableQE(); var n = R2.nest(), prev = app.project.activeSequence; app.project.activeSequence = n;
    var q = qe.project.getActiveSequence(), T = R2.TM.concat(R2.TT), out = [];
    function p2(x) { return (x < 10 ? "0" : "") + x; }
    for (var i = 0; i < T.length; i++) {
        var f = Math.round(T[i] * 24000 / 1001), ff = f % 24, s = Math.floor(f / 24);
        var tc = p2(Math.floor(s / 3600)) + ":" + p2(Math.floor(s / 60) % 60) + ":" + p2(s % 60) + ":" + p2(ff);
        q.exportFramePNG(tc, dir + "/" + tag + "_" + (i < R2.TM.length ? "m" : "t") + "_" + T[i]); out.push(tc);
    }
    app.project.activeSequence = prev; return out.join(" ");
};
// any set of nest times (seconds) -> dir/tag_<i>_<t>.png
R2.grabT = function (dir, tag, T) {
    app.enableQE(); var n = R2.nest(), prev = app.project.activeSequence; app.project.activeSequence = n;
    var q = qe.project.getActiveSequence(); function p2(x) { return (x < 10 ? "0" : "") + x; }
    for (var i = 0; i < T.length; i++) {
        var f = Math.round(T[i] * 24000 / 1001), ff = f % 24, s = Math.floor(f / 24);
        q.exportFramePNG(p2(Math.floor(s / 3600)) + ":" + p2(Math.floor(s / 60) % 60) + ":" + p2(s % 60) + ":" + p2(ff), dir + "/" + tag + "_" + p2(i) + "_" + T[i]);
    }
    app.project.activeSequence = prev; return T.length + " frames";
};
// #10 final: the room got brighter during the C3083 take (clean wall 158 at 40 s -> 172 at 1200 s; Amboras 1 holds ~157),
//   so the main layer's Exposure follows it down (linear keys: a slow correction, not a move). Whites lower for the window /
//   upper wall (p98 212 vs 196), a touch warmer (Amboras 1 wall R-B ~14).
R2.lkeys = function (c, idx, keys) {
    var p = R2.LU(c).properties[idx]; p.setTimeVarying(false); p.setTimeVarying(true);
    for (var i = 0; i < keys.length; i++) {
        var t = new Time(); t.seconds = keys[i][0] - c.start.seconds + c.inPoint.seconds;
        p.addKey(t); p.setValueAtKey(t, keys[i][1], 1); try { p.setInterpolationTypeAtKey(t, 0, 1); } catch (e) {}
    }
};

// #10 FINAL values (set interactively with the R2.lset / R2.lkeys calls above, measured against the Amboras 1 render):
//   main (C3083): Temp 14, Tint -2, Sat 108, Exposure keys 1.25 @0-450 s -> 0.97 @1200-1560 s (room brightened during the
//     take), Contrast 90, Highlights -85, Shadows 15, Whites -55, Blacks -45, Sharpen 15, Vignette -3 (as his V3).
//   tail (C3084): Temp 11, Tint -3, Sat 118, Exposure 0.62, Contrast 30, Highlights 1.05, Shadows 15.49, Whites -34,
//     Blacks -26, Sharpen 15, Vignette -2.39.
//   Face: the user flagged "face not matched": skin hue was 20 deg (yellow) vs Amboras 1's 12.5 deg (rose) at the same
//     brightness/saturation. Lumetri's HSL Secondary key range and LUT paths can't be set from script, so each V4 layer
//     also has ProcAmp Hue (-7.5 main, -9.5 tail): a rotation about the neutral axis that moves skin and leaves the grey
//     wall / sweater as they are. Result: skin hue 12-14 deg on all 10 compared moments (Amboras 1: 12-13).
//   Check sheet: _review/rev02/grade_A1_vs_A2.jpg

// #7 2:45:18 PREVIEW ONLY (the user asked to see it before it goes into the edit). Main is not touched: a clone of Main
//   ("PREVIEW rev02 #7 (not final)") gets the change, and both are rendered 3940-4060 for comparison.
//   In the clone: V2 page stills 3976/3982/3988/3994 off (the 6-frame flips), the hero still (3966) held to 4005, the old
//   V27 FX_SnapA1_03970 off, FX_SnapCalm_03966 (AE, snap_calm7*.jsx) on the first free track V23 or below the PiP.
R2.PREV7 = "PREVIEW rev02 #7 (not final)";
R2.findDeep = function (b, pre) {   // first item whose name starts with pre, any bin depth
    for (var i = 0; i < b.children.numItems; i++) { var ch = b.children[i];
        if (ch.name.indexOf(pre) == 0 && ch.type != ProjectItemType.BIN) return ch;
        if (ch.type == ProjectItemType.BIN) { var r = R2.findDeep(ch, pre); if (r) return r; } }
    return null;
};
R2.n7prev = function () {
    var s = SC.seqByName("Main"), aep = SC.ROOT + "AE/Amboras 2.aep", old = SC.clipAt(s.videoTracks[26], 3967);
    var it = R2.findDeep(app.project.rootItem, "FX_SnapCalm_03966");
    if (!it) {
        var root = app.project.rootItem, par = null;
        (function walk(b) { for (var i = 0; i < b.children.numItems && !par; i++) { var ch = b.children[i]; if (ch.nodeId == old.projectItem.nodeId) par = b; else if (ch.type == ProjectItemType.BIN) walk(ch); } })(root);
        app.project.importAEComps(aep, ["FX_SnapCalm_03966"], par || root);
        it = R2.findDeep(app.project.rootItem, "FX_SnapCalm_03966");
        if (!it) return "import failed";
    }
    var p = SC.seqByName(R2.PREV7);
    if (!p) {
        // the clone is not always appended at the end of the list: find it as the one new sequence ID
        var ids = {}, k; for (k = 0; k < app.project.sequences.numSequences; k++) ids[app.project.sequences[k].sequenceID] = 1;
        s.clone();
        for (k = 0; k < app.project.sequences.numSequences; k++) if (!ids[app.project.sequences[k].sequenceID]) p = app.project.sequences[k];
        if (!p || p.videoTracks.numTracks != s.videoTracks.numTracks) return "clone not found";
        p.name = R2.PREV7;
    }
    var out = [], v2 = p.videoTracks[1];
    var F = [3976, 3982, 3988, 3994]; for (var i = 0; i < F.length; i++) { var c = SC.clipAt(v2, F[i]); if (c) { c.disabled = true; out.push("off " + c.name); } }
    var h = SC.clipAt(v2, 3966); if (h) { h.end = SC.time(4005); out.push("hold " + h.name + " to " + SC.fr(h.end)); }
    var o = SC.clipAt(p.videoTracks[26], 3967); if (o) { o.disabled = true; out.push("off " + o.name); }
    var vi = RV.free(p, 3966, 4005, 20); if (vi < 0) return out.join(" ; ") + " ; no free track";
    var n = SC.put(p, vi, it, 3966, 4005); out.push("V" + (vi + 1) + " " + n.name + " " + SC.fr(n.start) + "-" + SC.fr(n.end));
    return out.join(" ; ");
};
// #7 second preview (user: show exactly the 5 screenshots attached, Amboras 1 look, smoother): AE FX_SnapA1Smooth_03966
// (Main 3966-4028) replaces the calm comp in the preview sequence only; its cards fly into the chat thumbnails after 4005.
R2.n7prev2 = function () {
    var s = SC.seqByName("Main"), aep = SC.ROOT + "AE/Amboras 2.aep", old = SC.clipAt(s.videoTracks[26], 3967);
    var it = R2.findDeep(app.project.rootItem, "FX_SnapA1Smooth_03966");
    if (!it) {
        var root = app.project.rootItem, par = null;
        (function walk(b) { for (var i = 0; i < b.children.numItems && !par; i++) { var ch = b.children[i]; if (ch.nodeId == old.projectItem.nodeId) par = b; else if (ch.type == ProjectItemType.BIN) walk(ch); } })(root);
        app.project.importAEComps(aep, ["FX_SnapA1Smooth_03966"], par || root);
        it = R2.findDeep(app.project.rootItem, "FX_SnapA1Smooth_03966");
        if (!it) return "import failed";
    }
    var p = SC.seqByName(R2.PREV7); if (!p) return "no preview seq";
    var out = [], cc = SC.clipAt(p.videoTracks[20], 3970);
    if (cc && cc.name.indexOf("FX_SnapCalm") == 0) { cc.disabled = true; out.push("off " + cc.name); }
    var vi = RV.free(p, 3966, 4028, 20); if (vi < 0) return out.join(" ; ") + " ; no free track";
    var n = SC.put(p, vi, it, 3966, 4028); out.push("V" + (vi + 1) + " " + n.name + " " + SC.fr(n.start) + "-" + SC.fr(n.end));
    return out.join(" ; ");
};
// #7 applied to Main (user approved preview v2): the V2 page stills 3976-3994 and the old V27 FX_SnapA1_03970 are archived
// (disabled + renamed), FX_SnapA1Smooth_03966 goes on a free track under the V24 PiP at 3966-4028. B_1020 on V2 stays as it
// is (the comp's own page is opaque 3966-4005).
R2.n7apply = function () {
    var s = SC.seqByName("Main"), out = [], v2 = s.videoTracks[1];
    var it = R2.findDeep(app.project.rootItem, "FX_SnapA1Smooth_03966"); if (!it) return "comp not imported";
    var F = [3976, 3982, 3988, 3994];
    for (var i = 0; i < F.length; i++) { var c = SC.clipAt(v2, F[i]); if (c && c.name.indexOf("ARCHIVE") != 0) { c.disabled = true; c.name = "ARCHIVE " + c.name + " (rev02 #7, page now scrolls in FX_SnapA1Smooth)"; out.push("V2 " + c.name); } }
    var o = SC.clipAt(s.videoTracks[26], 3967);
    if (o && o.name.indexOf("FX_SnapA1_03970") == 0) { o.disabled = true; o.name = "ARCHIVE FX_SnapA1_03970 (rev02 #7, replaced by FX_SnapA1Smooth_03966)"; out.push("V27 " + o.name); }
    var vi = RV.free(s, 3966, 4028, 20); if (vi < 0) return out.join(" ; ") + " ; no free track";
    var n = SC.put(s, vi, it, 3966, 4028); n.name = "FX_SnapA1Smooth_03966 (rev02 #7)";
    out.push("V" + (vi + 1) + " " + n.name + " " + SC.fr(n.start) + "-" + SC.fr(n.end));
    return out.join("\n");
};

// ===== Revision 02 markers (added last). The user had already cleared every marker on Main (FUMBLE ones too) before this
// round started (gone in the 04:21 autosave, before the first rev02 edit), so nothing is restored; any marker that is not a
// FUMBLE one is removed first, then one FIX11 marker per note. Ranges are on the current timeline (after the #17 ripple).
R2.MARK = [
    [0, 24, "FIX11 #10 0:00 grade matched to Amboras 1 (A-Roll nest V4, incl. skin hue)"],
    [91, 115, "FIX11 #8 0:03 highlights sit behind the words"],
    [306, 330, "FIX11 #9 0:12 run -> manage"],
    [726, 856, "FIX11 #1 0:30 LATER IN THE VIDEO tease + PiP bottom-left"],
    [951, 975, "FIX11 #2 0:39 pills aligned, same height"],
    [1105, 1129, "FIX11 #4 0:46 cards bigger, Muse logo bigger, no box"],
    [2057, 2187, "FIX11 #5 1:30 input box empty (no prompt yet)"],
    [2521, 2545, "FIX11 #6 1:45 Slack/Gmail bigger"],
    [3901, 3946, "FIX11 #11 2:43 cropped to the web page"],
    [3966, 4028, "FIX11 #7 2:45 5 snaps (= 5 attached), smooth scroll, cards land in the chat"],
    [9553, 9866, "FIX11 #12 6:39-6:49 cropped to the page, builder flash removed"],
    [9624, 9648, "FIX11 #13 6:41 left as asked"],
    [9822, 9866, "FIX11 #14 6:50 sliding menu bar removed"],
    [12336, 12360, "FIX11 #15 8:34 Dots card shows the A/B variants"],
    [12445, 12463, "FIX11 #16 8:38 board holds, hard cut, continuous push"],
    [12817, 12830, "FIX11 #17 8:53 typing removed (46 f)"]
];
R2.markers = function () {
    var s = SC.seqByName("Main"), m = s.markers, k = m.getFirstMarker(), dead = [], n = 0;
    while (k) { if (k.name.indexOf("FUMBLE") != 0) dead.push(k); k = m.getNextMarker(k); }
    for (var i = 0; i < dead.length; i++) m.deleteMarker(dead[i]);
    for (i = 0; i < R2.MARK.length; i++) {
        var mk = m.createMarker(SC.sec(R2.MARK[i][0])); mk.name = R2.MARK[i][2]; mk.comments = "Revision 02 (Action Axis)";
        mk.end = SC.sec(R2.MARK[i][1]); try { mk.setColorByIndex(3); } catch (e) {} n++;
    }
    return dead.length + " old removed, " + n + " FIX11 added";
};
