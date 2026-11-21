// viz2_lib.jsx -- second set of practical visuals (user 2026-10-16: convert the remaining text-only scenes). VIZ2_INSTALL(env) -> templates.
//   flow02   $1 of revenue travels a day-counting track to the bank; growth leaves more cash stuck in the cycle   (BODY_02)
//   dip13    cash balance over a year: high season peak, slow-season slide, red "max cash flow dip"             (BODY_13)
//   capex18  CapEx lands on the balance sheet, the P&L gets a cross                                            (BODY_18)
//   fcf20    waterfall: operating cash flow - CapEx = free cash flow                                           (BODY_20)
//   years23  30-year roof timeline: bought once, next purchase somewhere in 15-30 years                        (BODY_23)
//   lever26  revenue vs fixed/variable costs; all-fixed + a revenue dip = loss month                           (BODY_26)
//   dscr30   fraction: EBITDA / debt service (principal + interest) = DSCR                                     (BODY_30)
// Spec times are REF seconds. Static camera, element moves only. Shapes drawn in comp coordinates get position [0,0].
var VIZ2_INSTALL = function (E) {
    var A = E.A, C = E.C, f = E.f, measure = E.measure, LEAD = E.LEAD, FT = E.FT;
    function R(sp) { return function (t) { return Math.max(0.02, t - sp.t0 - LEAD); }; }
    function stage(sp) { var c = A.comp(sp.id, sp.dur); A.stageBg(c); return c; }
    function kicker(c, str, x, y, t) {
        var d = A.circle(c, "K_dot", 20, C.accDeep, x + 10, y - 13), k = A.text(c, "KICKER", str, 38, C.sec, x + 38, y, { font: A.SEMI, track: -15 });
        A.fadeIn(d, t, 5); A.fadeIn(k, t, 6); A.slideUp(k, t, 8, 14);
    }
    function title(c, str, x, y, size, t) { var l = A.text(c, "TITLE", str, size, C.ink, x, y, { track: -40, leading: size * 1.1 }); A.fadeIn(l, t, 6); A.slideUp(l, t, 8, 22); return l; }
    function txt(c, name, str, size, col, x, y, t, o) { o = o || {}; var l = A.text(c, name, str, size, col, x, y, { font: o.font || A.SEMI, just: o.just, track: o.track === undefined ? -20 : o.track, leading: o.leading }); A.fadeIn(l, t, 6); if (!o.noSlide) A.slideUp(l, t, 8, 14); return l; }
    function pill(c, name, str, x, y, col, tcol, t, size, anchor) {
        size = size || 38; var w = measure(c, str, size, A.SEMI, -15) + 70, cx = anchor === "L" ? x + w / 2 : x;
        var p = A.rrect(c, name, w, size * 2.1, size * 1.05, col, cx, y), tt = A.text(c, name + "_text", str, size, tcol, cx, y + size * 0.36, { font: A.SEMI, just: "C", track: -15 });
        A.popIn(p, t, 8, 70); A.popIn(tt, t, 8, 70); return [p, tt];
    }
    function fillOf(l) { return l.property("Contents").property("box").property("Contents").property("ADBE Vector Graphic - Fill").property("Color"); }
    function rectSize(l) { return l.property("Contents").property("box").property("Contents").property("ADBE Vector Shape - Rect").property("Size"); }
    function rectPos(l) { return l.property("Contents").property("box").property("Contents").property("ADBE Vector Shape - Rect").property("Position"); }
    function poly(c, name, pts, col, w, o) {
        o = o || {}; var l = A.shape(c, name), g = A.group(l, "line"); A.path(g, pts, !!o.closed); if (o.fill) A.fill(g, o.fill, o.fillOpa); if (col) A.stroke(g, col, w, o);
        l.trim = col ? g.property("Contents").addProperty("ADBE Vector Filter - Trim") : null; l.property("Position").setValue([0, 0]); return l;
    }
    function coin(c, name, x, y, d, t) {
        var k = A.circle(c, name, d || 60, C.acc, x, y, { stroke: C.accDeep, sw: 4 }), s = A.text(c, name + "_text", "$", (d || 60) * 0.6, C.ink, x, y + (d || 60) * 0.21, { font: A.XB, just: "C", track: 0 });
        s.parent = k; A.popIn(k, t, 7, 0); A.fadeIn(s, t + 0.05, 5); return k;
    }
    function card(c, name, w, h, x, y, t) {
        var sh = A.softShadow(c, name + "_shadow", w, h, x, y + 12, 30, 16), k = A.rrect(c, name, w, h, 26, C.card, x, y);
        A.fadeIn(sh, t, 6); A.popIn(k, t, 8, 88); return k;
    }
    function strikeX(c, name, x, y, s, t) {   // red cross
        var l = poly(c, name, [[x - s, y - s], [x + s, y + s]], C.neg, 12), m = poly(c, name + "b", [[x + s, y - s], [x - s, y + s]], C.neg, 12);
        A.anim(l.trim.property("End"), t, 6, 0, 100); A.anim(m.trim.property("End"), t + 0.12, 6, 0, 100);
    }
    var T = {};

    // ------------------------------------------------------------------ BODY_02: revenue -> bank, days counting, growth = more cash stuck
    T.flow02 = function (sp) {
        var c = stage(sp), r = R(sp);
        kicker(c, sp.kicker, 150, 220, 0.02); title(c, sp.title, 146, 312, 64, r(sp.tTitle));
        var y = 640, xa = 300, xb = 1150;
        var trk = poly(c, "TRACK", [[xa + 110, y], [xb - 110, y]], C.slot, 8, { dash: 4, gap: 18 }); A.fadeIn(trk, r(sp.tTitle) + 0.2, 6);
        card(c, "NODE_rev", 220, 170, xa, y, r(sp.tTitle) + 0.2);
        txt(c, "NODE_rev_t1", "$1", 64, C.ink, xa, y + 4, r(sp.tTitle) + 0.3, { font: A.XB, just: "C", track: -30, noSlide: true });
        txt(c, "NODE_rev_t2", "Revenue", 30, C.sec, xa, y + 52, r(sp.tTitle) + 0.3, { font: A.MED, just: "C", noSlide: true });
        card(c, "NODE_bank", 220, 170, xb, y, r(sp.tTitle) + 0.35);
        var bi = A.icon(c, "bank", xb, y - 18, 62); bi.property("Opacity").setValue(0); A.fadeIn(bi, r(sp.tTitle) + 0.45, 6);
        txt(c, "NODE_bank_t", "Cash in the bank", 26, C.sec, xb, y + 60, r(sp.tTitle) + 0.45, { font: A.MED, just: "C", noSlide: true });
        var k = coin(c, "COIN", xa + 140, y - 70, 64, r(sp.tCoin0) - 0.15);
        A.anim(k.property("Position"), r(sp.tCoin0), Math.round((r(sp.tCoin1) - r(sp.tCoin0)) * 60 / A.SPEED), [xa + 140, y - 70], [xb - 140, y - 70], "io");
        var day = A.text(c, "DAYS", "Day 0", 44, C.ink, (xa + xb) / 2, y + 90, { font: A.BOLD, just: "C", track: -20 });
        day.property("Source Text").expression = "'Day ' + Math.round(ease(time, " + A.snap(r(sp.tCoin0)).toFixed(3) + ", " + A.snap(r(sp.tCoin1)).toFixed(3) + ", 0, 60))";
        A.fadeIn(day, r(sp.tCoin0), 6);
        var br = poly(c, "BRACKET", [[xa + 110, y - 150], [xa + 110, y - 170], [xb - 110, y - 170], [xb - 110, y - 150]], C.ink, 5); A.anim(br.trim.property("End"), r(sp.tCycle), 10, 0, 100, "io");
        pill(c, "PILL_ccc", "Cash conversion cycle", (xa + xb) / 2, y - 222, C.deep, C.white, r(sp.tCycle) + 0.25, 34);
        // growth: more cash stuck on the track
        var xs = [480, 640, 800];
        for (var i = 0; i < 3; i++) { var s = coin(c, "STUCK_" + (i + 1), xs[i], y, 52, r(sp.tGrow) + 0.12 * i); var sc = s.property("Contents").property("dot").property("Contents").property("ADBE Vector Graphic - Fill").property("Color"); A.hold(sc, 0, C.acc); A.anim(sc, r(sp.tGrow) + 0.12 * i + 0.3, 6, C.acc, C.neg, "io"); }
        pill(c, "PILL_grow", sp.pill, 150, 900, C.neg, C.white, r(sp.tPill), 38, "L");
        if (sp.pip) FT._pip(c, sp);
        return c;
    };

    // ------------------------------------------------------------------ BODY_13: cash balance across a year -> max cash flow dip
    T.dip13 = function (sp) {
        var c = stage(sp), r = R(sp);
        kicker(c, "The number to watch", 150, 200, 0.02); title(c, sp.title, 146, 290, 70, r(sp.tTitle));
        var bal = [40, 55, 80, 130, 190, 240, 255, 225, 180, 135, 95, 70], X = function (i) { return 200 + i * 86; }, Y = function (v) { return 880 - v * 1.6; };
        // season bands
        var hb = A.rrect(c, "BAND_high", 4 * 86, 470, 8, C.acc, X(3.5) + 2 * 86 - 86 / 2 * 0, 650, { fillOpa: 30 }); hb.property("Position").setValue([(X(3) + X(7)) / 2, 650]); A.fadeIn(hb, r(sp.tHigh), 8);
        rectSize(hb).setValue([X(7) - X(3), 470]);
        var sb = A.rrect(c, "BAND_slow", X(11) - X(7), 470, 8, C.neg, (X(7) + X(11)) / 2, 650, { fillOpa: 12 }); A.fadeIn(sb, r(sp.tSlow), 8);
        txt(c, "L_high", "High season", 30, C.accDeep, (X(3) + X(7)) / 2, 440, r(sp.tHigh), { font: A.BOLD, just: "C" });
        txt(c, "L_slow", "Slow season", 30, C.neg, (X(7) + X(11)) / 2, 440, r(sp.tSlow), { font: A.BOLD, just: "C" });
        var base = A.rrect(c, "BASE", X(11) - X(0) + 40, 4, 0, C.ink, (X(0) + X(11)) / 2, 884); A.fadeIn(base, 0.05, 6);
        var M = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
        for (var i = 0; i < 12; i++) { var ml = A.text(c, "MON_" + (i + 1), M[i], 28, C.sec, X(i), 928, { font: A.SEMI, just: "C", track: 0 }); A.fadeIn(ml, 0.05 + 0.02 * i, 5); }
        var pts = []; for (var j = 0; j < 12; j++) pts.push([X(j), Y(bal[j])]);
        var ln = poly(c, "CASH_line", pts, C.ink, 9); A.anim(ln.trim.property("End"), r(sp.tLine0), Math.round((r(sp.tLine1) - r(sp.tLine0)) * 60 / A.SPEED), 0, 100, "io");
        var pk = A.circle(c, "PEAK", 30, C.accDeep, X(6), Y(bal[6]), { stroke: C.card, sw: 6 }); A.popIn(pk, r(sp.tPeak), 7, 0);
        txt(c, "L_peak", "High point", 30, C.ink, X(6) + 26, Y(bal[6]) + 12, r(sp.tPeak), { font: A.BOLD });
        var lo = A.circle(c, "LOW", 30, C.neg, X(11), Y(bal[11]), { stroke: C.card, sw: 6 }); A.popIn(lo, r(sp.tLow), 7, 0);
        txt(c, "L_low", "Low point", 30, C.neg, X(11) - 10, Y(bal[11]) + 54, r(sp.tLow), { font: A.BOLD, just: "C" });
        // max dip: dashed guide at the peak level + red double arrow
        var xa = X(11) + 70, gd = poly(c, "GUIDE", [[X(6), Y(bal[6])], [xa, Y(bal[6])]], C.neg, 4, { dash: 3, gap: 12 }); A.anim(gd.trim.property("End"), r(sp.tDip), 10, 0, 100, "io");
        var ar = poly(c, "DIP_arrow", [[xa, Y(bal[6]) + 8], [xa, Y(bal[11]) - 8]], C.neg, 8); A.anim(ar.trim.property("End"), r(sp.tDip) + 0.3, 10, 0, 100, "io");
        var h1 = poly(c, "DIP_head1", [[xa - 16, Y(bal[6]) + 24], [xa, Y(bal[6]) + 6], [xa + 16, Y(bal[6]) + 24]], C.neg, 8), h2 = poly(c, "DIP_head2", [[xa - 16, Y(bal[11]) - 24], [xa, Y(bal[11]) - 6], [xa + 16, Y(bal[11]) - 24]], C.neg, 8);
        A.fadeIn(h1, r(sp.tDip) + 0.3, 5); A.fadeIn(h2, r(sp.tDip) + 0.7, 5);
        pill(c, "PILL_dip", "Max cash flow dip", xa - 30, (Y(bal[6]) + Y(bal[11])) / 2, C.neg, C.white, r(sp.tDip) + 0.6, 34);
        if (sp.pip) FT._pip(c, sp);
        return c;
    };

    // ------------------------------------------------------------------ BODY_18: CapEx lands on the balance sheet, not the P&L
    T.capex18 = function (sp) {
        var c = stage(sp), r = R(sp);
        kicker(c, sp.kicker, 230, 190, 0.02); title(c, sp.title, 226, 282, 64, r(sp.tTitle));
        function sheet(name, label, x, t) {
            card(c, name, 460, 400, x, 730, t);
            txt(c, name + "_h", label, 40, C.ink, x - 190, 590, t + 0.05, { font: A.BOLD, track: -25, noSlide: true });
            for (var i = 0; i < 4; i++) { var ln = A.rrect(c, name + "_row" + (i + 1), i === 3 ? 220 : 380, 16, 8, C.slot, x - 190 + (i === 3 ? 110 : 190), 655 + i * 56); A.fadeIn(ln, t + 0.1 + 0.05 * i, 5); }
        }
        sheet("PNL", "P&L", 640, 0.15); sheet("BS", "Balance sheet", 1280, 0.25);
        var ic = card(c, "CAPEX_item", 300, 120, 960, 410, r(sp.tTitle) - 0.3);
        var tk = A.icon(c, "truck", 880, 410, 62); tk.property("Opacity").setValue(0); A.fadeIn(tk, r(sp.tTitle) - 0.2, 6);
        var it = txt(c, "CAPEX_text", "CapEx", 44, C.ink, 1000, 426, r(sp.tTitle) - 0.2, { font: A.XB, track: -25, noSlide: true });
        var grp = c.layers.addNull(c.duration); grp.name = "CAPEX_move"; grp.property("Position").setValue([960, 410]); ic.parent = grp; tk.parent = grp; it.parent = grp;
        var ic_sh = c.layer("CAPEX_item_shadow"); ic_sh.parent = grp;
        A.anim(grp.property("Position"), r(sp.tBS), 12, [960, 410], [1280, 820], "io"); A.anim(grp.property("Scale"), r(sp.tBS), 12, [100, 100], [92, 92], "io");
        A.anim(fillOf(c.layer("BS_row4")), r(sp.tBS) + 0.5, 6, C.slot, C.acc, "io");
        var dim = A.rrect(c, "PNL_dim", 460, 400, 26, C.stage, 640, 730, { fillOpa: 70 }); dim.property("Opacity").setValue(0); A.anim(dim.property("Opacity"), r(sp.tPNL), 6, 0, 100);
        strikeX(c, "PNL_x", 640, 730, 90, r(sp.tPNL) + 0.1);
        pill(c, "PILL_sneak", sp.pill, 226, 1000, C.neg, C.white, r(sp.tPill), 38, "L");
        return c;
    };

    // ------------------------------------------------------------------ BODY_20: free cash flow waterfall
    T.fcf20 = function (sp) {
        var c = stage(sp), r = R(sp);
        kicker(c, "The number to watch", 150, 200, 0.02); title(c, sp.title, 146, 292, 76, r(sp.tTitle));
        var yB = 880, S = 1.0, bw = 220, X = [330, 680, 1030], ocf = 420, cap = 250, fcf = ocf - cap;
        var base = A.rrect(c, "BASE", 1060, 4, 0, C.ink, 680, yB + 2); A.fadeIn(base, r(sp.tTitle) + 0.2, 6);
        var b1 = A.rrect(c, "BAR_ocf", bw, ocf, 16, C.acc, X[0], yB, { anchor: "B" }); A.anim(b1.property("Scale"), r(sp.tOCF), 12, [100, 0], [100, 100], "io");
        txt(c, "V_ocf", "$500K", 52, C.ink, X[0], yB - ocf - 26, r(sp.tOCF) + 0.3, { font: A.XB, just: "C" });
        txt(c, "L_ocf", "Cash flow from\roperations", 30, C.sec, X[0], yB + 46, r(sp.tOCF), { font: A.MED, just: "C", leading: 36 });
        var gd = poly(c, "GUIDE1", [[X[0] + bw / 2, yB - ocf], [X[1] - bw / 2, yB - ocf]], C.sec, 3, { dash: 3, gap: 10 }); A.anim(gd.trim.property("End"), r(sp.tCap) - 0.1, 6, 0, 100);
        var b2 = A.rrect(c, "BAR_capex", bw, cap, 16, C.neg, X[1], yB - ocf, { anchor: "TL" }); b2.property("Position").setValue([X[1] - bw / 2, yB - ocf]);
        A.anim(b2.property("Scale"), r(sp.tCap), 12, [100, 0], [100, 100], "io");
        txt(c, "V_capex", "−$300K", 52, C.neg, X[1], yB - ocf - 26, r(sp.tCap) + 0.3, { font: A.XB, just: "C" });
        txt(c, "L_capex", "Capital\rexpenditures", 30, C.sec, X[1], yB + 46, r(sp.tCap), { font: A.MED, just: "C", leading: 36 });
        var gd2 = poly(c, "GUIDE2", [[X[1] + bw / 2, yB - fcf], [X[2] - bw / 2, yB - fcf]], C.sec, 3, { dash: 3, gap: 10 }); A.anim(gd2.trim.property("End"), r(sp.tFCF) - 0.1, 6, 0, 100);
        var b3 = A.rrect(c, "BAR_fcf", bw, fcf, 16, C.accDeep, X[2], yB, { anchor: "B" }); A.anim(b3.property("Scale"), r(sp.tFCF), 12, [100, 0], [100, 100], "io");
        txt(c, "V_fcf", "= $200K", 52, C.accDeep, X[2], yB - fcf - 26, r(sp.tFCF) + 0.3, { font: A.XB, just: "C" });
        txt(c, "L_fcf", "Free cash flow", 30, C.ink, X[2], yB + 46, r(sp.tFCF), { font: A.BOLD, just: "C" });
        pill(c, "PILL_pay", sp.pill, 760, 420, C.acc, C.ink, r(sp.tPill), 34);
        if (sp.pip) FT._pip(c, sp);
        return c;
    };

    // ------------------------------------------------------------------ BODY_23: roof bought once, next purchase in 15-30 years
    T.years23 = function (sp) {
        var c = stage(sp), r = R(sp);
        kicker(c, sp.kicker, 230, 210, 0.02);
        var big = txt(c, "BIG", "15–30 years", 150, C.ink, 222, 380, r(sp.tBig), { font: A.XB, track: -50 });
        txt(c, "SUB", "between roof purchases", 48, C.sec, 230, 460, r(sp.tBig) + 0.2, { font: A.MED });
        var y = 760, X = function (yr) { return 260 + yr * 47; };
        var ln = poly(c, "AXIS", [[X(0), y], [X(30), y]], C.ink, 5); A.anim(ln.trim.property("End"), 0.05, 12, 0, 100, "io");
        for (var k = 0; k <= 30; k += 5) { var tk = A.rrect(c, "TICK_" + k, 4, 22, 0, C.ink, X(k), y); A.fadeIn(tk, 0.1 + k * 0.01, 4); var tl = A.text(c, "YR_" + k, k === 0 ? "Year 0" : String(k), 28, C.sec, X(k), y + 52, { font: A.SEMI, just: "C", track: -10 }); A.fadeIn(tl, 0.1 + k * 0.01, 5); }
        function house(name, x, col, t) {
            var h = A.shape(c, name), g = A.group(h, "roof"); A.path(g, [[-52, 0], [0, -46], [52, 0]], false); A.stroke(g, col, 9);
            var g2 = A.group(h, "walls"); A.path(g2, [[-36, -6], [-36, 40], [36, 40], [36, -6]], false); A.stroke(g2, col, 7);
            h.property("Position").setValue([x, y - 90]); h.property("Opacity").setValue(0); A.fadeIn(h, t, 6); A.anim(h.property("Scale"), t, 8, [50, 50], [100, 100]); return h;
        }
        house("HOUSE_bought", X(0), C.ink, r(sp.tOnce));
        txt(c, "L_bought", "Bought", 30, C.ink, X(0), y - 170, r(sp.tOnce) + 0.1, { font: A.BOLD, just: "C" });
        var band = A.rrect(c, "BAND_15_30", X(30) - X(15), 70, 35, C.acc, X(15), y, { anchor: "L", fillOpa: 60 });
        A.anim(band.property("Scale"), r(sp.tBig) + 0.1, 14, [0, 100], [100, 100], "io");
        house("HOUSE_next", (X(15) + X(30)) / 2, C.accDeep, r(sp.t30));
        txt(c, "Q_next", "?", 70, C.accDeep, (X(15) + X(30)) / 2 + 80, y - 120, r(sp.t30) + 0.15, { font: A.XB, just: "C", track: 0 });
        return c;
    };

    // ------------------------------------------------------------------ BODY_26: operating leverage -- fixed vs variable costs, revenue dip
    T.lever26 = function (sp) {
        var c = stage(sp), r = R(sp);
        kicker(c, "The number to watch", 150, 200, 0.02); title(c, sp.title, 146, 290, 76, r(sp.tTitle));
        var yB = 900, bw = 230, xr = 380, xc = 700, rev = 430, fx0 = 260, vr0 = 120;
        var base = A.rrect(c, "BASE", 700, 4, 0, C.ink, 540, yB + 2); A.fadeIn(base, r(sp.tTitle) + 0.2, 6);
        var br = A.rrect(c, "BAR_revenue", bw, rev, 16, C.acc, xr, yB, { anchor: "B" }); A.anim(br.property("Scale"), r(sp.tTitle) + 0.2, 12, [100, 0], [100, 100], "io");
        txt(c, "L_rev", "Revenue", 34, C.ink, xr, yB + 50, r(sp.tTitle) + 0.2, { font: A.BOLD, just: "C" });
        var bf = A.rrect(c, "BAR_fixed", bw, fx0, 0, C.deep, xc, yB, { anchor: "B" }); A.anim(bf.property("Scale"), r(sp.tSub), 12, [100, 0], [100, 100], "io");
        var bv = A.rrect(c, "BAR_variable", bw, vr0, 0, C.mint, xc, yB - fx0, { anchor: "B" }); A.anim(bv.property("Scale"), r(sp.tSub) + 0.35, 10, [100, 0], [100, 100], "io");
        txt(c, "L_costs", "Costs", 34, C.ink, xc, yB + 50, r(sp.tSub), { font: A.BOLD, just: "C" });
        var lf = txt(c, "L_fixed", "Fixed", 30, C.white, xc, yB - fx0 / 2 + 10, r(sp.tSub) + 0.3, { font: A.BOLD, just: "C", noSlide: true });
        var lv = txt(c, "L_var", "Variable", 28, C.deep, xc, yB - fx0 - vr0 / 2 + 10, r(sp.tSub) + 0.5, { font: A.BOLD, just: "C", noSlide: true });
        var ratio = txt(c, "RATIO", "Fixed ÷ total = 68%", 44, C.ink, 900, 560, r(sp.tSub) + 0.5, { font: A.BOLD });
        ratio.property("Source Text").expression = "var v = time < " + A.snap(r(sp.tAll)).toFixed(3) + " ? 68 : Math.round(ease(time, " + A.snap(r(sp.tAll)).toFixed(3) + ", " + A.snap(r(sp.tAll) + 0.7).toFixed(3) + ", 68, 100)); 'Fixed ÷ total = ' + v + '%'";
        // all fixed: fixed grows over the variable part
        A.anim(rectSize(bf), r(sp.tAll), 12, [bw, fx0], [bw, fx0 + vr0], "io"); A.anim(rectPos(bf), r(sp.tAll), 12, [0, -fx0 / 2], [0, -(fx0 + vr0) / 2], "io");   /* grow upward from the baseline */ A.anim(bv.property("Opacity"), r(sp.tAll), 8, 100, 0, "io"); A.anim(lv.property("Opacity"), r(sp.tAll), 6, 100, 0, "io");
        var lfp = lf.property("Position"), lv0 = lfp.value; A.anim(lfp, r(sp.tAll), 12, lv0, [lv0[0], yB - (fx0 + vr0) / 2 + 10], "io");
        // revenue dips below the costs -> loss gap
        A.anim(rectSize(br), r(sp.tRisk), 12, [bw, rev], [bw, 250], "io"); A.anim(rectPos(br), r(sp.tRisk), 12, [0, -rev / 2], [0, -125], "io"); A.anim(fillOf(br), r(sp.tRisk), 8, C.acc, C.neg, "io");
        var gap = A.rrect(c, "LOSS_gap", bw, fx0 + vr0 - 250, 0, C.neg, xr, yB - 250, { anchor: "B", fillOpa: 18 }); gap.property("Opacity").setValue(0); A.fadeIn(gap, r(sp.tRisk) + 0.4, 8);
        var gl = poly(c, "LOSS_line", [[xr - bw / 2, yB - fx0 - vr0], [xc + bw / 2, yB - fx0 - vr0]], C.neg, 4, { dash: 3, gap: 10 }); A.anim(gl.trim.property("End"), r(sp.tRisk) + 0.3, 8, 0, 100);
        txt(c, "L_loss", "Loss month", 34, C.neg, 900, 680, r(sp.tRisk) + 0.5, { font: A.BOLD });
        pill(c, "PILL_risk", sp.pill, 900, 790, C.neg, C.white, r(sp.tPill), 36, "L");
        if (sp.pip) FT._pip(c, sp);
        return c;
    };

    // ------------------------------------------------------------------ BODY_30: DSCR = EBITDA / debt service (principal + interest)
    T.dscr30 = function (sp) {
        var c = stage(sp), r = R(sp);
        kicker(c, "The number to watch", 150, 200, 0.02);
        title(c, "Debt service coverage ratio", 146, 292, 70, r(sp.tTitle));
        pill(c, "PILL_dscr", "DSCR", 150, 380, C.acc, C.ink, r(sp.tAcr), 34, "L");
        var cx = 520;
        card(c, "NUM_card", 420, 120, cx, 520, r(sp.tEbitda));
        txt(c, "NUM_text", "EBITDA", 56, C.accDeep, cx, 540, r(sp.tEbitda) + 0.05, { font: A.XB, just: "C", noSlide: true });
        var ln = A.rrect(c, "DIVIDE", 480, 8, 4, C.ink, cx, 620); A.anim(ln.property("Scale"), r(sp.tDivide), 10, [0, 100], [100, 100], "io");
        card(c, "DEN_card", 420, 120, cx, 720, r(sp.tDebt));
        txt(c, "DEN_text", "Debt service", 50, C.ink, cx, 738, r(sp.tDebt) + 0.05, { font: A.XB, just: "C", noSlide: true });
        var l1 = poly(c, "SPLIT_l", [[cx, 780], [cx - 120, 850]], C.sec, 4), l2 = poly(c, "SPLIT_r", [[cx, 780], [cx + 120, 850]], C.sec, 4);
        A.anim(l1.trim.property("End"), r(sp.tPrin) - 0.1, 6, 0, 100); A.anim(l2.trim.property("End"), r(sp.tInt) - 0.1, 6, 0, 100);
        pill(c, "CHIP_principal", "Principal", cx - 140, 890, C.deep, C.white, r(sp.tPrin), 30);
        pill(c, "CHIP_interest", "Interest", cx + 140, 890, C.deep, C.white, r(sp.tInt), 30);
        txt(c, "EQUALS", "=", 120, C.ink, 850, 670, r(sp.tDebt) + 0.4, { font: A.XB, just: "C", noSlide: true });
        var res = card(c, "RES_card", 300, 170, 1080, 625, r(sp.tDebt) + 0.5);
        txt(c, "RES_text", "DSCR", 70, C.accDeep, 1080, 650, r(sp.tDebt) + 0.55, { font: A.XB, just: "C", noSlide: true });
        if (sp.pip) FT._pip(c, sp);
        return c;
    };

    // ------------------------------------------------------------------ BODY_05 (from 1:40:24): the cash conversion cycle as a timeline
    // day axis + "Contract signed" pin; row 1 Days in WIP (0-30) + Days to get paid (30-60); row 2 the rewinds (vendor net 45, deposit 10 days);
    // row 3 the cash-cycle bar 60 -> 15 -> 5 days. Growth anims last as long as the spoken explanation.
    T.cycle05 = function (sp) {
        var c = stage(sp), r = R(sp), x0 = 170, x1 = 1270, D = (x1 - x0) / 60, X = function (d) { return x0 + d * D; };
        function nfr(a, b) { return Math.max(4, Math.round((r(b) - r(a)) * 60 / A.SPEED)); }   // anim length in lib frame units for a spoken span
        kicker(c, "Cash conversion cycle", 150, 170, 0.02); title(c, "A simple timeline", 146, 252, 64, r(sp.tTitle));
        // axis
        var ax = poly(c, "AXIS", [[x0, 360], [x1, 360]], C.ink, 4); A.anim(ax.trim.property("End"), r(sp.tTitle) + 0.2, 14, 0, 100, "io");
        for (var d = 0; d <= 60; d += 15) {
            var tk = A.rrect(c, "TICK_" + d, 4, 18, 0, C.ink, X(d), 360); A.fadeIn(tk, r(sp.tTitle) + 0.3 + d * 0.01, 5);
            txt(c, "DAY_" + d, "Day " + d, 26, C.sec, X(d), 402, r(sp.tTitle) + 0.3 + d * 0.01, { font: A.SEMI, just: "C", noSlide: true });
        }
        // day-0 pin
        // user 2026-10-16 (2:19:16 "fix the overlap"): the guide ran through "Day 0", "Cash cycle" and "60-day cash cycle";
        // it now starts under the Day 0 label and stops on top of the cash-cycle bar (yC - hC / 2 = 778)
        var pin = poly(c, "PIN_line", [[x0, 424], [x0, 772]], C.ink, 3, { dash: 3, gap: 10 }); A.anim(pin.trim.property("End"), r(sp.tPin), 12, 0, 100, "io");
        var pd = A.circle(c, "PIN_dot", 22, C.ink, x0, 360); A.popIn(pd, r(sp.tPin), 6, 0);
        txt(c, "PIN_label", "Contract signed", 32, C.ink, x0 - 4, 318, r(sp.tContract), { font: A.BOLD, track: -20 });
        // row 1: operations
        var yA = 490, hA = 78;
        var wip = A.rrect(c, "BAR_wip", X(30) - X(0), hA, 14, C.deep, x0, yA, { anchor: "L" }); A.anim(wip.property("Scale"), r(sp.tWip0), nfr(sp.tWip0, sp.tWip1), [0, 100], [100, 100], "io");
        txt(c, "BAR_wip_text", "Days in WIP", 32, C.white, x0 + 24, yA + 11, r(sp.tWipLabel), { font: A.BOLD, track: -20, noSlide: true });
        pill(c, "TAG_wip", "+30 days", X(30) - 96, yA, C.acc, C.ink, r(sp.tWip30), 26);
        var paid = A.rrect(c, "BAR_paid", X(60) - X(30), hA, 14, C.acc, X(30) + 4, yA, { anchor: "L" }); A.anim(paid.property("Scale"), r(sp.tPaid0), nfr(sp.tPaid0, sp.tPaid1), [0, 100], [100, 100], "io");
        txt(c, "BAR_paid_text", "Days to get paid", 32, C.ink, X(30) + 28, yA + 11, r(sp.tPaid1), { font: A.BOLD, track: -20, noSlide: true });
        pill(c, "TAG_paid", "+30 days", X(60) - 96, yA, C.deep, C.white, r(sp.tPaid30), 26);
        // row 2: rewinds (drawn right to left)
        var yB = 620, hB = 60;
        var ven = A.rrect(c, "BAR_vendor", X(60) - X(15), hB, 12, C.acc, X(60), yB, { anchor: "L", fillOpa: 55 });
        ven.property("Contents").property("box").property("Contents").property("ADBE Vector Shape - Rect").property("Position").setValue([-(X(60) - X(15)) / 2, 0]);
        A.anim(ven.property("Scale"), r(sp.tVendor), nfr(sp.tVendor, sp.t45), [0, 100], [100, 100], "io");
        txt(c, "BAR_vendor_text", "←  Net-45 vendor terms  −45 days", 30, C.accDeep, X(15) + 24, yB + 11, r(sp.t45), { font: A.BOLD, track: -20, noSlide: true });
        txt(c, "REWIND", "Things that rewind it", 28, C.sec, x0 + 14, yB - 42, r(sp.tRewind), { font: A.SEMI, track: -15 });
        var dep = A.rrect(c, "BAR_deposit", X(15) - X(5), hB, 12, C.accDeep, X(15) - 2, yB, { anchor: "L", fillOpa: 80 });
        dep.property("Contents").property("box").property("Contents").property("ADBE Vector Shape - Rect").property("Position").setValue([-(X(15) - X(5)) / 2, 0]);
        A.anim(dep.property("Scale"), r(sp.t10), 8, [0, 100], [100, 100], "io");
        pill(c, "TAG_deposit", "Deposit −10 days", X(10), yB + 74, C.accDeep, C.white, r(sp.t10) + 0.2, 26);
        // row 3: the cash cycle
        var yC = 820, hC = 84;
        txt(c, "CYCLE_label", "Cash cycle", 34, C.ink, x0 + 14, yC - 62, r(sp.t60), { font: A.BOLD, track: -20 });
        var cyc = A.rrect(c, "BAR_cycle", X(60) - X(0), hC, 16, C.neg, x0, yC, { anchor: "L" });
        var cs = cyc.property("Scale"); cs.setValue([0, 100]);
        A.anim(cs, r(sp.t60), 10, [0, 100], [100, 100], "io");
        A.anim(cs, r(sp.t15), 12, [100, 100], [25, 100], "io"); A.anim(cs, r(sp.t5), 10, [25, 100], [8.4, 100], "io");
        var cc = fillOf(cyc); A.hold(cc, 0, C.neg); A.anim(cc, r(sp.t15), 8, C.neg, C.acc, "io"); A.anim(cc, r(sp.t5), 8, C.acc, C.accDeep, "io");
        var val = A.text(c, "CYCLE_value", "60 days", 64, C.neg, x0, yC + 112, { font: A.XB, track: -35 });
        val.property("Source Text").expression =
            "var a = " + A.snap(r(sp.t15)).toFixed(3) + ", b = " + A.snap(r(sp.t5)).toFixed(3) + ";\n" +
            "var v = time < a ? 60 : (time < b ? Math.round(ease(time, a, a + 0.7, 60, 15)) : Math.round(ease(time, b, b + 0.6, 15, 5)));\n" +
            "v + '-day cash cycle';";
        A.setText(val, r(sp.t15), "x", C.accText); A.setText(val, r(sp.t5), "x", C.accDeep);
        A.fadeIn(val, r(sp.t60), 6); A.slideUp(val, r(sp.t60), 8, 18);
        var vw = A.width(val, r(sp.t60) + 0.5); A.pen(c, "PEN_cycle", "under", x0 + vw / 2, yC + 134, vw + 10, 0, r(sp.t60) + 0.8);   // brief: red-pen underline
        pill(c, "PILL_short", "Shorter is better", 820, yC + 92, C.deep, C.white, r(sp.tShort), 32, "L");
        txt(c, "NEGATIVE", "… it can even be negative", 30, C.sec, 830, yC + 172, r(sp.tNeg), { font: A.MED });
        if (sp.pip) FT._pip(c, sp);
        return c;
    };
    return T;
};
