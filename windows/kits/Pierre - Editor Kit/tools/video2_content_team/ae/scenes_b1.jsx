// scenes_b1.jsx -- after-hook batch 1 (1:37-3:54): S08_DiagnoseMap, S10_AlertFeed, S11_MoveToThriving, S12_HonestToggle.
// Times = actual Premiere timeline via WT (word index -> [start, end]); comp time 0 = scene start CS.
// Host scenes start on the exact full A-roll frame (AROLL_MASTER) and shrink -- never from a blank screen (user rule).
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/v2_lib.jsx"));
(function () {
    var L = V2, C = L.C, out = [], FACE = [915, 430];
    function team(c, name, cx, cy, size, parent) {   // 5 tokens in a tight cluster (the team)
        var off = [[-1, -0.55], [0, -0.7], [1, -0.55], [-0.5, 0.45], [0.5, 0.45]], g = [];
        for (var i = 0; i < off.length; i++) g.push(L.token(c, name + i, cx + off[i][0] * size * 0.9, cy + off[i][1] * size * 0.9, size, { parent: parent, active: true }));
        return g;
    }

    // ===================================================== S08  1:37.40-2:16.30  step 1 + Herding Tigers map
    var CS = L.mid(525, 526), END = L.mid(977, 768), c = L.comp("S08_DiagnoseMap", END - CS); L.ctrl(c, "S08");
    function T(i, e) { return L.w(i, e) - CS; }
    var D = END - CS;
    L.stage(c);
    var box = { x: 430, y: 560, w: 600, h: 720, r: 36 };
    var host = L.host(c, CS, box, FACE, 0.04, 0.56, D - 0.6, D - 0.06);
    var bd = L.border(c, box, 0.42, 10); L.hide(bd, D - 0.62, 0.1);
    var hd = L.stepHeader(c, 1, "Diagnose your team", 860, 300, T(529));
    L.appear(hd[0], T(526), { dy: 16 }); L.appear(hd[1], T(529), { dy: 24 }); L.K(L.scl(hd[2]), [[T(529) + 0.1, [0, 100]], [T(529) + 0.5, [100, 100]]], "out");
    // pulse check: the team with an empty mood bubble each ("how are people feeling?")
    var pulse = [];
    for (var i = 0; i < 5; i++) {
        var tx = 900 + i * 150, tk = L.token(c, "Pulse" + i, tx, 640, 104);
        L.appear(tk.l, T(550) + i * 0.08, { dy: 30, from: 0.7 });
        var bub = L.rrect(c, "CARD_Mood" + i, 64, 46, 23, C.white, tx + 48, 572, {}); L.shadow(bub, 2, 10, 25);
        var q = L.text(c, "TXT_Mood" + i, "?", 30, C.bur, tx + 48, 583, { just: "C" });
        L.appear(bub, T(553) + i * 0.07, { from: 0.4 }); L.appear(q, T(553) + i * 0.07 + 0.04, { from: 0.4 });
        pulse.push(tk.l, bub, q);
    }
    var envK = L.text(c, "TXT_EnvQ", "Environment", 34, C.sec, 900, 780, { font: L.F.semi, track: 0 });
    var envBar = L.rrect(c, "FX_EnvBar", 690, 12, 6, C.line, 1245, 815, {}); var envFill = L.rrect(c, "FX_EnvFill", 690, 12, 6, C.mut, 1245, 815, {});
    L.tr(envFill, "ADBE Anchor Point").setValue([-345, 0]); L.pos(envFill).setValue([900, 815]);
    L.appear(envK, T(554), { dy: 12 }); L.appear(envBar, T(556), {}); L.K(L.scl(envFill), [[T(556), [0, 100]], [T(557, 1), [55, 100]]], "out"); L.appear(envFill, T(556), {});
    pulse.push(envK, envBar, envFill);
    var tOut = T(883);   // "this image" -> pulse leaves, map draws
    for (var p = 0; p < hd.length; p++) L.hide(hd[p], tOut, 0.12);
    for (var q2 = 0; q2 < pulse.length; q2++) { L.hide(pulse[q2], tOut + q2 * 0.01, 0.12); }
    // the map (Herding Tigers): x = challenge (easy -> hard), y = stability (always changing -> clear expectations)
    var MX0 = 920, MX1 = 1780, MY0 = 930, MY1 = 170, MCX = (MX0 + MX1) / 2, MCY = (MY0 + MY1) / 2;
    var kick = L.text(c, "TXT_Kicker", "Herding Tigers", 30, C.kick, MX0, 120, { font: L.F.semi, track: 60, caps: true });
    var kh = L.rrect(c, "FX_KickerHair", 160, 4, 2, C.bur, MX0 + 80, 138, { ref: "Accent" }); L.appear(kick, T(886), { dy: 12 }); L.appear(kh, T(887), {});
    var ax = L.path(c, "FX_AxisChallenge", [[MX0, MY0], [MX1, MY0]], { stroke: C.ink, sw: 4 }); L.K(ax.trimEnd, [[T(906), 0], [T(909, 1), 100]], "out");
    var ay = L.path(c, "FX_AxisStability", [[MX0, MY0], [MX0, MY1]], { stroke: C.ink, sw: 4 }); L.K(ay.trimEnd, [[T(924), 0], [T(927, 1), 100]], "out");
    var ah1 = L.path(c, "FX_ArrowX", [[MX1 - 18, MY0 - 12], [MX1, MY0], [MX1 - 18, MY0 + 12]], { stroke: C.ink, sw: 4, trim: false }); L.appear(ah1, T(909), {});
    var ah2 = L.path(c, "FX_ArrowY", [[MX0 - 12, MY1 + 18], [MX0, MY1], [MX0 + 12, MY1 + 18]], { stroke: C.ink, sw: 4, trim: false }); L.appear(ah2, T(927), {});
    var dv = L.path(c, "FX_MidX", [[MCX, MY0 - 10], [MCX, MY1 + 10]], { stroke: C.line, sw: 3 }); L.K(dv.trimEnd, [[T(926), 0], [T(927, 1) + 0.3, 100]], "out");
    var dh = L.path(c, "FX_MidY", [[MX0 + 10, MCY], [MX1 - 10, MCY]], { stroke: C.line, sw: 3 }); L.K(dh.trimEnd, [[T(926), 0], [T(927, 1) + 0.3, 100]], "out");
    var lCh = L.text(c, "TXT_AxisChallenge", "Challenge", 30, C.ink, MCX, MY0 + 56, { just: "C", font: L.F.semi });
    var lE = L.text(c, "TXT_Easy", "Easy", 28, C.sec, MX0 + 12, MY0 + 56, { font: L.F.med }), lH = L.text(c, "TXT_Hard", "Hard", 28, C.sec, MX1 - 70, MY0 + 56, { font: L.F.med });
    L.appear(lCh, T(907), { dy: 10 }); L.appear(lE, T(906), { dy: 10 }); L.appear(lH, T(908), { dy: 10 });
    var lSt = L.text(c, "TXT_AxisStability", "Stability", 30, C.ink, MX0 - 40, MCY + 10, { just: "C", font: L.F.semi }); L.rot(lSt).setValue(-90);
    var lA = L.text(c, "TXT_Changing", "Always changing", 26, C.sec, MX0 - 40, MY0 - 20, { font: L.F.med, just: "C" }); L.rot(lA).setValue(-90); L.pos(lA).setValue([MX0 - 40, MY0 - 110]);
    var lC = L.text(c, "TXT_Clear", "Clear expectations", 26, C.sec, MX0 - 40, MY1 + 130, { font: L.F.med, just: "C" }); L.rot(lC).setValue(-90);
    L.appear(lSt, T(925), {}); L.appear(lA, T(924), {}); L.appear(lC, T(926), {});
    // pulses on "easy or hard" / "clear expectations" / "always changing"
    L.K(L.scl(lE), [[T(920), [100, 100]], [T(920) + 0.12, [118, 118]], [T(920) + 0.4, [100, 100]]], "out");
    L.K(L.scl(lH), [[T(922), [100, 100]], [T(922) + 0.12, [118, 118]], [T(922) + 0.4, [100, 100]]], "out");
    L.K(L.scl(lC), [[T(941), [100, 100]], [T(941) + 0.12, [118, 118]], [T(941) + 0.4, [100, 100]]], "out");
    L.K(L.scl(lA), [[T(946), [100, 100]], [T(946) + 0.12, [118, 118]], [T(946) + 0.4, [100, 100]]], "out");
    var cred = L.text(c, "TXT_Credit", "Model: Herding Tigers", 22, C.mut, MX1, 1040, { just: "R", font: L.F.med, track: 0 }); L.appear(cred, T(887), {});
    // ANGRY quadrant (high challenge, low stability = bottom right) + the team lands there
    var qA = L.rrect(c, "CARD_QuadAngry", (MX1 - MCX) - 24, (MY0 - MCY) - 24, 22, C.bur, (MCX + MX1) / 2, (MCY + MY0) / 2, { ref: "Accent" }); L.hold0(qA, 0);
    L.K(L.opa(qA), [[T(972) - 0.01, 0], [T(972) + 0.2, 14]], "out");
    var lAng = L.text(c, "TXT_Angry", "Angry", 64, C.bur, (MCX + MX1) / 2, (MCY + MY0) / 2 + 120, { just: "C", track: -40 }); L.appear(lAng, T(972), { dy: 20, from: 0.8 });
    var grp = L.camNull(c, "TEAM_Cluster", MCX, MCY);
    var tm = team(c, "Team", 0, 0, 74, grp);
    for (var k = 0; k < tm.length; k++) { L.appear(tm[k].l, T(956) + k * 0.06, { from: 0.3 }); L.hold0(tm[k].on, 0); L.K(L.opa(tm[k].on), [[T(972), 0], [T(972) + 0.1, 100]], "lin"); }
    L.K(L.pos(grp), [[T(971), [MCX, MCY]], [T(972) + 0.45, [(MCX + MX1) / 2, (MCY + MY0) / 2 - 20]]], "out");
    L.K(L.scl(lH), [[T(974), [100, 100]], [T(974) + 0.12, [122, 122]], [T(975, 1), [100, 100]]], "out");
    L.K(L.scl(lA), [[T(976), [100, 100]], [T(976) + 0.12, [122, 122]], [T(977, 1), [100, 100]]], "out");
    // everything but the host leaves while the host grows back to full frame (seamless cut back to the A-roll)
    var leave = [kick, kh, ax, ay, ah1, ah2, dv, dh, lCh, lE, lH, lSt, lA, lC, cred, qA, lAng];
    for (var z = 0; z < leave.length; z++) L.hide(leave[z], D - 0.6, 0.2);
    for (var z2 = 0; z2 < tm.length; z2++) { L.hide(tm[z2].l, D - 0.6, 0.2); L.hide(tm[z2].on, D - 0.6, 0.2); }
    out.push(L.finish(c));

    // ===================================================== S10  2:16.30-2:39.40  alert feed + stability gauge (over the A-roll)
    CS = L.mid(977, 768); END = L.mid(1049, 1081); c = L.comp("S10_AlertFeed", END - CS); L.ctrl(c, "S10"); D = END - CS;
    var PX = 1560, items = [["Typo in the video", "Long form", 808], ["Small issue on a post", "Short form", 812], ["Something got missed", "Edit", 818], ["Deadline missed", "Script", 823]];
    var feed = L.camNull(c, "FEED_Stack", PX, 300), cards = [];
    for (var n = 0; n < items.length; n++) {
        var t0 = T(items[n][2]), card = L.camNull(c, "ALERT_" + (n + 1), 0, 0); card.parent = feed; L.pos(card).setValue([0, 0]);
        var cb = L.rrect(c, "CARD_Alert" + (n + 1), 560, 104, 22, C.white, 0, 0, { parent: card }); L.shadow(cb, 6, 30, 30);
        var ic = L.ellipse(c, "FX_AlertIcon" + (n + 1), 54, C.bur, -222, 0, { ref: "Accent", parent: card });
        var ex = L.text(c, "TXT_AlertIcon" + (n + 1), "!", 34, C.white, -222, 12, { just: "C", parent: card });
        var t1 = L.text(c, "TXT_Alert" + (n + 1), items[n][0], 30, C.ink, -178, -4, { parent: card, track: -20 });
        var t2 = L.text(c, "TXT_AlertSub" + (n + 1), items[n][1] + " · now", 22, C.sec, -178, 30, { parent: card, font: L.F.med, track: 0 });
        var parts = [cb, ic, ex, t1, t2];
        for (var pp = 0; pp < parts.length; pp++) L.appear(parts[pp], t0, {});
        L.K(L.pos(card), [[t0, [0, -60]], [t0 + 0.3, [0, 0]]], "out");
        for (var older = 0; older < n; older++) {   // older cards push down
            var oc = cards[older], cur = L.pos(oc).valueAtTime(t0, false);
            L.K(L.pos(oc), [[t0, cur], [t0 + 0.3, [0, cur[1] + 124]]], "out");
        }
        cards.push(card);
    }
    var badge = L.rrect(c, "CARD_Count", 230, 54, 27, C.pill, PX - 165, 190, { ref: "Pill" }); var bt = L.text(c, "TXT_Count", "Content team", 24, C.white, PX - 255, 199, { font: L.F.semi, track: 0 });
    var bn = L.ellipse(c, "FX_CountDot", 40, C.bur, PX - 35, 190, { ref: "Accent" }); var bnum = L.text(c, "TXT_CountNum", "4", 24, C.white, PX - 35, 199, { just: "C" });
    bnum.property("Source Text").expression = "var n = 0, t = [" + [T(808), T(812), T(818), T(823)].join(",") + "]; for (var i = 0; i < t.length; i++) if (time >= t[i]) n++; String(Math.max(n, 1));";
    var bl = [badge, bt, bn, bnum]; for (var b2 = 0; b2 < bl.length; b2++) L.appear(bl[b2], T(808) - 0.2, { dy: -12 });
    // founder: silent most of the time, then bursts in on the problem
    var fd = L.token(c, "Founder", PX - 240, 860, 110, { active: true }); var fl = L.text(c, "TXT_Founder", "Founder", 26, C.white, PX - 240, 948, { just: "C", font: L.F.semi, shadow: true });
    L.appear(fd.l, T(1007), { dy: 30 }); L.appear(fl, T(1007) + 0.06, { dy: 10 }); L.hold0(fd.on, 0);
    var sil = L.rrect(c, "CARD_Silent", 110, 60, 30, C.white, PX - 110, 800, {}); var dots = L.text(c, "TXT_Silent", "...", 34, C.mut, PX - 110, 806, { just: "C" });
    L.appear(sil, T(1015), { from: 0.4 }); L.appear(dots, T(1015) + 0.04, { from: 0.4 }); L.hide(sil, T(1027) - 0.1); L.hide(dots, T(1027) - 0.1);
    L.K(L.opa(fd.on), [[T(1039), 0], [T(1039) + 0.08, 100]], "lin");
    for (var r2 = 0; r2 < 3; r2++) {   // full-energy bursts
        var ring = L.ellipse(c, "FX_Burst" + r2, 120, null, PX - 240, 860, { stroke: C.bur, sw: 6, strokeRef: "Accent" }); var tb = T(1040) + r2 * 0.35;
        L.K(L.opa(ring), [[tb - 0.01, 0], [tb, 100], [tb + 0.5, 0]], "lin"); L.K(L.scl(ring), [[tb, [80, 80]], [tb + 0.5, [210, 210]]], "out");
    }
    L.K(L.scl(fd.l), [[T(1043), [79, 79]], [T(1043) + 0.1, [92, 92]], [T(1044, 1), [79, 79]]], "out"); L.K(L.scl(fd.on), [[T(1043), [79, 79]], [T(1043) + 0.1, [92, 92]], [T(1044, 1), [79, 79]]], "out");
    // stability gauge: needle drops on "creates low stability"
    var gx = PX + 120, gy = 900;
    var arc = L.path(c, "FX_GaugeArc", [[gx - 110, gy], [gx, gy - 110], [gx + 110, gy]], { stroke: C.line, sw: 14, inT: [[0, 0], [-61, 0], [0, -61]], outT: [[0, -61], [61, 0], [0, 0]] }); L.K(arc.trimEnd, [[T(1045), 0], [T(1045) + 0.3, 100]], "out");
    var arcLow = L.path(c, "FX_GaugeLow", [[gx - 110, gy], [gx - 78, gy - 78]], { stroke: C.bur, sw: 14, strokeRef: "Accent", inT: [[0, 0], [-18, 18]], outT: [[0, -40], [0, 0]] }); L.K(arcLow.trimEnd, [[T(1049) - 0.1, 0], [T(1049) + 0.2, 100]], "out");
    var needle = L.rrect(c, "FX_Needle", 8, 100, 4, C.ink, gx, gy - 50, {}); L.tr(needle, "ADBE Anchor Point").setValue([0, 50]); L.pos(needle).setValue([gx, gy]);
    L.appear(needle, T(1045) + 0.1, {}); L.K(L.rot(needle), [[T(1045) + 0.1, 40], [T(1047), 40], [T(1049) + 0.2, -62]], "out");
    var gl = L.text(c, "TXT_Gauge", "Stability", 26, C.white, gx, gy + 44, { just: "C", font: L.F.semi, shadow: true }); L.appear(gl, T(1045), {});
    // everything leaves together at the end
    var allL = []; for (var a = 1; a <= c.numLayers; a++) { var ly = c.layer(a); if (ly.name.indexOf("CTRL_") !== 0 && !(ly.nullLayer)) allL.push(ly); }
    for (var a2 = 0; a2 < allL.length; a2++) if (L.opa(allL[a2]).numKeys) L.hide(allL[a2], D - 0.3, 0.2);
    out.push(L.finish(c));

    // ===================================================== S11  2:39.40-3:30.10  angry -> thriving, then systemize vs challenge
    CS = L.mid(1049, 1081); END = Math.round((L.w(1298, 1) + 0.1) * 25) / 25; c = L.comp("S11_MoveToThriving", END - CS); L.ctrl(c, "S11"); D = END - CS;
    L.stage(c);
    var cbox = { x: 250, y: 860, w: 300, h: 300, circle: true, zoom: 2.0 };
    var h2 = L.host(c, CS, cbox, [915, 360], 0.04, 0.56, D - 0.6, D - 0.06, "HOST_Circle");
    var ring2 = L.ellipse(c, "FX_HostRing", 300, null, cbox.x, cbox.y, { stroke: C.white, sw: 8 }); L.hide(ring2, D - 0.62, 0.1);
    var M2 = L.camNull(c, "MAP", 0, 0);
    var X0 = 600, X1 = 1760, Y0 = 940, Y1 = 150, CX2 = (X0 + X1) / 2, CY2 = (Y0 + Y1) / 2, mapL = [];
    mapL.push(L.path(c, "FX_AxisX", [[X0, Y0], [X1, Y0]], { stroke: C.ink, sw: 4, trim: false, parent: M2 }), L.path(c, "FX_AxisY", [[X0, Y0], [X0, Y1]], { stroke: C.ink, sw: 4, trim: false, parent: M2 }));
    mapL.push(L.path(c, "FX_MidX", [[CX2, Y0 - 10], [CX2, Y1 + 10]], { stroke: C.line, sw: 3, trim: false, parent: M2 }), L.path(c, "FX_MidY", [[X0 + 10, CY2], [X1 - 10, CY2]], { stroke: C.line, sw: 3, trim: false, parent: M2 }));
    mapL.push(L.text(c, "TXT_Challenge", "Challenge", 30, C.ink, CX2, Y0 + 56, { just: "C", font: L.F.semi, parent: M2 }));
    var st2 = L.text(c, "TXT_Stability", "Stability", 30, C.ink, X0 - 40, CY2 + 10, { just: "C", font: L.F.semi, parent: M2 }); L.rot(st2).setValue(-90); mapL.push(st2);
    var qAng = L.rrect(c, "CARD_QuadAngry", (X1 - CX2) - 24, (Y0 - CY2) - 24, 22, C.bur, (CX2 + X1) / 2, (CY2 + Y0) / 2, { ref: "Accent", parent: M2, opa: 14 });
    var tAng = L.text(c, "TXT_Angry", "Angry", 64, C.bur, (CX2 + X1) / 2, (CY2 + Y0) / 2 + 120, { just: "C", track: -40, parent: M2 });
    var qThr = L.rrect(c, "CARD_QuadThriving", (X1 - CX2) - 24, (CY2 - Y1) - 24, 22, C.bur, (CX2 + X1) / 2, (Y1 + CY2) / 2, { ref: "Accent", parent: M2 }); L.hold0(qThr, 0);
    var tThr = L.text(c, "TXT_Thriving", "Thriving", 64, C.bur, (CX2 + X1) / 2, (Y1 + CY2) / 2 - 90, { just: "C", track: -40, parent: M2 }); L.hold0(tThr, 0);
    for (var m2 = 0; m2 < mapL.length; m2++) L.appear(mapL[m2], 0.3, {}); L.appear(qAng, 0.3, { opa: 14 }); L.appear(tAng, 0.3, {});
    var g2 = L.camNull(c, "TEAM_Cluster", (CX2 + X1) / 2, (CY2 + Y0) / 2 - 20); g2.parent = M2;
    var tm2 = team(c, "Team", 0, 0, 74, g2); for (var k2 = 0; k2 < tm2.length; k2++) { L.appear(tm2[k2].l, 0.3, {}); L.appear(tm2[k2].on, 0.3, {}); }
    L.appear(tThr, T(1101), { dy: -20 }); L.K(L.opa(qThr), [[T(1101), 0], [T(1102, 1), 14]], "out");
    var arw = L.path(c, "FX_MoveArrow", [[(CX2 + X1) / 2, CY2 + 60], [(CX2 + X1) / 2, CY2 - 90]], { stroke: C.bur, sw: 8, strokeRef: "Accent", parent: M2 }); L.K(arw.trimEnd, [[T(1099), 0], [T(1102), 100]], "out");
    L.K(L.pos(g2), [[T(1111), [(CX2 + X1) / 2, (CY2 + Y0) / 2 - 20]], [T(1113, 1) + 0.2, [(CX2 + X1) / 2, (Y1 + CY2) / 2 + 30]]], "out");
    L.K(L.opa(qAng), [[T(1112), 14], [T(1113, 1), 0]], "out"); L.hide(arw, T(1113, 1), 0.2);
    // "challenge on the right things" -> the map slides away left, split board arrives
    var tSplit = T(1146);
    L.K(L.pos(M2), [[tSplit - 0.3, [0, 0]], [tSplit + 0.2, [-1900, 0]]], "out");
    var colL = L.camNull(c, "COL_Systemize", 820, 520), colR = L.camNull(c, "COL_Challenge", 1460, 520);
    var hdL = L.text(c, "TXT_Systemize", "Systemize", 60, C.ink, 0, -300, { just: "C", parent: colL, track: -40 }); L.appear(hdL, T(1148), { dy: 20 });
    var subL = L.text(c, "TXT_SystemizeSub", "Repeated process", 28, C.sec, 0, -250, { just: "C", parent: colL, font: L.F.med }); L.appear(subL, T(1163), { dy: 10 });
    var belt = L.rrect(c, "FX_Belt", 420, 300, 150, null, 0, 20, { stroke: C.line, sw: 6, parent: colL }); L.appear(belt, T(1155), {});
    for (var bc = 0; bc < 4; bc++) {   // task chips looping steadily on the belt (stable, no drama)
        var chip = L.rrect(c, "CARD_Task" + bc, 120, 56, 14, C.pill, 0, 0, { ref: "Pill", parent: colL });
        var ln2 = L.rrect(c, "FX_TaskLine" + bc, 60, 8, 4, C.white, 0, 0, { parent: colL }); ln2.parent = chip; L.pos(ln2).setValue([0, 0]);
        chip.property("ADBE Transform Group").property("ADBE Position").expression = "var u = (time * 0.18 + " + (bc * 0.25) + ") % 1; var a = u * 2 * Math.PI; [Math.cos(a) * 180, 20 + Math.sin(a) * 120];";
        L.appear(chip, T(1163) + bc * 0.1, {}); L.appear(ln2, T(1163) + bc * 0.1, {});
    }
    var stb = L.rrect(c, "CARD_Stable", 180, 56, 28, C.white, 0, 250, { parent: colL }); var stbt = L.text(c, "TXT_Stable", "Stable", 28, C.ink, 0, 260, { just: "C", parent: colL, font: L.F.semi });
    L.appear(stb, T(1186), { from: 0.5 }); L.appear(stbt, T(1186) + 0.04, { from: 0.5 });
    var hdR = L.text(c, "TXT_Challenge2", "Challenge", 60, C.bur, 0, -300, { just: "C", parent: colR, track: -40 }); L.appear(hdR, T(1207), { dy: 20 });
    var subR = L.text(c, "TXT_ChallengeSub", "A new format", 28, C.sec, 0, -250, { just: "C", parent: colR, font: L.F.med }); L.appear(subR, T(1231), { dy: 10 });
    var nf = L.rrect(c, "CARD_NewFormat", 300, 190, 22, C.white, 0, 10, { parent: colR }); L.shadow(nf, 6, 30, 25); L.appear(nf, T(1222), { from: 0.6 });
    var play = L.path(c, "FX_Play", [[-18, -24], [26, 0], [-18, 24]], { closed: true, fill: C.bur, trim: false, parent: colR }); L.pos(play).setValue([0, 10]); L.appear(play, T(1222) + 0.08, { from: 0.4 });
    var around = [["Script", -230, -40, 1241], ["Edit", 230, -40, 1245], ["Strategy", -200, 210, 1249], ["Thumbnail", 0, 250, 1251], ["Upload", 200, 210, 1251]];
    for (var ar = 0; ar < around.length; ar++) {
        var tkr = L.token(c, "Around" + ar, around[ar][1], around[ar][2], 84, { parent: colR }); L.appear(tkr.l, T(around[ar][3]) + (ar > 2 ? (ar - 2) * 0.07 : 0), { from: 0.4 });
        var lbr = L.text(c, "TXT_Around" + ar, around[ar][0], 22, C.sec, around[ar][1], around[ar][2] + 66, { just: "C", parent: colR, font: L.F.semi, track: 0 }); L.appear(lbr, T(around[ar][3]) + 0.1, {});
    }
    var daily = L.rrect(c, "CARD_Daily", 130, 48, 24, C.pill, 190, -120, { ref: "Pill", parent: colR }); var dt = L.text(c, "TXT_Daily", "Daily", 24, C.white, 190, -111, { just: "C", parent: colR, font: L.F.semi });
    L.appear(daily, T(1271), { from: 0.5 }); L.appear(dt, T(1271) + 0.04, { from: 0.5 });
    var good = L.rrect(c, "FX_GoodBorder", 318, 208, 30, null, 0, 10, { stroke: C.bur, sw: 8, strokeRef: "Accent", parent: colR }); L.appear(good, T(1273), { from: 1.12 });
    var colsAll = [hdL, subL, belt, stb, stbt, hdR, subR, nf, play, daily, dt, good];
    for (var ca = 0; ca < colsAll.length; ca++) L.hide(colsAll[ca], D - 0.6, 0.2);
    for (var cl = 1; cl <= c.numLayers; cl++) { var lyc = c.layer(cl); if ((lyc.name.indexOf("CARD_Task") === 0 || lyc.name.indexOf("FX_TaskLine") === 0 || lyc.name.indexOf("TOKEN_Around") === 0 || lyc.name.indexOf("TXT_Around") === 0)) L.hide(lyc, D - 0.6, 0.2); }
    out.push(L.finish(c));

    // ===================================================== S12  3:39.10-3:53.60  the honest question: a toggle (over the A-roll)
    CS = L.mid(1349, 1350); END = L.mid(1397, 1411); c = L.comp("S12_HonestToggle", END - CS); L.ctrl(c, "S12"); D = END - CS;
    var TY = 930, TW = 900;
    var q3 = L.text(c, "TXT_Question", "Where does the challenge come from", 34, C.white, 960, TY - 86, { just: "C", font: L.F.semi, track: -10, shadow: true }); L.appear(q3, T(1362), { dy: 14 });
    var trk = L.rrect(c, "CARD_Toggle", TW, 96, 48, C.pill, 960, TY, { ref: "Pill", opa: 0 }); L.appear(trk, T(1362), { opa: 92, from: 0.85 });
    var knob = L.rrect(c, "CARD_Knob", TW / 2 - 12, 80, 40, C.white, 960 - TW / 4, TY, {}); L.appear(knob, T(1364), {});
    var oL = L.text(c, "TXT_OptA", "New formats", 32, C.ink, 960 - TW / 4, TY + 11, { just: "C", font: L.F.semi }), oR = L.text(c, "TXT_OptB", "Me being disorganized", 32, C.white, 960 + TW / 4, TY + 11, { just: "C", font: L.F.semi });
    L.appear(oL, T(1367), {}); L.appear(oR, T(1373), {});
    L.K(L.pos(knob), [[T(1376), [960 - TW / 4, TY]], [T(1380) + 0.1, [960 + TW / 4, TY]]], "out");
    var kOn = L.rrect(c, "CARD_KnobActive", TW / 2 - 12, 80, 40, C.bur, 960 + TW / 4, TY, { ref: "Accent" }); L.hold0(kOn, 0); L.K(L.opa(kOn), [[T(1380), 0], [T(1380) + 0.12, 100]], "lin");
    // text colours follow the knob: A goes white once the knob leaves, B stays white (on burgundy)
    var oLw = L.text(c, "TXT_OptA_White", "New formats", 32, C.white, 960 - TW / 4, TY + 11, { just: "C", font: L.F.semi }); L.hold0(oLw, 0);
    L.K(L.opa(oLw), [[T(1380), 0], [T(1380) + 0.1, 100]], "lin"); L.hide(oL, T(1380), 0.1);
    oR.moveToBeginning(); oL.moveToBeginning(); oLw.moveToBeginning();
    var tq = [q3, trk, knob, kOn, oLw, oR]; for (var tq2 = 0; tq2 < tq.length; tq2++) L.hide(tq[tq2], D - 0.35, 0.2);
    out.push(L.finish(c));
    return out.join(" || ");
})();
