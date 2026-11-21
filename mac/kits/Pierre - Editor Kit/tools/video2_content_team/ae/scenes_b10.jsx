// scenes_b10.jsx -- after-hook batch 10 (15:43-17:18): S32_EnergyCall (low-energy call -> pattern interrupt -> energy -> let's win),
// S32C_YourRole (kinetic words over the A-roll).
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/ui_kit.jsx"));
(function () {
    var L = V2, C = L.C, K = K2, out = [];

    // ===================================================== S32  15:43.8-16:52.2
    var sc = K.scene("S32_EnergyCall", L.mid(4906, 4950), K.fr((L.w(5262, 1) + L.w(5287)) / 2), "S32"), c = sc.c, T = sc.T, D = sc.d;
    var W = K.world(c), all = [];
    var box = { x: 330, y: 560, w: 480, h: 700, r: 34 }, hs = K.host(c, sc.cs, box, 0.04, 0.56, D - 0.6, D - 0.06);
    var kk = L.text(c, "TXT_Kicker", "Culture", 28, C.sec, 820, 150, { font: L.F.semi, track: 0, parent: W });
    var ti = L.text(c, "TXT_Title", "Motivate your team", 64, C.ink, 820, 230, { track: -40, parent: W });
    L.appear(kk, T(4960), { dy: 12 }); K.gate([ti], T(4966)); L.appear(ti, T(4966), { dy: 22 });
    var nb = K.pill(c, "Nobody", "Nobody else will", 1600, 285, { size: 24, fill: C.white, col: C.ink, ref: null, parent: W }); L.shadow(nb.bg, 4, 20, 20);
    K.gate(nb.all, T(4969)); K.pop(nb.all, T(4969)); K.hideAll(nb.all, T(4978), 0.15);
    // the call: 6 tiles, everybody low energy
    var GX = [960, 1280, 1600], GY = [430, 660], grid = L.camNull(c, "CALL_Grid", 960, 540); grid.parent = W; L.tr(grid, "ADBE Anchor Point").setValue([1280, 545]); L.pos(grid).setValue([1280, 545]);
    var tiles = [], tok = [], zz = [], brd = [];
    for (var i = 0; i < 6; i++) {
        var x = GX[i % 3], y = GY[Math.floor(i / 3)], tt = T(4982) + i * 0.06;
        var tb = L.rrect(c, "CARD_Tile" + i, 300, 210, 24, C.pill, x, y, { ref: "Pill", parent: grid }); L.shadow(tb, 6, 30, 25);
        var tk = L.token(c, "Member" + i, x, y - 4, 92, { parent: grid, active: true }); L.hold0(tk.on, 0); L.opa(tk.l).setValue(55);
        var bo = L.rrect(c, "FX_TileOn" + i, 312, 222, 28, null, x, y, { parent: grid, stroke: C.bur, sw: 8, strokeRef: "Accent", opa: 0 });
        var z = L.text(c, "TXT_Zz" + i, "Zz", 30, C.mut, x + 70, y - 50, { parent: grid, font: L.F.bold, track: 0 });
        K.gate([tb], tt); L.appear(tb, tt, { from: 0.8 }); L.K(L.opa(tk.l), [[tt - 0.01, 0], [tt + 0.1, 55]], "lin");
        K.gate([z], T(5025) + i * 0.08); L.appear(z, T(5025) + i * 0.08, { dy: 10 });
        L.pos(z).expression = "value + [0, Math.sin(time * 3 + " + i + ") * 5]";
        L.hide(z, T(5073), 0.12);
        // "laughing a little bit" -> everyone lights up and moves
        var tl = T(5080) + i * 0.07; L.K(L.opa(tk.l), [[tl, 55], [tl + 0.1, 100]], "lin"); L.K(L.opa(tk.on), [[tl, 0], [tl + 0.12, 100]], "lin");
        L.pos(tk.on).expression = "var t0 = " + tl.toFixed(3) + "; time < t0 ? value : value + [0, -Math.abs(Math.sin((time - t0) * 7 + " + i + ")) * 8]";
        tiles.push(tb); tok.push(tk); zz.push(z); brd.push(bo); all.push(tb, tk.l, tk.on, bo, z);
    }
    var low = L.text(c, "TXT_LowEnergy", "Super low energy", 30, C.sec, 960 - 150, 840, { parent: W, font: L.F.semi, track: 0 }); K.gate([low], T(4993)); L.appear(low, T(4993), { dy: 10 });
    // energy meter
    var mL = L.text(c, "TXT_Energy", "Energy", 26, C.sec, 810, 930, { parent: W, font: L.F.semi, track: 0 });
    var mT = K.bar(c, "FX_EnergyTrack", 820, 950, 921, C.line, W, 22), mF = K.bar(c, "FX_EnergyFill", 820, 950, 921, C.bur, W, 22);
    mF.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").expression = L.cref("Accent");
    K.gate([mL, mT, mF], T(4993)); L.appear(mL, T(4993), {}); L.appear(mT, T(4993), {}); L.appear(mF, T(4993), {});
    L.K(L.scl(mF), [[T(4993), [0, 100]], [T(4993) + 0.5, [12, 100]], [T(5003), [12, 100]], [T(5003) + 0.4, [22, 100]], [T(5005), [22, 100]], [T(5007), [12, 100]],
                    [T(5074), [12, 100]], [T(5074) + 0.4, [55, 100]], [T(5080), [55, 100]], [T(5080) + 0.5, [75, 100]], [T(5105), [75, 100]], [T(5105) + 0.5, [90, 100]], [T(5180), [90, 100]], [T(5180) + 0.4, [100, 100]]], "out");
    K.hideAll([low], T(5074), 0.15);
    // "I paused it, I called it out" -> pause; "pattern interrupt" -> the call jolts
    var pz = K.pill(c, "Paused", "\u2016  Paused", 1600, 285, { size: 24, parent: W }); K.gate(pz.all, T(5016)); K.pop(pz.all, T(5016)); K.hideAll(pz.all, T(5073) - 0.05, 0.1);
    var pi = K.pill(c, "Interrupt", "Pattern interrupt", 1600, 285, { size: 24, ref: "Accent", fill: C.bur, parent: W }); K.gate(pi.all, T(5073)); K.pop(pi.all, T(5073)); K.hideAll(pi.all, T(5094), 0.15);
    L.K(L.rot(grid), [[T(5073), 0], [T(5073) + 0.06, -1.5], [T(5073) + 0.14, 1.2], [T(5073) + 0.24, -0.6], [T(5073) + 0.36, 0]], "out");
    K.bump(grid, T(5073), 1.03);
    // re-cut 2026-10-15: "it's kind of like talking on stage ... call people out on your team" (the "Tim?" line is gone) -> tiles light up one by one
    L.K(L.opa(brd[0]), [[T(5147) - 0.01, 0], [T(5147) + 0.1, 100]], "lin"); K.bump(tiles[0], T(5147), 1.05);
    var ON = [4, 2, 3, 5, 1];
    for (var o = 0; o < ON.length; o++) { var to = T(5147) + (o + 1) * 0.3; L.K(L.opa(brd[ON[o]]), [[to - 0.01, 0], [to + 0.1, 100]], "lin"); K.bump(tiles[ON[o]], to, 1.05); }
    var stg = K.pill(c, "Stage", "Like on stage", 1600, 285, { size: 24, fill: C.white, col: C.ink, ref: null, parent: W }); L.shadow(stg.bg, 4, 20, 20);
    K.gate(stg.all, T(5143)); K.pop(stg.all, T(5143)); K.hideAll(stg.all, T(5160), 0.15);
    K.hideAll(all.concat([mL, mT, mF]), T(5184) - 0.2, 0.2);
    // "sales teams do an amazing job ... content teams don't" -> "this is what winning looks like: let's win"
    var sa = K.pill(c, "Sales", "Sales teams", 1080, 420, { size: 36, ref: "Accent", fill: C.bur, parent: W }), co = K.pill(c, "Content", "Content teams", 1480, 420, { size: 36, fill: C.white, col: C.sec, ref: null, parent: W });
    L.shadow(co.bg, 4, 20, 20); K.gate(sa.all, T(5184)); K.pop(sa.all, T(5184)); K.gate(co.all, T(5196)); K.pop(co.all, T(5196));
    var cx = K.strike(c, "ContentX", 1480 - co.w / 2 + 14, 1480 + co.w / 2 - 14, 420, T(5199), W);
    K.hideAll(sa.all.concat(co.all, [cx]), T(5213), 0.15);
    var lw = L.text(c, "TXT_LetsWin", "Let's win", 150, C.ink, 1290, 640, { just: "C", parent: W, track: -50 });
    K.gate([lw], T(5219)); L.appear(lw, T(5219), { from: 1.3, d: 0.25 }); K.bump(lw, T(5222), 1.06);
    var wl = L.text(c, "TXT_Winning", "What winning looks like", 34, C.sec, 1290, 470, { just: "C", parent: W, font: L.F.semi, track: 0 }); K.gate([wl], T(5215)); L.appear(wl, T(5215), { dy: 10 });
    L.K(L.pos(lw), [[T(5225), [1290, 640]], [T(5225) + 0.4, [1290, 330]]], "out"); L.K(L.scl(lw), [[T(5225), [100, 100]], [T(5225) + 0.4, [55, 55]]], "out");
    L.hide(wl, T(5225), 0.15);
    // "even if we're not winning ... the worst quarters ... set ourselves up to hit the numbers"
    var X0 = 860, X1 = 1760, YB = 900;
    var axx = L.path(c, "FX_ChartX", [[X0, YB], [X1, YB]], { stroke: C.line, sw: 4, parent: W }); L.K(axx.trimEnd, [[T(5226), 0], [T(5226) + 0.3, 100]], "out");
    var tgt = L.path(c, "FX_Target", [[X0, 560], [X1, 560]], { stroke: C.bur, sw: 4, strokeRef: "Accent", parent: W }); L.K(tgt.trimEnd, [[T(5249), 0], [T(5249) + 0.4, 100]], "out");
    var tgl = L.text(c, "TXT_Target", "The numbers", 24, C.bur, X1 - 80, 540, { just: "R", parent: W, font: L.F.semi, track: 0 }); K.gate([tgl], T(5249)); L.appear(tgl, T(5249), { dy: 8 });
    var dip = L.path(c, "FX_Dip", [[X0, 640], [X0 + 220, 700], [X0 + 420, 840]], { stroke: C.sec, sw: 7, parent: W }); L.K(dip.trimEnd, [[T(5229), 0], [T(5237, 1), 100]], "out");
    var wq = L.text(c, "TXT_Worst", "Worst quarter", 24, C.sec, X0 + 420, 880, { just: "C", parent: W, font: L.F.semi, track: 0 }); K.gate([wq], T(5235)); L.appear(wq, T(5235), { dy: 8 });
    var rise = L.path(c, "FX_Rise", [[X0 + 420, 840], [X0 + 640, 690], [X1 - 40, 560]], { stroke: C.bur, sw: 7, strokeRef: "Accent", parent: W }); L.K(rise.trimEnd, [[T(5254), 0], [T(5259, 1) + 0.2, 100]], "out");
    var hit = K.check(c, "Hit", X1 - 40, 560, 56, W); K.checkIn(hit, T(5260) + 0.2);
    K.hideAll([kk, ti, lw, axx, tgt, tgl, dip, wq, rise].concat(hit.all), D - 0.6, 0.2);
    out.push(K.done(sc));

    // ===================================================== S32C  it comes from you (user 2026-10-15: "improve this a lot")
    // stage scene: the host is the centre of the team. "energy" -> pulses ripple out; "bring everyone together" -> the team pulls in;
    // "your role ... energy ... culture ... nobody's going to do it for you" -> two bars only you fill; "looking to you to see the vibe"
    // -> sightlines from every member to you; "coming in ready / to win / to be the best / level up" -> a checklist lights the team up.
    sc = K.scene("S32C_YourRole", sc.end, K.fr(L.w(5399, 1) + 0.1), "S32C"); c = sc.c; T = sc.T; D = sc.d;
    var Wr = K.world(c), HX = 700, HY = 560, PR = [];
    var hb = { x: HX, y: HY, w: 330, h: 330, circle: true, zoom: 1.9 }, hsr = K.host(c, sc.cs, hb, 0.04, 0.56, D - 0.6, D - 0.06);
    // the team: scattered, then pulled in around you
    var NT = 6, team = [], far = [], near = [];
    for (var i = 0; i < NT; i++) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / NT + 0.3, rf = 470 + (i % 2) * 60;
        far.push([HX + Math.cos(a) * rf * (Math.cos(a) > 0 ? 0.72 : 1.05), HY + Math.sin(a) * rf * 0.82]); near.push([HX + Math.cos(a) * 285, HY + Math.sin(a) * 285]);
        var tk = L.token(c, "Member" + i, far[i][0], far[i][1], 92, { parent: Wr, active: true }); L.hold0(tk.on, 0);
        L.appear(tk.l, 0.2 + i * 0.06, { from: 0.4 }); team.push(tk);
    }
    var tTog = T(5310);
    for (var j = 0; j < NT; j++) { L.K(L.pos(team[j].l), [[tTog - 0.1, far[j]], [tTog + 0.7, near[j]]], "io"); L.K(L.pos(team[j].on), [[tTog - 0.1, far[j]], [tTog + 0.7, near[j]]], "io"); }
    // "a lot of energy": burgundy pulses from you (again on "build that energy")
    function pulses(t0, n) { for (var p = 0; p < n; p++) { var rg = L.ellipse(c, "FX_Pulse" + Math.round(t0 * 10) + "_" + p, 340, null, HX, HY, { stroke: C.bur, sw: 6, strokeRef: "Accent", parent: Wr }); var tp = t0 + p * 0.3;
        K.gate([rg], tp); L.K(L.scl(rg), [[tp, [100, 100]], [tp + 1.0, [190, 190]]], "out"); L.K(L.opa(rg), [[tp, 70], [tp + 1.0, 0]], "lin"); } }
    pulses(T(5306), 3); pulses(T(5330), 2);
    // right panel, beat 1: "this comes from you ... let's win"
    var PXr = 1240;
    var k1 = L.text(c, "TXT_ComesFrom", "Comes from you", 66, C.ink, PXr, 420, { parent: Wr, track: -40 }); var k1s = L.text(c, "TXT_ComesKick", "CULTURE", 20, C.bur, PXr + 4, 330, { parent: Wr, font: "Consolas", track: 300 });
    U.show([k1s], T(5289) - 0.1, { dx: -10 }); U.show([k1], T(5289), { dy: 22 });
    var lw = K.pill(c, "LetsWin", "Let's win", PXr + 120, 530, { size: 34, ref: "Accent", fill: C.bur, parent: Wr }); K.gate(lw.all, T(5315)); K.pop(lw.all, T(5315));
    for (var o = 0; o < NT; o++) L.K(L.opa(team[o].on), [[T(5315) + o * 0.05, 0], [T(5315) + o * 0.05 + 0.12, 100], [T(5323), 100], [T(5323) + 0.3, 0]], "lin");
    K.hideAll([k1, k1s].concat(lw.all), T(5323), 0.2);
    // beat 2: "your role to build that energy and build that culture ... nobody's going to do it for you"
    var k2s = L.text(c, "TXT_RoleKick", "YOUR ROLE", 20, C.bur, PXr + 4, 330, { parent: Wr, font: "Consolas", track: 300 }); U.show([k2s], T(5326), { dx: -10 });
    var BARS = [["Energy", 5330, 430], ["Culture", 5334, 560]], b2 = [k2s];
    for (var b = 0; b < 2; b++) {
        var tb = T(BARS[b][1]), yb = BARS[b][2];
        var lb = L.text(c, "TXT_Bar" + b, BARS[b][0], 44, C.ink, PXr, yb, { parent: Wr, track: -30 });
        var tr = K.bar(c, "FX_BarTrack" + b, 520, PXr, yb + 46, C.line, Wr, 22), fl = K.bar(c, "FX_BarFill" + b, 520, PXr, yb + 46, C.bur, Wr, 22);
        fl.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").expression = L.cref("Accent");
        U.show([lb, tr], tb - 0.15, { dx: -12 }); K.gate([fl], tb); L.appear(fl, tb, {}); L.K(L.scl(fl), [[tb, [0, 100]], [tb + 0.9, [100, 100]]], "out");
        b2.push(lb, tr, fl);
    }
    var nb = K.pill(c, "NobodyElse", "Nobody else will", PXr + 150, 720, { size: 30, fill: C.white, col: C.ink, ref: null, parent: Wr }); L.shadow(nb.bg, 4, 20, 20);
    K.gate(nb.all, T(5336)); K.pop(nb.all, T(5336)); b2 = b2.concat(nb.all);
    K.hideAll(b2, T(5343), 0.2);
    // beat 3: "the guys are waiting, looking to you to see the vibe"
    var sight = [];
    for (var s = 0; s < NT; s++) {
        var dx = HX - near[s][0], dy = HY - near[s][1], dl = Math.sqrt(dx * dx + dy * dy), ux = dx / dl, uy = dy / dl;
        var sl = L.path(c, "FX_Sight" + s, [[near[s][0] + ux * 58, near[s][1] + uy * 58], [HX - ux * 182, HY - uy * 182]], { stroke: C.mut, sw: 3, parent: Wr });
        try { var dsh = sl.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Dashes");
            dsh.addProperty("ADBE Vector Stroke Dash 1").setValue(6); dsh.addProperty("ADBE Vector Stroke Gap 1").setValue(10); } catch (e) {}
        var ts = T(5358) + s * 0.07; K.gate([sl], ts); L.appear(sl, ts, {}); L.K(sl.trimEnd, [[ts, 0], [ts + 0.45, 100]], "out"); sight.push(sl);
    }
    var k3s = L.text(c, "TXT_LookKick", "THEY LOOK TO YOU", 20, C.bur, PXr + 4, 330, { parent: Wr, font: "Consolas", track: 300 }); U.show([k3s], T(5358), { dx: -10 });
    var vb = L.text(c, "TXT_Vibe", "The vibe", 96, C.ink, PXr, 470, { parent: Wr, track: -50 }); U.show([vb], T(5364), { dy: 26 });
    var vr = L.ellipse(c, "FX_VibeRing", 352, null, HX, HY, { stroke: C.bur, sw: 8, strokeRef: "Accent", parent: Wr }); K.gate([vr], T(5364)); L.appear(vr, T(5364), { from: 1.12 });
    K.hideAll(sight.concat([k3s, vb, vr]), T(5370), 0.2);
    // beat 4: "we're coming in ready, to win, to be the best ... level up" -> a checklist; every tick lights up more of the team
    var k4s = L.text(c, "TXT_ComingKick", "COMING IN", 20, C.bur, PXr + 4, 330, { parent: Wr, font: "Consolas", track: 300 }); U.show([k4s], T(5377), { dx: -10 });
    var CL = [["Ready", 5379], ["To win", 5384], ["To be the best", 5391], ["Level up", 5397]], LIT = [[0, 1], [2, 3], [4], [5]];
    for (var q = 0; q < 4; q++) {
        var tq = T(CL[q][1]), yq = 420 + q * 100;
        var ck = K.check(c, "Coming" + q, PXr + 24, yq - 16, 52, Wr); K.checkIn(ck, tq);
        var ct = L.text(c, "TXT_Coming" + q, CL[q][0], 52, C.ink, PXr + 76, yq, { parent: Wr, track: -40 }); U.show([ct], tq, { dx: -16 });
        for (var lt = 0; lt < LIT[q].length; lt++) { var m = team[LIT[q][lt]]; L.K(L.opa(m.on), [[tq + 0.1, 0], [tq + 0.25, 100]], "lin"); K.bump(m.l, tq + 0.1, 1.12); K.bump(m.on, tq + 0.1, 1.12); }
    }
    K.bump(hsr[0], T(5399), 1.04);
    K.top([hsr[0], hsr[1]]);
    out.push(K.done(sc));
    return out.join(" || ");
})();
