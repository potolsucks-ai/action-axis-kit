// kit2.jsx -- shared helpers for the after-hook scene batches (b4+). Loads v2_lib.jsx (V2 + word times WT).
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/v2_lib.jsx"));
var K2 = (function (L) {
    var K = {}, C = L.C;
    K.FACE = [915, 430]; K.FACEC = [915, 360];
    K.fr = function (t) { return Math.round(t * 25) / 25; };
    // scene comp: rebuilt in place; returns {c, cs, d, T(i, e)} with T = comp time of a word
    K.scene = function (name, cs, end, tag, noStage) {
        var c = L.comp(name, end - cs); L.ctrl(c, tag); if (!noStage) L.stage(c);
        return { c: c, cs: cs, end: end, d: end - cs, T: function (i, e) { return L.w(i, e) - cs; } };
    };
    // world null: anchor = frame centre, children keep FRAME coordinates; slow push-in
    K.world = function (c, name) { var w = L.camNull(c, name || "CAM_Push", 960, 540); L.tr(w, "ADBE Anchor Point").setValue([960, 540]); L.pushIn(w); return w; };
    K.bump = function (l, t, amt) { var s = L.scl(l).valueAtTime(Math.max(0, t), false); L.K(L.scl(l), [[t, s], [t + 0.12, [s[0] * amt, s[1] * amt]], [t + 0.42, s]], "out"); };
    K.bar = function (c, name, w, x, y, col, parent, h) {   // bar growing from its left end
        h = h || 18; var b = L.rrect(c, name, w, h, h / 2, col, 0, 0, { parent: parent }); L.tr(b, "ADBE Anchor Point").setValue([-w / 2, 0]); L.pos(b).setValue([x, y]); return b;
    };
    K.grow = function (l, t, d) { L.K(L.scl(l), [[t, [0, 100]], [t + (d || 0.3), [100, 100]]], "out"); };
    // host card (rect or circle) that starts as the full A-roll frame; returns [host, frame layer]
    K.host = function (c, cs, box, tA, tB, tC, tD) {
        var h = L.host(c, cs, box, box.circle ? K.FACEC : K.FACE, tA, tB, tC, tD, box.circle ? "HOST_Circle" : "HOST_Card"), f;
        if (box.circle) { f = L.ellipse(c, "FX_HostRing", box.w, null, box.x, box.y, { stroke: C.white, sw: 8 }); if (tB > 0 && !L.CUT) L.appear(f, tB - 0.06, {}); }
        else {
            f = L.border(c, box, Math.max(0, tB - 0.14), 8);
            if (tB <= 0) { var te = f.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Filter - Trim").property("ADBE Vector Trim End"); while (te.numKeys > 0) te.removeKey(1); te.setValue(100); }
        }
        if (tC !== undefined && tC !== null) L.hide(f, tC - 0.02, 0.1);
        return [h, f];
    };
    K.top = function (arr) { for (var i = 0; i < arr.length; i++) arr[i].moveToBeginning(); };
    K.hideAll = function (arr, t, d) { for (var i = 0; i < arr.length; i++) if (arr[i]) L.hide(arr[i], t, d || 0.2); };
    K.w = function (txt, size) { return String(txt).length * size * 0.56; };   // text width estimate (Inter Bold)
    // pill = rounded bg + centred text; o: {fill, ref, col, size, font, parent, w, h}
    K.pill = function (c, name, txt, x, y, o) {
        o = o || {}; var size = o.size || 26, h = o.h || Math.round(size * 2.1), w = o.w || Math.round(K.w(txt, size) + size * 1.6);
        var bg = L.rrect(c, "CARD_" + name, w, h, h / 2, o.fill || C.pill, x, y, { ref: o.ref === undefined ? (o.fill ? null : "Pill") : o.ref, parent: o.parent, stroke: o.stroke, sw: o.sw });
        var t = L.text(c, "TXT_" + name, txt, size, o.col || C.white, x, y + size * 0.36, { just: "C", font: o.font || L.F.semi, track: 0, parent: o.parent });
        return { bg: bg, t: t, w: w, h: h, all: [bg, t] };
    };
    K.pop = function (arr, t, o) { for (var i = 0; i < arr.length; i++) L.appear(arr[i], t + i * 0.03, o || { from: 0.5 }); };
    K.gate = function (arr, t) { for (var i = 0; i < arr.length; i++) L.hold0(arr[i], t - 0.02); };   // invisible until t
    // check mark in a burgundy disc
    K.check = function (c, name, x, y, d, parent) {
        var disc = L.ellipse(c, "FX_" + name, d, C.bur, x, y, { ref: "Accent", parent: parent }), k = d / 70;
        var m = L.path(c, "FX_" + name + "Mark", [[x - 17 * k, y], [x - 4 * k, y + 13 * k], [x + 19 * k, y - 14 * k]], { stroke: C.white, sw: 7 * k, parent: parent });
        return { disc: disc, mark: m, all: [disc, m] };
    };
    K.checkIn = function (ck, t) { L.hold0(ck.disc, t - 0.02); L.appear(ck.disc, t, { from: 0.3 }); L.hold0(ck.mark, t - 0.02); L.appear(ck.mark, t, {}); L.K(ck.mark.trimEnd, [[t + 0.05, 0], [t + 0.3, 100]], "out"); };
    K.strike = function (c, name, x0, x1, y, t, parent) { var s = L.path(c, "FX_" + name, [[x0, y], [x1, y]], { stroke: C.bur, sw: 6, strokeRef: "Accent", parent: parent }); L.K(s.trimEnd, [[t, 0], [t + 0.25, 100]], "out"); return s; };
    K.done = function (sc, extra) { return L.finish(sc.c) + " [" + sc.cs.toFixed(2) + "-" + sc.end.toFixed(2) + "]" + (extra || ""); };
    return K;
})(V2);
