// scenes_b8.jsx -- after-hook batch 8 (12:35-14:41): S28_TimeStudy (30-min timer -> sheet -> where the time goes), S29_Eisenhower (to-do cards into 4 bins).
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/kit2.jsx"));
(function () {
    var L = V2, C = L.C, K = K2, out = [];

    // ===================================================== S28  12:35.5-13:35.2  performance issues -> time study every 30 minutes in a sheet
    var sc = K.scene("S28_TimeStudy", K.fr(L.w(2971) - 0.1), K.fr((L.w(3265, 1) + L.w(3266)) / 2), "S28"), c = sc.c, T = sc.T, D = sc.d;
    var W = K.world(c), all = [];
    var cb = { x: 240, y: 235, w: 300, h: 300, circle: true, zoom: 2.0 }, hs = K.host(c, sc.cs, cb, 0.04, 0.56, D - 0.6, D - 0.06);
    var kk = L.text(c, "TXT_Kicker", "Performance issues", 28, C.sec, 440, 170, { font: L.F.semi, track: 0, parent: W });
    var ti = L.text(c, "TXT_Title", "Time study", 72, C.ink, 440, 255, { track: -40, parent: W });
    L.appear(kk, T(2975), { dy: 12 }); K.gate([ti], T(3009)); L.appear(ti, T(3009), { dy: 24 });
    var pw = K.pill(c, "Waterfall", "Performance waterfall", 1500, 200, { size: 24, fill: C.card, col: C.sec, ref: null, parent: W }); K.gate(pw.all, T(2991)); K.pop(pw.all, T(2991)); K.hideAll(pw.all, T(3009), 0.2);
    var an = K.pill(c, "Annoying", "Annoying", 1000, 228, { size: 26, fill: C.white, col: C.sec, ref: null, parent: W }); L.rot(an.bg).setValue(-5); L.rot(an.t).setValue(-5);
    K.gate(an.all, T(3014)); K.pop(an.all, T(3014)); L.K(L.rot(an.bg), [[T(3023), -5], [T(3023) + 0.1, 4], [T(3023) + 0.22, -3], [T(3023) + 0.34, -5]], "out");
    K.hideAll(an.all, T(3036), 0.2);
    // "I do it with my team as well"
    var tm = []; for (var i = 0; i < 4; i++) { var t = L.token(c, "Team" + i, 560 + i * 110, 380, 84, { parent: W, active: i === 0 }); if (t.on) L.hold0(t.on, 0); K.gate([t.l], T(3033) + i * 0.06); L.appear(t.l, T(3033) + i * 0.06, { from: 0.4 }); tm.push(t.l); }
    var me = K.pill(c, "Me", "Me + team", 725, 470, { size: 22, parent: W }); K.gate(me.all, T(3034)); K.pop(me.all, T(3034));
    K.hideAll(tm.concat(me.all), T(3072), 0.2);
    // "set a timer for every 30 minutes, the whole day" -> a 30-min ring that loops; every loop writes a row in the sheet
    var RX = 420, RY = 640;
    var rbg = L.ellipse(c, "FX_TimerTrack", 250, null, RX, RY, { stroke: C.line, sw: 16, parent: W });
    var rfg = L.ellipse(c, "FX_TimerFill", 250, null, RX, RY, { stroke: C.bur, sw: 16, strokeRef: "Accent", parent: W });
    var tr = rfg.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").addProperty("ADBE Vector Filter - Trim");
    var te = rfg.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Filter - Trim").property("ADBE Vector Trim End");
    // user 2026-10-15 "fix the clock counter": a real countdown. Each loop = one 30-minute block: 30:00 -> 0:00 with the ring draining
    // in sync, the time of day above steps 9:00 -> 9:30 -> ...; the first loop ends on "pause", then every loop end writes a sheet row.
    var tR = T(3074), RW = [], RT = []; for (var rr = 0; rr < 6; rr++) RT.push(T(3100) + rr * 0.75); RT.push(T(3100) + 6 * 0.75);
    var B = [tR, T(3088)].concat(RT), BS = "[" + (function () { var o = []; for (var b = 0; b < B.length; b++) o.push(B[b].toFixed(3)); return o.join(","); })() + "]";
    var LOOP = "var B = " + BS + "; var p = 0, k = -1; if (time >= B[0] && time < B[B.length - 1]) { for (var i = 0; i < B.length - 1; i++) if (time >= B[i] && time < B[i + 1]) { p = (time - B[i]) / (B[i + 1] - B[i]); k = i; break; } } if (k == 1) p = 1;\n";
    te.expression = LOOP + "100 * (1 - p)";
    var r30 = L.text(c, "TXT_Timer", "30:00", 64, C.ink, RX, RY + 22, { just: "C", parent: W, track: -20 });
    r30.property("Source Text").expression = LOOP + "var s = Math.round(1800 * (1 - p)), m = Math.floor(s / 60), ss = s % 60; m + ':' + (ss < 10 ? '0' : '') + ss";
    var rmin = L.text(c, "TXT_TimerMin", "9:00", 26, C.bur, RX, RY - 152, { just: "C", parent: W, font: L.F.semi, track: 0 });
    rmin.property("Source Text").expression = LOOP + "var n = time >= B[B.length - 1] ? B.length - 2 : Math.max(0, k - 1), h = 9 + Math.floor(n / 2), mm = (n % 2) ? '30' : '00'; (h > 12 ? h - 12 : h) + ':' + mm";
    K.gate([rbg, rfg, r30, rmin], tR); L.appear(rbg, tR, { from: 0.5 }); L.appear(rfg, tR, { from: 0.5 }); L.appear(r30, tR + 0.1, {}); L.appear(rmin, tR + 0.1, {});   // no slide: keeps motion blur off the ticking digits
    for (var bi = 1; bi < B.length; bi++) { K.bump(rbg, B[bi], 1.05); K.bump(rfg, B[bi], 1.05); }
    var pau = K.pill(c, "Pause", "Pause + write", RX, RY + 190, { size: 26, ref: "Accent", fill: C.bur, parent: W }); K.gate(pau.all, T(3088)); K.pop(pau.all, T(3088));
    // the sheet
    var sh = L.window(c, "Sheet", 1180, 665, 1120, 680, "Time study \u00B7 Google Sheets", { parent: W });
    var sl = [sh.bg, sh.bar, sh.title]; for (var d1 = 1; d1 <= c.numLayers; d1++) if (c.layer(d1).name.indexOf("FX_Sheet_Dot") === 0) sl.push(c.layer(d1));
    K.gate(sl, T(3098)); for (var a = 0; a < sl.length; a++) L.appear(sl[a], T(3098) + 0.03 * a, { dy: 40 });
    var hT = L.text(c, "TXT_ColTime", "Time", 24, C.mut, -500, -255, { parent: sh.p, font: L.F.semi, track: 0 }), hW = L.text(c, "TXT_ColWhat", "What I was doing", 24, C.mut, -300, -255, { parent: sh.p, font: L.F.semi, track: 0 });
    K.gate([hT, hW], T(3099)); L.appear(hT, T(3099), {}); L.appear(hW, T(3099), {});
    var TIMES = ["9:00", "9:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"], rows = [], tags = [];
    var WID = [420, 300, 520, 360, 460, 280, 0, 400];
    for (var r = 0; r < 8; r++) {
        var ry = -190 + r * 62, tr0 = r < 6 ? RT[r] : RT[6];
        var gl = L.rrect(c, "FX_SheetLine" + r, 1060, 2, 1, C.line, 0, ry + 31, { parent: sh.p });
        var tt = L.text(c, "TXT_Time" + r, TIMES[r], 26, C.ink, -500, ry + 9, { parent: sh.p, font: L.F.semi, track: 0 });
        var what = r === 6 ? L.text(c, "TXT_Lunch", "Lunch", 26, C.ink, -300, ry + 9, { parent: sh.p, font: L.F.semi, track: 0 }) : K.bar(c, "FX_What" + r, WID[r], -300, ry, C.line, sh.p, 14);
        if (r === 6) tr0 = T(3237);   // "even if they're having lunch, write it down"
        K.gate([gl, tt, what], tr0); L.appear(gl, tr0, {}); L.appear(tt, tr0, { dx: -12 }); L.appear(what, tr0, {}); if (r !== 6) K.grow(what, tr0);
        rows.push(gl, tt, what);
    }
    // "how much time you're wasting, focused on the wrong things, not working on the biggest constraints"
    var TG = [[1, "Wasted", 3137, C.mut], [3, "Wrong focus", 3143, C.sec], [5, "Wasted", 3137, C.mut], [7, "Not the constraint", 3153, C.bur]];
    for (var g = 0; g < TG.length; g++) {
        var gy = -190 + TG[g][0] * 62, tg = K.pill(c, "Tag" + g, TG[g][1], 360, gy, { size: 20, fill: TG[g][3], ref: TG[g][3] === C.bur ? "Accent" : null, col: C.white, parent: sh.p });
        K.gate(tg.all, T(TG[g][2]) + (g === 2 ? 0.15 : 0)); K.pop(tg.all, T(TG[g][2]) + (g === 2 ? 0.15 : 0)); tags = tags.concat(tg.all);
    }
    var hum = K.pill(c, "Humbling", "Humbling", RX, RY + 190, { size: 26, parent: W }); K.gate(hum.all, T(3119)); K.pop(hum.all, T(3119)); K.hideAll(pau.all, T(3119) - 0.05, 0.1);
    // "help them manage their time better" ... "Eisenhower matrix and time studies" ... "three days"
    var mg = K.pill(c, "Manage", "Manage their time", RX, RY + 190, { size: 26, ref: "Accent", fill: C.bur, parent: W }); K.gate(mg.all, T(3168)); K.pop(mg.all, T(3168)); K.hideAll(hum.all, T(3168) - 0.05, 0.1);
    var ei = K.pill(c, "Eisen", "Eisenhower matrix", 1100, 190, { size: 24, fill: C.white, col: C.ink, ref: null, parent: W }); L.shadow(ei.bg, 4, 20, 20);
    K.gate(ei.all, T(3196)); K.pop(ei.all, T(3196));
    var d3 = K.pill(c, "ThreeDays", "3 days", 1640, 190, { size: 26, ref: "Accent", fill: C.bur, parent: W }); K.gate(d3.all, T(3223)); K.pop(d3.all, T(3223));
    var hp = K.pill(c, "HelpThem", "Help them", RX, RY + 270, { size: 26, parent: W }); K.gate(hp.all, T(3263)); K.pop(hp.all, T(3263));
    K.hideAll([kk, ti, rbg, rfg, r30, rmin, hT, hW].concat(sl, rows, tags, mg.all, ei.all, d3.all, hp.all), D - 0.6, 0.2);
    K.top([hs[0], hs[1]]);
    out.push(K.done(sc));

    // ===================================================== S29  13:39.9-14:41.3  Eisenhower: a million things -> 4 bins: delete / delegate / schedule / do now
    sc = K.scene("S29_Eisenhower", K.fr(L.w(3289) - 0.12), K.fr((L.w(3535, 1) + L.w(4621)) / 2), "S29"); c = sc.c; T = sc.T; D = sc.d;
    W = K.world(c); all = [];
    var fb = { x: 250, y: 860, w: 300, h: 300, circle: true, zoom: 2.0 }; hs = K.host(c, sc.cs, fb, 0.04, 0.56);   // no grow-back: S30 continues with the same circle
    var et = L.text(c, "TXT_Title", "Eisenhower matrix", 56, C.ink, 120, 150, { track: -40, parent: W }); L.appear(et, T(3289), { dy: 20 });
    // the matrix: columns urgent | not urgent, rows important | not important
    var MX = 1290, MY = 560, QW = 470, QH = 330, Q = {};
    var QD = [["Do", "Do it now", -1, -1, 3458, true], ["Sched", "Schedule", 1, -1, 3446, false], ["Deleg", "Delegate", -1, 1, 3425, false], ["Del", "Delete", 1, 1, 3415, false]];
    for (var qi = 0; qi < 4; qi++) {
        var qx = MX + QD[qi][2] * (QW / 2 + 8), qy = MY + QD[qi][3] * (QH / 2 + 8);
        var qb = L.rrect(c, "CARD_Q" + QD[qi][0], QW, QH, 26, C.white, qx, qy, { parent: W }); L.shadow(qb, 6, 30, 18);
        if (QD[qi][5]) { var qf = L.rrect(c, "CARD_QDoFill", QW, QH, 26, C.bur, qx, qy, { parent: W, ref: "Accent" }); K.gate([qf], T(3458)); L.appear(qf, T(3458), {}); all.push(qf); }   // "do it now": fills only when he says it
        var ql = L.text(c, "TXT_Q" + QD[qi][0], QD[qi][1], 40, QD[qi][5] ? C.white : C.ink, qx, qy + QH / 2 - 34, { just: "C", parent: W, track: -30 });
        L.appear(qb, T(3330) + qi * 0.08, { from: 0.8 });
        K.gate([ql], T(QD[qi][4])); L.appear(ql, T(QD[qi][4]), { dy: 14 }); K.bump(qb, T(QD[qi][4]), 1.04);
        Q[QD[qi][0]] = [qx, qy - 30]; all.push(qb, ql);
    }
    var AX = [["Urgent", MX - QW / 2 - 8, MY - QH - 40, 3337, 0], ["Not urgent", MX + QW / 2 + 8, MY - QH - 40, 3339, 0], ["Important", MX - QW - 50, MY - QH / 2 - 8, 3336, -90], ["Not important", MX - QW - 50, MY + QH / 2 + 8, 3335, -90]];
    for (var ax = 0; ax < 4; ax++) {
        var al = L.text(c, "TXT_Axis" + ax, AX[ax][0], 28, C.sec, AX[ax][1], AX[ax][2], { just: "C", parent: W, font: L.F.semi, track: 0 }); L.rot(al).setValue(AX[ax][4]);
        K.gate([al], T(AX[ax][3])); L.appear(al, T(AX[ax][3]), {}); all.push(al);
    }
    // user 2026-10-15 "match it with his words": each spoken condition lights its two axis labels and outlines its quadrant;
    // the label + the flying card land on the action word (delete / delegate / schedule / do it now)
    var AXD = [];
    for (var ax2 = 0; ax2 < 4; ax2++) { var ad = L.text(c, "TXT_AxisOn" + ax2, AX[ax2][0], 28, C.bur, AX[ax2][1], AX[ax2][2], { just: "C", parent: W, font: L.F.bold, track: 0 }); L.rot(ad).setValue(AX[ax2][4]); L.opa(ad).setValue(0); AXD.push(ad); all.push(ad); }
    var COND = [["Del", 3403, 3415, [3, 1]], ["Deleg", 3419, 3425, [3, 0]], ["Sched", 3441, 3446, [2, 1]], ["Do", 3454, 3460, [2, 0]]];
    for (var cd = 0; cd < 4; cd++) {
        var qd = null; for (var z0 = 0; z0 < 4; z0++) if (QD[z0][0] === COND[cd][0]) qd = QD[z0];
        var cx = MX + qd[2] * (QW / 2 + 8), cy = MY + qd[3] * (QH / 2 + 8), t1 = T(COND[cd][1]), t2 = T(COND[cd][2]) + 0.9;
        var hl = L.rrect(c, "FX_QOn" + COND[cd][0], QW + 18, QH + 18, 32, null, cx, cy, { parent: W, stroke: C.bur, sw: 6, strokeRef: "Accent" });
        K.gate([hl], t1); L.appear(hl, t1, { from: 1.05 }); L.K(L.opa(hl), [[t2, 100], [t2 + 0.25, 0]], "lin"); all.push(hl);
        for (var a2 = 0; a2 < 2; a2++) { var ai = COND[cd][3][a2]; L.K(L.opa(AXD[ai]), [[t1 - 0.01, 0], [t1 + 0.12, 100], [t2, 100], [t2 + 0.25, 0]], "lin"); }
    }
    // "a million things to do ... overwhelmed" -> the to-do pile on the left
    var cards = [], NC = 9;
    for (var k = 0; k < NC; k++) {
        var cn = L.camNull(c, "TODO_" + (k + 1), 0, 0); cn.parent = W; var px = 330 + (k % 2) * 14, py = 260 + k * 46;
        L.pos(cn).setValue([px, py]);
        var cbg = L.rrect(c, "CARD_Todo" + k, 330, 60, 14, C.white, 0, 0, { parent: cn }); L.shadow(cbg, 4, 16, 22);
        var cbx = L.rrect(c, "FX_TodoBox" + k, 26, 26, 6, null, -132, 0, { parent: cn, stroke: C.mut, sw: 4 });
        var cbr = K.bar(c, "FX_TodoBar" + k, 150 + (k * 37) % 90, -100, 0, C.line, cn, 12);
        var tk = T(3303) + k * 0.06; K.gate([cbg, cbx, cbr], tk); L.appear(cbg, tk, { dy: -30 }); L.appear(cbx, tk, {}); L.appear(cbr, tk, {});
        L.rot(cn).setValue((k % 3 - 1) * 3);
        cards.push({ n: cn, p: [px, py], all: [cbg, cbx, cbr] });
    }
    // overwhelmed: the pile shakes
    for (var s = 0; s < NC; s++) L.K(L.pos(cards[s].n), [[T(3318) - 0.05, cards[s].p], [T(3318) + 0.08, [cards[s].p[0] + 8, cards[s].p[1]]], [T(3318) + 0.18, [cards[s].p[0] - 8, cards[s].p[1]]], [T(3318) + 0.3, cards[s].p]], "out");
    // "book a little one-on-one"
    var oo = K.pill(c, "OneOnOne", "1:1", 560, 760, { size: 28, parent: W }); K.gate(oo.all, T(3371)); K.pop(oo.all, T(3371));
    // "for each item: important? not important? urgent? not urgent?" -> the top card lifts with 4 questions
    var top0 = cards[0], tq = T(3388);
    L.K(L.pos(top0.n), [[tq, top0.p], [tq + 0.3, [520, 560]]], "out"); L.K(L.scl(top0.n), [[tq, [100, 100]], [tq + 0.3, [120, 120]]], "out");
    var QQ = [["Important?", 3394, -40], ["Not important?", 3396, 10], ["Urgent?", 3397, 60], ["Not urgent?", 3399, 110]], qq = [];
    for (var u = 0; u < 4; u++) { var qp = K.pill(c, "Ask" + u, QQ[u][0], 500 + (u % 2 ? 110 : -110), 640 + Math.floor(u / 2) * 56, { size: 20, fill: C.card, col: C.ink, ref: null, parent: W }); K.gate(qp.all, T(QQ[u][1])); K.pop(qp.all, T(QQ[u][1])); qq = qq.concat(qp.all); }
    K.hideAll(qq.concat(oo.all), T(3404), 0.15);
    // each rule sends cards to its bin (delete = the card drops in and vanishes)
    function fly(card, t, dst, gone) {
        var p0 = L.pos(card.n).valueAtTime(Math.max(0, t), false);
        L.K(L.pos(card.n), [[t, p0], [t + 0.5, dst]], "io"); L.K(L.scl(card.n), [[t, L.scl(card.n).valueAtTime(Math.max(0, t), false)], [t + 0.5, [70, 70]]], "out");
        L.K(L.rot(card.n), [[t, L.rot(card.n).valueAtTime(Math.max(0, t), false)], [t + 0.5, (dst[0] % 7) - 3]], "out");
        if (gone) for (var g2 = 0; g2 < card.all.length; g2++) L.hide(card.all[g2], t + 0.55, 0.2);
    }
    fly(cards[0], T(3415), Q.Del, true);
    fly(cards[1], T(3425), [Q.Deleg[0] - 40, Q.Deleg[1]], false);
    fly(cards[2], T(3446), [Q.Sched[0] + 30, Q.Sched[1]], false);
    fly(cards[3], T(3460), [Q.Do[0] - 20, Q.Do[1]], false);
    // "very quickly through the list ... this is that, this is that" -> the rest flies fast
    var REST = [[4, Q.Sched, 3475], [5, Q.Del, 3478], [6, Q.Deleg, 3481], [7, Q.Sched, 3483], [8, Q.Del, 3485]];
    for (var rr = 0; rr < REST.length; rr++) {
        var dq = REST[rr][1], jit = [(rr * 53) % 80 - 40, (rr * 31) % 40 - 20];
        fly(cards[REST[rr][0]], T(REST[rr][2]), [dq[0] + jit[0], dq[1] + jit[1]], dq === Q.Del);
    }
    // "part of it is in your calendar, part you delete, part delegated" -> bins pulse; "manage their time better"
    K.bump(all[2], T(3506), 1.05); K.bump(all[6], T(3512), 1.05); K.bump(all[4], T(3518), 1.05);
    var mt = K.pill(c, "ManageTime", "Manage time better", 560, 640, { size: 28, ref: "Accent", fill: C.bur, parent: W }); K.gate(mt.all, T(3532)); K.pop(mt.all, T(3532));
    var cl = []; for (var z = 0; z < NC; z++) cl = cl.concat(cards[z].all);
    K.hideAll(all.concat([et], cl, mt.all), D - 0.6, 0.2);
    K.top([hs[0], hs[1]]);
    out.push(K.done(sc));
    return out.join(" || ");
})();
