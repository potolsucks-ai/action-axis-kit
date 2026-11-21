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
        var cn = L.camNull(c, "CONTENT", 0, 0); cn.parent = root; L.pos(cn).setValue([CX, CY]); L.scl(cn).setValue([CS * 100, CS * 100]);
        if (t !== undefined) { K.gate(l, t); for (var a = 0; a < l.length; a++) L.appear(l[a], t + 0.01 * a, { dy: 30 }); L.K(L.scl(root), [[t, [96, 96]], [t + 0.5, [100, 100]]], "out"); }
        return { p: cn, root: root, all: l, nav: nav, url: url, bg: bg };
    }
    function navTo(w, from, to, t) {   // switch the sidebar item, the page title and the URL
        for (var i = 0; i < 3; i++) { L.K(L.opa(w.nav[from].on[i]), [[t, 100], [t + 0.12, 0]], "lin"); L.K(L.opa(w.nav[to].on[i]), [[t, 0], [t + 0.12, 100]], "lin"); }
        U.count(w.url, [[0, "dashboard.local/" + from.toLowerCase()], [t, "dashboard.local/" + to.toLowerCase()]]);
    }
