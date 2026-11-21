// build_hook2.jsx -- the more engaging hook (user 2026-10-16: "make hook more engaging, more good animations"), 25 fps.
// Rebuilds HOOK_01 / 02 / 05 / 06 / 07 / 08 in place (same names -> Premiere Dynamic Link clips update). HOOK_03 / 04 stay in build_hook.jsx.
// Timing: comp start/length = the placed clips (CF.PLACED from data/timeline25.json); word times = edit seconds (data/hook_words.json).
$.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/lib.jsx"));
(function () {
    var A = CF, C = CF.C, f = CF.f, OUT = [], LEAD = 0.03;
    var ONLY = (typeof HOOK_ONLY !== "undefined" && HOOK_ONLY) ? HOOK_ONLY : null;
    A.FOLDER = "HOOK";
    function want(n) { if (!ONLY) return true; for (var i = 0; i < ONLY.length; i++) if (ONLY[i] === n) return true; return false; }
    function P(n) { return A.PLACED[n]; }
    function safe(n, fn) { try { fn(); } catch (e) { var m = "?", ln = "?"; try { m = e.message; } catch (e1) {} try { ln = e.line; } catch (e2) {} OUT.push(n + " ERR " + m + " line " + ln); } }
    function rel(T0, arr) { var r = []; for (var i = 0; i < arr.length; i++) r.push(Math.max(0, arr[i] - T0 - LEAD)); return r; }
    function measure(c, str, size, font, track) { var l = A.text(c, "_m", str, size, C.ink, 0, 0, { font: font, track: track }); var w = A.width(l); l.remove(); return w; }
    function spaceW(c, size, font) { return measure(c, "a a", size, font) - measure(c, "aa", size, font); }
    function nul(c, name, x, y) { var n = c.layers.addNull(c.duration); n.name = name; n.property("Anchor Point").setValue([50, 50]); n.property("Position").setValue([x, y]); return n; }
    function push(c, name, x, y, s1) { var n = nul(c, name, x, y), sc = n.property("Scale"); if (!A.STATIC) sc.setValueAtTime(0, [100, 100]); if (!A.STATIC) sc.setValueAtTime(c.duration, [s1, s1]); return n; }
    function settleIn(n, from, secs) { if (A.STATIC) return; var sc = n.property("Scale"); sc.setValueAtTime(0, [from, from]); sc.setValueAtTime(A.snap(secs), [100, 100]); A.ease(sc, 1, 2, 20, 85); }
    function hl(c, name, x0, w, yBase, size, color, t, n) {
        var h = Math.round(size * 0.9), b = A.rrect(c, name, w, h, 6, color, x0, yBase - size * 0.37, { anchor: "L" });
        A.anim(b.property("Scale"), t, n || 8, [0, 100], [100, 100]); return b;
    }
    function fillOf(l) { return l.property("Contents").property("box").property("Contents").property("ADBE Vector Graphic - Fill").property("Color"); }

    // ================================================================ H1  thesis -- rise + blur words, glow, punch, zoom-through out
    if (want("HOOK_01_THESIS")) safe("HOOK_01_THESIS", function () {
        var T0 = P("HOOK_01_THESIS")[0], c = A.comp("HOOK_01_THESIS", P("HOOK_01_THESIS")[1] - T0);
        A.stageBg(c);
        var zoom = nul(c, "ZOOM", 960, 540), pushN = push(c, "PUSH", 960, 540, 105); pushN.parent = zoom;
        var fd = A.fader(c, "PUNCH", 960, 540); fd.parent = pushN;
        var S = 92, l1s = "If you don't understand cash flow,", l2s = "you simply don't understand business.";
        var w1 = measure(c, l1s, S), w2 = measure(c, l2s, S), x1 = 960 - w1 / 2, x2 = 960 - w2 / 2, y1 = 488, y2 = 612;
        var pre = measure(c, "If you don't understand", S) + spaceW(c, S), cf = measure(c, "cash flow", S);
        var g = A.glow(c, "GLOW_cashflow", cf + 60, 110, C.acc, x1 + pre + cf / 2, y1 - 34, 70, 0);
        A.anim(g.property("Opacity"), 1.20 - T0, 10, 0, 60);
        var h = hl(c, "HL_cashflow", x1 + pre - 14, cf + 28, y1, S, C.acc, 1.34 - T0, 9);
        var L1 = A.text(c, "LINE1", l1s, S, C.ink, x1, y1), L2 = A.text(c, "LINE2", l2s, S, C.ink, x2, y2);
        A.words(L1, rel(T0, [0.06, 0.161, 0.382, 0.543, 0.946, 1.248]), 4, { dy: 46, scale: 82, blur: 16 });
        A.words(L2, rel(T0, [1.67, 1.811, 2.214, 2.455, 2.918]), 4, { dy: 46, scale: 82, blur: 16 });
        A.link([g, h, L1, L2], fd);
        g.property("Opacity").expression = 'value * thisComp.layer("PUNCH").effect("Fade")(1) / 100';
        var sc = fd.property("Scale"), tp = A.snap(2.918 - T0);
        sc.setValueAtTime(tp, [100, 100]); sc.setValueAtTime(A.snap(tp + 0.16), [105, 105]); sc.setValueAtTime(A.snap(tp + 0.44), [103, 103]); A.ease(sc, 1, 2, 30, 70); A.ease(sc, 2, 3, 40, 80);
        A.zoomOut(zoom, c, 4);
        var fv = fd.property("Effects").property("Fade").property(1); fv.setValue(100); A.hold(fv, 0, 100);
        fv.setValueAtTime(c.duration - 3 / A.FPS, 100); fv.setValueAtTime(c.duration, 0);
        OUT.push("H1 ok");
    });

    // ================================================================ H2  profit counts up every year ... cash in the bank rolls to $0, bars drain
    if (want("HOOK_02_PROFIT")) safe("HOOK_02_PROFIT", function () {
        var T0 = P("HOOK_02_PROFIT")[0], c = A.comp("HOOK_02_PROFIT", P("HOOK_02_PROFIT")[1] - T0), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        A.stageBg(c); var pushN = push(c, "PUSH", 960, 540, 105), kids = [];
        var d = A.circle(c, "K_dot", 20, C.accDeep, 210, 236), k = A.text(c, "KICKER", "Net profit", 44, C.sec, 240, 251, { font: A.SEMI, track: -15 });
        A.fadeIn(d, 0.02, 5); A.fadeIn(k, 0.02, 6); A.slideUp(k, 0.02, 7, 16);
        var tag = A.rrect(c, "TAG", 236, 72, 36, C.acc, 570, 236), tagT = A.text(c, "TAG_text", "every year", 37, C.ink, 570, 249, { font: A.SEMI, just: "C", track: -15 });
        kids.push(d, k, tag, tagT);
        var vals = [82, 140, 205, 290, 400], hs = [190, 255, 318, 390, 470], yB = 830, bw = 120, gap = 52, x0 = 210 + bw / 2, tb = [4.40, 4.66, 4.98, 5.22, 5.52];
        A.popIn(tag, r(tb[0]), 8, 70); A.popIn(tagT, r(tb[0]), 8, 70);
        var tDrain = r(6.15), bars = [];
        for (var i = 0; i < 5; i++) {
            var bx = x0 + i * (bw + gap), col = i === 4 ? C.accDeep : C.acc;
            var b = A.rrect(c, "BAR_" + (2021 + i), bw, hs[i], 14, col, bx, yB, { anchor: "B" });
            A.anim(b.property("Scale"), r(tb[i]), 10, [100, 0], [100, 100]);
            var fc = fillOf(b); A.anim(fc, tDrain + i * 0.04, 10, col, C.slot, "io");
            var v = A.text(c, "VAL_" + (2021 + i), "+$" + vals[i] + "K", 34, C.ink, bx, yB - hs[i] - 22, { font: A.BOLD, just: "C", track: -20 });
            A.counter(v, r(tb[i]), r(tb[i]) + 0.55, 0, vals[i], "+$", "K", 0); A.fadeIn(v, r(tb[i]), 6); A.anim(v.property("Opacity"), tDrain, 8, 100, 35, "io");
            var yl = A.text(c, "YEAR_" + (2021 + i), String(2021 + i), 34, C.sec, bx, yB + 58, { font: A.MED, just: "C", track: -10 });
            A.fadeIn(yl, r(tb[i]), 6); kids.push(b, v, yl);
        }
        var base = A.rrect(c, "BASE", 5 * bw + 4 * gap + 40, 4, 0, C.ink, 210 + (5 * bw + 4 * gap) / 2, yB + 2); A.fadeIn(base, 0.02, 6); kids.push(base);
        var dv = A.rrect(c, "DIVIDER", 4, 600, 0, C.slot, 1170, 560); A.fadeIn(dv, tDrain, 6); kids.push(dv);
        var k2 = A.text(c, "K_cash", "Cash in the bank", 60, C.ink, 1260, 430, { font: A.BOLD, track: -30 });
        A.fadeIn(k2, tDrain, 6); A.slideUp(k2, tDrain, 8, 22); kids.push(k2);
        var g = A.glow(c, "GLOW_red", 420, 200, C.neg, 1450, 630, 80, 0); kids.push(g);
        var v2 = A.text(c, "V_cash", "$400,000", 120, C.neg, 1255, 650, { font: A.XB, track: -45 });
        var tc = r(6.42); A.counter(v2, tc, tc + 0.8, 400000, 0, "$", "", 0);
        A.fadeIn(v2, tc - 0.1, 6); kids.push(v2);
        var s2 = v2.property("Scale"); v2.property("Anchor Point").setValue([0, -40]);
        s2.setValueAtTime(A.snap(tc + 0.8), [100, 100]); s2.setValueAtTime(A.snap(tc + 1.05), [235, 235]); s2.setValueAtTime(A.snap(tc + 1.35), [220, 220]); A.ease(s2, 1, 2, 30, 70); A.ease(s2, 2, 3, 40, 80);
        A.anim(g.property("Opacity"), tc + 0.8, 8, 0, 45);
        A.parent(kids, pushN);
        OUT.push("H2 ok");
    });

    // ================================================================ H5  giant 5 behind, "cash crisis mode" slams onto a red bar + shake
    if (want("HOOK_05_TITLE")) safe("HOOK_05_TITLE", function () {
        var T0 = P("HOOK_05_TITLE")[0], c = A.comp("HOOK_05_TITLE", P("HOOK_05_TITLE")[1] - T0);
        A.stageBg(c); var pushN = push(c, "PUSH", 960, 540, 104);
        var five = A.text(c, "BIG_5", "5", 980, C.acc, 960, 900, { font: A.XB, just: "C", track: 0 });
        five.property("Opacity").setValue(0);
        A.anim(five.property("Opacity"), 23.20 - T0, 10, 0, 45); A.anim(five.property("Scale"), 23.20 - T0, 14, [130, 130], [100, 100]);
        var k = A.text(c, "KICKER", "Today", 42, C.sec, 960, 318, { font: A.SEMI, just: "C", track: -10 });
        A.fadeIn(k, 0.02, 6); A.slideUp(k, 0.02, 8, 16);
        var S1 = 92, S2 = 150, l2 = "cash crisis mode";
        var L1 = A.text(c, "LINE1", "5 reasons companies go into", S1, C.ink, 960, 470, { just: "C" });
        A.words(L1, rel(T0, [23.265, 23.647, 24.391, 24.793, 24.893]), 4, { dy: 40, scale: 84, blur: 12 });
        var w2 = measure(c, l2, S2, A.XB, -45);
        var bar = hl(c, "HL_red", 960 - w2 / 2 - 26, w2 + 52, 668, S2, C.neg, 24.98 - T0, 9);
        var L2 = A.text(c, "LINE2", l2, S2, C.white, 960, 668, { font: A.XB, just: "C", track: -45 });
        A.words(L2, rel(T0, [25.115, 25.557, 25.979]), 4, { dy: -30, scale: 150, blur: 22 });
        var grp = nul(c, "SHAKE", 960, 620); bar.parent = grp; L2.parent = grp;
        A.shake(grp, A.snap(25.56 - T0), 16, 7);
        A.parent([five, k, L1, grp], pushN);
        OUT.push("H5 ok");
    });

    // ================================================================ H6  P&L ledger with counters, net income flips red (shake + glow), facecam PiP
    if (want("HOOK_06_PNL")) safe("HOOK_06_PNL", function () {
        var T0 = P("HOOK_06_PNL")[0], c = A.comp("HOOK_06_PNL", P("HOOK_06_PNL")[1] - T0), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        A.stageBg(c); var pushN = push(c, "PUSH", 720, 540, 103), kids = [];
        var L = 150, LW = 1080, R = L + LW;
        var d = A.circle(c, "K_dot", 20, C.accDeep, L + 10, 262), k = A.text(c, "KICKER", "Profit & Loss \u00b7 full year", 40, C.sec, L + 38, 276, { font: A.SEMI, track: -15 });
        A.fadeIn(d, 0.02, 5); A.fadeIn(k, 0.02, 6); A.slideUp(k, 0.02, 8, 16); kids.push(d, k);
        var rows = [["Revenue", 4500000, "$", 29.80, 380], ["Expenses", 4100000, "\u2212$", 30.05, 470]];
        for (var i = 0; i < rows.length; i++) {
            var a = A.text(c, "ROW" + (i + 1) + "_label", rows[i][0], 56, C.sec, L, rows[i][4], { font: A.MED, track: -20 });
            var v = A.text(c, "ROW" + (i + 1) + "_value", rows[i][2] + "0", 56, C.ink, R, rows[i][4], { font: A.SEMI, just: "R", track: -20 });
            var t = r(rows[i][3]); A.fadeIn(a, t, 6); A.slideUp(a, t, 8, 18); A.fadeIn(v, t, 6);
            if (i === 0) A.counter(v, t, t + 0.7, 0, rows[i][1], rows[i][2], "", 0);
            else {   // user 2026-10-16 "wrong calculation": when net income flips to -$120,000 the expenses must rise to $4,620,000 (4.5M - 4.62M = -120K)
                var tN0 = A.snap(r(32.78)), tB0 = A.snap(r(41.70));
                A.setText(v, tN0, "x", C.neg); A.setText(v, tB0, "x", C.ink);
                v.property("Source Text").expression =
                    "var a = " + A.snap(t).toFixed(3) + ", n = " + tN0.toFixed(3) + ", b = " + tB0.toFixed(3) + ";\n" +
                    "var x = time < n ? ease(time, a, a + 0.7, 0, 4100000) : (time < b ? ease(time, n, n + 0.45, 4100000, 4620000) : ease(time, b, b + 0.45, 4620000, 4100000));\n" +
                    "\"\\u2212$\" + (Math.round(x / 1000) * 1000).toFixed(0).replace(/\\B(?=(\\d{3})+(?!\\d))/g, \",\");";
            }
            kids.push(a, v);
        }
        var ru = A.rrect(c, "RULE", LW, 4, 0, C.ink, L + LW / 2, 520); A.fadeIn(ru, r(30.37), 6); A.anim(ru.property("Scale"), r(30.37), 10, [0, 100], [100, 100]); kids.push(ru);
        var yN = 640, nl = A.text(c, "NET_label", "Net income", 64, C.ink, L, yN, { font: A.BOLD, track: -30 });
        A.fadeIn(nl, r(30.37), 6); A.slideUp(nl, r(30.37), 8, 18); kids.push(nl);
        var tP = r(31.62), tN = r(32.78), tB = r(41.70), wp = measure(c, "+$400,000", 72, A.XB, -35) + 64, wn = measure(c, "\u2212$120,000", 72, A.XB, -35) + 64;
        var gl = A.glow(c, "GLOW_net", wn, 110, C.neg, R - wn / 2 + 30, yN - 24, 60, 0); kids.push(gl);
        if (!A.STATIC) { A.hold(gl.property("Opacity"), 0, 0); A.anim(gl.property("Opacity"), tN, 6, 0, 70); A.anim(gl.property("Opacity"), tN + 0.6, 12, 70, 25, "io"); A.anim(gl.property("Opacity"), tB, 6, 25, 0, "io"); }
        var pill = A.rrect(c, "NET_pill", wp, 108, 54, C.acc, R + 32, yN - 25);
        var rc = pill.property("Contents").property("box").property("Contents"), psz = rc.property("ADBE Vector Shape - Rect").property("Size"), ppos = rc.property("ADBE Vector Shape - Rect").property("Position");
        ppos.setValue([-wp / 2, 0]);
        A.hold(psz, 0, [wp, 108]); A.anim(psz, tN, 6, [wp, 108], [wn, 108]); A.anim(psz, tB, 6, [wn, 108], [wp, 108]);
        A.hold(ppos, 0, [-wp / 2, 0]); A.anim(ppos, tN, 6, [-wp / 2, 0], [-wn / 2, 0]); A.anim(ppos, tB, 6, [-wn / 2, 0], [-wp / 2, 0]);
        var pc = fillOf(pill); A.hold(pc, 0, C.acc); A.anim(pc, tN, 5, C.acc, C.neg, "io"); A.anim(pc, tB, 6, C.neg, C.acc, "io");
        var nv = A.text(c, "NET_value", "+$400,000", 72, C.ink, R, yN, { font: A.XB, just: "R", track: -35 });
        A.setText(nv, tN, "x", C.white); A.setText(nv, tB, "x", C.ink);
        nv.property("Source Text").expression =
            "var a = " + A.snap(tP).toFixed(3) + ", n = " + A.snap(tN).toFixed(3) + ", b = " + A.snap(tB).toFixed(3) + ";\n" +
            // user 2026-10-17 "wrong calculation" (0:32:05): net = revenue - expenses on every frame (same expense curve as ROW2_value), never a separate count
            "var x = time < n ? 4100000 : (time < b ? ease(time, n, n + 0.45, 4100000, 4620000) : ease(time, b, b + 0.45, 4620000, 4100000));\n" +
            "var v = Math.round((4500000 - x) / 1000) * 1000;\n" +
            "var s = Math.abs(Math.round(v / 1000) * 1000).toFixed(0).replace(/\\B(?=(\\d{3})+(?!\\d))/g, \",\");\n" +
            "(v < 0 ? \"\\u2212$\" : \"+$\") + s;";
        A.popIn(pill, tP, 8, 70); A.popIn(nv, tP, 8, 70);
        var grp = nul(c, "NET_SHAKE", R - 150, yN - 25); pill.parent = grp; nv.parent = grp; A.shake(grp, tN, 18, 7); kids.push(grp);
        kids.push(A.pen(c, "PEN_net", "circle", R + 32 - wn / 2, yN - 25, wn + 70, 170, tN + 0.55));   // brief: red-pen circle on the loss
        function note(name, str, col, tIn, tOut) {
            var w = measure(c, str, 44, A.SEMI, -15) + 90, p = A.rrect(c, name, w, 90, 45, col, L + w / 2, 780);
            var tt = A.text(c, name + "_text", str, 44, C.white, L + w / 2, 795, { font: A.SEMI, just: "C", track: -15 });
            A.popIn(p, tIn, 8, 70); A.popIn(tt, tIn, 8, 70); A.slideUp(p, tIn, 8, 24); A.slideUp(tt, tIn, 8, 24);
            if (tOut) { A.fadeOut(p, tOut, 6); A.fadeOut(tt, tOut, 6); }
            kids.push(p, tt);
        }
        note("NOTE_fix", "Fix this first", C.neg, r(34.50), r(37.62));
        note("NOTE_still", "Cash can still run out", C.deep, r(40.00), 0);
        A.parent(kids, pushN);
        // facecam PiP (same as the full-screen body scenes)
        $.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/full_lib.jsx"));
        var FT = FULL_INSTALL({ A: A, C: C, f: f, measure: measure, fit: function (cc, s, z) { return z; }, nl: function (s) { return s; }, lines: function () { return 1; }, col: function () { return C.ink; }, LEAD: LEAD });
        FT._pip(c, { id: "HOOK_06_PNL", t0: T0, t0now: P("HOOK_06_PNL")[2], dur: c.duration });
        OUT.push("H6 ok");
    });

    // ================================================================ H7  roadmap: cards fly in, the named card lifts + glows, zoom-through out
    if (want("HOOK_07_ROADMAP")) safe("HOOK_07_ROADMAP", function () {
        var T0 = P("HOOK_07_ROADMAP")[0], D = P("HOOK_07_ROADMAP")[1] - T0, CW = 318, CH = 470;
        var items = [["Cash conversion\rcycle", "cycle", 44.405], ["Seasonality", "wave", 45.649], ["CapEx", "truck", 46.492], ["Revenue\rdurability", "shield", 47.234], ["Debt\rservice", "bank", 48.438]];
        var cards = [];
        for (var i = 0; i < items.length; i++) cards.push(card(i + 1, items[i][0], items[i][1]));
        var c = A.comp("HOOK_07_ROADMAP", D);
        A.stageBg(c); var zoom = nul(c, "ZOOM", 960, 540), pushN = push(c, "PUSH", 960, 540, 103); pushN.parent = zoom; var kids = [];
        var t = A.text(c, "TITLE", "The 5 things we'll cover", 80, C.ink, 960, 214, { just: "C" });
        A.words(t, rel(T0, [42.80, 42.90, 43.101, 43.362, 43.683]), 4, { dy: 40, scale: 84, blur: 12 }); kids.push(t);
        var gap = 30, x0 = 960 - (5 * CW + 4 * gap) / 2 + CW / 2, y = 630, tt = [];
        for (var j = 0; j < 5; j++) tt.push(Math.max(0.05, items[j][2] - T0 - LEAD));
        for (var j2 = 0; j2 < 5; j2++) {
            var x = x0 + j2 * (CW + gap);
            var slot = A.rrect(c, "SLOT_" + (j2 + 1), CW, CH, 32, null, x, y, { stroke: C.slot, sw: 3, dash: 10, gap: 10 });
            A.fadeIn(slot, 0.05 + f(2 * j2), 6); kids.push(slot);
            var g = A.glow(c, "GLOW_" + (j2 + 1), CW, CH, C.acc, x, y - 24, 50, 0); kids.push(g);
            var Lc = c.layers.add(cards[j2]); Lc.name = "CARD_" + (j2 + 1); Lc.property("Position").setValue([x, y]);
            var t0 = tt[j2], tn = j2 < 4 ? tt[j2 + 1] : 0, pos = Lc.property("Position"), sc = Lc.property("Scale"), rot = Lc.property("Rotation");
            A.fadeIn(Lc, t0, 6);
            A.anim(pos, t0, 10, [x, y + 160], [x, y - 24]); A.anim(sc, t0, 10, [82, 82], [106, 106]); A.anim(rot, t0, 10, -7, 0);
            A.anim(g.property("Opacity"), t0 + 0.1, 10, 0, 55);
            if (tn) { A.anim(pos, tn, 8, [x, y - 24], [x, y]); A.anim(sc, tn, 8, [106, 106], [100, 100]); A.anim(g.property("Opacity"), tn, 8, 55, 0, "io"); }
            kids.push(Lc);
        }
        A.parent(kids, pushN);
        A.zoomOut(zoom, c, 4);
        OUT.push("H7 ok");

        function card(n, title, icon) {
            A.FOLDER = "HOOK_parts";
            var k = A.comp("HOOK_07_card" + n, D, C.card); A.FOLDER = "HOOK";
            k.width = CW; k.height = CH;
            var cx = CW / 2;
            A.rrect(k, "CARD", CW, CH, 32, C.card, cx, CH / 2);
            A.text(k, "LABEL", "Reason " + n, 24, C.sec, 30, 52, { font: A.MED, track: -10 });
            A.circle(k, "DISC", 172, C.acc, cx, 190, { fillOpa: 38 });
            A.icon(k, icon, cx, 190);
            A.rrect(k, "PANEL", CW - 24, 150, 22, C.acc, cx, CH - 87);
            var two = title.indexOf("\r") >= 0;
            A.text(k, "TITLE", title, 32, C.ink, 30, two ? CH - 108 : CH - 76, { leading: 38 });
            return k;
        }
    });

    // ================================================================ H8  full-screen: cash flow vs P&L bars (zoom-through in from H7)
    if (want("HOOK_08_CAPTION")) safe("HOOK_08_CAPTION", function () {
        var T0 = P("HOOK_08_CAPTION")[0], c = A.comp("HOOK_08_CAPTION", P("HOOK_08_CAPTION")[1] - T0), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        A.stageBg(c); var pushN = push(c, "PUSH", 960, 540, 103); settleIn(pushN, 128, 0.32); var kids = [];
        if (!A.STATIC) { var sc = pushN.property("Scale"); sc.setValueAtTime(c.duration, [103, 103]); }
        var d = A.circle(c, "K_dot", 20, C.accDeep, 230, 262), k = A.text(c, "KICKER", "These 5 things make", 42, C.sec, 258, 276, { font: A.SEMI, track: -15 });
        A.fadeIn(d, 0.02, 5); A.fadeIn(k, 0.02, 6); kids.push(d, k);
        var BX = 760, BW = 960, rows = [["Your cash flow", 430, 50.286, C.acc], ["Your P&L", 650, 51.675, C.accDeep]];
        for (var i = 0; i < 2; i++) {
            var lb = A.text(c, "LABEL_" + (i + 1), rows[i][0], 64, C.ink, 230, rows[i][1] + 22, { font: A.BOLD, track: -30 });
            var b = A.rrect(c, "BAR_" + (i + 1), BW, 96, 48, rows[i][3], BX, rows[i][1], { anchor: "L" });
            var t = r(rows[i][2]); A.fadeIn(lb, t - 0.1, 6); A.slideUp(lb, t - 0.1, 8, 18); A.anim(b.property("Scale"), t, 12, [0, 100], [100, 100]);
            kids.push(lb, b);
            if (i === 0) {   // "perform worse": the cash-flow bar shrinks and turns red, a "worse" tag pops
                var tw = r(51.172), bs = b.property("Scale");
                A.anim(bs, tw, 12, [100, 100], [34, 100], "io"); A.anim(fillOf(b), tw, 8, C.acc, C.neg, "io");
                var tg = A.rrect(c, "TAG_worse", 190, 76, 38, C.neg, BX + BW * 0.34 + 125, rows[0][1]);
                var tgt = A.text(c, "TAG_worse_text", "worse", 40, C.white, BX + BW * 0.34 + 125, rows[0][1] + 14, { font: A.BOLD, just: "C", track: -20 });
                A.popIn(tg, tw + 0.25, 8, 60); A.popIn(tgt, tw + 0.25, 8, 60); kids.push(tg, tgt);
            }
        }
        var lt = A.text(c, "LINE", "...than your P&L says it should.", 46, C.sec, 230, 870, { font: A.MED, track: -20 });
        A.words(lt, rel(T0, [51.413, 51.534, 51.675, 52.057, 52.258, 52.339]), 4, { dy: 20, scale: 92 }); kids.push(lt);
        A.parent(kids, pushN);
        OUT.push("H8 ok");
    });

    A.FOLDER = null;
    app.project.save();
    return OUT.join(" | ") + (A.LOG.length ? " | LOG " + A.LOG.join("; ") : "") + " | saved";
})();
