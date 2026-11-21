// scenes_b4.jsx -- after-hook batch 4 (6:25-7:50): S19_TaskTable, S20_Step03Meetings (over the A-roll), S21_MondayMeetings.
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/kit2.jsx"));
(function () {
    var L = V2, C = L.C, K = K2, out = [], ROLES = ["Strategy", "Script", "Edit", "Thumbnail", "Upload"];

    // ===================================================== S19  6:25.7-7:00.6  define performing -> who owns what -> the owner of the problem
    var sc = K.scene("S19_TaskTable", K.fr(L.w(2103) - 0.1), K.fr((L.w(2293, 1) + L.w(2305)) / 2), "S19"), c = sc.c, T = sc.T, D = sc.d;
    var W = K.world(c), all = [];
    var box = { x: 1480, y: 560, w: 600, h: 760, r: 36 }, hs = K.host(c, sc.cs, box, 0.04, 0.56, D - 0.6, D - 0.06);
    // "define what performing means ... usually it's not views for business owners"
    var t1 = L.text(c, "TXT_Title1", "Define performing", 60, C.ink, 160, 230, { track: -40, parent: W }); L.appear(t1, T(2111), { dy: 24 });
    var kk = L.text(c, "TXT_Kicker", "First", 28, C.sec, 160, 160, { font: L.F.semi, track: 0, parent: W }); L.appear(kk, T(2105), { dy: 12 });
    var vw = K.pill(c, "Views", "Views", 240, 330, { size: 30, fill: C.white, col: C.ink, ref: null, parent: W }); L.shadow(vw.bg, 4, 20, 20);
    K.gate(vw.all, T(2119)); K.pop(vw.all, T(2119));
    var vs = K.strike(c, "ViewsStrike", 240 - vw.w / 2 + 10, 240 + vw.w / 2 - 10, 330, T(2119) + 0.2, W);
    var vb = L.text(c, "TXT_ForOwners", "for business owners", 28, C.sec, 240 + vw.w / 2 + 24, 340, { font: L.F.med, track: 0, parent: W }); L.appear(vb, T(2120), { dx: -20 });
    K.hideAll([t1, kk, vw.bg, vw.t, vs, vb], T(2146), 0.15);
    // "managing creatives is very hard ... they're inconsistent" -> "do you have a good system?"
    var q1 = K.pill(c, "Hard", "\u201CVery hard\u201D", 420, 470, { size: 34, fill: C.white, col: C.sec, ref: null, parent: W });
    var q2 = K.pill(c, "Inconsistent", "\u201CInconsistent\u201D", 720, 600, { size: 34, fill: C.white, col: C.sec, ref: null, parent: W });
    L.shadow(q1.bg, 4, 20, 20); L.shadow(q2.bg, 4, 20, 20); L.rot(q1.bg).setValue(-4); L.rot(q1.t).setValue(-4); L.rot(q2.bg).setValue(3); L.rot(q2.t).setValue(3);
    K.gate(q1.all, T(2162)); K.pop(q1.all, T(2162)); K.gate(q2.all, T(2175)); K.pop(q2.all, T(2175));
    var sys = K.pill(c, "System", "Good system?", 560, 760, { size: 34, parent: W }); K.gate(sys.all, T(2181)); K.pop(sys.all, T(2181));
    K.hideAll(q1.all.concat(q2.all, sys.all), T(2184), 0.15);
    // the table: "this person does this, that person does that ... a list of all the tasks and who owns what"
    var t2 = L.text(c, "TXT_Title2", "Who owns what", 60, C.ink, 160, 170, { track: -40, parent: W }); K.gate([t2], T(2190)); L.appear(t2, T(2190), { dy: 24 });
    var win = L.window(c, "Table", 650, 610, 980, 680, "Tasks", { parent: W });
    var wl = [win.bg, win.bar, win.title]; for (var d0 = 1; d0 <= c.numLayers; d0++) if (c.layer(d0).name.indexOf("FX_Table_Dot") === 0) wl.push(c.layer(d0));
    K.gate(wl, T(2184)); for (var a = 0; a < wl.length; a++) L.appear(wl[a], T(2184) + 0.03 * a, { dy: 40 });
    var hT = L.text(c, "TXT_ColTask", "Task", 26, C.mut, -420, -235, { font: L.F.semi, track: 0, parent: win.p }), hO = L.text(c, "TXT_ColOwner", "Owner", 26, C.mut, 140, -235, { font: L.F.semi, track: 0, parent: win.p });
    K.gate([hT, hO], T(2186)); L.appear(hT, T(2186), {}); L.appear(hO, T(2186), {});
    var RY = function (r) { return -150 + r * 100; }, rowT = [T(2192), T(2196), T(2213), T(2214), T(2215)], own = [];
    var hl = L.rrect(c, "FX_RowFocus", 920, 86, 16, C.bur, 0, RY(0), { ref: "Accent", parent: win.p, opa: 0 });
    for (var r = 0; r < 5; r++) {
        var ln = L.rrect(c, "FX_RowLine" + r, 920, 2, 1, C.line, 0, RY(r) - 50, { parent: win.p });
        var tx = L.text(c, "TXT_Task" + r, ROLES[r], 36, C.ink, -420, RY(r) + 13, { track: -20, parent: win.p });
        var tk = L.token(c, "Owner" + r, 180, RY(r), 70, { parent: win.p, active: true }); L.hold0(tk.on, 0);
        K.gate([ln, tx, tk.l], rowT[r]); L.appear(ln, rowT[r], {}); K.grow(ln, rowT[r]); L.appear(tx, rowT[r], { dx: -20 });
        L.appear(tk.l, T(2223) + r * 0.07, { from: 0.4 });
        own.push(tk); all.push(ln, tx, tk.l, tk.on);
    }
    var clear = K.pill(c, "Clear", "Very clear", 1060 - 200 + 690 - 960 - 30, 0, { size: 24, parent: win.p });
    L.pos(clear.bg).setValue([330, -306]); L.pos(clear.t).setValue([330, -306 + 9]); K.gate(clear.all, T(2226)); K.pop(clear.all, T(2226));
    // "a video is not performing ... who is responsible for that" -> the focus scans down to the owner
    var al = K.pill(c, "Under", "Underperforming", 990, 175, { size: 26, ref: "Accent", fill: C.bur, parent: W });
    var arw = L.path(c, "FX_UnderArrow", [[0, -12], [0, 12], [-9, 3], [0, 12], [9, 3]], { stroke: C.white, sw: 4, trim: false, parent: W });
    L.pos(arw).setValue([990 - al.w / 2 - 26, 175]); K.gate(al.all.concat([arw]), T(2244)); K.pop(al.all.concat([arw]), T(2244));
    L.K(L.opa(hl), [[T(2258) - 0.01, 0], [T(2258) + 0.1, 12]], "lin");
    L.K(L.pos(hl), [[T(2258), [0, RY(0)]], [T(2263), [0, RY(2)]]], "io");
    L.K(L.opa(own[2].on), [[T(2261) - 0.01, 0], [T(2261) + 0.1, 100]], "lin"); K.bump(own[2].on, T(2261), 1.2);
    // "go to that person and talk about it" -> a DM bubble; "their ownership" -> tag
    var bub = L.rrect(c, "CARD_Talk", 130, 70, 26, C.white, 320, RY(2) - 60, { parent: win.p }); L.shadow(bub, 4, 20, 25);
    var dots = []; for (var dt = 0; dt < 3; dt++) { var dd = L.ellipse(c, "FX_TalkDot" + dt, 14, C.sec, 294 + dt * 26, RY(2) - 60, { parent: win.p }); dots.push(dd); }
    K.gate([bub].concat(dots), T(2273)); L.appear(bub, T(2273), { from: 0.4 });
    for (var dt2 = 0; dt2 < 3; dt2++) { L.appear(dots[dt2], T(2273) + 0.1, {}); L.tr(dots[dt2], "ADBE Position").expression = "value + [0, Math.sin(time * 9 - " + dt2 + ") * 4]"; }
    var tag = K.pill(c, "OwnTag", "Ownership", 330, RY(2), { size: 22, ref: "Accent", fill: C.bur, parent: win.p });
    K.gate(tag.all, T(2287)); K.pop(tag.all, T(2287)); K.hideAll([bub].concat(dots), T(2287) - 0.05, 0.12);
    for (var e = 0; e < 5; e++) K.bump(own[e].l, T(2290) + e * 0.06, 1.15);
    K.hideAll(all.concat(wl, [t2, hT, hO, hl, clear.bg, clear.t, al.bg, al.t, arw, tag.bg, tag.t]), D - 0.6, 0.2);
    out.push(K.done(sc));

    // ===================================================== S20  7:00.8-7:13.9  step 3 over the A-roll (left third): weekly meetings, then the backstory
    sc = K.scene("S20_Step03Meetings", K.fr(L.w(2305) - 0.06), K.fr((L.w(2393, 1) + L.w(2407)) / 2), "S20", true); c = sc.c; T = sc.T; D = sc.d;
    var card = L.camNull(c, "CARD_Step", 360, 330);
    var cbg = L.rrect(c, "CARD_StepBg", 520, 230, 30, C.white, 0, 0, { parent: card }); L.shadow(cbg, 10, 50, 35);
    var bor = L.rrect(c, "FX_StepBorder", 540, 250, 38, null, 0, 0, { stroke: C.bur, sw: 10, strokeRef: "Accent", parent: card });
    var s3 = L.text(c, "TXT_Step", "Step 03", 30, C.sec, -220, -38, { font: L.F.semi, track: 20, parent: card });
    var s3t = L.text(c, "TXT_StepTitle", "Weekly meetings", 56, C.ink, -220, 40, { track: -40, parent: card });
    L.appear(cbg, T(2305), { from: 0.7 }); L.appear(bor, T(2305) + 0.1, { from: 0.7 }); L.appear(s3, T(2306), { dy: 12 }); L.appear(s3t, T(2310), { dy: 18 });
    L.K(L.scl(card), [[T(2305) + 0.3, [100, 100]], [D, [103, 103]]], "lin");
    // "when I was with acquisition.com, I was leading editors ... I wasn't managing them in every aspect"
    // user 2026-10-15: photos of him at Acquisition (6:59:23) -> a polaroid stack lands on the left, the pill under it, editors below
    var PH = [["acq_building.jpg", 236, 330, -10], ["acq_office.jpg", 392, 338, 9], ["acq_sign.jpg", 312, 362, -2]], phs = [];
    var tPh = T(2372, 1) - 0.3;
    for (var ph = 0; ph < 3; ph++) {
        var pn = L.camNull(c, "PHOTO_" + ph, PH[ph][1], PH[ph][2]);
        var pf = L.rrect(c, "CARD_Photo" + ph, 264, 362, 10, C.white, 0, 17, { parent: pn }); L.shadow(pf, 14, 50, 45);
        var pim = c.layers.add(L.footage("F:/Adobe PR X Claude/allegory1/V 2/ae/assets/" + PH[ph][0])); pim.name = "IMG_Acq" + ph; pim.outPoint = D;
        pim.parent = pn; L.pos(pim).setValue([0, 0]); L.scl(pim).setValue([40, 40]);
        var tp = tPh + ph * 0.3, x = PH[ph][1], y = PH[ph][2];
        L.rot(pn).setValue(PH[ph][3]);   // after parenting (AE compensates children otherwise)
        K.gate([pf, pim], tp); L.appear(pf, tp, {}); L.appear(pim, tp, {});
        L.K(L.pos(pn), [[tp, [x - 60, y + 280]], [tp + 0.5, [x, y]]], "out"); L.K(L.rot(pn), [[tp, PH[ph][3] - 16], [tp + 0.5, PH[ph][3]]], "out");
        phs.push(pf, pim);
    }
    var acq = K.pill(c, "Acq", "Acquisition.com", 312, 600, { size: 30, fill: C.white, col: C.ink, ref: null }); L.shadow(acq.bg, 6, 30, 35);
    K.gate(acq.all, T(2374)); K.pop(acq.all, T(2374));
    var ed = [], edL = L.text(c, "TXT_Editors", "Editors", 26, C.white, 312, 905, { just: "C", font: L.F.semi, track: 0, shadow: true });
    for (var k = 0; k < 3; k++) {
        var tke = L.token(c, "Editor" + k, 192 + k * 120, 820, 84, {}), wire = L.path(c, "FX_EditorWire" + k, [[312, 640], [192 + k * 120, 776]], { stroke: C.white, sw: 4 });
        K.gate([tke.l], T(2377) + k * 0.08); L.appear(tke.l, T(2377) + k * 0.08, { from: 0.4 }); L.K(wire.trimEnd, [[T(2377) + k * 0.08, 0], [T(2377) + k * 0.08 + 0.3, 100]], "out");
        if (k > 0) L.K(L.opa(wire), [[T(2391), 100], [T(2393, 1), 25]], "lin");   // "not in every aspect"
        ed.push(tke.l, wire);
    }
    K.gate([edL], T(2378)); L.appear(edL, T(2378), { dy: 10 });
    K.hideAll([cbg, bor, s3, s3t, edL].concat(acq.all, ed, phs), D - 0.24, 0.16);
    out.push(K.done(sc));

    // ===================================================== S21  7:19.2-7:49.9  goal = context -> Monday: three meetings back to back
    sc = K.scene("S21_MondayMeetings", K.fr(L.w(2428) - 0.1), K.fr((L.w(2638, 1) + L.w(2769)) / 2), "S21"); c = sc.c; T = sc.T; D = sc.d;
    W = K.world(c); all = [];
    var cb = { x: 250, y: 860, w: 300, h: 300, circle: true, zoom: 2.0 }; hs = K.host(c, sc.cs, cb, 0.04, 0.56, D - 0.6, D - 0.06);
    var gk = L.text(c, "TXT_GoalKicker", "The goal", 28, C.sec, 140, 150, { font: L.F.semi, track: 0, parent: W });
    var gt = L.text(c, "TXT_Goal", "Context", 76, C.ink, 140, 240, { track: -40, parent: W });
    var gr = L.rrect(c, "FX_GoalRule", 140, 6, 3, C.bur, 210, 280, { ref: "Accent", parent: W }); L.tr(gr, "ADBE Anchor Point").setValue([-70, 0]); L.pos(gr).setValue([140, 280]);
    L.appear(gk, T(2434), { dy: 12 }); K.gate([gt], T(2446)); L.appear(gt, T(2446), { dy: 24 }); K.grow(gr, T(2446) + 0.1);
    // the team, grey -> lit on "context ... day to day"
    var ctx = [];
    for (var m = 0; m < 5; m++) {
        var tm = L.token(c, "Ctx" + m, 820 + m * 150, 560, 110, { parent: W, active: true }); L.hold0(tm.on, 0);
        L.appear(tm.l, T(2440) + m * 0.06, { dy: 30, from: 0.6 }); L.K(L.opa(tm.on), [[T(2446) + m * 0.1, 0], [T(2446) + m * 0.1 + 0.12, 100]], "lin");
        K.bump(tm.on, T(2452) + m * 0.05, 1.12); ctx.push(tm.l, tm.on);
    }
    K.hideAll(ctx, T(2549) - 0.1, 0.15);
    // the week
    var wk = L.window(c, "Week", 1150, 600, 1180, 700, "This week", { parent: W });
    var wkl = [wk.bg, wk.bar, wk.title]; for (var d1 = 1; d1 <= c.numLayers; d1++) if (c.layer(d1).name.indexOf("FX_Week_Dot") === 0) wkl.push(c.layer(d1));
    K.gate(wkl, T(2549)); for (var a2 = 0; a2 < wkl.length; a2++) L.appear(wkl[a2], T(2549) + 0.03 * a2, { dy: 40 });
    var DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"], colX = function (i) { return -440 + i * 220; }, dl = [];
    var mon = L.rrect(c, "FX_MondayCol", 200, 560, 18, C.bur, colX(0), 40, { ref: "Accent", parent: wk.p, opa: 0 });
    for (var di = 0; di < 5; di++) {
        var dn = L.text(c, "TXT_Day" + di, DAYS[di], 28, C.sec, colX(di), -220, { just: "C", font: L.F.semi, track: 0, parent: wk.p });
        var dv = di ? L.rrect(c, "FX_DayLine" + di, 2, 540, 1, C.line, colX(di) - 110, 40, { parent: wk.p }) : null;
        K.gate([dn], T(2551) + di * 0.05); L.appear(dn, T(2551) + di * 0.05, { dy: 10 }); if (dv) { K.gate([dv], T(2551)); L.appear(dv, T(2551), {}); }
        dl.push(dn); if (dv) dl.push(dv);
    }
    L.K(L.opa(mon), [[T(2558) - 0.01, 0], [T(2558) + 0.15, 10]], "lin"); K.bump(dl[0], T(2559), 1.3);
    var BL = [["Long form", 2573], ["Short form", 2576], ["Written", 2580]], blk = [];
    for (var b = 0; b < 3; b++) {
        var by = -120 + b * 150, bn = L.camNull(c, "MEET_" + (b + 1), 0, 0); bn.parent = wk.p; L.pos(bn).setValue([colX(0), by]);
        var bbg = L.rrect(c, "CARD_Meet" + b, 196, 136, 18, C.pill, 0, 0, { ref: "Pill", parent: bn });
        var btx = L.text(c, "TXT_Meet" + b, BL[b][0], 26, C.white, 0, -14, { just: "C", font: L.F.semi, track: 0, parent: bn });
        var bsub = L.text(c, "TXT_MeetSub" + b, "team", 22, C.mut, 0, 18, { just: "C", font: L.F.med, track: 0, parent: bn });
        var tb = T(BL[b][1]);
        K.gate([bbg, btx, bsub], tb); L.appear(bbg, tb, {}); L.appear(btx, tb, {}); L.appear(bsub, tb + 0.05, {});
        L.K(L.pos(bn), [[tb, [colX(0), by - 420]], [tb + 0.3, [colX(0), by]], [tb + 0.38, [colX(0), by - 10]], [tb + 0.46, [colX(0), by]]], "out");
        blk.push(bn, bbg, btx, bsub);
    }
    K.bump(dl[0], T(2562), 1.2);   // "back-to-back"
    // "the reason I don't have everyone at once ... everyone in the same meeting" -> a merged meeting on Tuesday, crossed out
    var ev = L.rrect(c, "CARD_Everyone", 196, 300, 18, null, colX(1), 30, { stroke: C.mut, sw: 4, parent: wk.p });
    var evt = L.text(c, "TXT_Everyone", "Everyone", 26, C.sec, colX(1), 40, { just: "C", font: L.F.semi, track: 0, parent: wk.p });
    K.gate([ev, evt], T(2587)); L.appear(ev, T(2587), { from: 0.8 }); L.appear(evt, T(2587), {});
    var x1 = K.strike(c, "EveryoneX1", colX(1) - 80, colX(1) + 80, 40, T(2608), wk.p); L.rot(x1).setValue(-30);
    L.tr(x1, "ADBE Anchor Point").setValue([colX(1), 40]); L.pos(x1).setValue([colX(1), 40]);
    var x2 = K.strike(c, "EveryoneX2", colX(1) - 80, colX(1) + 80, 40, T(2608) + 0.1, wk.p); L.rot(x2).setValue(30);
    L.tr(x2, "ADBE Anchor Point").setValue([colX(1), 40]); L.pos(x2).setValue([colX(1), 40]);
    K.hideAll([ev, evt, x1, x2], T(2611) - 0.1, 0.2);
    // "monthly ... quarterly content meetings can be helpful" -> two quiet chips
    var mo = K.pill(c, "Monthly", "Monthly", colX(2) + 40, -60, { size: 24, fill: C.card, col: C.sec, ref: null, parent: wk.p });
    var qu = K.pill(c, "Quarterly", "Quarterly", colX(3) + 60, 60, { size: 24, fill: C.card, col: C.sec, ref: null, parent: wk.p });
    K.gate(mo.all, T(2611)); K.pop(mo.all, T(2611)); K.gate(qu.all, T(2615)); K.pop(qu.all, T(2615));
    // "move the current projects forward"
    var fw = K.pill(c, "Forward", "Current projects  \u2192", colX(2) + 110, 230, { size: 28, ref: "Accent", fill: C.bur, parent: wk.p });
    K.gate(fw.all, T(2630)); K.pop(fw.all, T(2630));
    L.K(L.pos(fw.bg), [[T(2638), L.pos(fw.bg).value], [T(2638) + 0.4, [colX(2) + 160, 230]]], "out");
    L.K(L.pos(fw.t), [[T(2638), L.pos(fw.t).value], [T(2638) + 0.4, [colX(2) + 160, 230 + 10]]], "out");
    for (var b2 = 0; b2 < 3; b2++) K.bump(blk[b2 * 4 + 1], T(2632) + b2 * 0.08, 1.06);
    K.hideAll([gk, gt, gr, mon].concat(wkl, dl, blk, mo.all, qu.all, fw.all), D - 0.6, 0.2);
    K.top([hs[0], hs[1]]);
    out.push(K.done(sc));
    return out.join(" || ");
})();
