// Practical-visual templates (user 2026-10-18: "more creative practical animations, not just card and text").
// Requires lib.jsx (L) and builders.jsx (B). Full-screen scenes on the brand stage; all times relative to the comp start.
// Every element that moves gets its own layer (adding a group to a shape layer invalidates earlier property handles).
(function (B, A) {
    var C = A.C;
    function head(c, q, ls) {   // optional kicker + title (words on speech)
        if (q.kicker) { var k = A.kicker(c, "KICKER", q.kicker, 960, q.ky || 150); A.fadeIn(k, q.tKick || 0, 6); ls.push(k); }
        if (q.title) {
            var t = A.text(c, "TITLE", q.title, q.tsize || 64, C.off, 960, q.ty || 240, { track: -25 }), tt = q.titleTimes || [], any = false;
            for (var z = 0; z < tt.length; z++) if (tt[z] > 0) any = true;
            if (any) A.words(t, tt, 3); else A.slideUp(t, 0, 8, 16);   // setup title (no spoken timing): whole line at the comp start
            ls.push(t);
        }
    }
    function fmtK(v) { return "$" + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

    // ---------- weekly P&L bars: 5 day bars grow in turn, the week total counts up with them
    B.weekbars = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        head(c, q, ls);
        var V = q.values, mx = 0, i; for (i = 0; i < V.length; i++) mx = Math.max(mx, V[i]);
        var base = 820, x0 = 960 - (V.length - 1) * 110;
        var ax = A.line(c, "AXIS", [[x0 - 110, base], [x0 + (V.length - 1) * 220 + 110, base]], C.off, 2, null, 0, { sopa: 35 }); ls.push(ax);
        for (i = 0; i < V.length; i++) {
            var x = x0 + i * 220, h = 380 * V[i] / mx, t = q.tStart + A.f(i * (q.stepF || 4));
            var b = A.rrect(c, "BAR_" + q.days[i], 130, h, 12, C.green, x, base, { anchor: "B" });
            A.anim(b.property("Scale"), t, 9, [100, 0], [100, 100]); ls.push(b);
            var v = A.text(c, "VAL_" + q.days[i], "+" + fmtK(V[i]), 30, C.off, x, base - h - 20, { font: A.BODY_B, track: 0 }); A.fadeIn(v, t + A.f(6), 5); ls.push(v);
            var d = A.text(c, "DAY_" + q.days[i], q.days[i], 28, C.off, x, base + 46, { font: A.BODY_M, track: 20 }); d.property("Opacity").setValue(55); ls.push(d);
        }
        var tot = A.text(c, "TOTAL", "+" + fmtK(q.total), 120, C.green, 960, q.totalY || 330, { font: A.DISP, track: -30 });
        A.counter(tot, q.tStart, q.tStart + A.f(V.length * (q.stepF || 4) + 8), 0, q.total, "+$", ""); A.fadeIn(tot, q.tStart, 5); ls.push(tot);
        var im = 0; for (i = 1; i < V.length; i++) if (V[i] > V[im]) im = i;
        ls.push(A.ring(c, "BEST_ring", x0 + im * 220, base - 380 * V[im] / mx, 70, C.green, q.tStart + A.f(V.length * (q.stepF || 4) + 10), 2.0));
        A.float(tot, q.tStart, 4, 3.6, 0);
        A.parent(ls, P); return c;
    };
    // ---------- trader avatars: a grid of people pops in, then a green "+$10K/mo" tag lands on each
    B.avatars = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        head(c, q, ls);
        var cols = 6, rows = 2, n = cols * rows, i;
        for (i = 0; i < n; i++) {
            var cx = 960 + ((i % cols) - (cols - 1) / 2) * 230, cy = 520 + Math.floor(i / cols) * 300, t = q.tStart + A.f(i * 2);
            var N = c.layers.addNull(c.duration); N.name = "AV" + (i + 1); N.property("Anchor Point").setValue([50, 50]); N.property("Position").setValue([cx, cy]);
            var bg = A.circle(c, "AV" + (i + 1) + "_disc", 150, C.chr, cx, cy, { stroke: C.forest, sw: 3 });
            var hd = A.circle(c, "AV" + (i + 1) + "_head", 46, C.off, cx, cy - 22, { opa: 75 });
            var sh = A.shape(c, "AV" + (i + 1) + "_body"); sh.property("Position").setValue([cx, cy]);
            var g = A.group(sh, "body"); A.path(g, [[-40, 52], [-34, 22], [0, 10], [34, 22], [40, 52]], true, [[0, 0], [0, 0], [-24, 0], [0, 0], [0, 0]], [[0, 0], [0, 0], [24, 0], [0, 0], [0, 0]]); A.fill(g, C.off, 75);
            sh.property("Opacity").setValue(100);
            A.parent([bg, hd, sh], N); A.anim(N.property("Scale"), t, 7, [0, 0], [100, 100]);
            var tg = A.rrect(c, "TAG" + (i + 1), 156, 46, 23, C.forest, cx, cy + 110, { stroke: C.green, sw: 2 });
            var tt = A.text(c, "TAG" + (i + 1) + "_text", q.tag, 24, C.green, cx, cy + 119, { font: A.BODY_B, track: 0 });
            var tk = q.tTags + A.f(i * 2);
            A.popIn(tg, tk, 6, 60); A.popIn(tt, tk + A.f(1), 6, 60);
            A.float(N, t, 5, 3.4, i * 0.8); A.float(tg, tk, 5, 3.4, i * 0.8); A.float(tt, tk, 5, 3.4, i * 0.8);
            ls.push(N, tg, tt);
        }
        A.parent(ls, P); return c;
    };
    // ---------- strategy hopping: a 12-month bar that keeps restarting - 40 short segments, one per strategy, counter 1 -> 40
    B.hop = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        head(c, q, ls);
        var x0 = 260, w = 1400, y = 620, n = q.n || 40, sw = w / n, i, M = "JFMAMJJASOND";
        for (i = 0; i <= 12; i++) {
            var tx = x0 + w * i / 12;
            var tk = A.line(c, "TICK" + i, [[tx, y + 50], [tx, y + 64]], C.off, 2, null, 0, { sopa: 40 }); ls.push(tk);
            if (i < 12) { var ml = A.text(c, "M" + i, M.charAt(i), 24, C.off, tx + w / 24, y + 100, { font: A.BODY_M, track: 0 }); ml.property("Opacity").setValue(45); ls.push(ml); }
        }
        var cols = [C.forest, C.chr, C.green, C.off];
        for (i = 0; i < n; i++) {
            var t = q.tStart + A.f(i * (q.stepF || 1)), col = cols[i % 4];
            var s = A.rrect(c, "STRAT" + (i + 1), sw - 4, 64, 6, col, x0 + i * sw + 2, y, { anchor: "L", opa: col === C.off ? 45 : 100, stroke: col === C.chr ? C.off : null, sw: 1, sopa: 40 });
            A.anim(s.property("Scale"), t, 4, [0, 100], [100, 100]); ls.push(s);
        }
        var num = A.text(c, "COUNT", String(n), 150, C.off, 960, 470, { font: A.DISP, track: -30 });
        A.counter(num, q.tStart, q.tStart + A.f(n * (q.stepF || 1)), 1, n, "", ""); A.fadeIn(num, q.tStart, 4); ls.push(num);
        var lb = A.text(c, "COUNT_label", q.label, 32, C.off, 960, 530, { font: A.BODY_S, track: 0 }); lb.property("Opacity").setValue(0);
        A.anim(lb.property("Opacity"), q.tStart + A.f(4), 6, 0, 70); ls.push(lb);
        var tDone = q.tStart + A.f(n * (q.stepF || 1) + 8);
        var ph = A.rrect(c, "PLAYHEAD", 6, 96, 3, C.off, x0, y, {}); ph.property("Opacity").setValue(0); A.anim(ph.property("Opacity"), tDone, 8, 0, 85);
        ph.property("Position").expression = "var t0 = " + A.snap(tDone).toFixed(3) + ", p = 3.2; var f = time < t0 ? 0 : ((time - t0) % p) / p; [" + x0 + " + " + w + " * ease(f, 0, 1, 0, 1) - 910, " + y + " - 490];";
        ls.push(ph); A.float(num, q.tStart, 4, 3.6, 0); A.float(lb, q.tStart, 4, 3.6, 0);
        A.parent(ls, P); return c;
    };
    // ---------- price chart with the indicators people chase drawn on as each one is named
    B.indicators = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        head(c, q, ls);
        var n = 36, x0 = 240, w = 1440, dx = w / n, i, px = [], seed = 7, price = 720;
        function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
        var cl = A.shape(c, "CANDLES"); cl.property("Position").setValue([0, 0]);
        for (i = 0; i < n; i++) {
            var o = price, cls = price - 11 + (rnd() - 0.5) * 44 + (i > 12 && i < 17 ? 24 : 0), hi = Math.min(o, cls) - 8 - rnd() * 20, lo = Math.max(o, cls) + 8 + rnd() * 20;
            price = cls; px.push([x0 + i * dx + dx / 2, (o + cls) / 2]);
            var up = cls < o, g = A.group(cl, "c" + i), xc = x0 + i * dx + dx / 2;
            A.path(g, [[xc, hi], [xc, lo]], false); A.stroke(g, up ? C.green : C.off, 2, { sopa: up ? 100 : 60 });
            var g2 = A.group(cl, "b" + i);
            var r = g2.property("Contents").addProperty("ADBE Vector Shape - Rect"); r.property("Size").setValue([dx * 0.6, Math.max(4, Math.abs(cls - o))]); r.property("Position").setValue([xc, (o + cls) / 2]);
            A.fill(g2, up ? C.green : C.off, up ? 100 : 60);
        }
        // left-to-right reveal of the candles (rectangular mask)
        var m = cl.Masks.addProperty("ADBE Mask Atom"), s0 = new Shape(), s1 = new Shape();
        s0.vertices = [[x0 - 10, 200], [x0, 200], [x0, 1000], [x0 - 10, 1000]]; s0.closed = true;
        s1.vertices = [[x0 - 10, 200], [x0 + w + 20, 200], [x0 + w + 20, 1000], [x0 - 10, 1000]]; s1.closed = true;
        var mp = m.property("ADBE Mask Shape"); mp.setValueAtTime(0, s0); mp.setValueAtTime(A.f(q.revealF || 18), s1);
        ls.push(cl);
        var T = q.marks;
        function chip(name, txt, x, y, t) {
            var b = A.rrect(c, name, txt.length * 15 + 44, 44, 22, C.forest, x, y, { stroke: C.green, sw: 2 }); A.popIn(b, t, 6, 70);
            var tx = A.text(c, name + "_text", txt, 24, C.green, x, y + 9, { font: A.BODY_B, track: 0 }); A.popIn(tx, t + A.f(1), 6, 70);
            ls.push(b, tx);
        }
        var p8 = px[9], p30 = px[30];
        if (T.ict !== undefined) {   // ICT order block
            var ob = A.rrect(c, "ICT_block", dx * 4, 70, 4, C.forest, px[13][0], px[14][1] + 30, { stroke: C.green, sw: 2, fillOpa: 70 });
            A.popIn(ob, T.ict, 6, 80); ls.push(ob); chip("CHIP_ICT", "ICT", px[13][0], px[14][1] + 110, T.ict + A.f(2));
        }
        if (T.bb !== undefined) {    // Bollinger bands = price path +- 70
            var upP = [], dnP = []; for (i = 0; i < n; i += 2) { upP.push([px[i][0], px[i][1] - 75]); dnP.push([px[i][0], px[i][1] + 75]); }
            ls.push(A.line(c, "BB_upper", upP, C.off, 2, T.bb, 14, { sopa: 55 }), A.line(c, "BB_lower", dnP, C.off, 2, T.bb, 14, { sopa: 55 }));
            chip("CHIP_BB", "Bollinger Bands", px[4][0] + 60, px[4][1] - 120, T.bb + A.f(3));
        }
        if (T.rsi !== undefined) {   // RSI / MACD sub-panel
            var pnl = A.rrect(c, "OSC_panel", w, 110, 10, C.chr, x0, 905, { anchor: "L", stroke: C.off, sw: 1, sopa: 20 }); A.fadeIn(pnl, T.rsi, 5); ls.push(pnl);
            var rp = []; for (i = 0; i <= 40; i++) rp.push([x0 + 20 + (w - 40) * i / 40, 905 + 30 * Math.sin(i * 0.7) + 10 * Math.sin(i * 1.9)]);
            ls.push(A.line(c, "OSC_line", rp, C.green, 3, T.rsi + A.f(2), 14));
            chip("CHIP_RSI", "RSI / MACD", x0 + w - 110, 830, T.rsi + A.f(3));
        }
        if (T.sr !== undefined) {    // support and resistance lines
            var yS = 0; for (i = 0; i < n; i++) yS = Math.max(yS, px[i][1]); yS += 40; var yR = px[n - 1][1] - 60;   // ES3: no Array.map
            ls.push(A.line(c, "RESISTANCE", [[x0, yR], [x0 + w, yR]], C.off, 3, T.sr, 10, { dash: 14, gap: 10, sopa: 80 }));
            ls.push(A.line(c, "SUPPORT", [[x0, yS], [x0 + w, yS]], C.off, 3, T.sr + A.f(3), 10, { dash: 14, gap: 10, sopa: 80 }));
            chip("CHIP_SR", "Support & resistance", x0 + 190, yR - 40, T.sr + A.f(4));
        }
        if (T.sd !== undefined) {    // supply and demand zones
            var z1 = A.rrect(c, "SUPPLY_zone", w * 0.35, 60, 4, C.off, x0 + w * 0.65, px[n - 1][1] - 140, { anchor: "L", fillOpa: 14 });
            var z2 = A.rrect(c, "DEMAND_zone", w * 0.35, 60, 4, C.forest, x0, px[6][1] + 120, { anchor: "L", fillOpa: 80 });
            A.anim(z1.property("Scale"), T.sd, 10, [0, 100], [100, 100]); A.anim(z2.property("Scale"), T.sd + A.f(2), 10, [0, 100], [100, 100]);
            ls.push(z1, z2); chip("CHIP_SD", "Supply & demand", x0 + w * 0.35 + 150, px[6][1] + 120, T.sd + A.f(4));
        }
        ls.push(A.ring(c, "LIVE_ring", px[n - 1][0], px[n - 1][1], 34, C.green, A.f(q.revealF || 18), 1.6));
        A.parent(ls, P); return c;
    };
    // ---------- account balance / P&L line that falls; counter follows the line
    B.balance = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        head(c, q, ls);
        var x0 = 300, w = 1320, yT = 420, yB = 860, n = 16, i, pts = [], seed = 3;
        function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
        for (i = 0; i <= n; i++) { var f = i / n, y = yT + (yB - yT) * Math.pow(f, 1.25) + (i > 0 && i < n ? (rnd() - 0.5) * 70 : 0); pts.push([x0 + w * f, y]); }
        var grid = A.line(c, "ZERO_line", [[x0, q.zeroY || yT], [x0 + w, q.zeroY || yT]], C.off, 2, null, 0, { dash: 10, gap: 10, sopa: 35 }); ls.push(grid);
        var zl = A.text(c, "ZERO_label", q.zeroLabel || "$0", 24, C.off, x0 - 20, (q.zeroY || yT) + 8, { font: A.BODY_M, just: "R", track: 0 }); zl.property("Opacity").setValue(50); ls.push(zl);
        var ln = A.line(c, "BALANCE", pts, C.off, 6, q.tDraw, q.drawF || 30); ls.push(ln);
        var dot = A.circle(c, "END_dot", 22, C.green, pts[n][0], pts[n][1], {}); A.popIn(dot, q.tDraw + A.f(q.drawF || 30), 5, 0); ls.push(dot);
        var num = A.text(c, "COUNTER", q.label, 120, C.off, 1180, 340, { font: A.DISP, track: -30 });
        A.counter(num, q.tDraw, q.tDraw + A.f(q.drawF || 30), q.from || 0, q.to, q.pre || "-$", "", 0, true); A.fadeIn(num, q.tDraw, 5); ls.push(num);
        if (q.sub) { var sb = A.text(c, "COUNTER_sub", q.sub, 32, C.off, 1180, 395, { font: A.BODY_S, track: 0 }); sb.property("Opacity").setValue(0); A.anim(sb.property("Opacity"), q.tDraw + A.f(6), 6, 0, 70); ls.push(sb); }
        ls.push(A.ring(c, "END_ring", pts[n][0], pts[n][1], 40, C.green, q.tDraw + A.f((q.drawF || 30) + 6), 1.8));
        A.float(num, q.tDraw, 4, 3.6, 0); if (q.sub) A.float(sb, q.tDraw, 4, 3.6, 0);
        A.parent(ls, P); return c;
    };
    // ---------- progress bar with milestones (money invested), counter on top
    B.progress = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        head(c, q, ls);
        var x0 = 360, w = 1200, y = 600, i;
        var tr = A.rrect(c, "TRACK", w, 46, 23, C.chr, x0, y, { anchor: "L", stroke: C.off, sw: 2, sopa: 25 }); A.fadeIn(tr, 0, 5); ls.push(tr);
        var fl = A.rrect(c, "FILL", w, 46, 23, C.green, x0, y, { anchor: "L" }); A.anim(fl.property("Scale"), q.tStart, q.fillF || 30, [0, 100], [100, 100]); ls.push(fl);
        for (i = 1; i <= q.steps; i++) {
            var tx = x0 + w * i / q.steps, tt = q.tStart + A.f((q.fillF || 30) * i / q.steps) - A.f(2);
            var lb = A.text(c, "MILE" + i, "$" + (q.max / q.steps * i / 1000) + "K", 26, C.off, tx, y + 70, { font: A.BODY_S, track: 0 }); lb.property("Opacity").setValue(0);
            A.anim(lb.property("Opacity"), tt, 5, 0, 70); ls.push(lb);
        }
        var num = A.text(c, "COUNTER", fmtK(q.max) + (q.plus ? "+" : ""), 130, C.green, 960, 470, { font: A.DISP, track: -30 });
        A.counter(num, q.tStart, q.tStart + A.f(q.fillF || 30), 0, q.max, "$", q.plus ? "+" : ""); A.fadeIn(num, q.tStart, 5); ls.push(num);
        ls.push(A.ring(c, "FILL_ring", x0 + w, y, 60, C.green, q.tStart + A.f((q.fillF || 30) + 4), 1.8));
        A.float(num, q.tStart, 4, 3.6, 0);
        A.parent(ls, P); return c;
    };
    // ---------- subscription: 12 monthly payment tiles land one by one, the year total counts up
    B.subscription = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        head(c, q, ls);
        var M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], i;
        for (i = 0; i < 12; i++) {
            var cx = 960 + ((i % 6) - 2.5) * 230, cy = 560 + Math.floor(i / 6) * 170, t = q.tStart + A.f(i * (q.stepF || 3));
            var tl = A.rrect(c, "TILE_" + M[i], 200, 140, 18, C.chr, cx, cy, { stroke: C.forest, sw: 2 }); A.popIn(tl, t, 6, 80); ls.push(tl);
            var ml = A.text(c, "MON_" + M[i], M[i], 22, C.off, cx, cy - 34, { font: A.BODY_M, track: 30 }); A.fadeIn(ml, t + A.f(2), 5); ml.property("Opacity").setValueAtTime(t + A.f(7), 55); ls.push(ml);
            var am = A.text(c, "AMT_" + M[i], q.each, 44, C.green, cx, cy + 30, { font: A.DISP, track: -20 }); A.popIn(am, t + A.f(1), 6, 80); ls.push(am);
        }
        var tot = A.text(c, "TOTAL", q.totalLabel, 72, C.off, 960, 380, { font: A.DISP, track: -25 });
        A.counter(tot, q.tStart, q.tStart + A.f(12 * (q.stepF || 3)), 0, q.total, "$", q.totalPost || " a year"); A.fadeIn(tot, q.tStart, 5); ls.push(tot);
        var tAll = q.tStart + A.f(12 * (q.stepF || 3) + 10);
        var hl = A.rrect(c, "CHARGE_hl", 212, 152, 20, null, 960, 560, { stroke: C.green, sw: 3 }); hl.property("Opacity").setValue(0); A.anim(hl.property("Opacity"), tAll, 8, 0, 100);
        hl.property("Position").expression = "var t0 = " + A.snap(tAll).toFixed(3) + ", st = 0.5; var k = time < t0 ? 0 : Math.floor((time - t0) / st) % 12; [960 + ((k % 6) - 2.5) * 230 - 910, 560 + Math.floor(k / 6) * 170 - 490];";
        ls.push(hl); A.float(tot, q.tStart, 4, 3.6, 0);
        A.parent(ls, P); return c;
    };
    // ---------- balance scale: a loss and a win of the same size; the beam tips toward the loss
    B.scale = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        head(c, q, ls);
        var px = 960, py = 560;
        var tri = A.shape(c, "FULCRUM"); tri.property("Position").setValue([px, py]);
        var g = A.group(tri, "tri"); A.path(g, [[0, 0], [70, 240], [-70, 240]], true); A.fill(g, C.chr); A.stroke(g, C.off, 2, { sopa: 40 }); ls.push(tri);
        var beam = c.layers.addNull(c.duration); beam.name = "BEAM_ctrl"; beam.property("Anchor Point").setValue([50, 50]); beam.property("Position").setValue([px, py]);
        var bl = A.rrect(c, "BEAM", 900, 16, 8, C.off, px, py, {}); bl.parent = beam;
        var piv = A.circle(c, "PIVOT", 30, C.green, px, py, {}); ls.push(piv);
        var sides = [[-1, "LOSS", q.lossText, C.off], [1, "WIN", q.winText, C.green]];
        for (var i = 0; i < 2; i++) {
            var sx = px + sides[i][0] * 420;
            var pan = c.layers.addNull(c.duration); pan.name = "PAN_" + sides[i][1]; pan.property("Anchor Point").setValue([50, 50]); pan.property("Position").setValue([sx, py]); pan.parent = beam;
            pan.property("Rotation").expression = "-thisLayer.parent.transform.rotation";
            var box = A.rrect(c, "BOX_" + sides[i][1], 220, 150, 18, i ? C.forest : C.chr, sx, py - 85, { stroke: sides[i][3], sw: 3 });
            var bt = A.text(c, "BOX_" + sides[i][1] + "_k", sides[i][1], 24, sides[i][3], sx, py - 112, { font: A.BODY_B, track: 160 });
            var bv = A.text(c, "BOX_" + sides[i][1] + "_v", sides[i][2], 46, sides[i][3], sx, py - 52, { font: A.DISP, track: -20 });
            box.parent = pan; bt.parent = pan; bv.parent = pan;
            // both boxes sit on the scale from the first frames (no empty stage); each one pulses when it is named
            var tIn = A.f(6 + i * 5), tSay = i ? q.tWin : q.tLoss;
            A.popIn(box, tIn, 9, 70); A.popIn(bt, tIn + A.f(2), 9, 70); A.popIn(bv, tIn + A.f(2), 9, 70);
            if (tSay > tIn + A.f(20)) { var bs = box.property("Scale"); bs.setValueAtTime(tSay, [100, 100]); bs.setValueAtTime(tSay + A.f(8), [108, 108]); bs.setValueAtTime(tSay + A.f(20), [100, 100]);
                A.ease(bs, bs.nearestKeyIndex(tSay), bs.nearestKeyIndex(tSay + A.f(8)), 55, 80); A.ease(bs, bs.nearestKeyIndex(tSay + A.f(8)), bs.nearestKeyIndex(tSay + A.f(20)), 55, 80); }
        }
        var r = beam.property("Rotation"); r.setValueAtTime(q.tTilt, 0); r.setValueAtTime(q.tTilt + A.f(22), -14); r.setValueAtTime(q.tTilt + A.f(34), -11);
        // gentle idle sway before the tilt (keeps the scene alive); the expression hands over to the keys at the tilt
        r.expression = "var tt = " + A.snap(q.tTilt).toFixed(3) + "; time < tt ? value + 2.2 * Math.sin(time * 2.4) * Math.min(1, time / 0.6) * Math.min(1, (tt - time) / 0.4) : value + 1.2 * Math.sin((time - tt) * 2.0) * clamp((time - tt - 1.2) / 0.8, 0, 1);";
        A.ease(r, 1, 2, 30, 80); A.ease(r, 2, 3, 50, 70);
        ls.push(beam);
        if (q.note) { var nt = A.text(c, "NOTE", q.note, 36, C.off, 960, 930, { font: A.BODY_S, track: 0 }); nt.property("Opacity").setValue(0); A.anim(nt.property("Opacity"), q.tTilt + A.f(10), 8, 0, 75); ls.push(nt); }
        A.parent(ls, P); return c;
    };
    // ---------- losing streak: 40 trade squares fill as losses, the last one wins; a confidence meter drains alongside
    B.streak = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        head(c, q, ls);
        var n = 40, cols = 10, sz = 84, gap = 16, gx = 280, gy = 400, i, step = q.stepF || 2;
        for (i = 0; i < n; i++) {
            var cx = gx + (i % cols) * (sz + gap), cy = gy + Math.floor(i / cols) * (sz + gap), win = i === n - 1;
            var t = win ? q.tWin : q.tStart + A.f(i * step);
            var sq = A.rrect(c, (win ? "WIN" : "LOSS") + (i + 1), sz, sz, 10, win ? C.green : C.chr, cx, cy, { stroke: win ? C.green : C.off, sw: 2, sopa: win ? 100 : 35 });
            A.popIn(sq, t, 5, 50); A.float(sq, t, 3, 3.6, (i % cols) * 0.5); ls.push(sq);
            if (!win) { var x = A.shape(c, "X" + (i + 1)); x.property("Position").setValue([cx, cy]); var g1 = A.group(x, "a"); A.path(g1, [[-12, -12], [12, 12]], false); A.stroke(g1, C.off, 3, { sopa: 60 });
                var g2 = A.group(x, "b"); A.path(g2, [[12, -12], [-12, 12]], false); A.stroke(g2, C.off, 3, { sopa: 60 }); A.fadeIn(x, t + A.f(1), 3); A.float(x, t, 3, 3.6, (i % cols) * 0.5); ls.push(x); }
        }
        var wl = A.text(c, "WIN_label", "WIN", 22, C.black, gx + 9 * (sz + gap), gy + 3 * (sz + gap) + 8, { font: A.BODY_B, track: 40 }); A.popIn(wl, q.tWin + A.f(2), 5, 50); ls.push(wl);
        var cnt = A.text(c, "LOSS_count", "39 losses", 40, C.off, gx + 4.5 * (sz + gap) - sz / 2 + 10, gy - 70, { font: A.BODY_B, track: 0 });
        A.counter(cnt, q.tStart, q.tStart + A.f(39 * step), 0, 39, "", " losses in a row"); A.fadeIn(cnt, q.tStart, 4); ls.push(cnt);
        // confidence meter
        var mx = 1480, mTop = 380, mH = 400;
        var trk = A.rrect(c, "CONF_track", 90, mH, 20, C.chr, mx, mTop + mH, { anchor: "B", stroke: C.off, sw: 2, sopa: 30 }); ls.push(trk);
        var fil = A.rrect(c, "CONF_fill", 90, mH, 20, C.green, mx, mTop + mH, { anchor: "B" });
        var fs = fil.property("Scale"); fs.setValueAtTime(q.tStart, [100, 100]); fs.setValueAtTime(q.tStart + A.f(39 * step), [100, 8]); A.ease(fs, 1, 2, 40, 40); ls.push(fil);
        var cl = A.text(c, "CONF_label", "Confidence", 30, C.off, mx, mTop + mH + 60, { font: A.BODY_S, track: 0 }); cl.property("Opacity").setValue(70); ls.push(cl);
        var cp = A.text(c, "CONF_pct", "100%", 40, C.off, mx, mTop - 30, { font: A.BODY_B, track: 0 }); A.counter(cp, q.tStart, q.tStart + A.f(39 * step), 100, 8, "", "%"); ls.push(cp);
        ls.push(A.ring(c, "WIN_ring", gx + 9 * (sz + gap), gy + 3 * (sz + gap), sz + 10, C.green, q.tWin + A.f(10), 1.8));
        A.parent(ls, P); return c;
    };
    // ---------- reset receipts stack up; the total counts; then "= lost from your own account"
    B.resets = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        head(c, q, ls);
        var n = q.n || 7, i;
        for (i = 0; i < n; i++) {
            var cx = 560 + (i - (n - 1) / 2) * 34, cy = 600 - i * 10, rot = (i % 2 ? 1 : -1) * (2 + i % 3), t = q.tStart + A.f(i * (q.stepF || 4));
            var N = c.layers.addNull(c.duration); N.name = "RECEIPT" + (i + 1); N.property("Anchor Point").setValue([50, 50]); N.property("Position").setValue([cx, cy]); N.property("Rotation").setValue(rot);
            var cd = A.rrect(c, "RECEIPT" + (i + 1) + "_card", 300, 380, 20, C.chr, cx, cy, { stroke: C.off, sw: 2, sopa: 35 });
            var k = A.text(c, "RECEIPT" + (i + 1) + "_k", "ACCOUNT RESET", 20, C.off, cx, cy - 120, { font: A.BODY_B, track: 120 }); k.property("Opacity").setValue(60);
            var am = A.text(c, "RECEIPT" + (i + 1) + "_amt", q.each, 64, C.off, cx, cy + 10, { font: A.DISP, track: -25 });
            var pd = A.text(c, "RECEIPT" + (i + 1) + "_paid", "PAID", 22, C.green, cx, cy + 120, { font: A.BODY_B, track: 160 });
            A.parent([cd, k, am, pd], N);
            A.anim(N.property("Position"), t, 8, [cx, cy + 120], [cx, cy]); A.fadeIn(cd, t, 4); A.fadeIn(am, t, 4); A.fadeIn(pd, t + A.f(3), 4);
            k.property("Opacity").setValueAtTime(0, 0); A.anim(k.property("Opacity"), t, 4, 0, 60);
            A.float(N, t, 5, 3.8, i * 0.6);
            ls.push(N);
        }
        var tot = A.text(c, "TOTAL", fmtK(q.total), 130, C.off, 1340, 520, { font: A.DISP, track: -30 });
        A.counter(tot, q.tStart, q.tStart + A.f(n * (q.stepF || 4)), 0, q.total, "$", ""); A.fadeIn(tot, q.tStart, 5); ls.push(tot);
        var st = A.text(c, "TOTAL_sub", q.sub, 32, C.off, 1340, 580, { font: A.BODY_S, track: 0 }); st.property("Opacity").setValue(0); A.anim(st.property("Opacity"), q.tStart + A.f(6), 6, 0, 70); ls.push(st);
        var eq = A.text(c, "EQUALS", q.eqText, 40, C.green, 1340, 690, { font: A.BODY_B, track: -5 }); A.slideUp(eq, q.tEq, 8, 20); ls.push(eq);
        var ul = A.line(c, "EQUALS_line", [[1340 - 260, 712], [1340 + 260, 712]], C.green, 4, q.tEq + A.f(4), 10); ls.push(ul);
        A.float(tot, q.tStart, 4, 3.6, 0); A.float(st, q.tStart, 4, 3.6, 0); A.float(eq, q.tEq, 4, 3.6, 0);
        A.parent(ls, P); return c;
    };
    // ---------- split bar: one horizontal bar divided A% / B%, labels under each part
    B.split = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        head(c, q, ls);
        var x0 = 310, w = 1300, y = 560, wa = w * q.a / 100;
        var ba = A.rrect(c, "PART_A", wa - 6, 110, 16, C.green, x0, y, { anchor: "L" }); A.anim(ba.property("Scale"), q.tStart, 18, [0, 100], [100, 100]); ls.push(ba);
        var bb = A.rrect(c, "PART_B", w - wa - 6, 110, 16, C.chr, x0 + wa + 6, y, { anchor: "L", stroke: C.off, sw: 2, sopa: 30 }); A.anim(bb.property("Scale"), q.tStart + A.f(12), 10, [0, 100], [100, 100]); ls.push(bb);
        var na = A.text(c, "PCT_A", q.a + "%", 72, C.black, x0 + wa / 2, y + 26, { font: A.DISP, track: -25 }); A.counter(na, q.tStart, q.tStart + A.f(18), 0, q.a, "", "%"); A.fadeIn(na, q.tStart + A.f(4), 5); ls.push(na);
        var nb = A.text(c, "PCT_B", (100 - q.a) + "%", 44, C.off, x0 + wa + (w - wa) / 2, y + 16, { font: A.DISP, track: -20 }); A.fadeIn(nb, q.tStart + A.f(16), 6); ls.push(nb);
        var la = A.text(c, "LABEL_A", q.labelA, 36, C.green, x0 + wa / 2, y + 120, { font: A.BODY_B, track: -5 }); A.fadeIn(la, q.tLabel, 6); ls.push(la);
        var lb = A.text(c, "LABEL_B", q.labelB, 30, C.off, x0 + wa + (w - wa) / 2, y + 120, { font: A.BODY_M, track: 0 }); lb.property("Opacity").setValue(0); A.anim(lb.property("Opacity"), q.tLabel + A.f(4), 6, 0, 65); ls.push(lb);
        A.parent(ls, P); return c;
    };
})(B, L);
