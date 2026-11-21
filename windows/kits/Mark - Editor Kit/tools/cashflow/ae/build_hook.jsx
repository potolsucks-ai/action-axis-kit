// build_hook.jsx -- the 8 hook comps of "If you dont know cash flow" (edit 0:00-0:52.6).
// Times are EDIT seconds (sequence Cashflow in Cashflow_V3) from forced-aligned words (data/hook_words.json); each comp
// starts at its T0 and word triggers are layer markers ("w1", "w2", ...) -> drag a marker in AE to retime a word.
// Re-runnable: comps are cleared and rebuilt in place, so Premiere's Dynamic Link clips stay linked.
// Optional global HOOK_ONLY = ["HOOK_01_THESIS", ...] to rebuild only some comps.
$.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/lib.jsx"));
(function () {
    var A = CF, C = CF.C, f = CF.f, OUT = [];
    var ONLY = (typeof HOOK_ONLY !== "undefined") ? HOOK_ONLY : null;
    var LEAD = 0.03;   // words land a hair before their spoken onset
    function want(n) { if (!ONLY) return true; for (var i = 0; i < ONLY.length; i++) if (ONLY[i] === n) return true; return false; }
    function rel(T0, arr) { var r = []; for (var i = 0; i < arr.length; i++) r.push(Math.max(0, arr[i] - T0 - LEAD)); return r; }
    function measure(c, str, size, font, track) { var l = A.text(c, "_m", str, size, C.ink, 0, 0, { font: font, track: track }); var w = A.width(l); l.remove(); return w; }
    function spaceW(c, size, font) { return measure(c, "a a", size, font) - measure(c, "aa", size, font); }
    // highlighter bar under a phrase: left-anchored, scale X 0 -> 100 (house ease)
    function highlighter(c, name, x0, w, yBase, size, t, n) {
        var h = Math.round(size * 0.86), hl = A.rrect(c, name, w, h, 4, C.acc, x0, yBase - size * 0.36, { anchor: "L" });
        A.anim(hl.property("Scale"), t, n || 7, [0, 100], [100, 100]); return hl;
    }

    // ------------------------------------------------------------ H1  thesis, full-screen stage, 0.00 - 3.40
    if (want("HOOK_01_THESIS")) (function () {
        var T0 = 0, c = A.comp("HOOK_01_THESIS", 3.40);
        A.stageBg(c); var ctrl = A.ctrl(c, "CTRL_pushin", 960, 540, 100, 104);
        var S = 90, l1s = "If you don't understand cash flow,", l2s = "you simply don't understand business.";
        var w1 = measure(c, l1s, S), w2 = measure(c, l2s, S), x1 = 960 - w1 / 2, x2 = 960 - w2 / 2, y1 = 490, y2 = 612;
        var pre = measure(c, "If you don't understand", S) + spaceW(c, S), cf = measure(c, "cash flow", S);
        var hl = highlighter(c, "HL_cashflow", x1 + pre - 12, cf + 24, y1, S, 1.38 - T0, 8);
        var L1 = A.text(c, "LINE1", l1s, S, C.ink, x1, y1), L2 = A.text(c, "LINE2", l2s, S, C.ink, x2, y2);
        A.words(L1, rel(T0, [0.06, 0.161, 0.382, 0.543, 0.946, 1.248]), 4);
        A.words(L2, rel(T0, [1.67, 1.811, 2.214, 2.455, 2.918]), 4);
        A.parent([hl, L1, L2], ctrl);
        OUT.push("H1 ok");
    })();

    // ------------------------------------------------------------ H2  profit every year vs cash in the bank, overlay card left, 3.40 - 8.40
    if (want("HOOK_02_PROFIT")) (function () {
        var T0 = 3.40, c = A.comp("HOOK_02_PROFIT", 5.00, C.black);
        var cx = 335, cy = 530, W = 530, H = 560, L = cx - W / 2 + 45, R = cx + W / 2 - 45;
        var fd = A.fader(c, "CARD_CTRL", cx, cy), lay = [];
        lay.push(A.softShadow(c, "shadow", W, H, cx, cy + 14, 40, 22));
        lay.push(A.rrect(c, "CARD", W, H, 28, C.card, cx, cy));
        lay.push(A.text(c, "K_profit", "Net profit", 30, C.sec, L, cy - H / 2 + 70, { font: A.SEMI, track: -10 }));
        var tag = A.rrect(c, "TAG_up", 150, 44, 22, C.acc, R - 75, cy - H / 2 + 60); lay.push(tag);
        var tagT = A.text(c, "TAG_up_text", "every year", 22, C.ink, R - 75, cy - H / 2 + 68, { font: A.SEMI, just: "C", track: -10 }); lay.push(tagT);
        var hs = [92, 122, 150, 182, 214], yB = cy + 75, bw = 58, gap = 34, x0 = cx - (5 * bw + 4 * gap) / 2 + bw / 2;
        var tb = rel(T0, [4.40, 4.66, 4.98, 5.22, 5.52]);
        for (var i = 0; i < 5; i++) {
            var bx = x0 + i * (bw + gap);
            var b = A.rrect(c, "BAR_" + (2021 + i), bw, hs[i], 8, i === 4 ? C.accDeep : C.acc, bx, yB, { anchor: "B" });
            A.anim(b.property("Scale"), tb[i], 9, [100, 0], [100, 100]); lay.push(b);
            var yl = A.text(c, "YEAR_" + (2021 + i), String(2021 + i), 21, C.sec, bx, yB + 34, { font: A.MED, just: "C", track: 0 });
            A.fadeIn(yl, tb[i], 6); lay.push(yl);
        }
        A.fadeIn(tag, tb[0], 6); A.fadeIn(tagT, tb[0], 6);
        var dv = A.rrect(c, "DIVIDER", W - 90, 2, 0, C.slot, cx, yB + 70); lay.push(dv);
        var k2 = A.text(c, "K_cash", "Cash in the bank", 32, C.ink, L, cy + H / 2 - 62, { font: A.SEMI, track: -20 }); lay.push(k2);
        var v2 = A.text(c, "V_cash", "$0", 84, C.neg, R, cy + H / 2 - 52, { font: A.XB, just: "R", track: -40 }); lay.push(v2);
        A.fadeIn(dv, 6.15 - T0, 6); A.fadeIn(k2, 6.15 - T0, 6); A.slideUp(k2, 6.15 - T0, 7, 16);
        A.popIn(v2, 6.72 - T0, 7, 60);
        A.link(lay, fd); A.life(c, fd, 0.02);
        OUT.push("H2 ok");
    })();

    // ------------------------------------------------------------ H3  name tag + bullets (left of the host), 9.30 - 14.45
    if (want("HOOK_03_NAMETAG")) (function () {
        var T0 = A.PLACED.HOOK_03_NAMETAG[0], c = A.comp("HOOK_03_NAMETAG", A.PLACED.HOOK_03_NAMETAG[1] - T0, C.black);
        var fd = A.fader(c, "TAG_CTRL", 330, 500), lay = [];
        var S = 74, nw = measure(c, "Mark Edler", S) + 96, yBar = 360;
        var bar = A.rrect(c, "BAR", nw, 96, 10, C.acc, 80, yBar, { anchor: "L" }); lay.push(bar);
        A.anim(bar.property("Scale"), 0.02, 7, [0, 100], [100, 100]);
        var nm = A.text(c, "NAME", "Mark Edler", S, C.ink, 128, yBar + 27); lay.push(nm);
        A.words(nm, rel(T0, [9.444, 9.725]), 4, { dy: 0 });
        var B = [["CPA", [10.166], 488], ["Hundreds of\rbusiness owners", [11.651, 11.952, 12.032, 12.333], 578]];
        for (var i = 0; i < B.length; i++) {
            var t0 = rel(T0, B[i][1])[0];
            var dot = A.circle(c, "DOT_" + (i + 1), 30, C.acc, 98, B[i][2] - 21); A.popIn(dot, t0 - f(2), 5, 0); lay.push(dot);
            var tx = A.text(c, "BULLET_" + (i + 1), B[i][0], 60, C.white, 136, B[i][2], { leading: 70 });
            var sh = tx.property("Effects").addProperty("ADBE Drop Shadow");
            sh.property("Opacity").setValue(255 * 0.45); sh.property("Distance").setValue(0); sh.property("Softness").setValue(14);
            A.words(tx, rel(T0, B[i][1]), 5); lay.push(tx);
        }
        A.link(lay, fd); A.life(c, fd, 0, { s0: 100 });
        OUT.push("H3 ok");
    })();

    // ------------------------------------------------------------ H4  disclaimer pill bottom-centre, 14.50 - 21.90
    if (want("HOOK_04_DISCLAIMER")) (function () {
        var T0 = A.PLACED.HOOK_04_DISCLAIMER[0], c = A.comp("HOOK_04_DISCLAIMER", A.PLACED.HOOK_04_DISCLAIMER[1] - T0, C.black);
        var S = 30, y = 1000, a = "General education, not financial or tax advice", b = "Talk to a CPA before making major changes";
        var wa = measure(c, a, S, A.MED, -10) + 120, wb = measure(c, b, S, A.MED, -10) + 120;
        var fd = A.fader(c, "PILL_CTRL", 960, y), lay = [];
        var pill = A.rrect(c, "PILL", wa, 66, 33, C.deep, 960, y, { fillOpa: 92 }); lay.push(pill);
        var sz = pill.property("Contents").property("box").property("Contents").property("ADBE Vector Shape - Rect").property("Size");
        A.anim(sz, 0.02, 8, [80, 66], [wa, 66]);
        A.anim(sz, 4.80 - f(2), 8, [wa, 66], [wb, 66]);
        var dot = A.circle(c, "DOT", 14, C.acc, 0, y); lay.push(dot);
        var dx = dot.property("Position");
        A.anim(dx, 0.02, 8, [960 - 40 + 30, y], [960 - wa / 2 + 32, y]); A.anim(dx, 4.80 - f(2), 8, [960 - wa / 2 + 32, y], [960 - wb / 2 + 32, y]);
        var ta = A.text(c, "TEXT_A", a, S, C.white, 960 + 10, y + 11, { font: A.MED, just: "C", track: -10 }); lay.push(ta);
        var tw = []; for (var i = 0; i < 7; i++) tw.push(0.10 + i * f(2));
        A.words(ta, tw, 3, { dy: 0, scale: 95 });
        var tbb = A.text(c, "TEXT_B", b, S, C.white, 960 + 10, y + 11, { font: A.MED, just: "C", track: -10 }); lay.push(tbb);
        A.words(tbb, rel(T0, [19.30, 19.501, 19.602, 19.663, 20.226, 20.529, 20.831, 21.113]), 3, { dy: 0, scale: 95 });
        A.link(lay, fd); A.life(c, fd, 0, { s0: 100 });
        // TEXT_A leaves when TEXT_B starts (its own opacity * fader)
        var op = ta.property("Opacity"); op.expression = ""; op.setValueAtTime(4.80 - f(4), 100); op.setValueAtTime(4.80, 0);
        op.expression = 'value * thisComp.layer("PILL_CTRL").effect("Fade")(1) / 100';
        OUT.push("H4 ok");
    })();

    // ------------------------------------------------------------ H5  "5 reasons companies go into cash crisis mode", full-screen, 22.30 - 26.32
    if (want("HOOK_05_TITLE")) (function () {
        var T0 = 22.30, c = A.comp("HOOK_05_TITLE", 4.02);
        A.stageBg(c); var ctrl = A.ctrl(c, "CTRL_pushin", 960, 540, 100, 104);
        var k = A.text(c, "KICKER", "Today", 40, C.sec, 960, 330, { font: A.SEMI, just: "C", track: -10 });
        A.fadeIn(k, 0.02, 6); A.slideUp(k, 0.02, 7, 14);
        var S1 = 92, S2 = 156, l1 = "5 reasons companies go into", l2 = "cash crisis mode";
        var L1 = A.text(c, "LINE1", l1, S1, C.ink, 960, 470, { just: "C" });
        A.words(L1, rel(T0, [23.265, 23.647, 24.391, 24.793, 24.893]), 4);
        var w2 = measure(c, l2, S2, A.XB, -45);
        var hl = highlighter(c, "HL_crisis", 960 - w2 / 2 - 16, w2 + 32, 660, S2, 25.62 - T0, 12);
        var L2 = A.text(c, "LINE2", l2, S2, C.ink, 960, 660, { font: A.XB, just: "C", track: -45 });
        A.words(L2, rel(T0, [25.115, 25.557, 25.979]), 4);
        A.parent([k, L1, hl, L2], ctrl);
        OUT.push("H5 ok");
    })();

    // ------------------------------------------------------------ H6  mini P&L card: positive -> losing -> positive, overlay left, 29.30 - 42.75
    if (want("HOOK_06_PNL")) (function () {
        var T0 = 29.30, c = A.comp("HOOK_06_PNL", 13.45, C.black);
        var cx = 335, cy = 515, W = 530, H = 560, L = cx - W / 2 + 45, R = cx + W / 2 - 45, top = cy - H / 2;
        var fd = A.fader(c, "CARD_CTRL", cx, cy), lay = [];
        lay.push(A.softShadow(c, "shadow", W, H, cx, cy + 14, 40, 22));
        lay.push(A.rrect(c, "CARD", W, H, 28, C.card, cx, cy));
        lay.push(A.text(c, "TITLE", "Profit & Loss", 44, C.ink, L, top + 88));
        lay.push(A.text(c, "SUB", "Full year", 24, C.sec, R, top + 86, { font: A.MED, just: "R", track: -10 }));
        lay.push(A.rrect(c, "RULE", W - 90, 3, 0, C.ink, cx, top + 120));
        var rows = [["Revenue", "$4,500,000", top + 200, 29.80], ["Expenses", "\u2212$4,100,000", top + 270, 30.05]];
        for (var i = 0; i < rows.length; i++) {
            var a = A.text(c, "ROW" + (i + 1) + "_label", rows[i][0], 32, C.sec, L, rows[i][2], { font: A.MED, track: -15 });
            var v = A.text(c, "ROW" + (i + 1) + "_value", rows[i][1], 32, C.ink, R, rows[i][2], { font: A.SEMI, just: "R", track: -15 });
            A.fadeIn(a, rows[i][3] - T0, 6); A.slideUp(a, rows[i][3] - T0, 7, 14); A.fadeIn(v, rows[i][3] - T0 + f(2), 6); A.slideUp(v, rows[i][3] - T0 + f(2), 7, 14);
            lay.push(a, v);
        }
        var dv = A.rrect(c, "DIVIDER", W - 90, 2, 0, C.slot, cx, top + 320); A.fadeIn(dv, 30.37 - T0, 6); lay.push(dv);
        var yN = top + 405;
        var nl = A.text(c, "NET_label", "Net income", 36, C.ink, L, yN); A.fadeIn(nl, 30.37 - T0, 6); A.slideUp(nl, 30.37 - T0, 7, 14); lay.push(nl);
        var pos = "+$400,000", neg = "\u2212$120,000", SV = 40;
        var wp = measure(c, pos, SV, A.XB, -30) + 36, wn = measure(c, neg, SV, A.XB, -30) + 36;
        var pill = A.rrect(c, "NET_pill", wp, 64, 32, C.acc, R + 18, yN - 14, { anchor: "L" });
        pill.property("Contents").property("box").property("Contents").property("ADBE Vector Shape - Rect").property("Position").setValue([-wp / 2, 0]);
        var psz = pill.property("Contents").property("box").property("Contents").property("ADBE Vector Shape - Rect").property("Size");
        var ppos = pill.property("Contents").property("box").property("Contents").property("ADBE Vector Shape - Rect").property("Position");
        var pcol = pill.property("Contents").property("box").property("Contents").property("ADBE Vector Graphic - Fill").property("Color");
        lay.push(pill);
        var nv = A.text(c, "NET_value", pos, SV, C.ink, R, yN, { font: A.XB, just: "R", track: -30 }); lay.push(nv);
        A.popIn(pill, 31.62 - T0, 7, 70); A.popIn(nv, 31.62 - T0, 7, 70);
        // losing money (32.80) -> red, back to positive on "P&L is positive" (41.70)
        var tNeg = 32.78 - T0, tPos = 41.70 - T0;
        A.setText(nv, tNeg, neg, C.white); A.setText(nv, tPos, pos, C.ink);
        A.hold(psz, 0, [wp, 64]); A.anim(psz, tNeg, 6, [wp, 64], [wn, 64]); A.anim(psz, tPos, 6, [wn, 64], [wp, 64]);
        A.hold(ppos, 0, [-wp / 2, 0]); A.anim(ppos, tNeg, 6, [-wp / 2, 0], [-wn / 2, 0]); A.anim(ppos, tPos, 6, [-wn / 2, 0], [-wp / 2, 0]);
        A.hold(pcol, 0, C.acc); A.hold(pcol, tNeg, C.neg); A.hold(pcol, tPos, C.acc);
        var ps = pill.property("Scale"); ps.setValueAtTime(tNeg, [100, 100]); ps.setValueAtTime(tNeg + f(4), [108, 108]); ps.setValueAtTime(tNeg + f(9), [100, 100]);
        ps.setValueAtTime(tPos, [100, 100]); ps.setValueAtTime(tPos + f(4), [108, 108]); ps.setValueAtTime(tPos + f(9), [100, 100]);
        // tags under the net line
        function tag(name, str, col, txtCol, tIn, tOut) {
            var w = measure(c, str, 28, A.SEMI, -10) + 56, t = A.rrect(c, name, w, 56, 28, col, L + w / 2, yN + 92);
            var tt = A.text(c, name + "_text", str, 28, txtCol, L + w / 2, yN + 102, { font: A.SEMI, just: "C", track: -10 });
            A.popIn(t, tIn, 6, 80); A.popIn(tt, tIn, 6, 80);
            if (tOut) { A.fadeOut(t, tOut, 5); A.fadeOut(tt, tOut, 5); }
            lay.push(t, tt);
        }
        tag("TAG_fix", "Fix this first", C.neg, C.white, 34.50 - T0, 37.62 - T0);
        tag("TAG_still", "Cash can still run out", C.deep, C.white, 40.00 - T0, 0);
        A.link(lay, fd); A.life(c, fd, 0.02);
        OUT.push("H6 ok");
    })();

    // ------------------------------------------------------------ H7  roadmap: 5 reason cards build on speech, full-screen, 42.78 - 49.30
    if (want("HOOK_07_ROADMAP")) (function () {
        var T0 = 42.78, CW = 318, CH = 470;
        var items = [["Cash conversion\rcycle", "cycle", 44.405], ["Seasonality", "wave", 45.649], ["CapEx", "truck", 46.492], ["Revenue\rdurability", "shield", 47.234], ["Debt\rservice", "bank", 48.438]];
        var cards = [];
        for (var i = 0; i < items.length; i++) cards.push(card(i + 1, items[i][0], items[i][1]));
        var c = A.comp("HOOK_07_ROADMAP", 6.52);
        A.stageBg(c); var ctrl = A.ctrl(c, "CTRL_pushin", 960, 540, 100, 103), kids = [];
        var t = A.text(c, "TITLE", "The 5 things we'll cover", 76, C.ink, 960, 220, { just: "C" });
        A.words(t, rel(T0, [42.80, 42.90, 43.101, 43.362, 43.683]), 4); kids.push(t);
        var gap = 30, x0 = 960 - (5 * CW + 4 * gap) / 2 + CW / 2, y = 620;
        for (var j = 0; j < 5; j++) {
            var x = x0 + j * (CW + gap);
            var slot = A.rrect(c, "SLOT_" + (j + 1), CW, CH, 32, null, x, y, { stroke: C.slot, sw: 3, dash: 10, gap: 10 });
            A.fadeIn(slot, 0.05 + f(2 * j), 6); kids.push(slot);
            var L = c.layers.add(cards[j]); L.name = "CARD_" + (j + 1); L.property("Position").setValue([x, y]);
            var tt = Math.max(0.05, items[j][2] - T0 - LEAD);
            A.fadeIn(L, tt, 6); A.anim(L.property("Scale"), tt, 8, [88, 88], [100, 100]); A.slideUp(L, tt, 8, 34);
            kids.push(L);
        }
        A.parent(kids, ctrl);
        OUT.push("H7 ok");

        function card(n, title, icon) {
            A.FOLDER = "HOOK_parts";
            var k = A.comp("HOOK_07_card" + n, 6.52, C.card); A.FOLDER = null;
            k.width = CW; k.height = CH;
            var cx = CW / 2;
            A.rrect(k, "CARD", CW, CH, 32, C.card, cx, CH / 2);
            A.text(k, "LABEL", "Reason " + n, 24, C.sec, 30, 52, { font: A.MED, track: -10 });
            A.circle(k, "DISC", 172, C.acc, cx, 190, { fillOpa: 38 });
            drawIcon(k, icon, cx, 190);
            A.rrect(k, "PANEL", CW - 24, 150, 22, C.acc, cx, CH - 87);
            var two = title.indexOf("\r") >= 0;
            A.text(k, "TITLE", title, 32, C.ink, 30, two ? CH - 108 : CH - 76, { leading: 38 });
            return k;
        }
        function drawIcon(k, kind, x, y) {
            var l = A.shape(k, "ICON_" + kind), g = A.group(l, kind), i, pts = [], s = 8;
            l.property("Position").setValue([x, y]);
            if (kind === "cycle") {
                var r = 50, a0 = -80, a1 = 215;
                for (i = 0; i <= 30; i++) { var a = (a0 + (a1 - a0) * i / 30) * Math.PI / 180; pts.push([r * Math.cos(a), r * Math.sin(a)]); }
                A.path(g, pts, false); A.stroke(g, C.ink, s);
                var ae = a1 * Math.PI / 180, e = [r * Math.cos(ae), r * Math.sin(ae)], d = [-Math.sin(ae), Math.cos(ae)], nrm = [Math.cos(ae), Math.sin(ae)];
                var g2 = A.group(l, "head");
                A.path(g2, [[e[0] + d[0] * 20, e[1] + d[1] * 20], [e[0] + nrm[0] * 17 - d[0] * 4, e[1] + nrm[1] * 17 - d[1] * 4], [e[0] - nrm[0] * 17 - d[0] * 4, e[1] - nrm[1] * 17 - d[1] * 4]], true);
                A.fill(g2, C.ink);
                var g3 = A.group(l, "dollar"); A.path(g3, [[0, -22], [0, 22]], false); A.stroke(g3, C.ink, 6);
                var g4 = A.group(l, "s"); A.path(g4, [[14, -12], [0, -16], [-13, -8], [0, 0], [13, 8], [0, 16], [-14, 12]], false); A.stroke(g4, C.ink, 6);
            } else if (kind === "wave") {
                for (i = 0; i <= 40; i++) { var xx = -72 + 144 * i / 40; pts.push([xx, -30 * Math.sin(xx / 144 * 4 * Math.PI)]); }
                A.path(g, pts, false); A.stroke(g, C.ink, s);
                var gb = A.group(l, "axis"); A.path(gb, [[-76, 50], [76, 50]], false); A.stroke(gb, C.ink, 5, { dash: 6, gap: 9 });
            } else if (kind === "truck") {
                A.path(g, [[-70, -34], [18, -34], [18, 26], [-70, 26]], true); A.stroke(g, C.ink, s);
                var gc = A.group(l, "cab"); A.path(gc, [[18, -14], [50, -14], [70, 8], [70, 26], [18, 26]], true); A.stroke(gc, C.ink, s);
                var w1 = A.group(l, "wheels");
                var e1 = w1.property("Contents").addProperty("ADBE Vector Shape - Ellipse"); e1.property("Size").setValue([28, 28]); e1.property("Position").setValue([-42, 34]);
                var e2 = w1.property("Contents").addProperty("ADBE Vector Shape - Ellipse"); e2.property("Size").setValue([28, 28]); e2.property("Position").setValue([44, 34]);
                A.fill(w1, C.ink);
            } else if (kind === "shield") {
                A.path(g, [[0, -62], [54, -42], [50, 14], [0, 62], [-50, 14], [-54, -42]], true,
                    [[0, 0], [0, 0], [6, -20], [26, -14], [20, 24], [0, 0]], [[0, 0], [0, 0], [-6, 22], [-26, -14], [0, 0], [0, 0]]);
                A.stroke(g, C.ink, s);
                var gk = A.group(l, "check"); A.path(gk, [[-22, 2], [-6, 18], [24, -14]], false); A.stroke(gk, C.ink, s);
            } else if (kind === "bank") {
                A.path(g, [[-70, -22], [0, -62], [70, -22]], true); A.stroke(g, C.ink, s);
                for (i = 0; i < 3; i++) { var gp = A.group(l, "col" + i), xc = -42 + i * 42; A.path(gp, [[xc, -6], [xc, 36]], false); A.stroke(gp, C.ink, s); }
                var gbs = A.group(l, "base"); A.path(gbs, [[-74, 54], [74, 54]], false); A.stroke(gbs, C.ink, s);
            }
            return l;
        }
    })();

    // ------------------------------------------------------------ H8  caption "...cash flow perform worse than your P&L says it should", 49.30 - 52.62
    if (want("HOOK_08_CAPTION")) (function () {
        var T0 = 49.30, c = A.comp("HOOK_08_CAPTION", 3.32, C.black);
        var S = 56, y = 985, lines = [
            ["These are all the things that make your cash flow", [49.30, 49.441, 49.542, 49.682, 49.783, 49.924, 50.045, 50.165, 50.286, 50.568], 0, 50.74],
            ["perform worse than your P&L says it should.", [50.789, 51.172, 51.413, 51.534, 51.675, 52.057, 52.258, 52.339], 50.74, 0]];
        for (var i = 0; i < lines.length; i++) {
            var w = measure(c, lines[i][0], S) + 64, t0 = Math.max(0, lines[i][2] - T0);
            var bg = A.rrect(c, "BACK_" + (i + 1), w, 84, 20, C.deep, 960, y - 19, { fillOpa: 90 });
            var tx = A.text(c, "LINE_" + (i + 1), lines[i][0], S, C.white, 960, y, { just: "C", track: -30 });
            A.words(tx, rel(T0, lines[i][1]), 3, { dy: 6, scale: 92 });
            A.popIn(bg, t0 + (i ? 0 : 0.0), 5, 96);
            if (i === 1) {   // "worse" in the accent
                try {
                    var an = tx.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"); an.name = "ACCENT_worse";
                    an.property("ADBE Text Animator Properties").addProperty("ADBE Text Fill Color").setValue(C.acc);
                    var rs = an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
                    rs.property("ADBE Text Range Advanced").property("ADBE Text Range Units").setValue(2);
                    rs.property("ADBE Text Range Advanced").property("ADBE Text Range Type2").setValue(3);
                    rs.property("ADBE Text Index Start").setValue(1); rs.property("ADBE Text Index End").setValue(2);
                } catch (e) { OUT.push("accent word: " + e); }
            }
            if (lines[i][3]) { var te = lines[i][3] - T0; A.fadeOut(bg, te - f(2), 2); A.fadeOut(tx, te - f(2), 2); }
            else { A.fadeOut(bg, c.duration - f(5), 5); A.fadeOut(tx, c.duration - f(5), 5); }
            if (i === 1) { bg.inPoint = t0; tx.inPoint = t0; }
        }
        OUT.push("H8 ok");
    })();

    app.project.save();
    return OUT.join(" | ") + (A.LOG.length ? " | LOG " + A.LOG.join("; ") : "") + " | saved";
})();
