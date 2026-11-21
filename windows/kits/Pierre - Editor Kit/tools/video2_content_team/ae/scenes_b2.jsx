// scenes_b2.jsx -- after-hook batch 2 (3:53-5:03): S13_OwnershipLine, S15_OwnershipCard, S16_BuriedCard.
// Times = actual Premiere timeline via WT (word index -> [start, end]); comp time 0 = scene start CS.
// Host scenes start on the exact full A-roll frame (AROLL_MASTER) and shrink -- never from a blank screen (user rule).
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/v2_lib.jsx"));
(function () {
    var L = V2, C = L.C, out = [], FACE = [915, 430], CS, END, D, c;
    function T(i, e) { return L.w(i, e) - CS; }
    function bump(l, t, amt) { var s = L.scl(l).valueAtTime(Math.max(0, t), false); L.K(L.scl(l), [[t, s], [t + 0.12, [s[0] * amt, s[1] * amt]], [t + 0.42, s]], "out"); }
    function bar(c, name, w, x, y, col, parent) {   // bullet bar that grows from its left end
        var b = L.rrect(c, name, w, 18, 9, col, 0, 0, { parent: parent }); L.tr(b, "ADBE Anchor Point").setValue([-w / 2, 0]); L.pos(b).setValue([x, y]); return b;
    }
    var ROLES = ["Strategy", "Script", "Edit", "Thumbnail", "Upload"];   // the five roles named in the hook (S01)

    // ===================================================== S13  3:53.64-4:18.4  step 2: every step of the line needs a WHO
    CS = L.mid(1397, 1411); END = Math.round((L.w(1493, 1) + 0.12) * 25) / 25; D = END - CS;
    c = L.comp("S13_OwnershipLine", D); L.ctrl(c, "S13");
    L.stage(c);
    var push = L.camNull(c, "CAM_Push", 960, 540), zoom = L.camNull(c, "CAM_Zoom", 0, 0); zoom.parent = push; L.pos(zoom).setValue([0, 0]);
    function P(x, y) { return [x - 960, y - 540]; }
    var box = { x: 1640, y: 235, w: 420, h: 330, r: 30, zoom: 1.5 };
    var host = L.host(c, CS, box, FACE, 0.04, 0.56, D - 0.6, D - 0.06);
    var bd = L.border(c, box, 0.42, 8); L.hide(bd, D - 0.62, 0.1);
    var hd = L.stepHeader(c, 2, "Clear ownership", 150, 150, T(1416));
    L.appear(hd[0], T(1413), { dy: 16 }); L.appear(hd[1], T(1416), { dy: 24 }); L.K(L.scl(hd[2]), [[T(1417) + 0.1, [0, 100]], [T(1418) + 0.3, [100, 100]]], "out");
    // the production line: rail (behind) -> video chip (behind the cards) -> station cards
    var SX = [300, 630, 960, 1290, 1620], SY = 540, slotY = 735;
    var railP = P(SX[0], SY), railQ = P(SX[4] + 300, SY);
    var rail = L.path(c, "FX_Rail", [P(SX[0] - 150, SY), railQ], { stroke: C.line, sw: 6, parent: zoom });
    L.K(rail.trimEnd, [[T(1445), 0], [T(1447, 1) + 0.2, 100]], "out");
    var chip = L.camNull(c, "VIDEO_Chip", 0, 0); chip.parent = zoom; L.pos(chip).setValue(P(SX[0] - 260, SY));
    var cbg = L.rrect(c, "CARD_Video", 92, 64, 18, C.bur, 0, 0, { ref: "Accent", parent: chip });
    var ctri = L.path(c, "FX_VideoPlay", [[-10, -14], [16, 0], [-10, 14]], { closed: true, fill: C.white, trim: false, parent: chip });
    L.hold0(cbg, T(1453) - 0.02); L.hold0(ctri, T(1453) - 0.02); L.appear(cbg, T(1453), {}); L.appear(ctri, T(1453), {});
    L.K(L.pos(chip), [[T(1453), P(SX[0] - 260, SY)], [T(1456, 1) + 0.5, P(SX[4] + 420, SY)]], "io");
    var st = [], lbl = [], slot = [], q = [];
    for (var i = 0; i < 5; i++) {
        var cd = L.rrect(c, "CARD_Station" + i, 236, 124, 24, C.white, SX[i] - 960, SY - 540, { parent: zoom }); L.shadow(cd, 6, 30, 22);
        var tx = L.text(c, "TXT_Station" + i, ROLES[i], 32, C.ink, SX[i] - 960, SY - 540 + 11, { just: "C", parent: zoom, track: -20 });
        var t0 = T(1422) + i * 0.09;   // stations land as the line "zooms out"
        L.appear(cd, t0, { from: 0.6 }); L.appear(tx, t0 + 0.03, { from: 0.6 });
        var sl = L.ellipse(c, "FX_Slot" + i, 128, null, SX[i] - 960, slotY - 540, { stroke: C.mut, sw: 4, parent: zoom });
        var qq = L.text(c, "TXT_Who" + i, "?", 58, C.bur, SX[i] - 960, slotY - 540 + 21, { just: "C", parent: zoom });
        var t1 = T(1437) + i * 0.06;   // "it's really WHO" -> an empty slot under every station
        L.appear(sl, t1, { from: 0.4 }); L.appear(qq, t1 + 0.04, { from: 0.3 });
        var wire = L.path(c, "FX_SlotWire" + i, [P(SX[i], SY + 62), P(SX[i], slotY - 64)], { stroke: C.mut, sw: 3, parent: zoom });
        L.K(wire.trimEnd, [[t1, 0], [t1 + 0.25, 100]], "out");
        st.push(cd, tx, sl, qq, wire); lbl.push(tx); slot.push(sl); q.push(qq);
        bump(cd, T(1442) + i * 0.1, 1.08);               // "all the steps"
        bump(qq, T(1483) + i * 0.05, 1.25);              // "who will do what"
    }
    var whoTag = L.rrect(c, "CARD_WhoTag", 150, 56, 28, C.pill, 150 - 960 + 75, slotY - 540, { ref: "Pill", parent: zoom });
    var whoTxt = L.text(c, "TXT_WhoTag", "Who?", 28, C.white, 150 - 960 + 75, slotY - 540 + 10, { just: "C", parent: zoom, font: L.F.semi, track: 0 });
    L.pos(whoTag).setValue(P(120, slotY)); L.pos(whoTxt).setValue(P(120, slotY + 10));
    L.appear(whoTag, T(1437), { dx: -30 }); L.appear(whoTxt, T(1437) + 0.03, { dx: -30 });
    // zoom-out on "if you zoom out": the line arrives at 135 % and settles to 100 % (key AFTER parenting, house rule)
    L.K(L.scl(zoom), [[T(1421), [135, 135]], [T(1422, 1) + 0.5, [100, 100]]], "out");
    L.pushIn(push);
    // the team pool: 5 members, then 10 ("five team members, 10 team members")
    var poolY = 925, team = [], cnt5, cnt10;
    cnt5 = L.text(c, "TXT_Team5", "5 team members", 30, C.sec, 120, poolY + 10, { font: L.F.semi, track: 0 });
    cnt10 = L.text(c, "TXT_Team10", "10 team members", 30, C.sec, 120, poolY + 10, { font: L.F.semi, track: 0 });
    L.appear(cnt5, T(1469), { dy: 12 }); L.hide(cnt5, T(1472) - 0.02, 0.06); L.hold0(cnt10, T(1472) - 0.02); L.appear(cnt10, T(1472), { dy: 12 });
    var tFly = T(1484), tOn = T(1490);
    for (var k = 0; k < 10; k++) {
        var x10 = 560 + k * 112, x5 = 784 + k * 112, tk = L.token(c, "Member" + k, (k < 5 ? x5 : x10) - 960, poolY - 540, 84, { parent: zoom, active: true });
        var tIn = k < 5 ? T(1469) + k * 0.06 : T(1472) + (k - 5) * 0.06;
        L.appear(tk.l, tIn, { dy: 30, from: 0.5 }); L.hold0(tk.on, 0);
        var s = k >> 1, tgt = P(SX[s] + (k % 2 ? 30 : -30), slotY), ft = tFly + k * 0.05;
        var keys = [];
        if (k < 5) keys.push([T(1472), P(x5, poolY)], [T(1472) + 0.35, P(x10, poolY)]);   // the row opens up for 5 more
        keys.push([ft, P(x10, poolY)], [ft + 0.4, tgt]);
        L.K(L.pos(tk.l), keys, "out"); L.K(L.pos(tk.on), keys, "out");
        L.K(L.scl(tk.l), [[ft, [tk.s, tk.s]], [ft + 0.4, [tk.s * 0.85, tk.s * 0.85]]], "out"); L.K(L.scl(tk.on), [[ft, [tk.s, tk.s]], [ft + 0.4, [tk.s * 0.85, tk.s * 0.85]]], "out");
        L.K(L.opa(tk.on), [[tOn + s * 0.08, 0], [tOn + s * 0.08 + 0.1, 100]], "lin");   // "their responsibility" -> owners light up
        team.push(tk.l, tk.on);
    }
    for (var h = 0; h < 5; h++) { L.hide(q[h], tFly + h * 0.1 + 0.25, 0.08); L.K(L.opa(slot[h]), [[tOn + h * 0.08, 100], [tOn + h * 0.08 + 0.1, 0]], "lin"); }
    L.hide(cnt10, tFly, 0.15); L.hide(whoTag, tFly + 0.3, 0.15); L.hide(whoTxt, tFly + 0.3, 0.15);
    var allS13 = [rail, cbg, ctri].concat(st, team, hd);
    for (var z = 0; z < allS13.length; z++) L.hide(allS13[z], D - 0.6, 0.2);
    out.push(L.finish(c) + " [" + CS.toFixed(2) + "-" + END.toFixed(2) + "]");

    // ===================================================== S15  4:22.9-4:37.2  the ownership card: 3-4 bullets, a 5th bounces off
    CS = Math.round((L.w(1520) - 0.15) * 25) / 25; END = Math.round(((L.w(1563, 1) + L.w(1619)) / 2) * 25) / 25; D = END - CS;
    c = L.comp("S15_OwnershipCard", D); L.ctrl(c, "S15");
    L.stage(c);
    var push2 = L.camNull(c, "CAM_Push", 960, 540);
    var hbox = { x: 1430, y: 545, w: 600, h: 760, r: 36 };
    var host2 = L.host(c, CS, hbox, FACE, 0.04, 0.56, D - 0.6, D - 0.06);
    var card = L.camNull(c, "CARD_Own", 0, 0); card.parent = push2; L.pos(card).setValue([600 - 960, 545 - 540]);
    var cbgd = L.rrect(c, "CARD_OwnBg", 640, 740, 34, C.white, 0, 0, { parent: card }); L.shadow(cbgd, 10, 60, 22);
    var otk = L.token(c, "Owner", -230, -270, 92, { parent: card, active: true }); L.hold0(otk.on, 0);
    var oT = L.text(c, "TXT_Ownership", "Ownership", 50, C.ink, -160, -262, { parent: card, track: -35 });
    var oS = L.text(c, "TXT_PerMember", "Per team member", 26, C.sec, -160, -222, { parent: card, font: L.F.med, track: 0 });
    var tCard = 0.3;
    var cardParts = [cbgd, otk.l, oT];
    for (var cp = 0; cp < cardParts.length; cp++) L.appear(cardParts[cp], tCard + cp * 0.04, {});
    L.K(L.pos(card), [[tCard, [600 - 960 - 120, 5]], [tCard + 0.32, [600 - 960, 5]]], "out");
    L.appear(oS, T(1533), { dy: 10 }); L.K(L.opa(otk.on), [[T(1534) - 0.01, 0], [T(1534) + 0.1, 100]], "lin"); bump(otk.on, T(1534), 1.15);
    var RY = [-130, -40, 50, 140], RW = [380, 300, 340, 260], rows = [];
    var rowT = [T(1522), T(1522) + 0.12, T(1522) + 0.24, T(1524)];   // "three ... or four"
    for (var r = 0; r < 4; r++) {
        var dot = L.ellipse(c, "FX_BulletDot" + r, 26, C.bur, -235, RY[r], { ref: "Accent", parent: card });
        var bg = bar(c, "FX_BulletBar" + r, RW[r], -200, RY[r], C.line, card);
        var ink = bar(c, "FX_BulletInk" + r, RW[r], -200, RY[r], C.ink, card);
        L.appear(dot, rowT[r], { from: 0.3 }); L.appear(bg, rowT[r], {}); L.K(L.scl(bg), [[rowT[r], [0, 100]], [rowT[r] + 0.3, [100, 100]]], "out");
        var ti = T(1542) + r * 0.08;   // "very clearly" -> every line becomes sharp ink
        L.hold0(ink, ti - 0.01); L.appear(ink, ti, {}); L.K(L.scl(ink), [[ti, [0, 100]], [ti + 0.3, [100, 100]]], "out");
        rows.push(dot, bg, ink);
    }
    var LY = 195;   // the limit line under bullet 4
    var lim = L.path(c, "FX_Limit", [[-250, LY], [250, LY]], { stroke: C.bur, sw: 5, strokeRef: "Accent", parent: card });
    L.K(lim.trimEnd, [[T(1527), 0], [T(1527, 1) + 0.2, 100]], "out");
    var limT = L.text(c, "TXT_Limit", "3–4 max", 26, C.bur, 250, LY + 40, { just: "R", parent: card, font: L.F.semi, track: 0 }); L.appear(limT, T(1527) + 0.1, { dy: 10 });
    // the 5th bullet drops on the second "maximum" and bounces off the line
    var b5 = L.camNull(c, "BULLET_5", 0, 0); b5.parent = card; L.pos(b5).setValue([0, -520]);
    var d5 = L.ellipse(c, "FX_BulletDot4", 26, C.bur, -235, 0, { ref: "Accent", parent: b5 });
    var r5 = bar(c, "FX_BulletBar4", 320, -200, 0, C.line, b5);
    var tb = T(1532) - 0.3;
    L.hold0(d5, tb - 0.01); L.hold0(r5, tb - 0.01); L.appear(d5, tb, {}); L.appear(r5, tb, {});
    L.K(L.pos(b5), [[tb, [0, -520]], [tb + 0.32, [0, LY - 32]]], "lin");
    L.K(L.pos(b5), [[tb + 0.32, [0, LY - 32]], [tb + 0.62, [260, LY - 230]], [tb + 1.1, [520, LY + 420]]], "io");
    L.K(L.rot(b5), [[tb + 0.32, 0], [tb + 1.1, 55]], "io");
    L.K(L.scl(lim), [[tb + 0.32, [100, 100]], [tb + 0.4, [100, 160]], [tb + 0.6, [100, 100]]], "out");
    L.hide(d5, tb + 0.9, 0.2); L.hide(r5, tb + 0.9, 0.2);
    // "everything becomes easier" -> check; "this is your ownership" -> YOURS stamp
    var chk = L.ellipse(c, "FX_Check", 70, C.bur, 245, -262, { ref: "Accent", parent: card });
    var chkP = L.path(c, "FX_CheckMark", [[228, -262], [241, -249], [264, -276]], { stroke: C.white, sw: 7, parent: card });
    L.appear(chk, T(1547), { from: 0.3 }); L.hold0(chkP, T(1547) - 0.02); L.appear(chkP, T(1547), {}); L.K(chkP.trimEnd, [[T(1547) + 0.05, 0], [T(1547) + 0.3, 100]], "out");
    var stamp = L.rrect(c, "CARD_Yours", 230, 78, 39, C.bur, 140, 290, { ref: "Accent", parent: card });
    var stT = L.text(c, "TXT_Yours", "Yours", 38, C.white, 140, 304, { just: "C", parent: card, track: -20 });
    var tS = T(1557);
    L.rot(stamp).setValue(-7); L.rot(stT).setValue(-7);
    L.appear(stamp, tS, { from: 1.5 }); L.appear(stT, tS, { from: 1.5 });
    bump(cbgd, tS + 0.1, 1.02); bump(otk.on, T(1563), 1.15);
    L.pushIn(push2);
    var allS15 = [cbgd, otk.l, otk.on, oT, oS, lim, limT, chk, chkP, stamp, stT].concat(rows);
    for (var z2 = 0; z2 < allS15.length; z2++) L.hide(allS15[z2], D - 0.6, 0.2);
    out.push(L.finish(c) + " [" + CS.toFixed(2) + "-" + END.toFixed(2) + "]");

    // ===================================================== S16  4:47.4-5:03.1  the same card gets buried under "little extra" (over the A-roll)
    CS = Math.round((L.w(1664) - 0.12) * 25) / 25; END = Math.round(((L.w(1723, 1) + L.w(1760)) / 2) * 25) / 25; D = END - CS;
    c = L.comp("S16_BuriedCard", D); L.ctrl(c, "S16");
    var bc = L.camNull(c, "CARD_Resp", 1485, 520);
    var rbg = L.rrect(c, "CARD_RespBg", 500, 470, 30, C.white, 0, 0, { parent: bc }); L.shadow(rbg, 10, 60, 30);
    var rtk = L.token(c, "Member", -180, -150, 70, { parent: bc });
    var rT = L.text(c, "TXT_Resp", "Responsible for", 38, C.ink, -128, -138, { parent: bc, track: -30 });
    L.appear(rbg, 0.04, {}); L.appear(rtk.l, 0.08, {}); L.appear(rT, 0.1, {});
    L.K(L.pos(bc), [[0.04, [1585, 520]], [0.4, [1485, 520]]], "out");
    var ry = [-50, 40, 130], rw = [300, 240, 270], bl = [];
    var bT = [T(1675), T(1676), T(1677)];   // "three - point - answer"
    for (var b = 0; b < 3; b++) {
        var bd2 = L.ellipse(c, "FX_RespDot" + b, 24, C.bur, -185, ry[b], { ref: "Accent", parent: bc });
        var bb = bar(c, "FX_RespBar" + b, rw[b], -152, ry[b], C.ink, bc);
        L.hold0(bd2, bT[b] - 0.01); L.hold0(bb, bT[b] - 0.01);
        L.appear(bd2, bT[b], { from: 0.3 }); L.appear(bb, bT[b], {}); L.K(L.scl(bb), [[bT[b], [0, 100]], [bT[b] + 0.3, [100, 100]]], "out");
        bl.push(bd2, bb);
    }
    // focus brackets around the 3 points ("clear three-point answer"); they drift apart on "lose the focus"
    var FX0 = -215, FX1 = 185, FY0 = -95, FY1 = 175, br = [], corners = [[FX0, FY0, 1, 1], [FX1, FY0, -1, 1], [FX0, FY1, 1, -1], [FX1, FY1, -1, -1]];
    for (var f = 0; f < 4; f++) {
        var cx = corners[f][0], cy = corners[f][1], sx = corners[f][2], sy = corners[f][3];
        var brk = L.path(c, "FX_Focus" + f, [[cx, cy + sy * 40], [cx, cy], [cx + sx * 40, cy]], { stroke: C.bur, sw: 6, strokeRef: "Accent", parent: bc });
        L.K(brk.trimEnd, [[T(1674), 0], [T(1674) + 0.3, 100]], "out");
        var tl = T(1715);
        L.K(L.pos(brk), [[tl, [0, 0]], [T(1717, 1), [-sx * 70, -sy * 50]]], "out"); L.hide(brk, T(1717) - 0.05, 0.3);
        br.push(brk);
    }
    // "confused" -> the card wobbles; "little extra information / little things / you tell them / as well" -> notes pile on
    L.K(L.rot(bc), [[T(1693), 0], [T(1693) + 0.1, -2.5], [T(1693) + 0.22, 2], [T(1693) + 0.36, 0]], "out");
    var NOTE = [[1697, -120, -40, -9, "Extra info"], [1698, 110, 10, 7, ""], [1699, -40, 120, -4, ""], [1701, 150, -120, 11, "Little things"],
                [1702, -170, 150, 6, ""], [1704, 60, 160, -12, ""], [1707, -60, -150, 4, ""], [1709, 170, 120, -6, ""], [1712, 0, 30, 3, ""]];
    var notes = [], NC = [C.card, L.hex("e9d9db"), C.white];
    for (var n = 0; n < NOTE.length; n++) {
        var tn = T(NOTE[n][0]), nn = L.camNull(c, "NOTE_" + (n + 1), 0, 0); nn.parent = bc;
        var fx = NOTE[n][1], fy = NOTE[n][2], nb = L.rrect(c, "CARD_Note" + (n + 1), 210, 150, 12, NC[n % 3], 0, 0, { parent: nn }); L.shadow(nb, 6, 26, 30);
        var parts = [nb];
        if (NOTE[n][4]) parts.push(L.text(c, "TXT_Note" + (n + 1), NOTE[n][4], 28, C.ink, 0, 10, { just: "C", parent: nn, track: -20 }));
        else { parts.push(bar(c, "FX_NoteLine" + (n + 1) + "a", 130, -75, -16, C.line, nn)); parts.push(bar(c, "FX_NoteLine" + (n + 1) + "b", 90, -75, 22, C.line, nn)); }
        for (var pp = 0; pp < parts.length; pp++) { L.hold0(parts[pp], tn - 0.01); L.appear(parts[pp], tn, {}); }
        L.K(L.pos(nn), [[tn, [fx + 40, -700]], [tn + 0.26, [fx, fy]], [tn + 0.34, [fx, fy - 10]], [tn + 0.42, [fx, fy]]], "out");
        L.K(L.rot(nn), [[tn, NOTE[n][3] * 3], [tn + 0.3, NOTE[n][3]]], "out");
        notes = notes.concat(parts);
    }
    // "what they're actually responsible for" -> the title is all that is left: it pulses, then the card leaves (on-A-roll exit = fade + scale down)
    bump(rT, T(1722), 1.1);
    var allS16 = [rbg, rtk.l, rT].concat(bl, notes);
    for (var z3 = 0; z3 < allS16.length; z3++) L.hide(allS16[z3], D - 0.28, 0.2);
    L.K(L.scl(bc), [[D - 0.3, [100, 100]], [D - 0.06, [94, 94]]], "out");
    out.push(L.finish(c) + " [" + CS.toFixed(2) + "-" + END.toFixed(2) + "]");
    return out.join(" || ");
})();
