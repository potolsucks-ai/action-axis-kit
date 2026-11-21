// More practical templates (user 2026-10-18: "we need more animations, many times he is just talking with no animations").
// Requires lib.jsx (L) + builders.jsx/builders2.jsx (B). Same house rules: brand palette only, smooth slow eases, the scene's
// frame is there from the first frames, reveals land on spoken words (times relative to comp start), something always moves.
// Layers parent to the CTRL push-in null (anchor 50,50 at 960,540): an expression that outputs COMP coordinates must
// subtract [910, 490] (helper PP).
(function (B, A) {
    var C = A.C;
    function PP(xExpr, yExpr) { return "[(" + xExpr + ") - 910, (" + yExpr + ") - 490]"; }
    function head(c, q, ls) {
        if (q.kicker) { var k = A.kicker(c, "KICKER", q.kicker, 960, q.ky || 150); A.fadeIn(k, 0, 6); ls.push(k); }
        if (q.title) {
            var t = A.text(c, "TITLE", q.title, q.tsize || 60, C.off, 960, q.ty || 240, { track: -25 }), tt = q.titleTimes || [], any = false;
            for (var z = 0; z < tt.length; z++) if (tt[z] > 0) any = true;
            if (any) A.words(t, tt, 3); else A.slideUp(t, 0, 8, 16);
            ls.push(t);
        }
    }
    function fmtK(v) { return "$" + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
    function arcPts(cx, cy, r, a0, a1, n) { var p = []; for (var i = 0; i <= n; i++) { var a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return p; }
    function ptsStr(p) { var o = []; for (var i = 0; i < p.length; i++) o.push("[" + Math.round(p[i][0]) + "," + Math.round(p[i][1]) + "]"); return "[" + o.join(",") + "]"; }
    function sub(c, name, str, x, y, t, o) { o = o || {}; var s = A.text(c, name, str, o.size || 32, o.color || C.off, x, y, { font: o.font || A.BODY_S, track: 0, just: o.just }); s.property("Opacity").setValue(0); A.anim(s.property("Opacity"), t, 8, 0, o.opa || 75); return s; }
    // simple line icons (local ~120 px) - car, palm, laptop, house, sun, family, phone, chart, coin, play
    B.icon = function (c, name, kind, x, y, sc, col) {
        col = col || C.off; var l = A.shape(c, name); l.property("Position").setValue([x, y]); if (sc) l.property("Scale").setValue([sc, sc]);
        function g(nm) { return A.group(l, nm); }
        var s = 7, gg;
        if (kind === "car") { gg = g("body"); A.path(gg, [[-64, 14], [-56, -8], [-30, -14], [-14, -34], [26, -34], [44, -14], [64, -8], [66, 14]], true); A.stroke(gg, col, s);
            gg = g("w1"); gg.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([26, 26]); A.fill(gg, col);
            l.property("Contents").property("w1").property("Transform").property("Position").setValue([-36, 18]);
            gg = g("w2"); gg.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([26, 26]); A.fill(gg, col);
            l.property("Contents").property("w2").property("Transform").property("Position").setValue([38, 18]); }
        else if (kind === "palm") { gg = g("trunk"); A.path(gg, [[-6, 60], [0, 10], [8, -30]], false); A.stroke(gg, col, s);
            gg = g("leaves"); A.path(gg, [[8, -30], [-40, -36], [8, -30], [52, -40], [8, -30], [-24, -66], [8, -30], [40, -70]], false); A.stroke(gg, col, s); }
        else if (kind === "laptop") { gg = g("screen"); A.path(gg, [[-50, -40], [50, -40], [50, 22], [-50, 22]], true); A.stroke(gg, col, s);
            gg = g("base"); A.path(gg, [[-66, 34], [66, 34]], false); A.stroke(gg, col, s); }
        else if (kind === "house") { gg = g("h"); A.path(gg, [[-50, 50], [-50, -6], [0, -50], [50, -6], [50, 50]], true); A.stroke(gg, col, s);
            gg = g("door"); A.path(gg, [[-12, 50], [-12, 14], [12, 14], [12, 50]], false); A.stroke(gg, col, s); }
        else if (kind === "sun") { gg = g("c"); gg.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([56, 56]); A.stroke(gg, col, s);
            for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, h = g("r" + i); A.path(h, [[Math.cos(a) * 44, Math.sin(a) * 44], [Math.cos(a) * 62, Math.sin(a) * 62]], false); A.stroke(h, col, s); } }
        else if (kind === "family") { var X = [-40, 0, 40], R = [22, 26, 18];
            for (var j = 0; j < 3; j++) { var hh = g("h" + j); hh.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([R[j] * 1.3, R[j] * 1.3]); A.stroke(hh, col, s);
                l.property("Contents").property("h" + j).property("Transform").property("Position").setValue([X[j], -30 + (26 - R[j])]);
                var bb = g("b" + j); A.path(bb, [[X[j] - R[j], 50], [X[j] - R[j], 20], [X[j] + R[j], 20], [X[j] + R[j], 50]], false); A.stroke(bb, col, s); } }
        else if (kind === "coin") { gg = g("c"); gg.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([100, 100]); A.stroke(gg, col, s);
            gg = g("s"); A.path(gg, [[16, -18], [0, -24], [-16, -14], [0, 0], [16, 12], [0, 24], [-16, 18]], false); A.stroke(gg, col, 6); gg = g("bar"); A.path(gg, [[0, -34], [0, 34]], false); A.stroke(gg, col, 6); }
        else if (kind === "chart") { gg = g("ax"); A.path(gg, [[-56, -50], [-56, 50], [60, 50]], false); A.stroke(gg, col, s); gg = g("ln"); A.path(gg, [[-44, 30], [-14, 0], [10, 14], [50, -36]], false); A.stroke(gg, col, s); }
        else if (kind === "person") { gg = g("h"); gg.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([46, 46]); A.fill(gg, col);
            l.property("Contents").property("h").property("Transform").property("Position").setValue([0, -26]);
            gg = g("b"); A.path(gg, [[-44, 52], [-38, 20], [0, 6], [38, 20], [44, 52]], true); A.fill(gg, col); }
        return l;
    };

    // ---------- fan: a golf ball and N different swing paths drawn one after another, counter of "ways"
    B.fan = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var bx = 760, by = 860, n = q.n || 40, i, seed = 5;
        function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
        var ground = A.line(c, "GROUND", [[260, by + 26], [1260, by + 26]], C.off, 3, null, 0, { sopa: 30 }); ls.push(ground);
        var ball = A.circle(c, "BALL", 34, C.off, bx, by, {}); A.popIn(ball, A.f(2), 8, 40); ls.push(ball);
        for (i = 0; i < n; i++) {
            var ang = -160 + 140 * rnd(), len = 300 + 260 * rnd(), a = ang * Math.PI / 180, ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len * 0.85;
            var mx = (bx + ex) / 2 + (rnd() - 0.5) * 120, my = Math.min(by, ey) - 60 - 90 * rnd(), cp = [];
            for (var u = 0; u <= 12; u++) { var v = u / 12; cp.push([(1 - v) * (1 - v) * bx + 2 * (1 - v) * v * mx + v * v * ex, (1 - v) * (1 - v) * by + 2 * (1 - v) * v * my + v * v * ey]); }
            var t = q.tStart + A.f(i * (q.stepF || 2));
            var ln = A.line(c, "PATH" + (i + 1), cp, i === n - 1 ? C.green : C.off, 3, t, 10, { sopa: i === n - 1 ? 100 : 32 });
            ls.push(ln);
        }
        var num = A.text(c, "COUNT", String(n), 150, C.off, 1530, 520, { font: A.DISP, track: -30 });
        A.counter(num, q.tStart, q.tStart + A.f(n * (q.stepF || 2)), 1, n, "", "", 0, true); A.fadeIn(num, q.tStart, 6); A.float(num, q.tStart, 4, 3.6, 0); ls.push(num);
        ls.push(sub(c, "COUNT_label", q.label || "different ways", 1530, 590, q.tStart + A.f(4), { size: 36 }));
        ls.push(A.ring(c, "BALL_ring", bx, by, 40, C.green, A.f(14), 1.8));
        A.parent(ls, P); return c;
    };
    // ---------- curve: results vs time - a growth curve drawn with a riding dot; optional flat jagged "switching" line
    B.curve = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var x0 = 300, x1 = 1620, y0 = 860, y1 = 360, i, pts = [], cmp = [];
        ls.push(A.line(c, "AXES", [[x0, y1 - 20], [x0, y0], [x1 + 20, y0]], C.off, 3, A.f(2), 10, { sopa: 45 }));
        ls.push(sub(c, "X_label", q.xLabel || "time", (x0 + x1) / 2, y0 + 60, A.f(6), { size: 28 }));
        ls.push(sub(c, "Y_label", q.yLabel || "results", x0 - 20, y1 - 40, A.f(6), { size: 28, just: "L" }));
        for (i = 0; i <= 24; i++) { var f = i / 24; pts.push([x0 + (x1 - x0) * f, y0 - (y0 - y1) * Math.pow(f, 2.1) - 10 * Math.sin(i * 1.7) * f]); }
        var ln = A.line(c, "GROWTH", pts, C.green, 7, q.tDraw, q.drawF || 40); ls.push(ln);
        var dot = A.circle(c, "TIP", 22, C.green, pts[0][0], pts[0][1], {});
        dot.property("Position").expression = "var e = thisComp.layer(\"GROWTH\").content(\"line\").content(\"Trim Paths 1\").end / 100, P = " + ptsStr(pts) + ";\n" +
            "var f = e * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), u = f - i; " + PP("P[i][0] + (P[i+1][0] - P[i][0]) * u", "P[i][1] + (P[i+1][1] - P[i][1]) * u") + ";";
        A.fadeIn(dot, q.tDraw, 6); ls.push(dot);
        if (q.compare) {
            for (i = 0; i <= 24; i++) { cmp.push([x0 + (x1 - x0) * i / 24, y0 - 60 - (i % 6) * 18]); }
            ls.push(A.line(c, "SWITCHING", cmp, C.off, 4, q.tCompare, 30, { sopa: 45 }));
            ls.push(sub(c, "SWITCHING_label", q.compare, x1 - 10, y0 - 120, q.tCompare + A.f(10), { size: 28, just: "R" }));
        }
        if (q.label) { var lb = A.text(c, "CURVE_label", q.label, 40, C.green, x1 - 20, y1 - 10, { font: A.BODY_B, just: "R", track: -5 }); A.slideUp(lb, q.tDraw + A.f(Math.max(12, (q.drawF || 40) - 10)), 10, 16); A.float(lb, q.tDraw, 4, 3.6, 0); ls.push(lb); }
        ls.push(A.ring(c, "TIP_ring", pts[24][0], pts[24][1], 40, C.green, q.tDraw + A.f((q.drawF || 40) + 4), 1.8));
        A.parent(ls, P); return c;
    };
    // ---------- cycle: nodes on a ring with arrows; each node lights on its word; a dot keeps orbiting
    B.cycle = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var cx = 960, cy = 600, r = 250, n = q.nodes.length, i;
        var ring = A.line(c, "RING", arcPts(cx, cy, r, -90, 270, 72), C.off, 3, A.f(2), 14, { sopa: 30 }); ls.push(ring);
        for (i = 0; i < n; i++) {
            var a = (-90 + 360 * i / n) * Math.PI / 180, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), nd = q.nodes[i];
            var box = A.rrect(c, "NODE" + (i + 1), 300, 92, 46, C.chr, x, y, { stroke: C.off, sw: 2, sopa: 30 }); A.popIn(box, A.f(4 + i * 4), 9, 80);
            var tx = A.text(c, "NODE" + (i + 1) + "_text", nd.text, 32, C.off, x, y + 11, { font: A.BODY_B, track: -5 }); tx.property("Opacity").setValue(0);
            A.anim(tx.property("Opacity"), A.f(6 + i * 4), 9, 0, 45); A.anim(tx.property("Opacity"), nd.t, 8, 45, 100);
            var hl = A.rrect(c, "NODE" + (i + 1) + "_on", 300, 92, 46, C.forest, x, y, { stroke: C.green, sw: 3 }); hl.property("Opacity").setValue(0); A.anim(hl.property("Opacity"), nd.t, 8, 0, 100);
            hl.moveAfter(tx);
            A.float(box, 0, 4, 3.4, i); A.float(hl, 0, 4, 3.4, i); A.float(tx, 0, 4, 3.4, i);
            ls.push(box, hl, tx);
        }
        var orb = A.circle(c, "ORBIT", 20, C.green, cx, cy - r, {});
        orb.property("Position").expression = "var t0 = " + A.snap(q.nodes[0].t).toFixed(3) + ", p = 3.2, a = (-90 + 360 * Math.max(0, time - t0) / p) * Math.PI / 180; " + PP(cx + " + " + r + " * Math.cos(a)", cy + " + " + r + " * Math.sin(a)") + ";";
        A.fadeIn(orb, q.nodes[0].t, 8); ls.push(orb);
        if (q.center) { var ct = A.text(c, "CENTER", q.center, 40, C.green, cx, cy + 14, { font: A.BODY_B, track: 20, caps: true }); A.fadeIn(ct, A.f(8), 10); ls.push(ct); }
        A.parent(ls, P); return c;
    };
    // ---------- expect: expectation (straight up, dashed) vs reality (dips, then slow climb)
    B.expect = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var x0 = 320, x1 = 1600, y0 = 840, y1 = 360, i, re = [];
        ls.push(A.line(c, "AXES", [[x0, y1 - 20], [x0, y0], [x1 + 20, y0]], C.off, 3, A.f(2), 10, { sopa: 45 }));
        ls.push(sub(c, "X_label", "time", (x0 + x1) / 2, y0 + 60, A.f(6), { size: 28 }));
        ls.push(sub(c, "Y_label", "success", x0 - 20, y1 - 40, A.f(6), { size: 28, just: "L" }));
        var e0 = q.m0 !== undefined ? q.m0 : q.tA, eF = Math.max(16, Math.round((q.tA - e0) * 25) + 12);   // expectation draws through the lead-in
        ls.push(A.line(c, "EXPECTATION", [[x0, y0 - 40], [x0 + 420, y1]], C.off, 4, e0, eF, { dash: 16, gap: 12, sopa: 70 }));
        ls.push(sub(c, "EXPECTATION_label", "Expectation", x0 + 470, y1 + 10, q.tA + A.f(10), { size: 32, just: "L" }));
        for (i = 0; i <= 30; i++) { var f = i / 30; re.push([x0 + (x1 - x0) * f, y0 - 40 + 160 * Math.sin(Math.min(1, f * 2.4) * Math.PI) * (f < 0.42 ? 1 : 0) - (f > 0.42 ? (f - 0.42) * 520 : 0) + 14 * Math.sin(i * 1.9)]); }
        var rb0 = Math.min(q.tB, q.tA + 0.8), rbF = (q.drawF || 50) + Math.round((q.tB - rb0) * 25);   // reality starts right after the expectation, lands on its words
        ls.push(A.line(c, "REALITY", re, C.green, 6, rb0, rbF));
        var rl = A.text(c, "REALITY_label", "Reality", 34, C.green, x1 - 10, re[30][1] - 40, { font: A.BODY_B, just: "R", track: -5 }); A.slideUp(rl, q.tB + A.f((q.drawF || 50) - 8), 10, 14); A.float(rl, q.tB, 4, 3.6, 0); ls.push(rl);
        ls.push(A.ring(c, "DIP_ring", re[9][0], re[9][1], 40, C.off, q.tB + A.f(Math.round((q.drawF || 50) * 0.33)), 2.0));
        A.parent(ls, P); return c;
    };
    // ---------- gauge: half-circle meter, fill + needle swing to the value on its word, counter in the middle
    B.gauge = function (q) {
        var over = q.track === 3, c = A.comp(q.name, q.dur, over ? "OVERLAYS" : undefined); if (!over) A.stage(c);
        var cx = q.x || 960, cy = q.y || 700, r = q.r || 320, sc = over ? 0.62 : 1, P = A.ctrl(c, "CTRL", cx, cy), ls = [];
        if (over) { var bg = A.rrect(c, "CARD", 2 * r + 200, r + 380, 46, C.chr, cx, cy - r / 2 + 100, { stroke: C.forest, sw: 4, fillOpa: 94 }); A.popIn(bg, 0, 9, 85); ls.push(bg); }
        else head(c, q, ls);
        var tr = A.line(c, "TRACK", arcPts(cx, cy, r, 180, 360, 60), C.off, 26, A.f(2), 12, { sopa: 18 }); ls.push(tr);
        var v = Math.max(0, Math.min(1, q.value / (q.max || 100)));
        var fl = A.line(c, "FILL", arcPts(cx, cy, r, 180, 360, 60), C.green, 26, null, 0);
        var g0 = q.m0 !== undefined ? q.m0 : q.tV - A.f(2), g1 = q.m0 !== undefined ? q.tV + A.f(6) : q.tV + A.f(q.slowF || 24);   // m0: sweep through the lead-in, land on the word
        var fe = fl.trimP.property("End"); fe.setValue(0); fe.setValueAtTime(g0, 0); fe.setValueAtTime(g1, v * 100); A.ease(fe, 1, 2, 50, 80); ls.push(fl);
        var nd = A.rrect(c, "NEEDLE", 10, r - 40, 5, C.off, cx, cy, { anchor: "B" });
        var nr = nd.property("Rotation"); nr.setValue(-90); nr.setValueAtTime(g0, -90); nr.setValueAtTime(g1, -90 + 180 * v); A.ease(nr, 1, 2, 50, 80);
        nr.expression = "value + (time > " + A.snap(g1).toFixed(3) + " ? 1.2 * Math.sin(time * 5) : 0);";   // needle trembles a little at the top
        A.fadeIn(nd, A.f(4), 8); ls.push(nd);
        var hub = A.circle(c, "HUB", 40, C.green, cx, cy, {}); A.popIn(hub, A.f(4), 8, 0); ls.push(hub);
        var num = A.text(c, "VALUE", (q.pre || "") + q.value + (q.post || ""), over ? 120 : 96, C.off, cx, cy + 110, { font: A.DISP, track: -25 });
        A.counter(num, g0, g1, 0, q.value, q.pre || "", q.post || "", 0, true); A.fadeIn(num, A.f(6), 8); ls.push(num);
        ls.push(sub(c, "LABEL", q.label, cx, cy + (over ? 180 : 165), A.f(8), { size: over ? 44 : 34 }));
        if (q.lo) ls.push(sub(c, "LO", q.lo, cx - r, cy + 50, A.f(10), { size: over ? 34 : 26, opa: 55 }));
        if (q.hi) ls.push(sub(c, "HI", q.hi, cx + r, cy + 50, A.f(10), { size: over ? 34 : 26, opa: 55 }));
        A.parent(ls, P);
        if (over) { P.property("Scale").expression = "value * " + sc + ";"; var L = ls; for (var i = 0; i < L.length; i++) { try { A.anim(L[i].property("Opacity"), c.duration - A.f(10), 5, L[i].property("Opacity").valueAtTime(c.duration - A.f(10), false), 0, "io"); } catch (e) {} } }
        return c;
    };
    // ---------- clock: a 24 h dial with the trading hour lit
    B.clock = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var cx = 760, cy = 600, r = 240, i;
        ls.push(A.line(c, "DIAL", arcPts(cx, cy, r, -90, 270, 96), C.off, 20, A.f(2), 14, { sopa: 16 }));
        var tk = A.shape(c, "TICKS"); tk.property("Position").setValue([0, 0]);
        for (i = 0; i < 24; i++) { var a = (-90 + 15 * i) * Math.PI / 180, g = A.group(tk, "t" + i); A.path(g, [[cx + Math.cos(a) * (r - 40), cy + Math.sin(a) * (r - 40)], [cx + Math.cos(a) * (r - (i % 6 ? 52 : 64)), cy + Math.sin(a) * (r - (i % 6 ? 52 : 64))]], false); A.stroke(g, C.off, 3, { sopa: 45 }); }
        A.fadeIn(tk, A.f(4), 10); ls.push(tk);
        var hrs = q.hours || 1, arc = A.line(c, "HOUR", arcPts(cx, cy, r, -90 + 15 * (q.startHour || 14), -90 + 15 * ((q.startHour || 14) + hrs), 12), C.green, 22, q.tArc, 14); ls.push(arc);
        var hand = A.rrect(c, "HAND", 8, r - 70, 4, C.off, cx, cy, { anchor: "B" }); hand.property("Rotation").expression = "time * 40"; A.fadeIn(hand, A.f(4), 8); ls.push(hand);
        ls.push(A.circle(c, "HUB", 30, C.green, cx, cy, {}));
        var big = A.text(c, "BIG", q.big || "1 hour", 110, C.green, 1340, 560, { font: A.DISP, track: -30 }); A.slideUp(big, q.tArc, 10, 24); A.float(big, q.tArc, 4, 3.6, 0); ls.push(big);
        var sb = sub(c, "BIG_sub", q.sub || "a day", 1340, 630, q.tArc + A.f(6), { size: 40 }); A.float(sb, q.tArc, 4, 3.6, 0); ls.push(sb);
        if (q.note) { var nt = sub(c, "NOTE", q.note, 1340, 720, q.tNote || q.tArc + A.f(20), { size: 30, opa: 65 }); A.float(nt, q.tArc, 4, 3.6, 0); ls.push(nt); }
        A.parent(ls, P); return c;
    };
    // ---------- habit: a day grid; mode "fill" lights every day in turn (devotion), mode "rare" lights only q.wins
    B.habit = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var n = q.n || 28, cols = q.cols || 7, sz = 96, gap = 18, rows = Math.ceil(n / cols), gx = 960 - (cols - 1) * (sz + gap) / 2, gy = 600 - (rows - 1) * (sz + gap) / 2 + 30, i;
        var D = ["M", "T", "W", "T", "F", "S", "S"];
        for (i = 0; i < Math.min(cols, 7) && cols === 7; i++) ls.push(sub(c, "DAY" + i, D[i], gx + i * (sz + gap), gy - 80, A.f(2), { size: 26, opa: 50 }));
        var span = (q.tEnd || q.tStart + 3) - q.tStart;
        for (i = 0; i < n; i++) {
            var x = gx + (i % cols) * (sz + gap), y = gy + Math.floor(i / cols) * (sz + gap), win = q.mode === "fill"; if (q.wins) for (var w = 0; w < q.wins.length; w++) if (q.wins[w] === i) win = true;   // ES3: no indexOf
            var cell = A.rrect(c, "CELL" + (i + 1), sz, sz, 18, C.chr, x, y, { stroke: C.off, sw: 2, sopa: 22 }); A.popIn(cell, A.f(2 + i * 0.6), 8, 70); ls.push(cell);
            if (win) { var t = q.mode === "fill" ? q.tStart + span * i / n : q.tWin;
                var on = A.rrect(c, "ON" + (i + 1), sz, sz, 18, C.green, x, y, {}); A.popIn(on, t, 8, 40); A.float(on, t, 3, 3.6, (i % cols) * 0.5); ls.push(on);
                if (q.mode !== "fill") ls.push(A.ring(c, "WIN_ring" + i, x, y, sz + 10, C.green, t + A.f(10), 1.8)); }
            else if (q.mode === "rare") { var xx = A.shape(c, "MISS" + (i + 1)); xx.property("Position").setValue([x, y]); var g = A.group(xx, "x"); A.path(g, [[-14, -14], [14, 14]], false); A.stroke(g, C.off, 3, { sopa: 40 }); var g2 = A.group(xx, "y"); A.path(g2, [[14, -14], [-14, 14]], false); A.stroke(g2, C.off, 3, { sopa: 40 });
                A.fadeIn(xx, q.tStart + span * i / n, 6); ls.push(xx); }
        }
        if (q.label) { var lb = A.text(c, "LABEL", q.label, 40, C.green, 960, gy + rows * (sz + gap) + 40, { font: A.BODY_B, track: -5 }); A.slideUp(lb, q.tLabel || q.tStart, 10, 16); A.float(lb, q.tStart, 4, 3.6, 0); ls.push(lb); }
        A.parent(ls, P); return c;
    };
    // ---------- phone: a phone with notifications sliding in on their words + a side label (signals / feed of posts)
    B.phone = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var px = q.px || 700, py = 590, W = 440, H = 800, i;
        var body = A.rrect(c, "PHONE", W, H, 64, C.black, px, py, { stroke: C.off, sw: 4, sopa: 45 }); A.popIn(body, 0, 10, 90); A.float(body, 0, 5, 4.2, 0); ls.push(body);
        var notch = A.rrect(c, "NOTCH", 120, 28, 14, C.chr, px, py - H / 2 + 34, {}); A.float(notch, 0, 5, 4.2, 0); ls.push(notch);
        for (i = 0; i < q.notes.length; i++) {
            var nt = q.notes[i], y = py - H / 2 + 120 + i * 118;
            var cd = A.rrect(c, "NOTE" + (i + 1), W - 50, 100, 22, C.chr, px, y, { stroke: nt.good ? C.green : C.off, sw: 2, sopa: nt.good ? 100 : 30 });
            var ic = A.circle(c, "NOTE" + (i + 1) + "_dot", 22, nt.good ? C.green : C.off, px - W / 2 + 60, y, { opa: 85 });
            var tx = A.text(c, "NOTE" + (i + 1) + "_text", nt.text, 28, C.off, px - W / 2 + 90, y + 10, { font: A.BODY_B, just: "L", track: -5 });
            var lst = [cd, ic, tx];
            for (var j = 0; j < 3; j++) { var p = lst[j].property("Position").value; A.anim(lst[j].property("Position"), nt.t, 10, [p[0], p[1] - 60], p); A.fadeIn(lst[j], nt.t, 8); A.float(lst[j], nt.t, 5, 4.2, 0); ls.push(lst[j]); }
        }
        if (q.side) {
            var sd = A.text(c, "SIDE", q.side, q.sideSize || 96, q.sideColor === "off" ? C.off : C.green, 1340, 540, { font: A.DISP, track: -30 });
            if (q.sideCount) A.counter(sd, q.tSide, q.tSide + A.f(24), 0, q.sideCount, q.sidePre || "", q.sidePost || "", 0, true);
            A.slideUp(sd, q.tSide, 10, 24); A.float(sd, q.tSide, 4, 3.6, 1); ls.push(sd);
            if (q.sideSub) { var ss = sub(c, "SIDE_sub", q.sideSub, 1340, 610, q.tSide + A.f(8), { size: 34 }); A.float(ss, q.tSide, 4, 3.6, 1); ls.push(ss); }
        }
        A.parent(ls, P); return c;
    };
    // ---------- flow: money coins flowing from one node to another along an arc, continuously
    B.flow = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var ax = 500, bx = 1420, y = 620, i;
        var na = A.circle(c, "FROM", 220, C.chr, ax, y, { stroke: C.off, sw: 3, sopa: 40 }); A.popIn(na, A.f(2), 10, 70); A.float(na, 0, 5, 4, 0); ls.push(na);
        var ia = B.icon(c, "FROM_icon", q.fromIcon || "person", ax, y - 6, 100, C.off); A.popIn(ia, A.f(4), 10, 70); A.float(ia, 0, 5, 4, 0); ls.push(ia);
        var nb = A.circle(c, "TO", 220, C.forest, bx, y, { stroke: C.green, sw: 3 }); A.popIn(nb, A.f(6), 10, 70); A.float(nb, 0, 5, 4, 2); ls.push(nb);
        var ib = B.icon(c, "TO_icon", q.toIcon || "car", bx, y - 6, 100, C.green); A.popIn(ib, A.f(8), 10, 70); A.float(ib, 0, 5, 4, 2); ls.push(ib);
        ls.push(sub(c, "FROM_label", q.fromLabel || "You", ax, y + 170, A.f(8), { size: 36, font: A.BODY_B }));
        ls.push(sub(c, "TO_label", q.toLabel || "Their lifestyle", bx, y + 170, A.f(10), { size: 36, font: A.BODY_B, color: C.green, opa: 100 }));
        var path = arcPts(960, y + 330, 520, 205, 335, 30);
        ls.push(A.line(c, "PATH", path, C.off, 3, q.tFlow - A.f(4), 14, { dash: 10, gap: 12, sopa: 40 }));
        for (i = 0; i < 6; i++) {
            var cn = A.circle(c, "COIN" + (i + 1), 34, C.green, ax, y, {});
            var cl = A.text(c, "COIN" + (i + 1) + "_s", "$", 26, C.black, ax, y + 9, { font: A.BODY_B, track: 0 });
            var ex = "var t0 = " + A.snap(q.tFlow + i * 0.3).toFixed(3) + ", p = 1.8, P = " + ptsStr(path) + "; var f = time < t0 ? 0 : ((time - t0) % p) / p, k = f * (P.length - 1), j = Math.min(P.length - 2, Math.floor(k)), u = k - j; ";
            cn.property("Position").expression = ex + PP("P[j][0] + (P[j+1][0] - P[j][0]) * u", "P[j][1] + (P[j+1][1] - P[j][1]) * u") + ";";
            cl.property("Position").expression = ex + PP("P[j][0] + (P[j+1][0] - P[j][0]) * u", "P[j][1] + (P[j+1][1] - P[j][1]) * u + 9") + ";";
            var op = "var t0 = " + A.snap(q.tFlow + i * 0.3).toFixed(3) + ", p = 1.8; if (time < t0) 0; else { var f = ((time - t0) % p) / p; 100 * Math.min(1, f * 6) * Math.min(1, (1 - f) * 6); }";
            cn.property("Opacity").expression = op; cl.property("Opacity").expression = op;
            ls.push(cn, cl);
        }
        if (q.label) { var lb = A.text(c, "LABEL", q.label, 44, C.off, 960, 930, { font: A.BODY_B, track: -5 }); A.slideUp(lb, q.tLabel || q.tFlow, 10, 16); ls.push(lb); }
        A.parent(ls, P); return c;
    };
    // ---------- icons: a row of icon tiles that light up on their words
    B.icons = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var n = q.items.length, i;
        for (i = 0; i < n; i++) {
            var it = q.items[i], x = 960 + (i - (n - 1) / 2) * 460, y = 580;
            var tile = A.rrect(c, "TILE" + (i + 1), 380, 380, 40, C.chr, x, y, { stroke: C.off, sw: 2, sopa: 25 }); A.popIn(tile, A.f(2 + i * 4), 10, 85);
            var ic = B.icon(c, "ICON" + (i + 1), it.icon, x, y - 40, 130, C.off); ic.property("Opacity").setValue(0); A.anim(ic.property("Opacity"), A.f(6 + i * 4), 10, 0, 35); A.anim(ic.property("Opacity"), it.t, 8, 35, 100);
            var on = A.rrect(c, "TILE" + (i + 1) + "_on", 380, 380, 40, C.forest, x, y, { stroke: C.green, sw: 3 }); on.property("Opacity").setValue(0); A.anim(on.property("Opacity"), it.t, 10, 0, 100); on.moveAfter(ic);
            var tx = A.text(c, "LABEL" + (i + 1), it.text, 38, C.off, x, y + 130, { font: A.BODY_B, track: -5 }); tx.property("Opacity").setValue(0); A.anim(tx.property("Opacity"), it.t + A.f(2), 8, 0, 100);
            A.float(tile, 0, 5, 3.8, i); A.float(on, 0, 5, 3.8, i); A.float(ic, 0, 5, 3.8, i); A.float(tx, 0, 5, 3.8, i);
            ls.push(tile, on, ic, tx);
        }
        A.parent(ls, P); return c;
    };
    // ---------- week: Mon..Fri strip with an event pin dropping on one day; "in the market" bar spans the week
    B.week = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var D = q.days || ["Mon", "Tue", "Wed", "Thu", "Fri"], i, x0 = 960 - 2 * 280;
        for (i = 0; i < D.length; i++) { var x = x0 + i * 280;
            var tl = A.rrect(c, "DAY" + i, 240, 200, 26, C.chr, x, 600, { stroke: C.off, sw: 2, sopa: 25 }); A.popIn(tl, A.f(2 + i * 3), 10, 85); A.float(tl, 0, 4, 3.6, i * 0.7); ls.push(tl);
            var dl = sub(c, "DAY" + i + "_t", D[i], x, 560, A.f(4 + i * 3), { size: 32, font: A.BODY_B }); A.float(dl, 0, 4, 3.6, i * 0.7); ls.push(dl); }
        var bar = A.rrect(c, "IN_MARKET", 5 * 280 - 40, 26, 13, C.green, x0 - 120, 690, { anchor: "L" }); A.anim(bar.property("Scale"), q.tBar, 30, [0, 100], [100, 100]); ls.push(bar);
        ls.push(sub(c, "IN_MARKET_t", q.barLabel || "money in the market", x0 - 120, 740, q.tBar + A.f(10), { size: 28, just: "L" }));
        var px = x0 + (q.pinDay || 0) * 280;
        var pin = A.rrect(c, "PIN", 300, 64, 32, C.forest, px, 400, { stroke: C.green, sw: 3 }); var pt = A.text(c, "PIN_t", q.pin, 28, C.green, px, 410, { font: A.BODY_B, track: 0 });
        A.anim(pin.property("Position"), q.tPin, 12, [px, 300], [px, 400]); A.fadeIn(pin, q.tPin, 8); A.anim(pt.property("Position"), q.tPin, 12, [px, 310], [px, 410]); A.fadeIn(pt, q.tPin, 8);
        A.float(pin, q.tPin, 5, 3.2, 0); A.float(pt, q.tPin, 5, 3.2, 0); ls.push(pin, pt);
        ls.push(A.ring(c, "PIN_ring", px, 400, 70, C.green, q.tPin + A.f(14), 2.0));
        A.parent(ls, P); return c;
    };
    // ---------- shocks: a price line that jumps at each named event (war, tweet...), the draw lands each jump on its word
    B.shocks = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var x0 = 220, x1 = 1700, base = 600, n = q.events.length, i, pts = [[x0, base]], fx = [], seed = 9;
        function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
        var segW = (x1 - x0) / (n + 1);
        for (i = 0; i <= n; i++) {
            var xs = x0 + segW * i, xe = xs + segW, y = pts[pts.length - 1][1];
            for (var k = 1; k <= 6; k++) pts.push([xs + segW * k / 7, y + (rnd() - 0.5) * 40]);
            if (i < n) { var jump = (i % 2 ? -1 : 1) * (140 + 60 * rnd()); pts.push([xe - 4, pts[pts.length - 1][1]]); pts.push([xe, Math.max(300, Math.min(880, pts[pts.length - 1][1] + jump))]); fx.push(pts.length - 1); }
            else pts.push([xe, pts[pts.length - 1][1] + (rnd() - 0.5) * 40]);
        }
        var ln = A.line(c, "PRICE", pts, C.off, 5, null, 0);
        var te = ln.trimP.property("End"); te.setValueAtTime(0, 0);
        for (i = 0; i < n; i++) te.setValueAtTime(q.events[i].t + A.f(4), 100 * fx[i] / (pts.length - 1));
        te.setValueAtTime(Math.max(q.events[n - 1].t + 1.2, c.duration - 0.3), 100);
        ls.push(ln);
        for (i = 0; i < n; i++) {
            var p = pts[fx[i]], up = q.events[i];
            var ch = A.rrect(c, "EVENT" + (i + 1), up.text.length * 17 + 60, 56, 28, C.forest, p[0], p[1] < 600 ? p[1] - 70 : p[1] + 70, { stroke: C.green, sw: 2 });
            var ct = A.text(c, "EVENT" + (i + 1) + "_t", up.text, 28, C.green, p[0], (p[1] < 600 ? p[1] - 70 : p[1] + 70) + 10, { font: A.BODY_B, track: 0 });
            A.popIn(ch, up.t, 9, 70); A.popIn(ct, up.t + A.f(1), 9, 70); A.float(ch, up.t, 4, 3.4, i); A.float(ct, up.t, 4, 3.4, i);
            ls.push(ch, ct, A.ring(c, "EVENT" + (i + 1) + "_ring", p[0], p[1], 36, C.green, up.t + A.f(6), 1.4, true));
        }
        var tip = A.circle(c, "TIP", 18, C.green, x0, base, {});
        tip.property("Position").expression = "var e = thisComp.layer(\"PRICE\").content(\"line\").content(\"Trim Paths 1\").end / 100, P = " + ptsStr(pts) + ";\n" +
            "var f = e * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), u = f - i; " + PP("P[i][0] + (P[i+1][0] - P[i][0]) * u", "P[i][1] + (P[i+1][1] - P[i][1]) * u") + ";";
        A.fadeIn(tip, A.f(2), 6); ls.push(tip);
        A.parent(ls, P); return c;
    };
    // ---------- riskbar: the account as one long bar; the slice you risk lights up (and the counter shows it)
    B.riskbar = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var x0 = 260, w = 1400, y = 560, rw = w * (q.pct || 1) / 100 * (q.zoom || 6);
        var acc = A.rrect(c, "ACCOUNT", w, 120, 24, C.chr, x0, y, { anchor: "L", stroke: C.off, sw: 2, sopa: 35 }); A.anim(acc.property("Scale"), A.f(2), 14, [0, 100], [100, 100]); ls.push(acc);
        ls.push(sub(c, "ACCOUNT_t", q.account || "your account", x0, y - 100, A.f(8), { size: 32, just: "L" }));
        var rs = A.rrect(c, "RISK", rw, 120, 24, C.green, x0 + w - rw, y, { anchor: "L" }); A.anim(rs.property("Scale"), q.tRisk, 14, [0, 100], [100, 100]); ls.push(rs);
        var rl = A.text(c, "RISK_t", q.riskLabel || "risk on this trade", 36, C.green, x0 + w - rw / 2, y + 120, { font: A.BODY_B, track: -5 }); A.slideUp(rl, q.tRisk + A.f(6), 10, 16); A.float(rl, q.tRisk, 4, 3.6, 0); ls.push(rl);
        var pc = A.text(c, "PCT", (q.pct || 1) + "%", 110, C.off, 960, 380, { font: A.DISP, track: -30 }); A.counter(pc, q.tRisk, q.tRisk + A.f(20), 0, q.pct || 1, "", "%", (q.pct || 1) % 1 ? 1 : 0, true); A.fadeIn(pc, q.tRisk, 8); A.float(pc, q.tRisk, 4, 3.6, 1); ls.push(pc);
        ls.push(A.ring(c, "RISK_ring", x0 + w - rw / 2, y, 140, C.green, q.tRisk + A.f(20), 2.0));
        if (q.note) { var nt = sub(c, "NOTE", q.note, 960, 820, q.tNote || q.tRisk + A.f(20), { size: 36 }); A.float(nt, q.tRisk, 4, 3.6, 2); ls.push(nt); }
        A.parent(ls, P); return c;
    };
    // ---------- stop: price falls; with a stop-loss the dot exits at the line (small loss), without it the ghost keeps falling
    B.stop = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var x0 = 260, x1 = 1660, ys = 520, i, pts = [], seed = 4;
        function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
        for (i = 0; i <= 20; i++) { var f = i / 20; pts.push([x0 + (x1 - x0) * f, 380 + (f < 0.35 ? 0 : (f - 0.35) * 760) + (rnd() - 0.5) * 36]); }
        var stopY = 560, cut = 0; for (i = 0; i < pts.length; i++) if (pts[i][1] >= stopY && !cut) cut = i;
        ls.push(A.line(c, "STOP_line", [[x0, stopY], [x1, stopY]], C.green, 3, A.f(4), 14, { dash: 14, gap: 10 }));
        ls.push(sub(c, "STOP_t", "stop loss", x0, stopY - 24, A.f(10), { size: 28, just: "L", color: C.green, opa: 100 }));
        ls.push(A.line(c, "PRICE", pts.slice(0, cut + 1), C.off, 5, q.tDraw, Math.round((q.tStop - q.tDraw) * 25)));
        ls.push(A.line(c, "NO_STOP", pts.slice(cut), C.off, 4, q.tStop + A.f(6), 30, { dash: 10, gap: 10, sopa: 30 }));
        var ex = A.circle(c, "EXIT", 28, C.green, pts[cut][0], stopY, {}); A.popIn(ex, q.tStop, 8, 0); ls.push(ex);
        ls.push(A.ring(c, "EXIT_ring", pts[cut][0], stopY, 40, C.green, q.tStop + A.f(6), 1.8));
        var ok = A.rrect(c, "EXIT_chip", 380, 64, 32, C.forest, pts[cut][0], stopY + 90, { stroke: C.green, sw: 2 }); var okt = A.text(c, "EXIT_chip_t", q.stopText || "stopped out: small loss", 28, C.green, pts[cut][0], stopY + 100, { font: A.BODY_B, track: 0 });
        A.popIn(ok, q.tStop + A.f(4), 9, 80); A.popIn(okt, q.tStop + A.f(5), 9, 80); A.float(ok, q.tStop, 4, 3.4, 0); A.float(okt, q.tStop, 4, 3.4, 0); ls.push(ok, okt);
        var gl = sub(c, "GHOST_t", q.ghostText || "no stop: -5,000 pts", pts[20][0] - 10, pts[20][1] + 50, q.tStop + A.f(30), { size: 30, just: "R", opa: 55 }); ls.push(gl);
        A.parent(ls, P); return c;
    };
    // ---------- pie: a donut that fills to the % of the portfolio on one trade
    B.pie = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var cx = 760, cy = 600, r = 230;
        ls.push(A.line(c, "TRACK", arcPts(cx, cy, r, -90, 270, 96), C.off, 70, A.f(2), 14, { sopa: 14 }));
        var fl = A.line(c, "FILL", arcPts(cx, cy, r, -90, 270, 96), C.green, 70, null, 0); var fe = fl.trimP.property("End");
        var p0 = q.m0 !== undefined ? q.m0 : q.tFill, p1 = q.tFill + A.f(q.fillF || 36);
        fe.setValueAtTime(p0, 0); fe.setValueAtTime(p1, q.pct || 100); A.ease(fe, 1, 2, 50, 80); ls.push(fl);
        var pc = A.text(c, "PCT", (q.pct || 100) + "%", 90, C.off, cx, cy + 30, { font: A.DISP, track: -30 }); A.counter(pc, p0, p1, 0, q.pct || 100, "", "%", 0, true); A.fadeIn(pc, A.f(6), 8); ls.push(pc);
        var big = A.text(c, "BIG", q.big || "ALL IN", 110, C.green, 1380, 560, { font: A.DISP, track: -20 }); A.slideUp(big, q.tBig || q.tFill + A.f(20), 10, 24); A.float(big, q.tFill, 4, 3.6, 0); ls.push(big);
        var sb = sub(c, "BIG_sub", q.sub || "of the portfolio on one trade", 1380, 630, (q.tBig || q.tFill + A.f(20)) + A.f(6), { size: 32 }); A.float(sb, q.tFill, 4, 3.6, 0); ls.push(sb);
        fl.property("Scale").expression = "var t1 = " + A.snap(q.tFill + A.f((q.fillF || 36) + 4)).toFixed(3) + "; time > t1 ? value * (1 + 0.012 * Math.sin((time - t1) * 3)) : value;";
        A.parent(ls, P); return c;
    };
    // ---------- spike: equity flat, a lucky spike up (labelled), then it gives it all back
    B.spike = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var x0 = 260, x1 = 1660, b = 720, pts = [], i, seed = 6;
        function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
        for (i = 0; i <= 30; i++) { var f = i / 30, y = b + (rnd() - 0.5) * 30; if (f > 0.3 && f < 0.5) y = b - (f - 0.3) / 0.2 * 380; else if (f >= 0.5 && f < 0.62) y = b - 380 + (f - 0.5) / 0.12 * 300; else if (f >= 0.62) y = b - 80 + (f - 0.62) * 300 + (rnd() - 0.5) * 30; pts.push([x0 + (x1 - x0) * f, y]); }
        ls.push(A.line(c, "START_line", [[x0, b], [x1, b]], C.off, 2, A.f(2), 12, { dash: 10, gap: 10, sopa: 30 }));
        var ln = A.line(c, "EQUITY", pts, C.green, 6, null, 0), te = ln.trimP.property("End");
        te.setValueAtTime(0, 0); te.setValueAtTime(q.tPeak, 50); te.setValueAtTime(q.tFall, 62); te.setValueAtTime(Math.max(q.tFall + 1.5, c.duration - 0.3), 100); ls.push(ln);
        var pk = pts[15];
        var tag = A.rrect(c, "PEAK_tag", 360, 70, 35, C.forest, pk[0], pk[1] - 70, { stroke: C.green, sw: 2 }); var tt = A.text(c, "PEAK_t", q.peak || "+$20K lucky streak", 30, C.green, pk[0], pk[1] - 59, { font: A.BODY_B, track: 0 });
        A.popIn(tag, q.tPeak, 9, 70); A.popIn(tt, q.tPeak + A.f(1), 9, 70); A.float(tag, q.tPeak, 4, 3.4, 0); A.float(tt, q.tPeak, 4, 3.4, 0); ls.push(tag, tt);
        ls.push(A.ring(c, "PEAK_ring", pk[0], pk[1], 40, C.green, q.tPeak + A.f(4), 1.6, true));
        var lb = sub(c, "AFTER_t", q.afterText || "and then it's gone", x1 - 20, pts[30][1] + 60, q.tFall + A.f(16), { size: 34, just: "R" }); ls.push(lb);
        var tip = A.circle(c, "TIP", 20, C.green, x0, b, {});
        tip.property("Position").expression = "var e = thisComp.layer(\"EQUITY\").content(\"line\").content(\"Trim Paths 1\").end / 100, P = " + ptsStr(pts) + ";\n" +
            "var f = e * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), u = f - i; " + PP("P[i][0] + (P[i+1][0] - P[i][0]) * u", "P[i][1] + (P[i+1][1] - P[i][1]) * u") + ";";
        A.fadeIn(tip, A.f(2), 6); ls.push(tip);
        A.parent(ls, P); return c;
    };
    // ---------- meters: two vertical meters filling on their words (win rate, confidence)
    B.meters = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        for (var i = 0; i < q.items.length; i++) {
            var it = q.items[i], x = 960 + (i - (q.items.length - 1) / 2) * 420, top = 340, H = 460;
            var tr = A.rrect(c, "TRACK" + i, 130, H, 30, C.chr, x, top + H, { anchor: "B", stroke: C.off, sw: 2, sopa: 30 }); A.popIn(tr, A.f(2 + i * 4), 10, 85); ls.push(tr);
            var fl = A.rrect(c, "FILL" + i, 130, H, 30, C.green, x, top + H, { anchor: "B" }); var fs = fl.property("Scale");
            var mm0 = q.m0 !== undefined ? q.m0 + A.f(i * 6) : Math.max(A.f(1), it.t), mm1 = it.t + A.f(q.m0 !== undefined ? 10 : 24);
            fs.setValueAtTime(0, [100, it.from || 15]); fs.setValueAtTime(mm0, [100, it.from || 15]); fs.setValueAtTime(mm1, [100, it.to || 85]);
            A.ease(fs, fs.nearestKeyIndex(mm0), fs.nearestKeyIndex(mm1), 50, 80);
            fs.expression = "var t1 = " + A.snap(mm1).toFixed(3) + "; time > t1 ? value + [0, 1.5 * Math.sin((time - t1) * 3)] : value;"; ls.push(fl);
            var lb = sub(c, "LABEL" + i, it.text, x, top + H + 60, A.f(6 + i * 4), { size: 34, font: A.BODY_B, opa: 100 }); ls.push(lb);
            var pc = A.text(c, "PCT" + i, (it.to || 85) + "%", 44, C.off, x, top - 30, { font: A.BODY_B, track: 0 }); A.counter(pc, mm0, mm1, it.from || 15, it.to || 85, "", "%", 0, true); A.fadeIn(pc, A.f(6), 8); ls.push(pc);
            var ar = A.text(c, "UP" + i, "↑", 60, C.green, x + 110, top + 40, { font: A.BODY_B, track: 0 }); A.slideUp(ar, it.t + A.f(10), 10, 30); A.float(ar, it.t, 6, 1.6, i); ls.push(ar);
        }
        A.parent(ls, P); return c;
    };
    // ---------- roi: costs vs payouts bars and the ROI between them
    B.roi = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = []; head(c, q, ls);
        var base = 820, bars = [[q.costLabel || "Costs (resets)", q.cost || 25, C.chr, q.tCost], [q.payLabel || "Payouts", q.pay || 100, C.green, q.tPay]];
        for (var i = 0; i < 2; i++) { var x = 700 + i * 300, h = 440 * bars[i][1] / 100;
            var b = A.rrect(c, "BAR" + i, 180, h, 20, bars[i][2], x, base, { anchor: "B", stroke: i ? null : C.off, sw: 2, sopa: 40 });
            var r0 = q.m0 !== undefined ? q.m0 + A.f(i * 10) : bars[i][3], rf = Math.max(16, Math.round((bars[i][3] - r0) * 25) + 10);   // grow through the lead-in, land on the word
            A.anim(b.property("Scale"), r0, rf, [100, 0], [100, 100]); A.float(b, r0, 3, 3.6, i); ls.push(b);
            ls.push(sub(c, "BAR" + i + "_t", bars[i][0], x, base + 50, A.f(6 + i * 3), { size: 30, font: A.BODY_B, opa: 90 })); }
        var r = A.text(c, "ROI", q.roiText || "ROI", 120, C.green, 1420, 560, { font: A.DISP, track: -20 }); A.slideUp(r, q.tRoi, 10, 24); A.float(r, q.tRoi, 4, 3.6, 0); ls.push(r);
        var rs = sub(c, "ROI_sub", q.roiSub || "payouts vs what you spend", 1420, 630, q.tRoi + A.f(6), { size: 32 }); A.float(rs, q.tRoi, 4, 3.6, 0); ls.push(rs);
        ls.push(A.line(c, "AXIS", [[560, base], [1160, base]], C.off, 2, A.f(2), 12, { sopa: 35 }));
        A.parent(ls, P); return c;
    };
    // =============== overlays on the A-roll (V3): left third, clear of the host
    function ovStart(q, w, h) {
        var c = A.comp(q.name, q.dur, "OVERLAYS"), x = q.x || 370, y = q.y || 470;
        var N = c.layers.addNull(c.duration); N.name = "CARD_ctrl"; N.property("Anchor Point").setValue([50, 50]); N.property("Position").setValue([x, y]);
        A.anim(N.property("Scale"), 0, 9, [88, 88], [100, 100]); A.float(N, A.f(10), 5, 4.0, 0);
        return { c: c, N: N, x: x, y: y, ls: [] };
    }
    function ovEnd(o) {
        A.parent(o.ls, o.N);
        var t = o.c.duration - A.f(12);
        for (var i = 0; i < o.ls.length; i++) { try { var op = o.ls[i].property("Opacity"); A.anim(op, t, 6, op.valueAtTime(t, false), 0, "io"); } catch (e) {} }
        A.anim(o.N.property("Scale"), t, 6, [100, 100], [96, 96], "io");
        return o.c;
    }
    // speech bubble: a quote someone says (words on speech)
    B.bubble = function (q) {
        var o = ovStart(q), c = o.c, x = o.x, y = o.y, lines = String(q.text).split("\n").length, h = 70 + lines * 52;
        var sh = A.softShadow(c, "SHADOW", 540, h, x, y + 12, 34, 45); A.fadeIn(sh, 0, 8); o.ls.push(sh);
        var bb = A.rrect(c, "BUBBLE", 560, h, 34, C.chr, x, y, { stroke: C.off, sw: 2, sopa: 30 }); A.fadeIn(bb, 0, 8); o.ls.push(bb);
        var tl = A.shape(c, "TAIL"); tl.property("Position").setValue([x + 200, y + h / 2 - 4]); var g = A.group(tl, "t"); A.path(g, [[0, 0], [60, 40], [40, 0]], true); A.fill(g, C.chr); A.fadeIn(tl, 0, 8); o.ls.push(tl);
        var who = A.text(c, "WHO", q.who || "", 22, C.green, x - 250, y - h / 2 + 40, { font: A.BODY_B, just: "L", track: 120, caps: true }); A.fadeIn(who, A.f(3), 8); o.ls.push(who);
        var tx = A.text(c, "QUOTE", q.text, 38, C.off, x - 250, y - h / 2 + (q.who ? 94 : 72), { font: A.BODY_B, just: "L", track: -5, leading: 52 });
        A.words(tx, q.times, 2, { dy: 6, scale: 96 }); o.ls.push(tx);
        return ovEnd(o);
    };
    // price tag swinging on a string, counter on the price
    B.pricetag = function (q) {
        var o = ovStart(q), c = o.c, x = o.x, y = o.y;
        var str = A.line(c, "STRING", [[x, y - 260], [x, y - 120]], C.off, 3, A.f(2), 10, { sopa: 60 }); o.ls.push(str);
        var piv = c.layers.addNull(c.duration); piv.name = "SWING"; piv.property("Anchor Point").setValue([50, 50]); piv.property("Position").setValue([x, y - 120]);
        piv.property("Rotation").expression = "6 * Math.sin(time * 2.2) * Math.exp(-0.15 * time) + 2 * Math.sin(time * 1.3)";
        var tag = A.shape(c, "TAG"); tag.property("Position").setValue([x, y - 120]); var g = A.group(tag, "tag");
        A.path(g, [[0, 0], [170, 80], [170, 320], [-170, 320], [-170, 80]], true); A.fill(g, C.forest); A.stroke(g, C.green, 3);
        var hole = A.circle(c, "HOLE", 26, C.black, x, y - 60, { stroke: C.green, sw: 2 });
        var pr = A.text(c, "PRICE", q.price, 60, C.green, x, y + 80, { font: A.DISP, track: -25 }); if (q.count) A.counter(pr, q.tPrice, q.tPrice + A.f(24), 0, q.count, q.pre || "$", q.post || "", 0, true);
        var lb = A.text(c, "LABEL", q.label, 28, C.off, x, y + 140, { font: A.BODY_S, track: 0, leading: 36 });
        tag.parent = piv; hole.parent = piv; pr.parent = piv; lb.parent = piv;
        A.anim(tag.property("Opacity"), 0, 8, 0, 100); A.fadeIn(hole, 0, 8); A.fadeIn(pr, q.tPrice || A.f(4), 8); A.fadeIn(lb, A.f(8), 8);
        o.ls.push(piv);
        o.N.property("Position").setValue([x, y]); A.parent([str, piv], o.N);
        var t = c.duration - A.f(12); A.anim(piv.property("Opacity"), t, 6, 100, 0, "io"); A.anim(str.property("Opacity"), t, 6, 100, 0, "io");
        A.anim(tag.property("Opacity"), t, 6, 100, 0, "io"); A.anim(hole.property("Opacity"), t, 6, 100, 0, "io"); A.anim(pr.property("Opacity"), t, 6, 100, 0, "io"); A.anim(lb.property("Opacity"), t, 6, 100, 0, "io");
        return c;
    };
    // mini chart card: sparkline up or down + label
    B.spark = function (q) {
        var o = ovStart(q), c = o.c, x = o.x, y = o.y, i, pts = [], seed = 2;
        function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
        var card = A.rrect(c, "CARD", 520, 300, 30, C.chr, x, y, { stroke: C.forest, sw: 3, fillOpa: 94 }); A.fadeIn(card, 0, 8); o.ls.push(card);
        var k = A.kicker(c, "KICKER", q.kicker || "", x, y - 105, { size: 22 }); A.fadeIn(k, A.f(3), 8); o.ls.push(k);
        for (i = 0; i <= 16; i++) { var f = i / 16; pts.push([x - 210 + 420 * f, y + 60 + (q.down ? -1 : 1) * (-160 * Math.pow(f, 1.6)) + (q.down ? 160 * Math.pow(f, 1.6) - 160 * Math.pow(f, 1.6) : 0) + (rnd() - 0.5) * 22]); }
        if (q.down) { pts = []; seed = 2; for (i = 0; i <= 16; i++) { var f2 = i / 16; pts.push([x - 210 + 420 * f2, y - 60 + 140 * Math.pow(f2, 1.4) + (rnd() - 0.5) * 22]); } }
        var ln = A.line(c, "SPARK", pts, q.down ? C.off : C.green, 5, q.tDraw || A.f(4), q.drawF || 30); o.ls.push(ln);
        var lb = A.text(c, "LABEL", q.label, 30, q.down ? C.off : C.green, x, y + 118, { font: A.BODY_B, track: -5 }); A.fadeIn(lb, (q.tDraw || 0) + A.f(10), 8); o.ls.push(lb);
        o.ls.push(A.ring(c, "END_ring", pts[16][0], pts[16][1], 28, q.down ? C.off : C.green, (q.tDraw || 0) + A.f((q.drawF || 30) + 4), 1.6));
        return ovEnd(o);
    };
    // video card (end screen / "link a video"): thumbnail with a pulsing play button
    B.videocard = function (q) {
        var o = ovStart(q), c = o.c, x = o.x, y = o.y;
        var th = A.rrect(c, "THUMB", 560, 316, 26, C.chr, x, y, { stroke: C.green, sw: 3 }); A.fadeIn(th, 0, 8); o.ls.push(th);
        var cv = B.icon(c, "THUMB_chart", "chart", x - 150, y - 40, 120, C.off); cv.property("Opacity").setValue(0); A.anim(cv.property("Opacity"), A.f(6), 8, 0, 35); o.ls.push(cv);
        var pb = A.circle(c, "PLAY", 110, C.green, x, y, {}); A.popIn(pb, A.f(6), 10, 0); o.ls.push(pb);
        pb.property("Scale").expression = "var t0 = " + A.f(26).toFixed(3) + "; time > t0 ? value * (1 + 0.05 * Math.sin((time - t0) * 4)) : value;";
        var tri = A.shape(c, "PLAY_tri"); tri.property("Position").setValue([x + 6, y]); var g = A.group(tri, "t"); A.path(g, [[-16, -24], [26, 0], [-16, 24]], true); A.fill(g, C.black); A.popIn(tri, A.f(8), 10, 0); o.ls.push(tri);
        o.ls.push(A.ring(c, "PLAY_ring", x, y, 116, C.green, A.f(26), 1.6));
        var t = A.text(c, "TITLE", q.title, 34, C.off, x, y + 210, { font: A.BODY_B, track: -5 }); A.fadeIn(t, A.f(10), 8); o.ls.push(t);
        if (q.sub) { var s = A.text(c, "SUB", q.sub, 26, C.off, x, y + 252, { font: A.BODY_M, track: 0 }); s.property("Opacity").setValue(0); A.anim(s.property("Opacity"), A.f(14), 8, 0, 70); o.ls.push(s); }
        return ovEnd(o);
    };
    // social post card: "40 : 1" style trade post (what Instagram shows you)
    B.post = function (q) {
        var o = ovStart(q), c = o.c, x = o.x, y = o.y;
        var cd = A.rrect(c, "POST", 520, 560, 30, C.chr, x, y, { stroke: C.off, sw: 2, sopa: 30 }); A.fadeIn(cd, 0, 8); o.ls.push(cd);
        var av = A.circle(c, "AVATAR", 46, C.off, x - 200, y - 230, { opa: 70 }); A.fadeIn(av, A.f(3), 8); o.ls.push(av);
        var hn = A.text(c, "HANDLE", q.handle || "@flashytrader", 26, C.off, x - 160, y - 222, { font: A.BODY_B, just: "L", track: 0 }); A.fadeIn(hn, A.f(4), 8); o.ls.push(hn);
        var big = A.text(c, "BIG", q.big, 120, C.green, x, y - 30, { font: A.DISP, track: -30 }); A.popIn(big, q.tBig || A.f(6), 10, 80); o.ls.push(big);
        var lb = A.text(c, "LABEL", q.label, 32, C.off, x, y + 40, { font: A.BODY_B, track: -5 }); A.fadeIn(lb, (q.tBig || 0) + A.f(6), 8); o.ls.push(lb);
        var hrt = A.text(c, "LIKES", "♥ " + (q.likes || "48.2K"), 28, C.off, x - 200, y + 230, { font: A.BODY_B, just: "L", track: 0 }); hrt.property("Opacity").setValue(0); A.anim(hrt.property("Opacity"), A.f(12), 8, 0, 70); o.ls.push(hrt);
        if (q.stamp) { var st = A.rrect(c, "STAMP", 330, 70, 12, null, x, y + 130, { stroke: C.off, sw: 4 }); var stt = A.text(c, "STAMP_t", q.stamp, 34, C.off, x, y + 142, { font: A.BODY_B, track: 100, caps: true });
            st.property("Rotation").setValue(-8); stt.property("Rotation").setValue(-8); A.popIn(st, q.tStamp, 8, 140); A.popIn(stt, q.tStamp, 8, 140); o.ls.push(st, stt); }
        return ovEnd(o);
    };
})(B, L);
