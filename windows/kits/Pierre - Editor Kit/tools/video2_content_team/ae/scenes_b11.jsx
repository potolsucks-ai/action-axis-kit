// scenes_b11.jsx -- after-hook batch 11 (17:18-20:54): S33_Step06Dashboard, S34_TeamsTab, S35_DataFirst (one continuous facecam PiP + dashboard
// window across the three), S36_NameTagCTA (over the A-roll, to the end of the video).
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/ui_kit.jsx"));
(function () {
    var L = V2, C = L.C, K = K2, out = [];
    // user 2026-10-15: S33/S34 "make it look like an actual UI" + "the UI overlaps with the A-roll": a real web-app window (browser bar,
    // dark app sidebar with nav, top bar with page title / search / bell / avatar) moved left so it clears the facecam PiP. Scene content is
    // built in CONTENT (w.p): the old 1400 x 880 layout, scaled into the app's content area.
    var PIP = { x: 1690, y: 790, w: 360, h: 440, r: 30, zoom: 1.5 }, WX = 770, WY = 560, WW = 1360, WH = 900, SBW = 220, TOPH = 46, HDRH = 64;
    var CS = Math.min((WW - SBW - 40) / 1400, (WH - TOPH - HDRH - 30) / 880), CX = SBW / 2, CY = (TOPH + HDRH) / 2 + 6;
    function M(x, y) { return [WX + CX + CS * x, WY + CY + CS * y]; }   // content coords -> comp coords (cursor targets)
    var NAV = ["Overview", "Quarters", "Teams", "Scorecards", "Meetings"];
    function dash(c, W, t, page) {
        var DD = U.D, root = L.camNull(c, "WIN_Dash", WX, WY); root.parent = W; L.pos(root).setValue([WX, WY]);
        var l = [], x0 = -WW / 2, y0 = -WH / 2;
        var bg = L.rrect(c, "CARD_Dash", WW, WH, 18, C.white, 0, 0, { parent: root }); L.shadow(bg, 10, 70, 26); l.push(bg);
        l.push(L.rrect(c, "CARD_Dash_Browser", WW, TOPH + 40, 18, L.hex("ececef"), 0, y0 + (TOPH + 40) / 2, { parent: root }));
        var TL = [L.hex("ff5f57"), L.hex("febc2e"), L.hex("28c840")]; for (var i = 0; i < 3; i++) l.push(L.ellipse(c, "FX_Dash_Light" + i, 13, TL[i], x0 + 24 + i * 20, y0 + 23, { parent: root }));
        l.push(U.box(c, "CARD_Dash_Tab", x0 + 96, y0 + 8, 250, TOPH - 8, 8, C.white, { parent: root }));
        l.push(U.box(c, "FX_Dash_Fav", x0 + 110, y0 + 19, 16, 16, 4, C.bur, { parent: root }));
        l.push(L.text(c, "TXT_Dash_TabTitle", "Head of media dashboard", 14, DD.ink, x0 + 134, y0 + 32, { font: L.F.semi, track: 0, parent: root }));
        l.push(U.box(c, "CARD_Dash_Url", x0 + 380, y0 + 9, 560, 28, 14, C.white, { parent: root }));
        l.push(L.ellipse(c, "FX_Dash_Lock", 9, DD.mut, x0 + 398, y0 + 23, { parent: root }));
        var url = L.text(c, "TXT_Dash_Url", "dashboard.local/" + (page || "quarters").toLowerCase(), 14, DD.sec, x0 + 412, y0 + 28, { font: L.F.reg, track: 0, parent: root }); l.push(url);
        // sidebar (rounded bottom-left corner: a wider rounded rect, its right part covered by the body)
        l.push(L.rrect(c, "CARD_Dash_Side", SBW + 40, WH - TOPH, 18, DD.nav, x0 + (SBW + 40) / 2, y0 + TOPH + (WH - TOPH) / 2, { parent: root }));
        l.push(U.box(c, "CARD_Dash_Body", x0 + SBW, y0 + TOPH, WW - SBW, WH - TOPH, 0, C.white, { parent: root }));
        l.push(U.box(c, "CARD_Dash_Logo", x0 + 20, y0 + TOPH + 22, 34, 34, 8, C.bur, { parent: root }));
        l.push(L.text(c, "TXT_Dash_LogoH", "H", 20, C.white, x0 + 37, y0 + TOPH + 46, { just: "C", font: L.F.bold, track: 0, parent: root }));
        l.push(L.text(c, "TXT_Dash_App", "Head of media", 17, C.white, x0 + 66, y0 + TOPH + 45, { font: L.F.bold, track: 0, parent: root }));
        var nav = {}, ny0 = y0 + TOPH + 110;
        for (var n = 0; n < NAV.length; n++) {
            var ny = ny0 + n * 46, on = NAV[n] === page;
            var hl = U.box(c, "CARD_Dash_NavOn" + n, x0 + 12, ny - 25, SBW - 24, 38, 8, DD.navSel, { parent: root });
            var ic = U.box(c, "FX_Dash_NavIcon" + n, x0 + 26, ny - 15, 16, 16, 4, null, { parent: root, stroke: DD.navTxt, sw: 1.6 });
            var tOff = L.text(c, "TXT_Dash_Nav" + n, NAV[n], 16, DD.navTxt, x0 + 54, ny, { font: L.F.med, track: 0, parent: root });
            var tOn = L.text(c, "TXT_Dash_NavW" + n, NAV[n], 16, C.white, x0 + 54, ny, { font: L.F.semi, track: 0, parent: root });
            var ttl = L.text(c, "TXT_Dash_Title" + n, NAV[n], 24, DD.ink, x0 + SBW + 30, y0 + TOPH + 41, { font: L.F.bold, track: -10, parent: root });
            L.opa(hl).setValue(on ? 100 : 0); L.opa(tOn).setValue(on ? 100 : 0); L.opa(ttl).setValue(on ? 100 : 0);
            nav[NAV[n]] = { on: [hl, tOn, ttl] }; l.push(ic, tOff); if (on) l.push(hl, tOn, ttl);
        }
        l.push(L.ellipse(c, "FX_Dash_Me", 32, L.hex("3a3a42"), x0 + 36, y0 + WH - 40, { parent: root }));
        l.push(L.text(c, "TXT_Dash_MeP", "P", 15, C.white, x0 + 36, y0 + WH - 35, { just: "C", font: L.F.bold, track: 0, parent: root }));
        l.push(L.text(c, "TXT_Dash_MeName", "Pierre", 15, DD.navTxt, x0 + 60, y0 + WH - 35, { font: L.F.med, track: 0, parent: root }));
        // top bar of the content area
        l.push(U.line(c, "FX_Dash_HeadLine", x0 + SBW, y0 + TOPH + HDRH, WW / 2, y0 + TOPH + HDRH, DD.line, 1, root));
        l.push(U.box(c, "CARD_Dash_Search", WW / 2 - 400, y0 + TOPH + 13, 250, 38, 10, L.hex("f2f2f4"), { parent: root }));
        var sr = U.search(c, "FX_Dash_Search", WW / 2 - 378, y0 + TOPH + 32, 16, DD.mut, root); l = l.concat(sr);
        l.push(L.text(c, "TXT_Dash_Search", "Search", 15, DD.mut, WW / 2 - 360, y0 + TOPH + 37, { font: L.F.reg, track: 0, parent: root }));
        l.push(L.path(c, "FX_Dash_Bell", [[WW / 2 - 118, y0 + TOPH + 40], [WW / 2 - 114, y0 + TOPH + 24], [WW / 2 - 106, y0 + TOPH + 21], [WW / 2 - 98, y0 + TOPH + 24], [WW / 2 - 94, y0 + TOPH + 40]], { closed: true, stroke: DD.sec, sw: 2, trim: false, parent: root }));
        l.push(L.ellipse(c, "FX_Dash_BellDot", 7, C.bur, WW / 2 - 96, y0 + TOPH + 22, { parent: root }));
        l.push(L.ellipse(c, "FX_Dash_Av", 34, C.bur, WW / 2 - 56, y0 + TOPH + 32, { parent: root }));
        l.push(L.text(c, "TXT_Dash_AvP", "P", 16, C.white, WW / 2 - 56, y0 + TOPH + 38, { just: "C", font: L.F.bold, track: 0, parent: root }));
        var cn = L.camNull(c, "CONTENT", 0, 0); cn.parent = root; L.pos(cn).setValue([CX, CY]);   // scaled in fin(): AE compensates children parented to a scaled null
        if (t !== undefined) { K.gate(l, t); for (var a = 0; a < l.length; a++) L.appear(l[a], t + 0.01 * a, { dy: 30 }); }
        var fin = function () { L.scl(cn).setValue([CS * 100, CS * 100]); if (t !== undefined) L.K(L.scl(root), [[t, [96, 96]], [t + 0.5, [100, 100]]], "out"); };
        return { p: cn, root: root, all: l, nav: nav, url: url, bg: bg, fin: fin };
    }
    function navTo(w, from, to, t) {   // switch the sidebar item, the page title and the URL
        for (var i = 0; i < 3; i++) { L.K(L.opa(w.nav[from].on[i]), [[t, 100], [t + 0.12, 0]], "lin"); L.K(L.opa(w.nav[to].on[i]), [[t, 0], [t + 0.12, 100]], "lin"); }
        U.count(w.url, [[0, "dashboard.local/" + from.toLowerCase()], [t, "dashboard.local/" + to.toLowerCase()]]);
    }
    function tabs(c, w, tIn) {   // Quarters / Teams tabs: light pills (+ burgundy "on" twins, hidden; switch with tabOn/tabOff)
        var o = {}, P = [["Quarters", -560], ["Teams", -390]]; o.all = [];
        for (var i = 0; i < 2; i++) {
            var off = K.pill(c, "Tab" + P[i][0], P[i][0], P[i][1], -350, { size: 24, w: 150, fill: C.card, col: C.sec, ref: null, parent: w.p });
            var on = K.pill(c, "Tab" + P[i][0] + "On", P[i][0], P[i][1], -350, { size: 24, w: 150, ref: "Accent", fill: C.bur, parent: w.p });
            if (tIn !== undefined) { K.gate(off.all, tIn); K.pop(off.all, tIn); }
            o[P[i][0]] = { off: off, on: on }; o.all = o.all.concat(off.all, on.all);
        }
        return o;
    }
    function tabOn(p, t) { L.K(L.opa(p.on.bg), [[0, 0], [t, 0], [t + 0.12, 100]], "lin"); L.K(L.opa(p.on.t), [[0, 0], [t, 0], [t + 0.12, 100]], "lin"); K.bump(p.on.bg, t, 1.08); }
    function tabSwap(a, b, t) { L.K(L.opa(a.on.bg), [[0, 100], [t, 100], [t + 0.15, 0]], "lin"); L.K(L.opa(a.on.t), [[0, 100], [t, 100], [t + 0.15, 0]], "lin"); tabOn(b, t); }
    function cursor(c, W, pts) {   // arrow cursor moving through [t, [x, y], click?]
        var cur = L.path(c, "FX_Cursor", [[0, 0], [0, 38], [10, 29], [18, 46], [25, 43], [17, 26], [30, 26]], { closed: true, fill: C.white, stroke: C.ink, sw: 3, trim: false, parent: W });
        L.tr(cur, "ADBE Anchor Point").setValue([0, 0]);
        var k = []; for (var i = 0; i < pts.length; i++) k.push([pts[i][0], pts[i][1]]);
        L.pos(cur).setValue(pts[0][1]); L.K(L.pos(cur), k, "io");
        K.gate([cur], pts[0][0]); L.appear(cur, pts[0][0], {});
        for (var j = 0; j < pts.length; j++) if (pts[j][2]) L.K(L.scl(cur), [[pts[j][0], [100, 100]], [pts[j][0] + 0.08, [80, 80]], [pts[j][0] + 0.2, [100, 100]]], "out");
        return cur;
    }

    // ===================================================== S33  17:18.7-18:25.6  step 6: the head of media dashboard -> quarters tab
    var sc = K.scene("S33_Step06Dashboard", K.fr(L.w(5401) - 0.1), K.fr((L.w(5668, 1) + L.w(5681)) / 2), "S33"), c = sc.c, T = sc.T, D = sc.d;
    var W = K.world(c), all = [];
    var hs = K.host(c, sc.cs, PIP, 0.04, 0.56);   // no grow-back: S34 continues
    var s6 = L.text(c, "TXT_Step", "Step 06", 34, C.sec, 140, 150, { font: L.F.semi, track: 20, parent: W });
    var s6t = L.text(c, "TXT_StepTitle", "Head of media dashboard", 72, C.ink, 140, 240, { track: -40, parent: W });
    var s6r = L.rrect(c, "FX_StepRule", 140, 6, 3, C.bur, 210, 280, { ref: "Accent", parent: W }); L.tr(s6r, "ADBE Anchor Point").setValue([-70, 0]); L.pos(s6r).setValue([140, 280]);
    L.appear(s6, T(5402), { dy: 16 }); K.gate([s6t], T(5410)); L.appear(s6t, T(5410), { dy: 24 }); K.gate([s6r], T(5412)); L.appear(s6r, T(5412), {}); K.grow(s6r, T(5412));
    // "take this video's transcript, put it in your Claude and build it for your own team"
    var CH = [["Transcript", 5422, 250], ["Claude", 5427, 560], ["Your own dashboard", 5433, 900]], chips = [];
    for (var i = 0; i < 3; i++) {
        var cp = K.pill(c, "Chain" + i, CH[i][0], CH[i][2], 370, { size: 28, fill: i === 2 ? C.bur : C.white, ref: i === 2 ? "Accent" : null, col: i === 2 ? C.white : C.ink, parent: W });
        if (i < 2) L.shadow(cp.bg, 4, 20, 20);
        K.gate(cp.all, T(CH[i][1])); K.pop(cp.all, T(CH[i][1])); chips = chips.concat(cp.all);
        if (i > 0) { var ar = L.path(c, "FX_ChainArrow" + i, [[CH[i - 1][2] + 110, 370], [CH[i][2] - (i === 2 ? 170 : 90), 370]], { stroke: C.mut, sw: 4, parent: W }); L.K(ar.trimEnd, [[T(CH[i][1]) - 0.1, 0], [T(CH[i][1]) + 0.15, 100]], "out"); chips.push(ar); }
    }
    K.hideAll(chips, T(5440) - 0.2, 0.2);
    // founder -- team: disconnected; then a head of media in between; context = pick one detail out of many
    var F = [330, 660], H = [800, 660], TM = [1250, 660];
    var fo = L.token(c, "Founder", F[0], F[1], 110, { parent: W, active: true }); L.hold0(fo.on, 0);
    var foL = L.text(c, "TXT_Founder", "Founder", 28, C.ink, F[0], F[1] + 95, { just: "C", parent: W, font: L.F.semi, track: 0 });
    var team = []; for (var m = 0; m < 3; m++) { var tt = L.token(c, "Team" + m, TM[0] - 90 + m * 90, TM[1] + (m === 1 ? -30 : 10), 84, { parent: W }); team.push(tt.l); }
    var tmL = L.text(c, "TXT_ContentTeam", "Content team", 28, C.ink, TM[0], TM[1] + 95, { just: "C", parent: W, font: L.F.semi, track: 0 });
    var t0 = T(5441); K.gate([fo.l, foL, tmL].concat(team), t0); L.appear(fo.l, t0, { from: 0.4 }); L.appear(foL, t0, {}); for (var m2 = 0; m2 < 3; m2++) L.appear(team[m2], t0 + 0.1 + m2 * 0.05, { from: 0.4 }); L.appear(tmL, t0 + 0.2, {});
    var la = L.path(c, "FX_LinkA", [[F[0] + 70, F[1]], [(F[0] + TM[0]) / 2 - 6, F[1]]], { stroke: C.ink, sw: 5, parent: W }), lb = L.path(c, "FX_LinkB", [[(F[0] + TM[0]) / 2 + 6, F[1]], [TM[0] - 150, F[1]]], { stroke: C.ink, sw: 5, parent: W });
    L.K(la.trimEnd, [[t0 + 0.2, 0], [t0 + 0.5, 100]], "out"); L.K(lb.trimEnd, [[t0 + 0.3, 0], [t0 + 0.6, 100]], "out");
    var tDis = T(5447); L.K(L.pos(la), [[tDis, [0, 0]], [tDis + 0.3, [-40, 26]]], "out"); L.K(L.pos(lb), [[tDis, [0, 0]], [tDis + 0.3, [40, -26]]], "out");
    L.K(L.opa(la), [[tDis, 100], [tDis + 0.3, 30]], "lin"); L.K(L.opa(lb), [[tDis, 100], [tDis + 0.3, 30]], "lin");
    var hm = L.token(c, "HeadOfMedia", H[0], H[1], 100, { parent: W, active: true }); L.hold0(hm.l, 0);
    var hmL = L.text(c, "TXT_HeadOfMedia", "Head of media", 28, C.bur, H[0], H[1] + 95, { just: "C", parent: W, font: L.F.semi, track: 0 });
    var tH = T(5468); K.gate([hm.on, hmL], tH); L.appear(hm.on, tH, { from: 0.3 }); L.appear(hmL, tH, { dy: 10 });
    L.K(L.opa(la), [[tH, 30], [tH + 0.2, 0]], "lin"); L.K(L.opa(lb), [[tH, 30], [tH + 0.2, 0]], "lin");
    var hl1 = L.path(c, "FX_HoMLinkF", [[F[0] + 70, F[1]], [H[0] - 66, H[1]]], { stroke: C.bur, sw: 5, strokeRef: "Accent", parent: W }), hl2 = L.path(c, "FX_HoMLinkT", [[H[0] + 66, H[1]], [TM[0] - 150, TM[1]]], { stroke: C.bur, sw: 5, strokeRef: "Accent", parent: W });
    L.K(hl1.trimEnd, [[tH + 0.2, 0], [tH + 0.5, 100]], "out"); L.K(hl2.trimEnd, [[tH + 0.3, 0], [tH + 0.6, 100]], "out");
    // "you don't need every detail of every project ... select which context you need"
    var det = [], pick = null;
    for (var dr = 0; dr < 3; dr++) for (var dc = 0; dc < 6; dc++) {
        var dx = 590 + dc * 84, dy = 380 + dr * 62, dd = L.rrect(c, "CARD_Detail" + dr + "_" + dc, 70, 46, 10, C.white, dx, dy, { parent: W }); L.shadow(dd, 3, 12, 18);
        var td = T(5488) + (dr * 6 + dc) * 0.03; K.gate([dd], td); L.appear(dd, td, { from: 0.5 }); det.push(dd);
        if (dr === 1 && dc === 2) pick = { l: dd, p: [dx, dy] };
    }
    var tP = T(5501);
    var pb = L.rrect(c, "FX_Pick", 80, 56, 14, null, pick.p[0], pick.p[1], { stroke: C.bur, sw: 5, strokeRef: "Accent", parent: W }); K.gate([pb], tP); L.appear(pb, tP, { from: 1.3 });
    L.K(L.pos(pick.l), [[tP + 0.3, pick.p], [T(5505, 1) + 0.3, [F[0], F[1] - 140]]], "io"); L.K(L.pos(pb), [[tP + 0.3, pick.p], [T(5505, 1) + 0.3, [F[0], F[1] - 140]]], "io");
    for (var dz = 0; dz < det.length; dz++) if (det[dz] !== pick.l) L.K(L.opa(det[dz]), [[tP, 100], [tP + 0.3, 30]], "lin");
    L.K(L.opa(fo.on), [[T(5505) - 0.01, 0], [T(5505) + 0.1, 100]], "lin");
    // "as a founder: this new marketing thing, this new offer ... this guy's not performing ... not as many shout-outs"
    var nmk = K.pill(c, "Marketing", "New marketing", F[0], 430, { size: 24, fill: C.card, col: C.ink, ref: null, parent: W }); K.gate(nmk.all, T(5519)); K.pop(nmk.all, T(5519));
    var nof = K.pill(c, "Offer", "New offer", F[0], 370, { size: 24, fill: C.card, col: C.ink, ref: null, parent: W }); K.gate(nof.all, T(5527)); K.pop(nof.all, T(5527));
    K.hideAll(det.concat([pb]), T(5519) - 0.1, 0.2);
    var flag = L.ellipse(c, "FX_Flag", 40, C.bur, TM[0] + 120, TM[1] - 40, { ref: "Accent", parent: W }), flt = L.text(c, "TXT_Flag", "!", 28, C.white, TM[0] + 120, TM[1] - 30, { just: "C", parent: W, track: 0 });
    K.gate([flag, flt], T(5567)); L.appear(flag, T(5567), { from: 0.3 }); L.appear(flt, T(5567), { from: 0.3 });
    var fsh = K.pill(c, "FewerShouts", "Fewer shout-outs", TM[0], TM[1] + 170, { size: 24, fill: C.white, col: C.sec, ref: null, parent: W, stroke: C.line, sw: 3 }); K.gate(fsh.all, T(5577)); K.pop(fsh.all, T(5577));
    var p2 = [fo.l, fo.on, foL, tmL, la, lb, hm.on, hmL, hl1, hl2, flag, flt].concat(team, nmk.all, nof.all, fsh.all, [s6, s6t, s6r]);
    K.hideAll(p2, T(5593) - 0.1, 0.2);   // "here's the solution"
    // the dashboard: "two tabs ... the first tab is the quarters tab"
    var w = dash(c, W, T(5598), "Quarters"), tb = tabs(c, w, T(5610)); tabOn(tb.Quarters, T(5615)); L.K(L.opa(tb.Teams.on.bg), [[0, 0]], "lin"); L.K(L.opa(tb.Teams.on.t), [[0, 0]], "lin");
    var org = L.text(c, "TXT_Organic", "Organic", 24, C.sec, -620, -265, { parent: w.p, font: L.F.semi, track: 0 }), tq = L.text(c, "TXT_ThisQuarter", "This quarter", 46, C.ink, -620, -205, { parent: w.p, track: -30 });
    K.gate([tq], T(5622)); L.appear(tq, T(5622), { dy: 14 }); K.gate([org], T(5667)); L.appear(org, T(5667), { dy: 8 });
    var PL = ["Long form", "Short form", "Written"], gl = [], st = [];
    for (var g = 0; g < 3; g++) {
        var gy = -90 + g * 150, tg = T(5626) + g * 0.12;
        var gc = L.rrect(c, "CARD_Goal" + g, 1300, 124, 20, C.card, 0, gy, { parent: w.p });
        var gt = L.text(c, "TXT_Goal" + g, "Goal " + (g + 1), 34, C.ink, -610, gy + 12, { parent: w.p, track: -20 });
        K.gate([gc, gt], tg); L.appear(gc, tg, { dy: 20 }); L.appear(gt, tg, { dx: -12 }); gl.push(gc, gt);
        for (var pl = 0; pl < 3; pl++) {
            var px = -400 + pl * 270, tp = T(5638) + g * 0.08 + pl * 0.05, frac = [[0.8, 0.65, 0.9], [0.7, 0.85, 0.6], [0.35, 0.3, 0.45]][g][pl];
            var pt = L.text(c, "TXT_Plat" + g + pl, PL[pl], 20, C.sec, px, gy - 14, { parent: w.p, font: L.F.semi, track: 0 });
            var ptr = K.bar(c, "FX_PlatTrack" + g + pl, 220, px, gy + 22, C.line, w.p, 12), pf = K.bar(c, "FX_PlatFill" + g + pl, 220, px, gy + 22, g === 2 ? C.mut : C.ink, w.p, 12);
            K.gate([pt, ptr, pf], tp); L.appear(pt, tp, {}); L.appear(ptr, tp, {}); L.appear(pf, tp, {}); L.K(L.scl(pf), [[tp, [0, 100]], [tp + 0.6, [frac * 100, 100]]], "out");
            gl.push(pt, ptr, pf);
        }
        var ok = g < 2, sp = K.pill(c, "Status" + g, ok ? "On track" : "Behind", 520, gy, { size: 22, w: 150, fill: ok ? C.bur : C.white, ref: ok ? "Accent" : null, col: ok ? C.white : C.bur, parent: w.p, stroke: ok ? null : C.bur, sw: 3 });
        var ts = T(ok ? 5647 : 5650) + g * 0.1; K.gate(sp.all, ts); K.pop(sp.all, ts); st = st.concat(sp.all);
    }
    var up = K.pill(c, "Updated", "\u25CF  Updated", 560, -350, { size: 20, fill: C.card, col: C.sec, ref: null, parent: w.p }); K.gate(up.all, T(5652)); K.pop(up.all, T(5652));
    K.hideAll([org, tq].concat(gl, st, up.all), D - 0.24, 0.16);   // the window stays (S34 continues in it)
    w.fin();
    out.push(K.done(sc));

    // ===================================================== S34  18:25.6-19:45.4  the teams tab: by format -> click a member -> ownership, scorecards, AI notes; Lucas; last week
    sc = K.scene("S34_TeamsTab", sc.end, K.fr((L.w(6018, 1) + L.w(6019)) / 2), "S34"); c = sc.c; T = sc.T; D = sc.d;
    W = K.world(c); all = [];
    hs = K.host(c, sc.cs, PIP, -1, -0.5);
    w = dash(c, W, undefined, "Quarters");
    tb = tabs(c, w);
    var tT = T(5686); tabSwap(tb.Quarters, tb.Teams, tT); navTo(w, "Quarters", "Teams", tT);   // "the second tab is the teams tab"
    var COLS = [["Short form", -520, 5717], ["Long form", -250, 5719], ["Written", 20, 5722]], mem = {};
    for (var cI = 0; cI < 3; cI++) {
        var cx = COLS[cI][1], hp = K.pill(c, "Col" + cI, COLS[cI][0], cx, -250, { size: 24, w: 230, fill: C.ink, ref: "Ink", parent: w.p });
        K.gate(hp.all, T(COLS[cI][2])); K.pop(hp.all, T(COLS[cI][2])); all = all.concat(hp.all);
        for (var r = 0; r < 2; r++) {
            var my = -150 + r * 110, tm2 = T(5704) + (cI * 2 + r) * 0.07;
            var mc = L.rrect(c, "CARD_Member" + cI + r, 240, 92, 18, C.white, cx, my, { parent: w.p, stroke: C.line, sw: 2 }); L.shadow(mc, 3, 14, 18);
            var mt = L.token(c, "Member" + cI + r, cx - 78, my, 60, { parent: w.p, active: true }); L.hold0(mt.on, 0);
            var mb = L.text(c, "TXT_MemberRole" + cI + r, [["Editor", "Designer"], ["Editor", "Scriptwriter"], ["Writer", "Strategist"]][cI][r], 22, C.ink, cx - 36, my + 8, { parent: w.p, font: L.F.semi, track: -10 });
            K.gate([mc, mt.l, mb], tm2); L.appear(mc, tm2, { from: 0.7 }); L.appear(mt.l, tm2, { from: 0.5 }); L.appear(mb, tm2, {});
            mem[cI + "" + r] = { c: mc, t: mt, b: mb, p: [cx, my] }; all.push(mc, mt.l, mt.on, mb);
        }
        K.bump(hp.bg, T(5731), 1.08);
    }
    // the member panel (built twice: a first member, then Lucas)
    function panel(tag, tOpen, tClose, lucas) {
        var pn = L.camNull(c, "PANEL_" + tag, 0, 0); pn.parent = w.p; L.pos(pn).setValue([420, 40]);
        var pbg = L.rrect(c, "CARD_Panel" + tag, 500, 740, 26, C.white, 0, 0, { parent: pn, stroke: C.line, sw: 2 }); L.shadow(pbg, 10, 50, 25);
        var ptk = L.token(c, "Panel" + tag, -190, -310, 70, { parent: pn, active: true }); L.hold0(ptk.l, 0);
        var pnm = lucas ? L.text(c, "TXT_PanelName" + tag, "Lucas", 36, C.ink, -140, -298, { parent: pn, track: -20 }) : K.bar(c, "FX_PanelName" + tag, 140, -140, -310, C.ink, pn, 16);
        var wkT = K.pill(c, "Week" + tag, "This week", 160, -310, { size: 20, w: 140, fill: C.card, col: C.sec, ref: null, parent: pn });
        var s1 = L.text(c, "TXT_Own" + tag, "Ownership", 26, C.bur, -210, -220, { parent: pn, font: L.F.bold, track: 0 });
        var s2 = L.text(c, "TXT_Score" + tag, "Scorecards", 26, C.bur, -210, -10, { parent: pn, font: L.F.bold, track: 0 });
        var s3 = L.text(c, "TXT_Notes" + tag, "AI notes \u00B7 last meeting", 26, C.bur, -210, 170, { parent: pn, font: L.F.bold, track: 0 });
        var parts = [pbg, ptk.on, pnm].concat(wkT.all, [s1]), own = [], sco = [], nts = [];
        var OB = lucas ? [["Long form video editing", 5899], ["Publishing the video", 5902]] : null;
        for (var b = 0; b < 3; b++) {
            var by = -175 + b * 45, dt = L.ellipse(c, "FX_OwnDot" + tag + b, 14, C.bur, -205, by, { ref: "Accent", parent: pn }), bl;
            if (lucas && b < 2) bl = L.text(c, "TXT_OwnItem" + tag + b, OB[b][0], 24, C.ink, -186, by + 9, { parent: pn, font: L.F.semi, track: -10 });
            else bl = K.bar(c, "FX_OwnBar" + tag + b, [300, 240, 270][b], -186, by, C.line, pn, 12);
            var tb2 = lucas && b < 2 ? T(OB[b][1]) : (lucas ? tOpen + 0.3 : T(5751) + b * 0.1);
            K.gate([dt, bl], tb2); L.appear(dt, tb2, { from: 0.3 }); L.appear(bl, tb2, { dx: -10 }); if (!(lucas && b < 2)) K.grow(bl, tb2);
            own.push(dt, bl);
        }
        for (var d = 0; d < 7; d++) { var h0 = [60, 90, 50, 100, 80, 70, 95][d], sb = L.rrect(c, "FX_ScoreDay" + tag + d, 34, h0, 8, d === 3 ? C.bur : C.line, -190 + d * 50, 110 - h0 / 2, { parent: pn }); sco.push(sb); }
        for (var n = 0; n < 3; n++) nts.push(K.bar(c, "FX_NoteBar" + tag + n, [380, 320, 260][n], -210, 215 + n * 42, C.line, pn, 12));
        return { n: pn, all: parts.concat(own, [s2, s3], sco, nts), base: parts, own: own, s2: s2, s3: s3, sco: sco, nts: nts, wk: wkT, bg: pbg };
    }
    // first: "click on whoever's name" -> ownership, scorecards, AI notes
    var tc1 = T(5743), P1 = panel("A", tc1 + 0.1, T(5866), false);
    K.gate(P1.base, tc1 + 0.1); for (var a = 0; a < P1.base.length; a++) L.appear(P1.base[a], tc1 + 0.1 + a * 0.02, {}); L.K(L.pos(P1.n), [[tc1 + 0.1, [700, 40]], [tc1 + 0.45, [420, 40]]], "out");
    K.gate([P1.s2].concat(P1.sco), T(5788)); L.appear(P1.s2, T(5788), { dx: -10 }); for (var s = 0; s < P1.sco.length; s++) { L.appear(P1.sco[s], T(5804) - 0.4 + s * 0.06, {}); L.K(L.scl(P1.sco[s]), [[T(5804) - 0.4 + s * 0.06, [100, 0]], [T(5804) - 0.1 + s * 0.06, [100, 100]]], "out"); }
    K.gate([P1.s3].concat(P1.nts), T(5835)); L.appear(P1.s3, T(5835), { dx: -10 }); for (var n2 = 0; n2 < P1.nts.length; n2++) { L.appear(P1.nts[n2], T(5836) + n2 * 0.08, {}); K.grow(P1.nts[n2], T(5836) + n2 * 0.08); }
    K.bump(P1.s1 || P1.own[1], T(5770), 1.05);
    L.K(L.pos(P1.n), [[T(5866) - 0.3, [420, 40]], [T(5866), [760, 40]]], "io"); K.hideAll(P1.all, T(5866) - 0.15, 0.15);
    // "the long form editor here, Lucas" -> name on his card; "click on Lucas"
    var luc = mem["10"], lnm = L.text(c, "TXT_Lucas", "Lucas", 28, C.ink, luc.p[0] - 36, luc.p[1] + 10, { parent: w.p, track: -20 });
    K.gate([lnm], T(5870)); L.appear(lnm, T(5870), { dx: -8 }); L.hide(luc.b, T(5870), 0.08); L.K(L.opa(luc.t.on), [[T(5870), 0], [T(5870) + 0.1, 100]], "lin"); all.push(lnm);
    var tc2 = T(5892), P2 = panel("B", tc2 + 0.1, null, true);
    K.gate(P2.base, tc2 + 0.1); for (var a2 = 0; a2 < P2.base.length; a2++) L.appear(P2.base[a2], tc2 + 0.1 + a2 * 0.02, {}); L.K(L.pos(P2.n), [[tc2 + 0.1, [700, 40]], [tc2 + 0.45, [420, 40]]], "out");
    K.gate([P2.s2].concat(P2.sco), T(5921)); L.appear(P2.s2, T(5921), {}); for (var s3 = 0; s3 < P2.sco.length; s3++) { L.appear(P2.sco[s3], T(5921) + s3 * 0.06, {}); L.K(L.scl(P2.sco[s3]), [[T(5921) + s3 * 0.06, [100, 0]], [T(5921) + 0.3 + s3 * 0.06, [100, 100]]], "out"); }
    var hit = K.check(c, "Hitting", 170, -10, 44, P2.n); K.checkIn(hit, T(5926)); P2.all = P2.all.concat(hit.all);
    K.gate([P2.s3].concat(P2.nts), T(5952)); L.appear(P2.s3, T(5952), {}); for (var n3 = 0; n3 < P2.nts.length; n3++) { L.appear(P2.nts[n3], T(5952) + n3 * 0.08, {}); K.grow(P2.nts[n3], T(5952) + n3 * 0.08); }
    var nhl = L.rrect(c, "FX_NotesFocus", 460, 190, 18, null, 0, 240, { parent: P2.n, stroke: C.bur, sw: 5, strokeRef: "Accent" }); K.gate([nhl], T(5953)); L.appear(nhl, T(5953), { from: 1.1 }); P2.all.push(nhl);
    // "what happened last week ... the notes that week and the scorecard of that week"
    var lw = K.pill(c, "LastWeek", "\u2039  Last week", 160, -310, { size: 20, w: 140, ref: "Accent", fill: C.bur, parent: P2.n });
    K.gate(lw.all, T(5998)); K.pop(lw.all, T(5998)); L.hide(P2.wk.bg, T(5998), 0.1); L.hide(P2.wk.t, T(5998), 0.1); P2.all = P2.all.concat(lw.all);
    for (var f2 = 0; f2 < P2.nts.length; f2++) L.K(L.opa(P2.nts[f2]), [[T(6009), 100], [T(6009) + 0.1, 20], [T(6009) + 0.3, 100]], "lin");
    for (var f3 = 0; f3 < P2.sco.length; f3++) L.K(L.scl(P2.sco[f3]), [[T(6015), [100, 100]], [T(6015) + 0.12, [100, 40]], [T(6015) + 0.4, [100, 100]]], "out");
    // the cursor
    var cr = cursor(c, W, [[T(5739), [1300, 980]], [T(5743), M(-480, -140), true], [T(5866), M(-400, 300)], [T(5891), M(-210, -140), true], [T(5945), M(560, 250)], [T(5946), M(560, 250), true], [T(5996), M(560, -280)], [T(5998), M(560, -280), true]]);
    K.hideAll(all.concat(P2.all, [cr]), D - 0.24, 0.16);
    K.hideAll(tb.all, D - 0.24, 0.16);
    w.fin();
    out.push(K.done(sc));

    // ===================================================== S35  19:45.4-20:19.4  the data matters, not the UI -> data infrastructure -> AI turns it into the dashboard
    sc = K.scene("S35_DataFirst", sc.end, K.fr((L.w(6167, 1) + L.w(6203)) / 2), "S35"); c = sc.c; T = sc.T; D = sc.d;
    W = K.world(c); all = [];
    hs = K.host(c, sc.cs, PIP, -1, -0.5, D - 0.6, D - 0.06);
    w = dash(c, W, undefined, "Teams");
    // the "fancy UI": KPI tiles + tabs
    var ui = [];
    for (var k = 0; k < 4; k++) {
        var kx = -480 + k * 320, kc = L.rrect(c, "CARD_KPI" + k, 280, 200, 22, k === 1 ? C.bur : C.card, kx, -180, { parent: w.p, ref: k === 1 ? "Accent" : null });
        var kb = K.bar(c, "FX_KPI" + k, 160, kx - 110, -210, k === 1 ? C.white : C.ink, w.p, 18), kb2 = K.bar(c, "FX_KPIs" + k, 100, kx - 110, -160, k === 1 ? L.hex("e8c9cd") : C.line, w.p, 12);
        var ring = L.ellipse(c, "FX_KPIRing" + k, 60, null, kx + 80, -130, { parent: w.p, stroke: k === 1 ? C.white : C.bur, sw: 8 });
        var tk = 0.2 + k * 0.08; K.gate([kc, kb, kb2, ring], tk); L.appear(kc, tk, { from: 0.8 }); L.appear(kb, tk, {}); L.appear(kb2, tk, {}); L.appear(ring, tk, { from: 0.5 });
        ui.push([kc, kb, kb2, ring]);
    }
    var tb3 = tabs(c, w, 0.1); tabOn(tb3.Teams, 0.12); L.K(L.opa(tb3.Quarters.on.bg), [[0, 0]], "lin"); L.K(L.opa(tb3.Quarters.on.t), [[0, 0]], "lin");
    var uiTxt = L.text(c, "TXT_FancyUI", "Fancy UI", 30, C.sec, 600, 380, { just: "R", parent: w.p, font: L.F.semi, track: 0 }); K.gate([uiTxt], T(6042)); L.appear(uiTxt, T(6042), { dy: 10 });
    // "it's all cute, it's nice, you're gonna change it, doesn't matter" -> the UI falls away
    var tF = [6046, 6048, 6051, 6054];
    for (var u = 0; u < 4; u++) for (var u2 = 0; u2 < 4; u2++) {
        var lay = ui[u][u2], p0 = L.pos(lay).value, tf = T(tF[u]);
        L.K(L.pos(lay), [[tf, p0], [tf + 0.5, [p0[0] + (u - 1.5) * 30, p0[1] + 700]]], "io"); L.hide(lay, tf + 0.25, 0.25);
    }
    K.hideAll(tb3.all.concat([uiTxt]), T(6054), 0.2);
    // "what matters is that you have good data tracking" -> the table
    var dt0 = L.text(c, "TXT_Data", "Data", 64, C.ink, -620, -260, { parent: w.p, track: -40 }); K.gate([dt0], T(6063)); L.appear(dt0, T(6063), { dy: 20 });
    var HD = [["Member", -620, 6121], ["Date", -300, 6124], ["Notes", -60, 6115], ["Scorecard", 300, 6132]], tbl = [];
    for (var hI = 0; hI < 4; hI++) { var hx = L.text(c, "TXT_Head" + hI, HD[hI][0], 26, C.mut, HD[hI][1], -170, { parent: w.p, font: L.F.semi, track: 0 }); K.gate([hx], T(6063)); L.appear(hx, T(6063) + hI * 0.05, {}); tbl.push(hx); }
    var colHl = [];
    for (var hI2 = 0; hI2 < 4; hI2++) { var ch = L.rrect(c, "FX_ColFocus" + hI2, [280, 220, 330, 300][hI2], 610, 14, C.bur, HD[hI2][1] + [130, 100, 155, 140][hI2], 120, { parent: w.p, ref: "Accent", opa: 0 }); colHl.push(ch); L.K(L.opa(ch), [[T(HD[hI2][2]) - 0.01, 0], [T(HD[hI2][2]) + 0.1, 9], [T(HD[hI2][2]) + 1.4, 9], [T(HD[hI2][2]) + 1.7, 0]], "lin"); }
    for (var rI = 0; rI < 8; rI++) {
        var ry = -110 + rI * 70, tr = rI < 6 ? T(6063) + 0.15 + rI * 0.08 : T(6126) + (rI - 6) * 0.15;   // two more rows "over time"
        var rl = L.rrect(c, "FX_Row" + rI, 1300, 2, 1, C.line, 0, ry + 35, { parent: w.p });
        var rt = L.token(c, "Row" + rI, -600, ry, 46, { parent: w.p });
        var rd = K.bar(c, "FX_RowDate" + rI, 120, -300, ry, C.ink, w.p, 12);
        var rn = K.bar(c, "FX_RowNote" + rI, 220 + (rI * 47) % 100, -60, ry, C.line, w.p, 12);
        var rs = []; for (var q = 0; q < 5; q++) { var h1 = 12 + ((rI * 7 + q * 13) % 30); rs.push(L.rrect(c, "FX_RowScore" + rI + q, 16, h1, 4, q === 2 ? C.bur : C.mut, 310 + q * 26, ry + 12 - h1 / 2, { parent: w.p })); }
        var cells = [rl, rt.l, rd, rn].concat(rs); K.gate(cells, tr); for (var cI2 = 0; cI2 < cells.length; cI2++) L.appear(cells[cI2], tr + cI2 * 0.02, {});
        tbl = tbl.concat(cells);
    }
    K.bump(dt0, T(6105), 1.1);   // "data infrastructure"
    // "the AI can just turn that data into an actual nice dashboard"
    var ai = K.pill(c, "AI", "AI", 560, -265, { size: 30, w: 90, ref: "Accent", fill: C.bur, parent: w.p }); K.gate(ai.all, T(6157)); K.pop(ai.all, T(6157));
    var arr = L.path(c, "FX_AIArrow", [[440, -265], [80, -265]], { stroke: C.bur, sw: 5, strokeRef: "Accent", parent: w.p }); L.K(arr.trimEnd, [[T(6160), 0], [T(6160) + 0.3, 100]], "out");
    var nd = K.pill(c, "NiceDash", "Nice dashboard", -120, -265, { size: 30, parent: w.p }); K.gate(nd.all, T(6166)); K.pop(nd.all, T(6166));
    for (var z = 0; z < tbl.length; z += 3) K.bump(tbl[z], T(6162) + (z % 12) * 0.01, 1.03);
    K.hideAll(w.all.concat(tbl, colHl, [dt0, arr], ai.all, nd.all), D - 0.6, 0.2);
    K.top([hs[0], hs[1]]);
    w.fin();
    out.push(K.done(sc));

    // ===================================================== S36  20:24.0-20:54.8  name tag -> what I do -> CTA (over the A-roll, to the end)
    var END = L.SEQ_END;
    sc = K.scene("S36_NameTagCTA", K.fr(L.w(6214) - 0.1), END, "S36", true); c = sc.c; T = sc.T; D = sc.d;
    // name tag (Matt Gray G3, burgundy bar): "my name is Pierre Francois ... a fractional head of media"
    var tN = T(6217), bar = L.rrect(c, "CARD_NameBar", 620, 96, 10, C.bur, 1480, 380, { ref: "Accent" }); L.shadow(bar, 6, 30, 35);
    L.tr(bar, "ADBE Anchor Point").setValue([-310, 0]); L.pos(bar).setValue([1170, 380]);
    var nmT = L.text(c, "TXT_Name", "Pierre Francois", 60, C.white, 1200, 402, { track: -40 });
    var role = L.text(c, "TXT_Role", "Fractional head of media", 36, C.white, 1172, 470, { font: L.F.semi, track: -10, shadow: true });
    K.gate([bar], tN - 0.1); L.appear(bar, tN - 0.1, {}); L.K(L.scl(bar), [[tN - 0.1, [0, 100]], [tN + 0.18, [100, 100]]], "out");
    K.gate([nmT], tN); L.appear(nmT, tN, { dx: -16, d: 0.2 }); K.gate([role], T(6221)); L.appear(role, T(6221), { dy: 12 });
    // "I hire, train and run your content team"
    var BU = [["Hire", 6252], ["Train", 6253], ["Run your content team", 6255]], bl2 = [];
    for (var b3 = 0; b3 < 3; b3++) {
        var by2 = 590 + b3 * 100, dot = L.ellipse(c, "FX_BulletDot" + b3, 30, C.bur, 1190, by2 - 18, { ref: "Accent" });
        var bt = L.text(c, "TXT_Bullet" + b3, BU[b3][0], 56, C.white, 1230, by2, { track: -30, shadow: true });
        K.gate([dot, bt], T(BU[b3][1])); L.appear(dot, T(BU[b3][1]), { from: 0.3 }); L.appear(bt, T(BU[b3][1]), { dx: -14, d: 0.2 }); bl2.push(dot, bt);
    }
    K.hideAll(bl2, T(6287) - 0.15, 0.15);
    // "a YouTube brain, a strategy brain ... you just need to give me the vision"
    var yb = K.pill(c, "YTBrain", "YouTube brain", 1400, 600, { size: 34 }), sb2 = K.pill(c, "StratBrain", "Strategy brain", 1400, 700, { size: 34 });
    L.shadow(yb.bg, 6, 30, 35); L.shadow(sb2.bg, 6, 30, 35);
    K.gate(yb.all, T(6290)); K.pop(yb.all, T(6290)); K.gate(sb2.all, T(6293)); K.pop(sb2.all, T(6293));
    K.hideAll(yb.all.concat(sb2.all), T(6326), 0.15);
    var vi = K.pill(c, "Vision", "You bring the vision", 1440, 650, { size: 36, ref: "Accent", fill: C.bur }); L.shadow(vi.bg, 6, 30, 35);
    K.gate(vi.all, T(6327)); K.pop(vi.all, T(6327)); K.hideAll(vi.all.concat([bar, nmT, role]), T(6350) - 0.1, 0.15);
    // CTA pill (Matt Gray G5 in burgundy): "book a call in the description"
    var tC = T(6352), cta = L.camNull(c, "CTA", 960, 940);
    var cbg = L.rrect(c, "CARD_CTA", 860, 116, 58, C.pill, 0, 0, { parent: cta, ref: "Pill" }); L.opa(cbg).setValue(88); L.shadow(cbg, 8, 40, 40);
    var c1 = L.text(c, "TXT_CTA1", "BOOK A CALL", 42, C.white, -360, -6, { parent: cta, track: 40 });
    var c2 = L.text(c, "TXT_CTA2", "Link in the description", 28, L.hex("cfcfcf"), -360, 34, { parent: cta, font: L.F.reg, track: 0 });
    var dotC = L.ellipse(c, "FX_CTADot", 16, C.bur, -395, -18, { parent: cta, ref: "Accent" });
    var circ = L.ellipse(c, "FX_CTACircle", 92, C.bur, 400, 0, { parent: cta, ref: "Accent" });
    var arw = L.path(c, "FX_CTAArrow", [[400, -20], [400, 20], [386, 6], [400, 20], [414, 6]], { stroke: C.white, sw: 5, trim: false, parent: cta });
    K.gate([cbg, dotC], tC); L.appear(cbg, tC, { opa: 88 }); L.K(L.scl(cbg), [[tC, [40, 100]], [tC + 0.3, [100, 100]]], "out"); L.appear(dotC, tC, { from: 0.3 });
    K.gate([c1], tC + 0.1); L.appear(c1, tC + 0.1, { dx: -20, d: 0.25 }); K.gate([c2], tC + 0.2); L.appear(c2, tC + 0.2, { dx: -20, d: 0.25 });
    K.gate([circ, arw], tC + 0.35); L.appear(circ, tC + 0.35, {}); L.appear(arw, tC + 0.35, {});
    L.K(L.scl(circ), [[tC + 0.35, [0, 0]], [tC + 0.55, [108, 108]], [tC + 0.65, [100, 100]]], "out");
    L.pos(arw).expression = "var t0 = " + (tC + 0.8).toFixed(3) + "; time < t0 ? value : value + [0, Math.abs(Math.sin((time - t0) * 4)) * 6]";
    K.bump(cta, T(6407), 1.06);   // "book a call"
    L.K(L.scl(cta), [[tC, [100, 100]], [D, [103, 103]]], "lin");
    out.push(K.done(sc));
    return out.join(" || ");
})();
