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
        var wire = L.path(c, "FX_BarWire" + b, [[HX + 170, HY - 40 + b * 80], [PXr - 24, yb + 46]], { stroke: C.bur, sw: 3, strokeRef: "Accent", parent: Wr });
        L.K(wire.trimEnd, [[tb - 0.1, 0], [tb + 0.3, 100]], "out");
        b2.push(lb, tr, fl, wire);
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
