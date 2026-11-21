// build_hook.jsx -- 8 Levels hook (0:00 -> "let's jump in here."), Mark Edler / Cashflow client look (same as 9 Ways): warm-white paper stage,
// IBM Plex Mono only (weights for hierarchy), deep teal ink, emerald / lamp amber / red pen, red-pen marker marks (A.pen), static camera,
// smooth ease, NO SHADOWS, minimal Apple-style text (appleIn), one caption line at a time, graphics start on A-roll cuts.
// Scenes: H01 host + caption, H02 8-step staircase (can't sell -> millions), H03 CPA licence card + 200 M&A deals + buyers/sellers,
// H04 roadmap (8 level cards, names blurred) + what every level covers, H05 host + disclaimer sheet, H06 host + "link below" card,
// H07 roadmap again, level 01 unblurs on "jump in". roadmapGrid() is reused by the body (one beat per level, cumulative).
// Cues: data/hook_spec.json (py/hook_spec.py, edit seconds). Host re-cut from the placed A-roll (data/timeline.json), audio off. Optional HOOK_ONLY.
$.evalFile(new File("F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/ae/lib.jsx"));
$.evalFile(new File("F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/ae/parts.jsx"));
(function () {
    var A = CF, C = CF.C, P = PARTS, OUT = [], LEAD = 0.03, ROOT = P.ROOT;
    var ONLY = (typeof HOOK_ONLY !== "undefined" && HOOK_ONLY) ? HOOK_ONLY : null;
    function want(n) { if (!ONLY) return true; for (var i = 0; i < ONLY.length; i++) if (ONLY[i] === n) return true; return false; }
    var SPEC = P.rd(ROOT + "_pipeline/data/hook_spec.json"), S = {};
    for (var q = 0; q < SPEC.length; q++) S[SPEC[q].id] = SPEC[q];
    function safe(n, fn) { try { fn(); OUT.push(n + " ok"); } catch (e) { var m = "?", ln = "?"; try { m = e.message; } catch (e1) {} try { ln = e.line; } catch (e2) {} OUT.push(n + " ERR " + m + " line " + ln); } }
    var appleIn = P.appleIn, appleOut = P.appleOut, measure = P.measure, kicker = P.kicker, card = P.card, group = P.group, hostComp = P.hostComp;
    A.FOLDER = "HOOK";

    // ================================================================ S1  host + one caption line at a time, red-pen underline on "eight levels"
    if (want("HOOK_01_OPEN")) safe("HOOK_01_OPEN", function () {
        var sp = S.HOOK_01_OPEN, T0 = sp.t0, c = A.comp(sp.id, sp.dur, C.black), rel = function (t) { return Math.max(0, t - T0 - LEAD); };
        var H = c.layers.add(hostComp("HOST_" + sp.id, sp.t0, sp.dur)); H.name = "HOST";
        P.scrim(c);
        var w = sp.caps[0][1], Y = 990, SZ = 58;   // "Your business today is at one of eight levels,"
        var txt = ["Your business today", "is at one of eight levels."], tIn = [Math.max(0, rel(w[0]) - 0.06), rel(w[3]) - 0.06];
        for (var i = 0; i < 2; i++) {
            var l = A.text(c, "CAP_" + (i + 1), txt[i], SZ, C.white, 960, Y, { font: A.SEMI, just: "C", track: 0 });
            appleIn(l, tIn[i], 6); if (i === 0) appleOut(l, tIn[1] - 0.1, 3);
            l.inPoint = A.snap(tIn[i]); l.outPoint = A.snap(i === 0 ? tIn[1] + 0.04 : c.duration);
        }
        var W2 = measure(c, txt[1], SZ, A.SEMI, 0), x2 = 960 - W2 / 2, wPre = measure(c, "is at one of ", SZ, A.SEMI, 0), wKey = measure(c, "eight levels", SZ, A.SEMI, 0);
        A.pen(c, "PEN_levels", "under", x2 + wPre + wKey / 2, Y + 22, wKey + 16, 0, rel(w[7]), { sw: 10 });
    });

    // ================================================================ S2  the staircase: 8 steps, level 1 can't be sold ($0, struck), level 8 sells for millions
    if (want("HOOK_02_LADDER")) safe("HOOK_02_LADDER", function () {
        var sp = S.HOOK_02_LADDER, T0 = sp.t0, c = A.comp(sp.id, sp.dur), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        A.stageBg(c);
        kicker(c, "8 levels", 150, 150, 0.02);
        var ttl = A.text(c, "TITLE", "Your level sets your price", 66, C.ink, 146, 236, { track: -30 }); appleIn(ttl, 0.04, 7);
        var st = P.staircase(c, r(sp.tLevel), 0.08);
        // level 1: $0 tag, red-pen strike ("whether you could sell it at all")
        var t1 = r(sp.tAtAll), b1 = st.bars[0];
        var tag1 = P.priceTag(c, "TAG_1", "$0", b1.x, b1.top - 70, C.card, C.ink); P.tagIn(c, tag1, t1);
        A.pen(c, "PEN_zero", "strike", b1.x, b1.top - 74, 170, 0, t1 + 0.3, { sw: 9 });
        // level 8: "$ millions" amber tag + red-pen circle
        var t8 = r(sp.tMillions), b8 = st.bars[7];
        var tag8 = P.priceTag(c, "TAG_8", "$ millions", b8.x, b8.top - 70, C.acc, C.ink); P.tagIn(c, tag8, t8 - 0.1);
        A.pen(c, "PEN_millions", "circle", b8.x, b8.top - 70, 330, 130, Math.min(t8 + 0.25, c.duration - 0.55));
    });

    // ================================================================ S3  who's talking: CPA licence card (live host photo) + 200 M&A deals + buyers & sellers
    if (want("HOOK_03_NAMETAG")) safe("HOOK_03_NAMETAG", function () {
        var sp = S.HOOK_03_NAMETAG, T0 = sp.t0, c = A.comp(sp.id, sp.dur), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        A.stageBg(c);
        kicker(c, "Who's talking", 150, 150, 0.02);
        var KX = 560, KY = 540, KW = 820, KH = 440;
        var kc = card(c, "LIC_card", KW, KH, KX, KY, C.card, C.ink);
        var band = A.rrect(c, "LIC_band", KW - 40, 56, 12, C.ink, KX, KY - KH / 2 + 50);
        var bt = A.text(c, "LIC_band_t", "CERTIFIED PUBLIC ACCOUNTANT", 24, C.white, KX, KY - KH / 2 + 59, { font: A.MED, just: "C", track: 120 });
        var PWd = 250, PHt = 300, phx = KX - KW / 2 + 40 + PWd / 2, phy = KY + 40;
        var photo = c.layers.add(hostComp("LIC_photo_host", sp.t0, sp.dur, PWd, PHt, 44, 116, 238)); photo.name = "LIC_photo"; photo.property("Position").setValue([phx, phy]);
        P.roundMask(photo, PWd, PHt, 16);
        var pfr = A.rrect(c, "LIC_photo_frame", PWd, PHt, 16, null, phx, phy, { stroke: C.ink, sw: 3 });
        var fx = phx + PWd / 2 + 40;
        var f1 = A.text(c, "LIC_f_name", "NAME", 20, C.sec, fx, KY - 92, { font: A.MED, track: 120 });
        var nm = A.text(c, "LIC_name", "Mark Edler", 60, C.ink, fx, KY - 34, { font: A.XB, track: -20 });
        var f2 = A.text(c, "LIC_f_title", "CREDENTIAL", 20, C.sec, fx, KY + 26, { font: A.MED, track: 120 });
        var tt = A.text(c, "LIC_title", "CPA", 44, C.ink, fx, KY + 76, { font: A.BOLD, track: 0 });
        var f3 = A.text(c, "LIC_f_focus", "FOCUS", 20, C.sec, fx, KY + 126, { font: A.MED, track: 120 });
        var fo = A.text(c, "LIC_focus", "Small business M&A", 30, C.ink, fx, KY + 168, { font: A.SEMI, track: -10 });
        var all = [kc, band, bt, photo, pfr, f1, f2, f3], g = group(c, "LIC_grp", KX, KY, all.concat([nm, tt, fo]));
        for (var i = 0; i < all.length; i++) A.fadeIn(all[i], 0.02, 7);
        A.anim(g.property("Position"), 0.02, 12, [KX, KY + 80], [KX, KY]);
        appleIn(nm, r(sp.tName), 8); appleIn(tt, r(sp.tCPA), 7); appleIn(fo, r(sp.tDeals) - 0.2, 8);
        // CPA seal on "I'm a CPA"
        var sx = KX + KW / 2 - 95, sy = KY + 70, ts = r(sp.tCPA) + 0.35;
        var s1 = A.circle(c, "SEAL_ring", 150, null, sx, sy, { stroke: C.neg, sw: 5 }), s2 = A.circle(c, "SEAL_ring2", 122, null, sx, sy, { stroke: C.neg, sw: 2 });
        var s3 = A.text(c, "SEAL_t", "CPA", 40, C.neg, sx, sy + 14, { font: A.XB, just: "C", track: 40 });
        var sg = group(c, "SEAL_grp", sx, sy, [s1, s2, s3]); sg.property("Rotation").setValue(-12);
        for (var j = 0; j < 3; j++) { [s1, s2, s3][j].property("Opacity").setValue(0); A.anim([s1, s2, s3][j].property("Opacity"), ts, 3, 0, 85); }
        A.anim(sg.property("Scale"), ts, 5, [160, 160], [100, 100]);
        // 200 M&A deals: counter + deal folders filling a 2 x 10 grid (each folder = 10 deals)
        var GX = 1130, td = r(sp.tDeals);
        var cnt = A.text(c, "DEALS_count", "200+", 120, C.ink, GX, 360, { font: A.XB, track: -30 }); A.counter(cnt, td, td + 0.9, 0, 200, "", "+");
        appleIn(cnt, td - 0.06, 6);
        var dl = A.text(c, "DEALS_label", "M&A deals worked on", 34, C.sec, GX + 4, 420, { font: A.MED, track: 0 }); appleIn(dl, r(sp.tMA) - 0.1, 7);
        for (var k = 0; k < 20; k++) {
            var fxk = GX + 30 + (k % 10) * 66, fyk = 500 + Math.floor(k / 10) * 74, fd = P.folder(c, "DEAL_" + (k + 1), fxk, fyk, k % 7 === 3 ? C.acc : C.slot);
            fd.property("Opacity").setValue(0); A.anim(fd.property("Opacity"), td + k * 0.045, 4, 0, 100); A.anim(fd.property("Position"), td + k * 0.045, 6, [fxk, fyk + 16], [fxk, fyk]);
        }
        // buyers <-> sellers
        var BY = 790, bx = GX + 120, sx2 = GX + 560;
        var pb = P.pill(c, "BUYERS", "Buyers", bx, BY, C.deep, C.white), ps = P.pill(c, "SELLERS", "Sellers", sx2, BY, C.ink, C.white);
        P.pillIn(pb, r(sp.tBuyers) - 0.06); P.pillIn(ps, r(sp.tSellers) - 0.06);
        var ar = P.arrow2(c, "ARROW_deal", bx + 120, sx2 - 120, BY); A.fadeIn(ar, r(sp.tSellers) + 0.1, 6);
    });

    // ================================================================ S4  roadmap: 8 level cards (only names blurred) + what each level covers
    if (want("HOOK_04_ROADMAP")) safe("HOOK_04_ROADMAP", function () {
        var sp = S.HOOK_04_ROADMAP, T0 = sp.t0, c = A.comp(sp.id, sp.dur), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        A.stageBg(c);
        kicker(c, "The roadmap", 150, 150, 0.02);
        var ttl = A.text(c, "TITLE", "The 8 levels of small business", 62, C.ink, 146, 236, { track: -30 }); appleIn(ttl, r(sp.tEight) - 0.2, 8);
        P.roadmapGrid(c, r(sp.tEight), 0.11, -1, 0);
        // for every level: what it looks like / what it's worth / the biggest blocker
        var lb = A.text(c, "EVERY_label", "AT EVERY LEVEL", 22, C.sec, 184, 812, { font: A.MED, track: 120 }); A.fadeIn(lb, r(sp.tLook) - 0.3, 6);
        var items = [["What it looks like", "eye", sp.tLook], ["What it's worth", "tag", sp.tWorth], ["The biggest blocker", "wall", sp.tBlocker]];
        for (var i = 0; i < 3; i++) {
            var x = 184 + i * 528, y = 900, t = r(items[i][2]) - 0.06;
            var ch = card(c, "EVERY_" + (i + 1) + "_card", 500, 110, x + 250, y), ic = P.miniIcon(c, "EVERY_" + (i + 1) + "_icon", items[i][1], x + 62, y);
            var tx = A.text(c, "EVERY_" + (i + 1) + "_t", items[i][0], 30, C.ink, x + 112, y + 11, { font: A.BOLD, track: -10 });
            var gg = group(c, "EVERY_" + (i + 1) + "_grp", x + 250, y, [ch, ic, tx]);
            A.fadeIn(ch, t, 6); A.fadeIn(ic, t, 6); appleIn(tx, t + 0.04, 7); A.anim(gg.property("Position"), t, 10, [x + 250, y + 30], [x + 250, y]);
        }
        var wb = measure(c, "biggest blocker", 30, A.BOLD, -10), wp = measure(c, "The ", 30, A.BOLD, -10);
        A.pen(c, "PEN_blocker", "under", 184 + 2 * 528 + 112 + wp + wb / 2, 932, wb + 12, 0, r(sp.tNext), { sw: 8 });
    });

    // ================================================================ S5  host + disclaimer sheet (left of the host), one line ticked per sentence
    if (want("HOOK_05_DISCLAIMER")) safe("HOOK_05_DISCLAIMER", function () {
        var sp = S.HOOK_05_DISCLAIMER, T0 = sp.t0, c = A.comp(sp.id, sp.dur, C.black), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        var H = c.layers.add(hostComp("HOST_" + sp.id, sp.t0, sp.dur)); H.name = "HOST";
        var SX = 330, SY = 520, SW = 500, SH = 520;
        var sheet = card(c, "SHEET", SW, SH, SX, SY, C.card, C.slot);
        var k = A.text(c, "KICKER", "Before we start", 30, C.neg, SX - SW / 2 + 40, SY - SH / 2 + 66, {});
        var hd = A.text(c, "SHEET_title", "Disclaimer", 46, C.ink, SX - SW / 2 + 38, SY - SH / 2 + 130, { font: A.XB, track: -20 });
        var rule = A.rrect(c, "SHEET_rule", SW - 80, 3, 1, C.slot, SX, SY - SH / 2 + 166);
        var g = group(c, "SHEET_grp", SX, SY, [sheet, k, hd, rule]);
        for (var a = 0; a < 4; a++) A.fadeIn([sheet, k, hd, rule][a], 0.02, 7);
        A.anim(g.property("Position"), 0.02, 12, [SX, SY + 60], [SX, SY]);
        var L = [["General education", sp.tEdu], ["Not financial or tax advice", sp.tAdv], ["Not a client relationship", sp.tClient], ["Talk to a professional", sp.tPro]];
        for (var i = 0; i < L.length; i++) {
            var y = SY - SH / 2 + 236 + i * 72, t = r(L[i][1]) - 0.06, x0 = SX - SW / 2 + 40;
            var box = A.rrect(c, "LINE_" + (i + 1) + "_box", 34, 34, 6, null, x0 + 17, y - 10, { stroke: C.ink, sw: 3 });
            var tx = A.text(c, "LINE_" + (i + 1), L[i][0], 26, C.ink, x0 + 54, y, { font: A.SEMI, track: -10 });
            A.fadeIn(box, t, 6); appleIn(tx, t, 7);
            A.pen(c, "PEN_tick" + (i + 1), "line", x0 + 6, y - 12, x0 + 26, y + 6, t + 0.35, { sw: 6, n: 3 });   // tick = two pen strokes
            A.pen(c, "PEN_tick" + (i + 1) + "b", "line", x0 + 26, y + 6, x0 + 48, y - 34, t + 0.45, { sw: 6, n: 3 });
        }
        var wp = measure(c, "Talk to a professional", 26, A.SEMI, -10);
        A.pen(c, "PEN_pro", "under", SX - SW / 2 + 94 + wp / 2, SY - SH / 2 + 236 + 3 * 72 + 18, wp + 10, 0, r(sp.tBuy), { sw: 7 });
    });

    // ================================================================ S6  host + "work with me" card, bobbing arrow down to the description
    if (want("HOOK_06_CTA")) safe("HOOK_06_CTA", function () {
        var sp = S.HOOK_06_CTA, T0 = sp.t0, c = A.comp(sp.id, sp.dur, C.black), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        var H = c.layers.add(hostComp("HOST_" + sp.id, sp.t0, sp.dur)); H.name = "HOST";
        var X = 330, Y = 760;
        var cd = card(c, "CTA_card", 500, 170, X, Y, C.card, C.slot);
        var t1 = A.text(c, "CTA_t1", "Work with Mark", 40, C.ink, X - 210, Y - 12, { font: A.XB, track: -20 });
        var t2 = A.text(c, "CTA_t2", "Info in the description", 26, C.sec, X - 210, Y + 40, { font: A.MED, track: 0 });
        var g = group(c, "CTA_grp", X, Y, [cd, t1, t2]);
        A.fadeIn(cd, r(sp.tWork) - 0.1, 6); appleIn(t1, r(sp.tWork), 7); appleIn(t2, r(sp.tBelow) - 0.1, 7);
        A.anim(g.property("Position"), r(sp.tWork) - 0.1, 10, [X, Y + 40], [X, Y]);
        var ar = P.downArrow(c, "CTA_arrow", X + 190, Y + 4); A.fadeIn(ar, r(sp.tBelow), 6);
        ar.property("Position").expression = "var t = Math.max(0, time - inPoint); value + [0, 9 * Math.sin(t * 4.2)];";   // slow bob
    });

    // ================================================================ S7  roadmap again: level 01 unblurs, turns amber, red-pen circle ("let's jump in")
    if (want("HOOK_07_JUMP")) safe("HOOK_07_JUMP", function () {
        var sp = S.HOOK_07_JUMP, T0 = sp.t0, c = A.comp(sp.id, sp.dur), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        A.stageBg(c);
        kicker(c, "The roadmap", 150, 150, -1);
        A.text(c, "TITLE", "The 8 levels of small business", 62, C.ink, 146, 236, { track: -30 });
        P.roadmapGrid(c, -1, 0, 0, r(sp.tJump));
    });

    A.save();
    return OUT.join(" | ") + (A.LOG.length ? " | LOG " + A.LOG.slice(0, 6).join("; ") : "");
})();
