// viz_lib.jsx -- "practical" full-screen visuals for the number scenes (user 2026-10-16: "only text, make it more premium and eye-catchy,
// practical animations not just text"). Loaded by build_body.jsx: VIZ_INSTALL(env) returns templates keyed by spec type.
//   months16  16 monthly build blocks fill up to a "Delivered" flag, month counter          (BODY_03, 1:13)
//   ring180   cash-cycle ring fills past 180 days, a $ coin crawls from Profit to Cash       (BODY_04, 1:31)
//   gauge10   working-capital gauge: needle into the bank-financeable 0-10% zone, bank line (BODY_08, 4:14)
//   bars60    12 months of revenue: one month towers at 60%, a 70% quarter bracket           (BODY_11, 5:22)
// All times in the spec are REF seconds; static camera (no push / shake), element moves only.
var VIZ_INSTALL = function (E) {
    var A = E.A, C = E.C, f = E.f, measure = E.measure, LEAD = E.LEAD, FT = E.FT;
    function R(sp) { return function (t) { return Math.max(0.02, t - sp.t0 - LEAD); }; }
    function stage(sp) { var c = A.comp(sp.id, sp.dur); A.stageBg(c); return c; }
    function kicker(c, str, x, y, t) {
        var d = A.circle(c, "K_dot", 20, C.accDeep, x + 10, y - 13), k = A.text(c, "KICKER", str, 38, C.sec, x + 38, y, { font: A.SEMI, track: -15 });
        A.fadeIn(d, t, 5); A.fadeIn(k, t, 6); A.slideUp(k, t, 8, 14); return [d, k];
    }
    function fillOf(l, grp) { return l.property("Contents").property(grp || "box").property("Contents").property("ADBE Vector Graphic - Fill").property("Color"); }
    function arc(c, name, cx, cy, r, a0, a1, color, w, n) {   // polyline arc, angles in degrees (screen coords: 180 = left, 270 = top)
        var l = A.shape(c, name), g = A.group(l, "arc"), pts = [], k = n || 48;
        for (var i = 0; i <= k; i++) { var a = (a0 + (a1 - a0) * i / k) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
        A.path(g, pts, false); A.stroke(g, color, w); l.trim = g.property("Contents").addProperty("ADBE Vector Filter - Trim");
        l.property("Position").setValue([0, 0]);   // points are comp coordinates
        return l;
    }
    var T = {};

    // ------------------------------------------------------------------ 16 months to build and deliver
    T.months16 = function (sp) {
        var c = stage(sp), r = R(sp), out = [];
        out = out.concat(kicker(c, sp.kicker, 230, 236, 0.02));
        var big = A.text(c, "COUNTER", "16 months", 150, C.ink, 222, 410, { font: A.XB, track: -50 });
        big.property("Source Text").expression = "var v = Math.round(ease(time, " + A.snap(r(sp.tFill0)).toFixed(3) + ", " + A.snap(r(sp.tFill1)).toFixed(3) + ", 1, 16)); v + (v === 1 ? ' month' : ' months');"; A.fadeIn(big, r(sp.tFill0) - 0.1, 6); A.slideUp(big, r(sp.tFill0) - 0.1, 8, 24);
        var X0 = 230, WT = 1460, n = 16, gap = 10, cw = (WT - (n - 1) * gap) / n, cy = 610, ch = 96;
        for (var i = 0; i < n; i++) {
            var x = X0 + i * (cw + gap) + cw / 2, slot = A.rrect(c, "SLOT_M" + (i + 1), cw, ch, 14, null, x, cy, { stroke: C.slot, sw: 3 });
            A.fadeIn(slot, 0.05 + 0.015 * i, 5);
            var cell = A.rrect(c, "MONTH_" + (i + 1), cw, ch, 14, i === n - 1 ? C.accDeep : C.acc, x, cy), tc = r(sp.tFill0) + (r(sp.tFill1) - r(sp.tFill0)) * i / (n - 1);
            cell.property("Opacity").setValue(0); A.fadeIn(cell, tc, 4); A.anim(cell.property("Scale"), tc, 5, [60, 60], [100, 100]);
            if (i === 0 || (i + 1) % 4 === 0) { var lb = A.text(c, "LBL_M" + (i + 1), "M" + (i + 1), 26, C.sec, x, cy + ch / 2 + 40, { font: A.MED, just: "C", track: 0 }); A.fadeIn(lb, tc, 5); }
        }
        // start / delivered markers
        var st = A.text(c, "START", "Contract signed", 32, C.sec, X0, cy - ch / 2 - 26, { font: A.SEMI, track: -15 }); A.fadeIn(st, r(sp.tFill0), 6);
        var xe = X0 + WT - cw / 2, fl = A.shape(c, "FLAG"), g1 = A.group(fl, "pole"); A.path(g1, [[0, 0], [0, -92]], false); A.stroke(g1, C.ink, 6);
        var g2 = A.group(fl, "cloth"); A.path(g2, [[3, -92], [56, -76], [3, -60]], true); A.fill(g2, C.accDeep);
        fl.property("Position").setValue([xe, cy - ch / 2 - 10]); fl.property("Opacity").setValue(0); A.fadeIn(fl, r(sp.tDeliver), 6); A.anim(fl.property("Scale"), r(sp.tDeliver), 8, [40, 40], [100, 100]);
        var dl = A.text(c, "DELIVERED", "Delivered", 36, C.ink, xe + 30, cy - ch / 2 - 120, { font: A.BOLD, just: "R", track: -20 }); A.fadeIn(dl, r(sp.tDeliver) + 0.1, 6); A.slideUp(dl, r(sp.tDeliver) + 0.1, 8, 14);
        var sub = A.text(c, "SUB", sp.sub, 52, C.sec, X0, 860, { font: A.MED, track: -20 }); A.fadeIn(sub, r(sp.tSub), 6); A.slideUp(sub, r(sp.tSub), 8, 18);
        return c;
    };

    // ------------------------------------------------------------------ 180+ days: ring + profit -> cash crawl
    T.ring180 = function (sp) {
        var c = stage(sp), r = R(sp);
        var cx = 560, cy = 560, rad = 250;
        var bg = A.shape(c, "RING_bg"), gb = A.group(bg, "ring"); gb.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([rad * 2, rad * 2]);
        A.stroke(gb, C.slot, 34); bg.property("Position").setValue([cx, cy]); A.fadeIn(bg, 0.02, 8);
        var rg = A.shape(c, "RING_days"), gr = A.group(rg, "ring"); gr.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([rad * 2, rad * 2]);
        A.stroke(gr, C.neg, 34); var tr = gr.property("Contents").addProperty("ADBE Vector Filter - Trim");
        gr.property("Transform").property("Rotation").setValue(-90); rg.property("Position").setValue([cx, cy]);
        A.anim(tr.property("End"), r(sp.tRing0), 22, 0, 100, "io");
        var num = A.text(c, "DAYS", "180+", 170, C.neg, cx, cy + 40, { font: A.XB, just: "C", track: -50 });
        A.counter(num, r(sp.tRing0), r(sp.tRing0) + A.f(22), 0, 180, "", "+", 0); A.fadeIn(num, r(sp.tRing0), 6);
        A.pen(c, "PEN_days", "under", cx, cy + 122, 260, 0, r(sp.tRing0) + A.f(22) + 0.3);   // brief: red-pen underline on 180+
        var dl = A.text(c, "DAYS_label", "days", 50, C.sec, cx, cy + 110, { font: A.SEMI, just: "C", track: -15 }); A.fadeIn(dl, r(sp.tRing0) + 0.1, 6);
        kicker(c, sp.kicker, 1000, 330, 0.02);
        var ttl = A.text(c, "TITLE", "An insanely long wait", 76, C.ink, 996, 440, { track: -40 }); A.fadeIn(ttl, r(sp.tWait), 6); A.slideUp(ttl, r(sp.tWait), 8, 22);
        // profit -> cash track with a crawling coin
        var y = 650, xa = 1060, xb = 1660;
        var trk = A.shape(c, "TRACK"), gt = A.group(trk, "track"); A.path(gt, [[xa, y], [xb, y]], false); A.stroke(gt, C.slot, 6, { dash: 4, gap: 16 }); trk.property("Position").setValue([0, 0]); A.fadeIn(trk, r(sp.tRing0), 6);
        function node(name, str, x, fillc, txtc) {
            var w = measure(c, str, 40, A.BOLD, -20) + 70, p = A.rrect(c, name, w, 84, 42, fillc, x, y), t = A.text(c, name + "_text", str, 40, txtc, x, y + 14, { font: A.BOLD, just: "C", track: -20 });
            A.popIn(p, r(sp.tRing0), 7, 70); A.popIn(t, r(sp.tRing0), 7, 70);
        }
        node("NODE_profit", "Profit", xa, C.ink, C.white); node("NODE_cash", "Cash", xb, C.acc, C.ink);
        var coin = A.circle(c, "COIN", 60, C.acc, xa + 110, y - 92, { stroke: C.accDeep, sw: 4 });
        var ct = A.text(c, "COIN_text", "$", 36, C.ink, xa + 110, y - 79, { font: A.XB, just: "C", track: 0 }); ct.parent = coin;
        A.popIn(coin, r(sp.tRing0) + 0.2, 7, 0); A.fadeIn(ct, r(sp.tRing0) + 0.25, 5);
        A.anim(coin.property("Position"), r(sp.tRing0) + 0.4, Math.round((sp.dur - (r(sp.tRing0) + 0.4) - 0.2) * 60 / A.SPEED), [xa + 110, y - 92], [xb - 110, y - 92], "io");
        var sub = A.text(c, "SUB", sp.sub, 46, C.sec, 1000, 840, { font: A.MED, track: -20 }); A.fadeIn(sub, r(sp.tSub), 6); A.slideUp(sub, r(sp.tSub), 8, 18);
        return c;
    };

    // ------------------------------------------------------------------ working capital <= 10% of revenue: gauge + bank line (facecam PiP)
    T.gauge10 = function (sp) {
        var c = stage(sp), r = R(sp);
        kicker(c, sp.kicker, 150, 196, 0.02);
        var ttl = A.text(c, "TITLE", sp.title, 70, C.ink, 146, 290, { track: -40 }); A.fadeIn(ttl, r(sp.tTitle), 6); A.slideUp(ttl, r(sp.tTitle), 8, 22);
        var cx = 440, cy = 760, rad = 270, MAXP = 25, a10 = 180 + 180 * 10 / MAXP;
        var z1 = arc(c, "ZONE_ok", cx, cy, rad, 180, a10, C.accDeep, 46), z2 = arc(c, "ZONE_over", cx, cy, rad, a10 + 1.5, 360, C.negSoft, 46);
        A.anim(z1.trim.property("End"), r(sp.tTitle) + 0.2, 12, 0, 100, "io"); A.anim(z2.trim.property("End"), r(sp.tTitle) + 0.45, 12, 0, 100, "io");
        function lab(name, str, a, rr, col) { var p = [cx + rr * Math.cos(a * Math.PI / 180), cy + rr * Math.sin(a * Math.PI / 180)]; var l = A.text(c, name, str, 34, col || C.sec, p[0], p[1] + 12, { font: A.BOLD, just: "C", track: -10 }); A.fadeIn(l, r(sp.tTitle) + 0.5, 6); return l; }
        lab("L_0", "0%", 180, rad + 62); lab("L_10", "10%", a10, rad + 66, C.accDeep); lab("L_25", "25%", 360, rad + 62);
        var nd = A.shape(c, "NEEDLE"), gn = A.group(nd, "needle"); A.path(gn, [[0, 0], [-(rad - 56), 0]], false); A.stroke(gn, C.ink, 12);
        nd.property("Position").setValue([cx, cy]); var ro = nd.property("Rotation");
        A.hold(ro, 0, 0); A.anim(ro, r(sp.tNeedle), 16, 0, 180 * 10 / MAXP, "io"); A.anim(ro, r(sp.tNeedle) + A.f(16), 10, 180 * 10 / MAXP, 180 * 8.6 / MAXP, "io");
        var hub = A.circle(c, "HUB", 52, C.ink, cx, cy); A.fadeIn(nd, r(sp.tTitle) + 0.5, 6); A.fadeIn(hub, r(sp.tTitle) + 0.5, 6);
        var rd = A.text(c, "READOUT", "≤ 10%", 72, C.accDeep, cx, cy + 100, { font: A.XB, just: "C", track: -30 }); A.fadeIn(rd, r(sp.tNeedle) + 0.4, 6); A.slideUp(rd, r(sp.tNeedle) + 0.4, 8, 16);
        A.pen(c, "PEN_readout", "circle", cx, cy + 76, 330, 140, r(sp.tNeedle) + 1.1);   // brief: red-pen circle on the target
        // right column: bank working-capital line
        var X = 850;
        var bk = A.icon(c, "bank", X + 60, 470, 90); bk.property("Opacity").setValue(0); A.fadeIn(bk, r(sp.tBank), 6); A.anim(bk.property("Scale"), r(sp.tBank), 8, [60, 60], [90, 90]);
        var b1 = A.text(c, "BANK_title", "Bank working\rcapital line", 46, C.ink, X + 150, 452, { font: A.BOLD, track: -25, leading: 52 }); A.fadeIn(b1, r(sp.tBank), 6); A.slideUp(b1, r(sp.tBank), 8, 16);
        var b2 = A.text(c, "BANK_rule", "≈ 10% of annual sales", 40, C.sec, X, 610, { font: A.MED, track: -20 }); A.fadeIn(b2, r(sp.t10), 6); A.slideUp(b2, r(sp.t10), 8, 16);
        var pw = measure(c, "Finance it through a bank", 34, A.SEMI, -15) + 112, pl = A.rrect(c, "PILL_bank", pw, 80, 40, C.acc, X + pw / 2, 710);
        var ck = A.shape(c, "PILL_check"), gk = A.group(ck, "check"); A.path(gk, [[-13, 0], [-4, 10], [14, -11]], false); A.stroke(gk, C.ink, 7); ck.property("Position").setValue([X + 40, 710]);
        var pt = A.text(c, "PILL_text", "Finance it through a bank", 34, C.ink, X + 68, 722, { font: A.SEMI, track: -15 });
        A.popIn(pl, r(sp.tFinance), 8, 70); A.popIn(ck, r(sp.tFinance) + 0.1, 7, 0); A.fadeIn(pt, r(sp.tFinance) + 0.05, 6);
        // "not your own balance sheet" + strike removed (user 2026-10-16, 4:19:00: "remove it, it disappears too fast" - it came in 0.6 s before the cut)
        if (sp.pip) FT._pip(c, sp);
        return c;
    };

    // ------------------------------------------------------------------ 60% of revenue in one month (12 bars) + 70% in one quarter
    T.bars60 = function (sp) {
        var c = stage(sp), r = R(sp);
        kicker(c, sp.kicker, 230, 150, 0.02);
        var M = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"], pct = [3, 3, 4, 4, 5, 10, 60, 2, 2, 2, 2, 3], peak = 6;
        var X0 = 230, bw = 90, gap = 32, yB = 880, Hmax = 470, x = function (i) { return X0 + i * (bw + gap) + bw / 2; };
        var base = A.rrect(c, "BASE", 12 * bw + 11 * gap + 40, 4, 0, C.ink, X0 + (12 * bw + 11 * gap) / 2, yB + 2); A.fadeIn(base, 0.02, 6);
        for (var i = 0; i < 12; i++) {
            var h = Math.max(18, Hmax * pct[i] / 60), col = i === peak ? C.neg : C.acc;
            var b = A.rrect(c, "BAR_" + (i + 1), bw, h, 12, col, x(i), yB, { anchor: "B" });
            var tb = i === peak ? r(sp.tBig) : r(sp.tBig) - 0.25 + 0.03 * i;
            A.anim(b.property("Scale"), tb, i === peak ? 14 : 7, [100, 0], [100, 100]);
            var ml = A.text(c, "MON_" + (i + 1), M[i], 32, i === peak ? C.ink : C.sec, x(i), yB + 50, { font: A.SEMI, just: "C", track: 0 }); A.fadeIn(ml, tb, 5);
        }
        var pk = A.text(c, "PEAK", "60%", 100, C.neg, x(peak), yB - Hmax - 28, { font: A.XB, just: "C", track: -40 });
        A.counter(pk, r(sp.tBig), r(sp.tBig) + A.f(14), 0, 60, "", "%", 0); A.fadeIn(pk, r(sp.tBig), 6);
        var h1 = A.text(c, "HEAD", "of revenue in\rone single month", 58, C.ink, 230, 250, { font: A.BOLD, track: -30, leading: 66 }); A.fadeIn(h1, r(sp.tSub), 6); A.slideUp(h1, r(sp.tSub), 8, 20);
        // quarter bracket (Jun-Aug) + label
        var xa = x(peak - 1) - bw / 2, xb = x(peak + 1) + bw / 2, yb = yB - Hmax - 150;
        var br = A.shape(c, "BRACKET"), gq = A.group(br, "bracket"); A.path(gq, [[xa, yb + 26], [xa, yb], [xb, yb], [xb, yb + 26]], false); A.stroke(gq, C.ink, 5); br.property("Position").setValue([0, 0]);
        var tq = gq.property("Contents").addProperty("ADBE Vector Filter - Trim"); A.anim(tq.property("End"), r(sp.tPill), 10, 0, 100, "io");
        var qw = measure(c, sp.pill, 36, A.SEMI, -15) + 64, qp = A.rrect(c, "PILL_q", qw, 76, 38, C.deep, xb + 24 + qw / 2, yb);
        var qt = A.text(c, "PILL_q_text", sp.pill, 36, C.white, xb + 24 + qw / 2, yb + 12, { font: A.SEMI, just: "C", track: -15 });
        A.popIn(qp, r(sp.tPill) + 0.2, 8, 70); A.popIn(qt, r(sp.tPill) + 0.2, 8, 70);
        return c;
    };
    return T;
};
