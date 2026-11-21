// scenes_b7.jsx -- after-hook batch 7 (11:32-12:35): S26_Step04DailyCalls (over A-roll), S27_DailyConnect, S27B_Q4Strip (over A-roll).
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/kit2.jsx"));
(function () {
    var L = V2, C = L.C, K = K2, out = [];
    function stepCard(c, T, n, title, tCard, tTitle) {   // step card for the left third over the A-roll (as S20)
        var card = L.camNull(c, "CARD_Step", 360, 330);
        var cbg = L.rrect(c, "CARD_StepBg", 520, 230, 30, C.white, 0, 0, { parent: card }); L.shadow(cbg, 10, 50, 35);
        var bor = L.rrect(c, "FX_StepBorder", 540, 250, 38, null, 0, 0, { stroke: C.bur, sw: 10, strokeRef: "Accent", parent: card });
        var s = L.text(c, "TXT_Step", "Step 0" + n, 30, C.sec, -220, -38, { font: L.F.semi, track: 20, parent: card });
        var st = L.text(c, "TXT_StepTitle", title, 56, C.ink, -220, 40, { track: -40, parent: card });
        L.appear(cbg, tCard, { from: 0.7 }); L.appear(bor, tCard + 0.1, { from: 0.7 }); L.appear(s, tCard + 0.05, { dy: 12 }); K.gate([st], tTitle); L.appear(st, tTitle, { dy: 18 });
        return { n: card, all: [cbg, bor, s, st] };
    }

    // ===================================================== S26  11:32.2-11:41.5  step 4: daily calls (10 / 20 / 8 minutes, not two hours)
    var sc = K.scene("S26_Step04DailyCalls", K.fr(L.w(4021) - 0.1), K.fr(L.w(4057, 1) + 0.1), "S26", true), c = sc.c, T = sc.T, D = sc.d;
    var sk = stepCard(c, T, 4, "Daily calls", 0.05, T(4030));
    L.K(L.scl(sk.n), [[0.4, [100, 100]], [D, [103, 103]]], "lin");
    var two = K.pill(c, "TwoHours", "2 hours", 250, 560, { size: 34, fill: C.white, col: C.sec, ref: null }); L.shadow(two.bg, 6, 30, 35);
    K.gate(two.all, T(4040)); K.pop(two.all, T(4040));
    var tx = K.strike(c, "TwoHoursX", 250 - two.w / 2 + 12, 250 + two.w / 2 - 12, 560, T(4041) + 0.05);
    K.hideAll(two.all.concat([tx]), T(4045) - 0.1, 0.12);
    var tm = [], MIN = [["10 min", 4045], ["20 min", 4050], ["8 min", 4055]];
    var tbg = L.rrect(c, "CARD_Timer", 300, 96, 48, C.bur, 250, 560, { ref: "Accent" }); L.shadow(tbg, 6, 30, 35);
    var ring = L.ellipse(c, "FX_TimerRing", 44, null, 150, 560, { stroke: C.white, sw: 5 });
    var hand = L.path(c, "FX_TimerHand", [[150, 560], [150, 545]], { stroke: C.white, sw: 5, trim: false });
    L.tr(hand, "ADBE Anchor Point").setValue([150, 560]); L.pos(hand).setValue([150, 560]); L.rot(hand).expression = "time * 360";
    K.gate([tbg, ring, hand], T(4045)); K.pop([tbg, ring, hand], T(4045));
    for (var m = 0; m < 3; m++) {
        var ml = L.text(c, "TXT_Min" + m, MIN[m][0], 40, C.white, 280, 574, { just: "C", track: -20 }), t0 = T(MIN[m][1]);
        K.gate([ml], t0); L.appear(ml, t0, { dy: 16 }); if (m < 2) L.hide(ml, T(MIN[m + 1][1]) - 0.06, 0.06);
        tm.push(ml);
    }
    K.hideAll(sk.all.concat([tbg, ring, hand], tm), D - 0.24, 0.16);
    out.push(K.done(sc));

    // ===================================================== S27  11:41.6-12:16.6  why daily calls: 01 connect (remote -> shared context), 02 move every day (feedback live)
    sc = K.scene("S27_DailyConnect", K.fr(L.w(4058) - 0.08), K.fr((L.w(4216, 1) + L.w(4217)) / 2), "S27"); c = sc.c; T = sc.T; D = sc.d;
    var W = K.world(c), all = [];
    var hb = { x: 1620, y: 250, w: 440, h: 340, r: 30, zoom: 1.5 }, hs = K.host(c, sc.cs, hb, 0.04, 0.56, D - 0.6, D - 0.06);
    var n1 = L.text(c, "TXT_Num1", "01", 30, C.bur, 140, 150, { parent: W, track: 0 }), h1 = L.text(c, "TXT_Head1", "Connect", 70, C.ink, 140, 235, { parent: W, track: -40 });
    L.appear(n1, T(4061), { dy: 12 }); K.gate([h1], T(4066)); L.appear(h1, T(4066), { dy: 22 });
    // "we're all remote" -> a call grid that starts scattered and pulls together on "shared context"
    var GP = [[420, 470], [780, 470], [420, 710], [780, 710]], SCAT = [[-140, -60], [160, -90], [-170, 90], [130, 110]], tiles = [];
    for (var g = 0; g < 4; g++) {
        var gn = L.camNull(c, "CALL_" + (g + 1), 0, 0); gn.parent = W; L.pos(gn).setValue([GP[g][0] + SCAT[g][0], GP[g][1] + SCAT[g][1]]);
        var gb = L.rrect(c, "CARD_Call" + g, 330, 210, 24, C.pill, 0, 0, { ref: "Pill", parent: gn }); L.shadow(gb, 6, 30, 25);
        var gt = L.token(c, "Call" + g, 0, -6, 96, { parent: gn, active: true }); L.hold0(gt.on, 0);
        var tg = T(4075) + g * 0.07; K.gate([gb, gt.l], tg); L.appear(gb, tg, { from: 0.7 }); L.appear(gt.l, tg + 0.05, { from: 0.5 });
        L.K(L.pos(gn), [[T(4081), [GP[g][0] + SCAT[g][0], GP[g][1] + SCAT[g][1]]], [T(4082, 1) + 0.2, GP[g]]], "out");
        L.K(L.opa(gt.on), [[T(4093) + g * 0.08, 0], [T(4093) + g * 0.08 + 0.12, 100]], "lin");   // "get to know each other"
        var tv = T(4086);   // "vibe together": a gentle shared bob
        L.pos(gt.l).expression = L.pos(gt.on).expression = "var t0 = " + tv.toFixed(3) + "; time < t0 ? value : value + [0, Math.sin((time - t0) * 6) * 6]";
        tiles.push(gb, gt.l, gt.on);
    }
    var sh = K.pill(c, "Shared", "Shared context", 1180, 590, { size: 30, ref: "Accent", fill: C.bur, parent: W }); K.gate(sh.all, T(4081)); K.pop(sh.all, T(4081));
    var hw = K.pill(c, "HowWeThink", "How we think", 600, 900, { size: 30, parent: W }); K.gate(hw.all, T(4106)); K.pop(hw.all, T(4106));
    var nh = L.text(c, "TXT_NewHires", "New hires", 26, C.sec, 600, 975, { just: "C", font: L.F.semi, track: 0, parent: W }); K.gate([nh], T(4103)); L.appear(nh, T(4103), { dy: 8 });
    var partA = tiles.concat(sh.all, hw.all, [nh, n1, h1]);
    K.hideAll(partA, T(4113) - 0.1, 0.2);
    // 02: "moving every day" -> short form: "what are the videos we have for today? four videos, bam" -> feedback live
    var n2 = L.text(c, "TXT_Num2", "02", 30, C.bur, 140, 150, { parent: W, track: 0 }), h2 = L.text(c, "TXT_Head2", "Moving every day", 70, C.ink, 140, 235, { parent: W, track: -40 });
    K.gate([n2], T(4114)); L.appear(n2, T(4114), { dy: 12 }); K.gate([h2], T(4120)); L.appear(h2, T(4120), { dy: 22 });
    var sf = K.pill(c, "ShortForm", "Short form", 1000, 140, { size: 24, parent: W }); K.gate(sf.all, T(4125)); K.pop(sf.all, T(4125));
    var eod = K.pill(c, "EndOfDay", "End of day", 1000 + sf.w / 2 + 90, 140, { size: 24, fill: C.card, col: C.ink, ref: null, parent: W }); K.gate(eod.all, T(4137)); K.pop(eod.all, T(4137));
    var VX = [300, 560, 820, 1080], vids = [], fb = [];
    for (var v = 0; v < 4; v++) {
        var vn = L.camNull(c, "VID_" + (v + 1), 0, 0); vn.parent = W; L.pos(vn).setValue([VX[v], 590]);
        var vb = L.rrect(c, "CARD_Vid" + v, 210, 372, 26, C.white, 0, 0, { parent: vn }); L.shadow(vb, 8, 36, 24);
        var vp = L.ellipse(c, "FX_VidPlay" + v, 66, C.bur, 0, -20, { ref: "Accent", parent: vn });
        var vt = L.path(c, "FX_VidTri" + v, [[-9, -34], [15, -20], [-9, -6]], { closed: true, fill: C.white, trim: false, parent: vn });
        var vl = K.bar(c, "FX_VidLine" + v, 140, -70, 120, C.line, vn, 12);
        var tv2 = T(4158) + v * 0.08; K.gate([vb, vp, vt, vl], tv2); L.appear(vb, tv2, { dy: 40 }); L.appear(vp, tv2 + 0.05, { from: 0.4 }); L.appear(vt, tv2 + 0.05, {}); L.appear(vl, tv2 + 0.05, {});
        K.bump(vn, T(4160) + v * 0.04, 1.06);   // "bam"
        vids.push(vb, vp, vt, vl);
    }
    // "share my opinion, my feedback live ... different people have different feedback"
    var FB = [[0, 4176, C.bur, "Accent"], [2, 4178, C.bur, "Accent"], [1, 4187, C.pill, "Pill"], [3, 4189, C.pill, "Pill"], [0, 4190, C.pill, "Pill"]];
    for (var f = 0; f < FB.length; f++) {
        var fx = VX[FB[f][0]] + 70, fy = 400 + (f > 3 ? 60 : 0), tf = T(FB[f][1]);
        var fbub = L.rrect(c, "CARD_Feedback" + f, 96, 56, 20, FB[f][2], fx, fy, { ref: FB[f][3], parent: W });
        var fdt = L.text(c, "TXT_Feedback" + f, "\u2022\u2022\u2022", 24, C.white, fx, fy + 8, { just: "C", track: 40, parent: W });
        K.gate([fbub, fdt], tf); L.appear(fbub, tf, { from: 0.4 }); L.appear(fdt, tf, { from: 0.4 }); fb.push(fbub, fdt);
    }
    var tms = [];
    for (var p = 0; p < 3; p++) { var pt = L.token(c, "People" + p, 430 + p * 260, 900, 80, { parent: W }); K.gate([pt.l], T(4186) + p * 0.07); L.appear(pt.l, T(4186) + p * 0.07, { from: 0.4 }); tms.push(pt.l); }
    // "better output" -> every video gets a check; "training the team in a fun way while building culture"
    for (var k = 0; k < 4; k++) { var ck = K.check(c, "Better" + k, VX[k] + 80, 760, 46, W); K.checkIn(ck, T(4202) + k * 0.06); vids = vids.concat(ck.all); }
    var tr = K.pill(c, "Training", "Training", 1560, 640, { size: 32, parent: W }); K.gate(tr.all, T(4207)); K.pop(tr.all, T(4207));
    var cu = K.pill(c, "Culture", "Culture", 1560, 740, { size: 32, ref: "Accent", fill: C.bur, parent: W }); K.gate(cu.all, T(4215)); K.pop(cu.all, T(4215));
    K.hideAll([n2, h2].concat(sf.all, eod.all, vids, fb, tms, tr.all, cu.all), D - 0.6, 0.2);
    out.push(K.done(sc));

    // ===================================================== S27B  12:16.9-12:35.3  not for long: fun, excited, leveling up -> Q4: daily calls for 1-2 weeks
    sc = K.scene("S27B_Q4Strip", K.fr(L.w(4217) - 0.08), K.fr((L.w(4295, 1) + L.w(2971)) / 2), "S27B", true); c = sc.c; T = sc.T; D = sc.d;
    all = [];
    var np = K.pill(c, "NotLong", "Not for extended periods", 1530, 300, { size: 28, fill: C.white, col: C.ink, ref: null }); L.shadow(np.bg, 6, 30, 35);
    K.gate(np.all, T(4225)); K.pop(np.all, T(4225)); K.hideAll(np.all, T(4238) - 0.1, 0.15);
    var FUN = [["Fun", 4239, 300], ["Excited", 4243, 390], ["Leveling up", 4250, 480]], fun = [];
    for (var u = 0; u < 3; u++) { var fp = K.pill(c, "Mood" + u, FUN[u][0], 1560, FUN[u][2], { size: 30, ref: u === 2 ? "Accent" : "Pill", fill: u === 2 ? C.bur : C.pill }); L.shadow(fp.bg, 6, 30, 35); K.gate(fp.all, T(FUN[u][1])); K.pop(fp.all, T(FUN[u][1])); fun = fun.concat(fp.all); }
    K.hideAll(fun, T(4253), 0.15);
    // the strip: 3 weeks without daily calls | Q4 | week 1, week 2 with a call every day
    var sn = L.camNull(c, "STRIP", 960, 905);
    var sbg = L.rrect(c, "CARD_Strip", 1500, 200, 32, C.white, 0, 0, { parent: sn }); L.shadow(sbg, 10, 50, 35);
    K.gate([sbg], T(4253)); L.appear(sbg, T(4253), {}); L.K(L.pos(sn), [[T(4253), [960, 1200]], [T(4253) + 0.4, [960, 905]]], "out");
    var CX = function (i) { return -600 + i * 172 + (i >= 3 ? 60 : 0); }, cells = [];
    for (var ci = 0; ci < 7; ci++) {
        var cc = L.rrect(c, "CARD_Week" + ci, 150, 110, 18, C.card, CX(ci), 10, { parent: sn });
        var tc = ci < 3 ? T(4256) + ci * 0.1 : T(4280) + (ci - 3) * 0.08; K.gate([cc], tc); L.appear(cc, tc, { from: 0.7 }); cells.push(cc);
    }
    var wl = L.text(c, "TXT_NoDaily", "No daily calls", 22, C.sec, CX(1), -60, { just: "C", parent: sn, font: L.F.semi, track: 0 }); K.gate([wl], T(4259)); L.appear(wl, T(4259), { dy: 8 });
    var q4 = L.rrect(c, "FX_Q4Line", 6, 170, 3, C.bur, CX(3) - 106, 0, { ref: "Accent", parent: sn });
    var q4t = K.pill(c, "Q4", "Q4", CX(3) - 106, -112, { size: 26, ref: "Accent", fill: C.bur, parent: sn });
    K.gate([q4].concat(q4t.all), T(4270)); L.appear(q4, T(4270), {}); L.K(L.scl(q4), [[T(4270), [100, 0]], [T(4270) + 0.3, [100, 100]]], "out"); K.pop(q4t.all, T(4270));
    var dots = [];
    for (var wk = 0; wk < 2; wk++) {
        var tw = T([4280, 4283][wk]);
        for (var dd = 0; dd < 5; dd++) { var dt = L.ellipse(c, "FX_Daily" + wk + "_" + dd, 20, C.bur, CX(3 + wk) - 48 + dd * 24, 10, { ref: "Accent", parent: sn }); K.gate([dt], tw + dd * 0.05); L.appear(dt, tw + dd * 0.05, { from: 0.2 }); dots.push(dt); }
        var wn = L.text(c, "TXT_WeekN" + wk, "Week " + (wk + 1), 22, C.bur, CX(3 + wk), -60, { just: "C", parent: sn, font: L.F.semi, track: 0 }); K.gate([wn], tw); L.appear(wn, tw, { dy: 8 }); dots.push(wn);
    }
    var ns = K.pill(c, "NewStrategy", "New strategy", CX(5) + 86, -112, { size: 24, parent: sn }); K.gate(ns.all, T(4291)); K.pop(ns.all, T(4291));
    K.hideAll([sbg, wl, q4].concat(cells, q4t.all, dots, ns.all), D - 0.26, 0.18);
    L.K(L.pos(sn), [[D - 0.3, [960, 905]], [D - 0.04, [960, 960]]], "out");
    out.push(K.done(sc));
    return out.join(" || ");
})();
