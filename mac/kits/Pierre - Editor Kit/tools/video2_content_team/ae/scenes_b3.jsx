// scenes_b3.jsx -- after-hook batch 3 (5:11-6:17): S17_Waterfall (nested reach circles) -> zoom-through -> S18_CheckCascade.
// Times = actual Premiere timeline via WT (word index -> [start, end]); comp time 0 = scene start CS.
// S17 starts on the exact full A-roll frame (AROLL_MASTER) and shrinks into the facecam circle; S18 continues with the
// same facecam circle (no blank start) and grows back to the full frame at its end.
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/v2_lib.jsx"));
(function () {
    var L = V2, C = L.C, out = [], CS, END, D, c;
    var FACEC = [915, 360], CBOX = { x: 240, y: 235, w: 300, h: 300, circle: true, zoom: 2.0 };
    function T(i, e) { return L.w(i, e) - CS; }
    function fr(t) { return Math.round(t * 25) / 25; }
    function bump(l, t, amt) { var s = L.scl(l).valueAtTime(Math.max(0, t), false); L.K(L.scl(l), [[t, s], [t + 0.12, [s[0] * amt, s[1] * amt]], [t + 0.42, s]], "out"); }
    function dots(c, name, pts, d, col, parent) {   // many small dots in ONE shape layer (people)
        var l = c.layers.addShape(); l.name = name; l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        for (var i = 0; i < pts.length; i++) {
            var gc = l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group");
            var e = gc.addProperty("ADBE Vector Shape - Ellipse"); e.property("ADBE Vector Ellipse Size").setValue([d, d]); e.property("ADBE Vector Ellipse Position").setValue(pts[i]);
        }
        var gf = l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
        gf.property("ADBE Vector Fill Color").setValue(col);
        if (parent) l.parent = parent;
        L.pos(l).setValue([0, 0]); L.tr(l, "ADBE Anchor Point").setValue([0, 0]); return l;
    }
    function hostCircle(c, cs, tA, tB, tC, tD) {
        var h = L.host(c, cs, CBOX, FACEC, tA, tB, tC, tD, "HOST_Circle");
        var ring = L.ellipse(c, "FX_HostRing", CBOX.w, null, CBOX.x, CBOX.y, { stroke: C.white, sw: 8 });
        return [h, ring];
    }

    // ===================================================== S17  5:11.6-5:42.8  TAM -> idea's potential -> execution, then zoom into execution
    CS = fr(L.w(1796) - 0.1); END = fr(L.w(1910, 1) + 0.04); D = END - CS;
    c = L.comp("S17_Waterfall", D); L.ctrl(c, "S17");
    L.stage(c);
    var CX = 1150, CY = 600, RT = 410, RI = 300, RE = 170, RE2 = 240;
    var push = L.camNull(c, "CAM_Push", CX, CY), zoom = L.camNull(c, "CAM_Zoom", 0, 0); zoom.parent = push; L.pos(zoom).setValue([0, 0]);
    var hc = hostCircle(c, CS, 0.04, 0.56);
    var ttl = L.text(c, "TXT_Title", "Performance waterfall", 52, C.ink, 440, 222, { track: -35 });
    var kick = L.text(c, "TXT_Kicker", "Why a video underperforms", 26, C.sec, 440, 160, { font: L.F.semi, track: 0 });
    L.appear(ttl, T(1814), { dy: 20 }); L.appear(kick, T(1794) - 0.3 > 0.6 ? T(1794) - 0.3 : 0.6, { dy: 12 });
    // circles (fills) -> dots (people) on top -> labels
    var cT = L.ellipse(c, "CARD_TAM", RT * 2, C.card, 0, 0, { parent: zoom, stroke: C.line, sw: 3 });
    var cI = L.ellipse(c, "CARD_Idea", RI * 2, C.white, 0, 0, { parent: zoom, stroke: C.line, sw: 3 });
    var cE = L.ellipse(c, "CARD_Execution", RE * 2, C.bur, 0, 0, { parent: zoom, ref: "Accent" });
    var tT = T(1817), tI = T(1837), tE = T(1856);
    L.appear(cT, tT, { from: 0.2, d: 0.4 }); L.appear(cI, tI, { from: 0.2, d: 0.4 }); L.appear(cE, tE, { from: 0.2, d: 0.4 });
    var A = [], B = [], Cc = [];
    for (var gx = -RT; gx <= RT; gx += 44) for (var gy = -RT; gy <= RT; gy += 44) {
        var x = gx + ((Math.round((gy + RT) / 44) % 2) ? 22 : 0), y = gy, r = Math.sqrt(x * x + y * y);
        if (r > RT - 26) continue;
        if (Math.abs(x) < 190 && y < -300) continue;                       // TAM label
        if (Math.abs(x) < 170 && y > -300 && y < -228) continue;           // idea label
        if (Math.abs(x) < 130 && y > -60 && y < 60) continue;              // execution label
        if (r < RE - 18) Cc.push([x, y]); else if (r > RE + 14 && r < RI - 18) B.push([x, y]); else if (r > RI + 14) A.push([x, y]);
    }
    var dA = dots(c, "FX_PeopleTAM", A, 12, C.mut, zoom), dB = dots(c, "FX_PeopleIdea", B, 12, C.mut, zoom), dC = dots(c, "FX_PeopleExecution", Cc, 12, C.white, zoom);
    var tP = T(1820);   // "how many people"
    L.appear(dA, tP, { opa: 100 }); L.appear(dB, tP + 0.1, {}); L.appear(dC, tP + 0.2, {});
    L.K(L.opa(dA), [[T(1840), 100], [T(1841, 1), 25]], "out");             // "less people"
    L.K(L.opa(dB), [[T(1872), 100], [T(1877, 1), 25]], "out");             // "reduce how many people see it"
    var lT = L.text(c, "TXT_TAM", "TAM", 40, C.ink, 0, -RT + 62, { just: "C", parent: zoom, track: -20 });
    var lTs = L.text(c, "TXT_TAMSub", "Everyone you could reach", 22, C.sec, 0, -RT + 92, { just: "C", parent: zoom, font: L.F.med, track: 0 });
    var lI = L.text(c, "TXT_Idea", "Idea's potential", 30, C.ink, 0, -262, { just: "C", parent: zoom, track: -20 });
    var lE = L.text(c, "TXT_Execution", "Execution", 34, C.white, 0, 6, { just: "C", parent: zoom, track: -20 });
    var lEs = L.text(c, "TXT_ExecutionSub", "How well you execute", 20, C.white, 0, 36, { just: "C", parent: zoom, font: L.F.med, track: 0 });
    L.appear(lT, tT + 0.15, { dy: 10 }); L.appear(lTs, T(1831), { dy: 8 }); L.appear(lI, T(1844), { dy: 10 }); L.appear(lE, T(1861), { dy: 10 }); L.appear(lEs, T(1866), { dy: 8, opa: 80 });
    // "you want that circle to be as close as possible" -> execution grows toward the idea circle, its people light up again
    var tG = T(1886), sG = RE2 / RE * 100;
    L.K(L.scl(cE), [[tG, [100, 100]], [tG + 0.8, [sG, sG]]], "out");
    L.K(L.opa(dB), [[tG + 0.2, 25], [tG + 0.8, 100]], "out");
    var gapPill = L.rrect(c, "CARD_Close", 330, 60, 30, C.pill, 440 + 165, 930, { ref: "Pill" });
    var gapDot = L.ellipse(c, "FX_CloseDot", 18, C.bur, 440 + 34, 930, { ref: "Accent" });
    var gapT = L.text(c, "TXT_Close", "As close as possible", 26, C.white, 440 + 56, 939, { font: L.F.semi, track: 0 });
    L.appear(gapPill, T(1885), { dx: -30 }); L.appear(gapDot, T(1885) + 0.04, { from: 0.3 }); L.appear(gapT, T(1885) + 0.04, { dx: -30 });
    bump(cI, T(1896), 1.03);   // "idea's potential"
    // "if we zoom IN here" -> zoom-through into the execution circle (burgundy fills the frame -> S18 opens from it)
    var tZ = T(1908), zl = [dA, dB, dC, lT, lTs, lI, lE, lEs];
    for (var z = 0; z < zl.length; z++) L.hide(zl[z], tZ - 0.02, 0.12);
    var hdr = [ttl, kick, gapPill, gapDot, gapT];
    for (var z2 = 0; z2 < hdr.length; z2++) L.hide(hdr[z2], tZ, 0.2);
    L.K(L.scl(zoom), [[tZ, [100, 100]], [D, [1200, 1200]]], "io");
    L.pushIn(push);
    hc = (typeof hc2 !== "undefined" && c.name === "S18_CheckCascade") ? hc2 : hc; hc[0].moveToBeginning(); hc[1].moveToBeginning();   // facecam above the zoom
    out.push(L.finish(c) + " [" + CS.toFixed(2) + "-" + END.toFixed(2) + "]");

    // ===================================================== S18  5:42.8-6:16.6  the check list, in order: a drop falls step by step
    CS = END; END = fr((L.w(2085, 1) + L.w(2089)) / 2); D = END - CS;   // user 2026-10-15: runs to 6:15:01 ("... more or less steps")
    c = L.comp("S18_CheckCascade", D); L.ctrl(c, "S18");
    L.stage(c);
    var W = L.camNull(c, "CAM_Push", 960, 540); L.tr(W, "ADBE Anchor Point").setValue([960, 540]);   // children use frame coordinates
    var hc2 = hostCircle(c, CS, -1, -0.5, D - 0.6, D - 0.06); L.hide(hc2[1], D - 0.62, 0.1);
    var STEPS = [["Idea", 1955], ["Packaging", 2006], ["Hook", 2032], ["Video", 2050]];
    var SX = [560, 860, 1160, 1460], SY = [380, 545, 710, 875], SW = 360, SH = 104;
    function rest(i) { return [SX[i] - 110, SY[i] - SH / 2 - 26]; }
    // opens on the burgundy of S17's zoom: a full-frame disc that shrinks into the drop
    var drop = L.ellipse(c, "FX_Drop", 52, C.bur, CX, CY, { ref: "Accent", parent: W });
    var s0 = 2600 / 52 * 100, WAIT = [rest(0)[0], 150];
    L.K(L.scl(drop), [[0, [s0, s0]], [0.55, [100, 100]]], "out");
    L.K(L.pos(drop), [[0, [CX, CY]], [0.55, WAIT]], "out");
    var hd = L.text(c, "TXT_Title", "Underperforming video", 52, C.ink, 1060, 262, { track: -35, parent: W });
    var kk = L.text(c, "TXT_Kicker", "Check in order", 26, C.sec, 1060, 200, { font: L.F.semi, track: 0, parent: W });
    L.appear(kk, T(1934), { dy: 12 }); L.appear(hd, T(1924) - 0.6, { dy: 20 });
    var cards = [], allS18 = [hd, kk, drop];
    for (var i = 0; i < 4; i++) {
        var tb = T(1935) + i * 0.14;   // "a list, in order, of things to check": 4 empty steps cascade down
        var cd = L.rrect(c, "CARD_Check" + i, SW, SH, 26, C.white, SX[i], SY[i], { parent: W }); L.shadow(cd, 6, 30, 22);
        var num = L.text(c, "TXT_CheckNum" + i, "0" + (i + 1), 26, C.mut, SX[i] - SW / 2 + 30, SY[i] + 10, { font: L.F.semi, track: 0, parent: W });
        var lb = L.text(c, "TXT_Check" + i, STEPS[i][0], 40, C.ink, SX[i] - SW / 2 + 84, SY[i] + 14, { track: -30, parent: W });
        var bo = L.rrect(c, "FX_CheckActive" + i, SW + 14, SH + 14, 32, null, SX[i], SY[i], { stroke: C.bur, sw: 6, strokeRef: "Accent", parent: W });
        L.appear(cd, tb, { dy: -40 }); L.appear(num, tb + 0.04, {});
        var tl = T(STEPS[i][1]); L.hold0(lb, tl - 0.02); L.appear(lb, tl, { dx: 20 });
        L.hold0(bo, tl - 0.02); L.appear(bo, tl, { from: 1.1 });
        if (i < 3) L.hide(bo, T([2000, 2024, 2047][i]), 0.15);
        if (i > 0) { var cx0 = SX[i - 1] + 150, conn = L.path(c, "FX_CheckStep" + i, [[cx0, SY[i - 1] + SH / 2], [cx0, SY[i] - SH / 2]], { stroke: C.line, sw: 4, parent: W });
            L.K(conn.trimEnd, [[tb, 0], [tb + 0.2, 100]], "out"); allS18.push(conn); }
        if (i < 2) {   // ruled out ("not an idea issue" / "not a packaging issue"): the number becomes "No", the label dims
            var tn = T([2001, 2024][i]), no = L.text(c, "TXT_No" + i, "No", 26, C.bur, SX[i] - SW / 2 + 30, SY[i] + 10, { font: L.F.bold, track: 0, parent: W });
            L.hold0(no, tn - 0.02); L.appear(no, tn, { from: 0.5 }); L.hide(num, tn - 0.02, 0.06); L.K(L.opa(lb), [[tn, 100], [tn + 0.2, 45]], "lin"); allS18.push(no);
        }
        cards.push(cd); allS18.push(cd, num, lb, bo);
    }
    // packaging = title + thumbnail
    var pt = [["Title", 2013, 96], ["Thumbnail", 2014, 150]], px = SX[1] - SW / 2 + 20;
    for (var p = 0; p < 2; p++) {
        var pw = pt[p][2], pb = L.rrect(c, "CARD_Pack" + p, pw, 40, 20, C.pill, px + pw / 2, SY[1] + SH / 2 + 34, { ref: "Pill", parent: W });
        var ptx = L.text(c, "TXT_Pack" + p, pt[p][0], 20, C.white, px + pw / 2, SY[1] + SH / 2 + 41, { just: "C", font: L.F.semi, track: 0, parent: W });
        L.appear(pb, T(pt[p][1]), { from: 0.5 }); L.appear(ptx, T(pt[p][1]) + 0.03, { from: 0.5 }); allS18.push(pb, ptx);
        px += pw + 10;
    }
    // the drop: lands on step 1 on "first thing I check", then on every "no" slides off the edge and falls to the next step
    L.K(L.pos(drop), [[T(1946) - 0.3, WAIT], [T(1946), rest(0)]], "out");
    var moves = [[2002, 1], [2028, 2], [2048, 3]];   // "not an idea issue", "not a packaging issue", "then it's a video issue"
    for (var m = 0; m < moves.length; m++) {
        var tm = T(moves[m][0]), a = rest(moves[m][1] - 1), b = rest(moves[m][1]), edge = [SX[moves[m][1] - 1] + SW / 2 + 22, a[1]];
        L.K(L.pos(drop), [[tm, a], [tm + 0.25, edge]], "out");
        L.K(L.pos(drop), [[tm + 0.25, edge], [tm + 0.5, b]], "io");
        bump(cards[moves[m][1]], tm + 0.48, 1.04);
    }
    // "if yes, talk to your relevant team member" -> a branch pops from the step to its owner
    var OWN = [[0, 1966, 1976, ["Ideation"]], [1, 2016, 2021, [""]], [2, 2034, 2041, ["Scriptwriter", "YouTube strategist"]]];
    for (var o = 0; o < OWN.length; o++) {
        var si = OWN[o][0], tY = T(OWN[o][1]), x0 = SX[si] + SW / 2, y0 = SY[si];
        for (var q = 0; q < OWN[o][3].length; q++) {
            var ox = x0 + 150 + q * 190, tk = L.token(c, "Owner" + si + "_" + q, ox, y0, 76, { active: true, parent: W }); L.hold0(tk.on, 0);
            var br = L.path(c, "FX_Branch" + si + "_" + q, [[(q ? x0 + 194 : x0 + 6), y0], [ox - 44, y0]], { stroke: C.bur, sw: 4, strokeRef: "Accent", parent: W });
            var tq = tY + q * 0.12; L.K(br.trimEnd, [[tq, 0], [tq + 0.25, 100]], "out");
            L.appear(tk.l, tq + 0.15, { from: 0.4 }); L.K(L.opa(tk.on), [[T(OWN[o][2]) + q * 0.4 - 0.01, 0], [T(OWN[o][2]) + q * 0.4 + 0.1, 100]], "lin");
            allS18.push(br, tk.l, tk.on);
            if (OWN[o][3][q]) {
                var ol = L.text(c, "TXT_Owner" + si + "_" + q, OWN[o][3][q], 22, C.sec, ox, y0 + 66, { just: "C", font: L.F.semi, track: 0, parent: W });
                L.appear(ol, T(OWN[o][2]) + q * 0.4, { dy: 8 }); allS18.push(ol);
            }
        }
    }
    // user 2026-10-15 (S18 runs to 6:15): "then in the video, we can keep going ... expanding that on how you actually approach content,
    // it's going to be (more) or less steps" -> the staircase keeps going: dashed ghost steps under Video, the drop rolls on; "Your content";
    // the last ghost drops out on "less" and comes back on "steps"
    var GY = 985, GX = [1080, 740], GW = 300, GH = 80, tK = T(2058), gh = [];
    var gc = L.path(c, "FX_GhostLink", [[SX[3], SY[3] + SH / 2], [SX[3], GY], [GX[0] + GW / 2, GY]], { stroke: C.line, sw: 4, parent: W });
    L.K(gc.trimEnd, [[T(2053), 0], [T(2053) + 0.4, 100]], "out"); allS18.push(gc);
    for (var g = 0; g < 2; g++) {
        var tg = g ? T(2061) : tK;
        var gb = L.rrect(c, "CARD_Ghost" + g, GW, GH, 22, null, GX[g], GY, { stroke: C.mut, sw: 3, parent: W });
        try { var gds = gb.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Dashes");
            gds.addProperty("ADBE Vector Stroke Dash 1").setValue(10); gds.addProperty("ADBE Vector Stroke Gap 1").setValue(10); } catch (eg) {}
        var gn = L.text(c, "TXT_GhostNum" + g, "0" + (5 + g), 24, C.mut, GX[g] - GW / 2 + 28, GY + 9, { font: L.F.semi, track: 0, parent: W });
        var gbar = L.rrect(c, "FX_GhostBar" + g, 150, 14, 7, C.line, GX[g] + 30, GY, { parent: W });
        L.appear(gb, tg, { dx: 30 }); L.appear(gn, tg + 0.05, {}); L.appear(gbar, tg + 0.08, { dx: 14 });
        if (g) { var gl = L.path(c, "FX_GhostLink1", [[GX[0] - GW / 2, GY], [GX[1] + GW / 2, GY]], { stroke: C.line, sw: 4, parent: W }); L.K(gl.trimEnd, [[tg - 0.1, 0], [tg + 0.15, 100]], "out"); allS18.push(gl);
            var tLess = T(2084), tBack = T(2085);   // "(more) or less steps": the last step blinks out and back
            var gg = [gb, gn, gbar, gl];
            for (var q2 = 0; q2 < gg.length; q2++) L.K(L.opa(gg[q2]), [[tLess, 100], [tLess + 0.12, 0], [tBack, 0], [tBack + 0.15, 100]], "lin");
        }
        gh.push(gb, gn, gbar); allS18.push(gb, gn, gbar);
    }
    // the drop leaves the Video card and rolls along the ghost steps
    var vR = rest(3), g0 = [GX[0] + GW / 2 - 40, GY - GH / 2 - 26], g1 = [GX[1] + GW / 2 - 40, GY - GH / 2 - 26];
    L.K(L.pos(drop), [[T(2053), vR], [T(2053) + 0.3, [SX[3] + SW / 2 + 22, vR[1]]]], "out");
    L.K(L.pos(drop), [[T(2053) + 0.3, [SX[3] + SW / 2 + 22, vR[1]]], [tK, g0]], "io");
    L.K(L.pos(drop), [[T(2061), g0], [T(2061) + 0.45, g1]], "io");
    var yc = L.rrect(c, "CARD_YourContent", 250, 56, 28, C.bur, GX[1] - 345, GY, { ref: "Accent", parent: W });
    var yt = L.text(c, "TXT_YourContent", "Your content", 26, C.white, GX[1] - 345, GY + 9, { just: "C", font: L.F.semi, track: 0, parent: W });
    L.hold0(yc, T(2077) - 0.02); L.appear(yc, T(2077), { from: 0.6 }); L.hold0(yt, T(2077) - 0.02); L.appear(yt, T(2077) + 0.04, { from: 0.6 }); allS18.push(yc, yt);
    for (var z3 = 0; z3 < allS18.length; z3++) L.hide(allS18[z3], D - 0.6, 0.2);
    L.pushIn(W);
    hc = (typeof hc2 !== "undefined" && c.name === "S18_CheckCascade") ? hc2 : hc; hc[0].moveToBeginning(); hc[1].moveToBeginning();   // facecam above the zoom
    out.push(L.finish(c) + " [" + CS.toFixed(2) + "-" + END.toFixed(2) + "]");
    return out.join(" || ");
})();
