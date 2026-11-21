// scenes_01_02.jsx -- S01_TeamSystemHook and S02_ProofCard (overlays on the full-frame A-roll, transparent background).
// All times are EDIT seconds of the ACTUAL Premiere timeline (incl. the user's hook trims; data/edit_words.json); each comp starts at CS.
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/v2_lib.jsx"));
(function () {
    var L = V2, C = L.C, out = [];
    function appear(l, t, o) {   // opacity 0 -> 100 in 2 f + slide (dx, dy) + optional scale-from, house ease, 7 f
        o = o || {}; var d = o.d || 0.28, p = L.pos(l).value;
        L.K(L.opa(l), [[t - 0.01, 0], [t + 0.08, o.opa === undefined ? 100 : o.opa]], "lin");
        if (o.dx || o.dy) L.K(L.pos(l), [[t, [p[0] + (o.dx || 0), p[1] + (o.dy || 0)]], [t + d, p]], "out");
        if (o.from) { var s = L.scl(l).value; L.K(L.scl(l), [[t, [s[0] * o.from, s[1] * o.from]], [t + d, [s[0], s[1]]]], "out"); }
        if (o.rot) L.K(L.rot(l), [[t, o.rot], [t + d, 0]], "out");
    }
    function fadeOut(l, t, d) { var v = L.opa(l).valueAtTime(t, false); L.K(L.opa(l), [[t, v], [t + (d || 0.2), 0]], "lin"); }

    // =============================================================== S01  0.00-5.20  "the exact system I use to manage my content teams"
    var CS = 0.0, c = L.comp("S01_TeamSystemHook", 5.08); L.ctrl(c, "S01");
    function T(t) { return t - CS; }
    var toks = [["Strategy", 300, 300, -1, 0.49], ["Script", 235, 590, -1, 1.01], ["Thumbnail", 1630, 300, 1, 1.21], ["Edit", 1700, 570, 1, 1.37], ["Upload", 1600, 820, 1, 1.71]];
    // hub pill bottom centre: grows on "system", turns burgundy on "content teams"
    var PW = 540, PH = 86, PY = 985;
    var pill = L.rrect(c, "CARD_HubPill", 86, PH, PH / 2, C.pill, 960, PY, { ref: "Pill", opa: 0 });
    var pillOn = L.rrect(c, "CARD_HubPillActive", 86, PH, PH / 2, C.bur, 960, PY, { ref: "Accent", opa: 0 });
    L.K(L.opa(pill), [[T(2.21), 0], [T(2.25), 90]], "lin");
    L.K(pill.rect.property("ADBE Vector Rect Size"), [[T(2.21), [86, PH]], [T(2.53), [PW, PH]]], "out");
    L.K(pillOn.rect.property("ADBE Vector Rect Size"), [[T(2.21), [86, PH]], [T(2.53), [PW, PH]]], "out");
    L.K(L.opa(pillOn), [[T(3.88), 0], [T(3.96), 100]], "lin");
    var hub = L.text(c, "TXT_Hub", "Content team system", 40, C.white, 960, PY + 14, { just: "C", track: -30 });
    appear(hub, T(2.33), { dy: 12 });
    // tokens: dealt in from their side on the spoken syllables, lines draw into the hub on "system", all go burgundy on "teams"
    var lines = [];
    for (var i = 0; i < toks.length; i++) {
        var k = toks[i], x = k[1], y = k[2], side = k[3], t = T(k[4]);
        var ex = side < 0 ? 960 - PW / 2 + 30 : 960 + PW / 2 - 30, sy = y + 128;   // wires start under the label
        var ln = L.path(c, "FX_Wire_" + k[0], [[x, sy], [ex, PY - PH / 2 + 4]], { stroke: C.white, sw: 3, inT: [[0, 0], [side * -Math.abs(ex - x) * 0.55, 0]], outT: [[0, (PY - sy) * 0.65], [0, 0]] });
        L.opa(ln).setValue(55); L.K(ln.trimEnd, [[T(2.21) + i * 0.06, 0], [T(2.21) + i * 0.06 + 0.4, 100]], "out"); lines.push(ln);
        var tk = L.token(c, k[0], x, y, 120, { active: true });
        appear(tk.l, t, { dx: side * 260, from: 0.6, rot: side * 14 });
        var lab = L.text(c, "TXT_" + k[0], k[0], 30, C.white, x, y + 108, { just: "C", font: L.F.semi, track: -10, shadow: true });
        appear(lab, t + 0.08, { dy: 10 });
        L.K(L.opa(tk.on), [[T(4.20) + i * 0.04, 0], [T(4.20) + i * 0.04 + 0.08, 100]], "lin");
        // exit on the cut into S02: collapse toward the hub, staggered 1 f
        var te = 4.74 + i * 0.04, p = [x, y];
        L.K(L.scl(tk.l), [[te, [tk.s, tk.s]], [te + 0.2, [0, 0]]], "lin"); L.K(L.scl(tk.on), [[te, [tk.s, tk.s]], [te + 0.2, [0, 0]]], "lin");
        fadeOut(lab, te, 0.12); fadeOut(ln, 4.74, 0.16);
    }
    fadeOut(pill, 4.86, 0.16); fadeOut(pillOn, 4.86, 0.16); fadeOut(hub, 4.82, 0.12);
    out.push(L.finish(c));

    // =============================================================== S02  5.80-16.96  proof card: revenue -> views -> YouTube manager badge
    CS = 5.68; c = L.comp("S02_ProofCard", 16.32 - CS); var ctl = L.ctrl(c, "S02", [["Views (M)", 350]]);
    var cx = 1500, cy = 500, CW = 600, CH = 560;
    var piv = L.camNull(c, "CARD_Pivot", cx, cy);
    var card = L.rrect(c, "CARD_Bg", CW, CH, 32, C.card, 0, 0, { ref: "Card", parent: piv }); L.shadow(card, 0, 60, 28);
    L.K(L.opa(card), [[T(5.99), 0], [T(6.08), 100]], "lin");
    var front = [], back = [], all = [card];
    function kick(name, str, x, y, t) {
        var k = L.text(c, name, str, 24, C.kick, x, y, { font: L.F.semi, track: 60, caps: true, parent: piv });
        var h = L.rrect(c, name + "_Hair", 120, 4, 2, C.bur, x + 60, y + 18, { ref: "Accent", parent: piv });
        appear(k, t, { dy: 10 }); L.K(L.scl(h), [[t + 0.06, [0, 100]], [t + 0.36, [100, 100]]], "out"); L.tr(h, "ADBE Anchor Point").setValue([-60, 0]); L.pos(h).setValue([x, y + 18]);
        return [k, h];
    }
    // front 1: client revenue from organic (claim pending sign-off: "multiple seven figure")
    var k1 = kick("TXT_KickRevenue", "Client revenue from organic", -250, -175, T(6.08));
    var v1 = L.text(c, "TXT_Revenue", "7 figures+", 104, C.ink, -254, -62, { parent: piv, track: -40 });
    appear(v1, T(6.62), { dy: 26 });
    var axis = L.rrect(c, "FX_Axis", 500, 2, 1, C.line, 0, 205, { parent: piv }); appear(axis, T(6.68), {});
    var chart = L.camNull(c, "CHART_Origin", -250, 205); chart.parent = piv; L.pos(chart).setValue([-250, 205]);
    var ln1 = L.path(c, "FX_Line_Revenue", [[0, -10], [120, -40], [230, -55], [340, -100], [500, -150]], { stroke: C.bur, sw: 6, strokeRef: "Accent", parent: chart,
        inT: [[0, 0], [-40, 5], [-40, 0], [-40, 15], [-60, 10]], outT: [[40, -5], [40, 0], [40, -15], [60, -10], [0, 0]] });
    L.pos(ln1).setValue([0, 0]); L.K(ln1.trimEnd, [[T(6.78), 0], [T(7.58), 100]], "out");
    var dot = L.ellipse(c, "FX_Dot", 22, C.bur, 250, 55, { ref: "Accent", parent: piv }); appear(dot, T(7.50), { from: 0.2 });
    front = front.concat(k1, [v1, axis, ln1, dot]);
    // beat 2 on "350 million views": revenue text leaves, the views odometer rolls, the chart pulls back and a steeper climb draws
    for (var j = 0; j < k1.length; j++) fadeOut(k1[j], T(9.48), 0.12); fadeOut(v1, T(9.48), 0.12);
    L.K(L.pos(v1), [[T(9.48), [-254, -62]], [T(9.68), [-254, -96]]], "out");
    var k2 = kick("TXT_KickViews", "Views worked on", -250, -175, T(9.56));
    var v2 = L.text(c, "TXT_Views", "350M+", 104, C.ink, -254, -62, { parent: piv, track: -40 });
    v2.property("Source Text").expression = "Math.round(" + L.sref("Views (M)") + ") + \"M+\"";
    var vs = ctl.property("ADBE Effect Parade").property("Views (M)").property("ADBE Slider Control-0001");
    L.K(vs, [[T(9.56), 0], [T(10.51), 350]], "out");
    appear(v2, T(9.56), { dy: 26 });
    L.K(L.scl(chart), [[T(9.61), [100, 100]], [T(9.96), [55, 100]]], "out");
    var ln2 = L.path(c, "FX_Line_Views", [[25, 55], [250, -175]], { stroke: C.bur, sw: 6, strokeRef: "Accent", parent: piv, inT: [[0, 0], [-110, 120]], outT: [[60, -18], [0, 0]] });
    L.pos(ln2).setValue([0, 0]); L.K(ln2.trimEnd, [[T(9.86), 0], [T(10.66), 100]], "out");
    L.K(L.pos(dot), [[T(9.86), [250, 55]], [T(10.66), [250, -175]]], "out");
    front = front.concat(k2, [v2, ln2]);
    // flip: every front layer off at the edge-on moment, back layers on
    var tf = T(12.72);
    for (var f = 0; f < front.length; f++) { var op = L.opa(front[f]); op.setValueAtTime(tf - 0.04, op.valueAtTime(tf - 0.04, false)); op.setValueAtTime(tf, 0); L.K(op, [], "lin"); }
    // back: his real Acquisition.com YouTube-manager badge + the three names on the spoken names
    var ph = c.layers.add(L.footage("F:/Adobe PR X Claude/allegory1/_proofs_png/IMG_5831_upright.png")); ph.name = "IMG_Badge"; ph.parent = piv;
    var PS = 0.40, wx = 600, wy = 780;
    L.tr(ph, "ADBE Anchor Point").setValue([470, 560]); L.pos(ph).setValue([-165, 15]); L.scl(ph).setValue([PS * 100, PS * 100]);
    var mk = ph.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), sh = new Shape(), r = 40, x0 = 470 - wx / 2, y0 = 560 - wy / 2, x1 = x0 + wx, y1 = y0 + wy, kk = r * 0.55;
    sh.vertices = [[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]];
    sh.inTangents = [[-kk, 0], [0, 0], [0, -kk], [0, 0], [kk, 0], [0, 0], [0, kk], [0, 0]]; sh.outTangents = [[0, 0], [kk, 0], [0, 0], [0, kk], [0, 0], [-kk, 0], [0, 0], [0, -kk]]; sh.closed = true;
    mk.property("ADBE Mask Shape").setValue(sh); L.shadow(ph, 4, 20, 25);
    var kb = L.text(c, "TXT_KickManager", "YouTube manager for", 22, C.kick, -22, -175, { font: L.F.semi, track: 50, caps: true, parent: piv });
    back.push(ph, kb);
    var names = [["Alex Hormozi", 13.86], ["Leila Hormozi", 14.52], ["Sharran Srivatsaa", 15.35]], prevOn = null;
    for (var n = 0; n < names.length; n++) {
        var ny = -95 + n * 78, tn = T(names[n][1]);
        var tx = L.text(c, "TXT_Name" + (n + 1), names[n][0], 28, C.white, 0, ny + 10, { font: L.F.semi, track: -20, parent: piv });
        var w = L.tw(tx) + 44;
        var pd = L.rrect(c, "CARD_Name" + (n + 1), w, 58, 29, C.pill, w / 2 - 22, ny, { ref: "Pill", parent: piv });
        var po = L.rrect(c, "CARD_Name" + (n + 1) + "_Active", w, 58, 29, C.bur, w / 2 - 22, ny, { ref: "Accent", parent: piv });
        tx.moveToBeginning();
        appear(pd, tn, { dx: 40 }); appear(tx, tn + 0.04, { dx: 40 }); appear(po, tn, { dx: 40 });
        if (prevOn) L.K(L.opa(prevOn), [[tn, 100], [tn + 0.08, 0]], "lin");
        prevOn = po; back.push(tx, pd, po);
    }
    // back layers stay hidden until the flip's edge-on frame (names have their own later entrances)
    L.K(L.opa(ph), [[tf - 0.01, 0], [tf, 100]], "hold"); L.K(L.opa(kb), [[tf - 0.01, 0], [tf, 100]], "hold");
    all = all.concat(front, back);
    // pivot animation LAST: keying it before parenting made AE compensate every child to 1/0.7 = 143 %
    L.K(L.scl(piv), [[T(6.00), [70, 70]], [T(6.24), [100, 100]], [T(12.56), [100, 100]], [T(12.72), [0, 100]], [T(12.98), [100, 100]], [T(15.98), [100, 100]], [T(16.22), [95, 95]]], "out");
    // exit at the cut (16.96): everything fades with the pivot's scale-down
    for (var e = 0; e < all.length; e++) { var pr = L.opa(all[e]); var cur = pr.valueAtTime(T(15.98), false); if (cur > 0) L.K(pr, [[T(15.98), cur], [T(16.20), 0]], "lin"); }
    out.push(L.finish(c));
    return out.join(" || ");
})();
