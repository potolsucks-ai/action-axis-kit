// Phase 3: circle layout for board ranges B1-B4. Requires assemble_edit.jsx loaded (AS.*).
// Tracks: V1 Miro · V2 under (vignette+shadows) · V3 A-roll (Track Matte Key -> V4) · V4 circle matte (output off) · V5 rings.
// Morph (transition/circle-match-iris): 14 f iris from the circle to full frame (and back) around (1722,882).
var LC = {};
LC.RANGES = [[29.56, 44.08], [185.0, 228.2], [991.2, 1308.08], [1598.28, 1748.8]];
LC.MORPH = 14 / 25;
LC.MATTE_TRACK = 2;   // V2 (1-based in Premiere 26; 3 = the A-roll's own track, 4294967295 = None)
LC.COMPOSITE = 0;     // Matte Alpha
LC.MATTE_POS = [0.5, 314 / 1080];
LC.ANCHOR = [1722 / 1920, 882 / 1080];
LC.G = "F:\\Adobe PR X Claude\\allegory1\\_gfx\\";
LC.bin = function (n) { var r = app.project.rootItem; for (var i = 0; i < r.children.numItems; i++) if (r.children[i].name === n && r.children[i].type === 2) return r.children[i]; return r.createBin(n); };
LC.item = function (bin, n) { for (var i = 0; i < bin.children.numItems; i++) if (bin.children[i].name === n) return bin.children[i]; return null; };
LC.importGfx = function () {
    var b = LC.bin("_GFX"), need = [], names = ["circle_matte_3840.png", "circle_under_hole.png", "circle_rings.png"];
    for (var i = 0; i < names.length; i++) if (!LC.item(b, names[i])) need.push(LC.G + names[i]);
    if (need.length) app.project.importFiles(need, true, b, false);
    return "gfx bin " + b.children.numItems;
};
LC.comp = function (clip, name) { for (var i = 0; i < clip.components.numItems; i++) if (clip.components[i].displayName === name) return clip.components[i]; return null; };
LC.param = function (comp, name) { for (var i = 0; i < comp.properties.numItems; i++) if (comp.properties[i].displayName === name) return comp.properties[i]; return null; };
LC.keys = function (P, pairs) {   // pairs: [[sourceTimeSeconds, value], ...]
    P.setTimeVarying(true);
    for (var i = 0; i < pairs.length; i++) { P.addKey(pairs[i][0]); P.setValueAtKey(pairs[i][0], pairs[i][1], true); }
};
// iris closes most of the way in the first 30 % of the morph, so the shrinking face reads as a circle (not a rectangle) almost at once
LC.matteScaleKeys = function (i0, d) {
    var M = LC.MORPH;
    return [[i0, 700], [i0 + M * 0.3, 135], [i0 + M, 100], [i0 + d - M, 100], [i0 + d - M * 0.3, 135], [i0 + d, 700]];
};
// re-key the matte iris on the existing V2 clips (no re-placement)
LC.rekeyMattes = function () {
    var s = AS.seq(), T = s.videoTracks[1], out = [];
    for (var i = 0; i < T.clips.numItems; i++) {
        var c = T.clips[i], P = LC.param(LC.comp(c, "Motion"), "Scale"), i0 = c.inPoint.seconds, d = c.end.seconds - c.start.seconds;
        LC.keys(P, LC.matteScaleKeys(i0, d));
        out.push(c.start.seconds.toFixed(2) + ":" + P.getKeys().length + "keys");
    }
    return "rekeyed " + out.join(", ");
};
LC.clipAt = function (T, t) { for (var i = 0; i < T.clips.numItems; i++) { var c = T.clips[i]; if (Math.abs(c.start.seconds - t) < 0.03) return c; } return null; };
LC.placeStill = function (s, name, a, b, vIdx) {
    var it = LC.item(LC.bin("_GFX"), name);
    it.setInPoint(AS.ticks(0), 4); it.setOutPoint(AS.ticks(b - a), 4);
    s.overwriteClip(it, AS.ticks(a), vIdx, 6);
    return LC.clipAt(s.videoTracks[vIdx], a);
};
// one board range: stills + matte/rings animation
LC.buildRange = function (k) {
    var s = AS.seq(), r = LC.RANGES[k], a = r[0], b = r[1], M = LC.MORPH, log = [];
    // Premiere 26 Track Matte Key (tested on real frames): "Matte:" = 1-based video track, and the matte track is hidden from the composite automatically;
    // a muted matte track bypasses the key; the matte is read after opacity. So: V2 = white-disc matte (alpha), V4 = vignette + shadow with the face cut out.
    var matte = LC.placeStill(s, "circle_matte_3840.png", a, b, 1);
    var under = LC.placeStill(s, "circle_under_hole.png", a, b, 3);
    var rings = LC.placeStill(s, "circle_rings.png", a, b, 4);
    if (!matte || !under || !rings) return "range " + k + ": still placement failed " + [!!matte, !!under, !!rings];
    // 3840 px PNG -> scale 50 = 1:1; iris scale 700 covers the frame from the circle centre. No opacity keys on the matte (they would fade the face).
    // Track Matte Key maps the matte frame onto the A-roll clip's own (4K) frame BEFORE the clip's Motion (calibrated on real frames).
    // A-roll CIRCLE Motion = scale 25 @ (1722,995) -> the clip point that lands on the circle centre (1722,882) is (1920,628) in 4K,
    // i.e. matte point (960,314) in the 1080 matte frame, radius 600/2 = 300 = disc scale 100. The matte track itself is hidden, so its odd place is never seen.
    var mm = LC.comp(matte, "Motion"), i0 = matte.inPoint.seconds;
    LC.param(mm, "Anchor Point").setValue(LC.ANCHOR, true); LC.param(mm, "Position").setValue(LC.MATTE_POS, true);
    LC.keys(LC.param(mm, "Scale"), LC.matteScaleKeys(i0, b - a));
    var uo = LC.param(LC.comp(under, "Opacity"), "Opacity"), u0 = under.inPoint.seconds;
    LC.keys(uo, [[u0, 0], [u0 + M, 100], [u0 + (b - a) - M, 100], [u0 + (b - a), 0]]);
    // rings fade with the morph and breathe 2.5 % (2 s cycle) around the circle centre
    var rm = LC.comp(rings, "Motion"), r0 = rings.inPoint.seconds;
    LC.param(rm, "Anchor Point").setValue(LC.ANCHOR, true); LC.param(rm, "Position").setValue(LC.ANCHOR, true);
    var br = []; for (var t = M; t < (b - a) - M; t += 1.0) br.push([r0 + t, (Math.round(t) % 2 === 0) ? 100 : 102.5]);
    LC.keys(LC.param(rm, "Scale"), br);
    LC.keys(LC.param(LC.comp(rings, "Opacity"), "Opacity"), [[r0, 0], [r0 + M, 100], [r0 + (b - a) - M, 100], [r0 + (b - a), 0]]);
    return "range " + k + " under-matte+rings ok";
};
// A-roll inside the range: Track Matte Key on every CIRCLE clip + morph keys on first/last clip
LC.arollRange = function (k) {
    var s = AS.seq(), r = LC.RANGES[k], a = r[0], b = r[1], M = LC.MORPH, T = s.videoTracks[AS.V_AROLL], n = 0, log = [];
    var qs = qe.project.getActiveSequence(), qt = qs.getVideoTrackAt(AS.V_AROLL), eff = qe.project.getVideoEffectByName("Track Matte Key");
    var first = null, last = null;
    for (var i = 0; i < T.clips.numItems; i++) {
        var c = T.clips[i];
        if (c.start.seconds < a - 0.02 || c.end.seconds > b + 0.02) continue;
        if (!first) first = c; last = c;
        try {
            var qc = null;   // matching QE item by start time
            for (var j = 0; j < qt.numItems; j++) { var q = qt.getItemAt(j); if (q && q.type !== "Empty" && Math.abs(q.start.secs - c.start.seconds) < 0.03) { qc = q; break; } }
            if (qc && !LC.comp(c, "Track Matte Key")) qc.addVideoEffect(eff);
            var tmk = LC.comp(c, "Track Matte Key");
            if (tmk) {
                // Premiere 26 names them "Matte:" / "Composite Using:"; Matte value = 0-based video track index (-1 = None) -> V4 = 3
                (LC.param(tmk, "Matte:") || LC.param(tmk, "Matte")).setValue(LC.MATTE_TRACK, true);
                var cu = LC.param(tmk, "Composite Using:") || LC.param(tmk, "Composite Using"); if (cu) cu.setValue(LC.COMPOSITE, true);   // Matte Luma
                n++;
            }
        } catch (e) { log.push("clip@" + c.start.seconds.toFixed(2) + ": " + e); }
    }
    function morph(c, inward) {
        var mo = LC.comp(c, "Motion"), sc = LC.param(mo, "Scale"), po = LC.param(mo, "Position"), t0 = c.inPoint.seconds, t1 = c.outPoint.seconds;
        if (inward) { LC.keys(sc, [[t0, 50], [t0 + M, 25]]); LC.keys(po, [[t0, [0.5, 0.5]], [t0 + M, [0.8969, 0.9213]]]); }
        else { LC.keys(sc, [[t1 - M, 25], [t1, 50]]); LC.keys(po, [[t1 - M, [0.8969, 0.9213]], [t1, [0.5, 0.5]]]); }
    }
    try { if (first) morph(first, true); if (last) morph(last, false); } catch (e2) { log.push("morph: " + e2); }
    return "range " + k + ": TMK on " + n + " clips; " + log.join(" | ");
};
