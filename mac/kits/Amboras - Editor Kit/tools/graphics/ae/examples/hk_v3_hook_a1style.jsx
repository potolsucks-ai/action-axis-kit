// hk_v3.jsx - hook rebuilt in the Amboras 1 style (Phase 6b notes: "make the hook just like Amboras 1 ... needs to pop ...
// pull screenshots straight from the A/B recording ... everything in the hook needs to show the real thing" and "everything
// needs to remain fully visible on screen initially ... stick strictly to the Amboras 1 style").
// Amboras 1 hook grammar (Render/Amboras OpenAI dots.mp4): plain cream #F3EEEB board, no camera moves, small black Inter
// title at top centre built word by word on the spoken words, an orange sub-label under it, one centred composition of real
// screenshots in orange-framed browser cards / white chips, cards swap on a hard cut while the title stays, slow push only.
// Every element sits fully inside the frame (40 px+ margin after the 2.5 % drift). Same segment comps, in/outs and word
// frames as hk_v2, so the master's wipes keep working; each v2 segment is duplicated into _Archive/Hook_v2 first.
// Motion: house curve (SM.keys), cards settle 80 -> 100 % + defocus clears in 18 f, chips 12 f, words drop 6 f, motion blur.
// Shadows are built soft (wide margin, blur 110, Repeat Edge Pixels off) - see ae_shadow_fix2.jsx.
$.evalFile(new File("/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/hk_lib.jsx"));
var OUT = new File("/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/hk_v3_log.txt");
OUT.open("w"); function log(s) { OUT.writeln(s); }
function find(name) { for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name == name) return it; } return null; }

var CREAM = "#F3EEEB", TY = 300, SY = 450, TS = 120, SS = 84;

// ---------- soft shadow (same numbers as ae_shadow_fix.jsx) ----------
function soft(c, keepPos) {
    var D = 140, sh = c.layer("shadow");
    c.width += 2 * D; c.height += 2 * D;
    for (var j = 1; j <= c.numLayers; j++) { var L = c.layer(j); if (L.parent) continue; var p = P(L).value; P(L).setValue([p[0] + D, p[1] + D]); }
    var pill = c.height < 600, gb = sh.property("ADBE Effect Parade").property(1);
    if (!keepPos) P(sh).setValue([c.width / 2, c.height / 2 + (pill ? 15 : 30)]);
    O(sh).setValue(pill ? 16 : 20); gb.property(1).setValue(pill ? 66 : 110); gb.property(3).setValue(0);
    c.comment = "shadowfix";
    if (HK.meta[c.id] && HK.meta[c.id].m != null) HK.meta[c.id].m += D;
    return c;
}
// ---------- motion ----------
function popIn(L, f, dur, s0) {
    dur = dur || 18; s0 = s0 || 80; L.motionBlur = true;
    var s = S(L).value;
    SM.keys(S(L), [[f, [s[0] * s0 / 100, s[1] * s0 / 100]], [f + dur, s]]);
    SM.keys(O(L), [[f, 0], [f + 4, 100]]);
    var gb = L.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
    SM.keys(gb.property(1), [[f, 30], [f + Math.round(dur * 0.6), 0]]);
    return L;
}

try {
    app.beginUndoGroup("HK v3");
    var F_HOOK = HK.folder("01_Hook"), F_PRE = HK.folder("Precomps", F_HOOK), F_CARDS = HK.folder("Cards v3", F_PRE);
    var F_AS = HK.folder("Assets"), F_SCR = HK.folder("Screens", F_AS), F_WEB = HK.folder("Web", F_AS), F_LOGO = HK.folder("Logos", F_AS);
    var F_AR = HK.folder("Hook_v2", HK.folder("_Archive"));
    var I = {
        artE: HK.img("Web/art_ecommercenews_agentic-ai-takeover.png", F_WEB),
        artM: HK.img("Web/art_modernretail_shopping-agent-wars.png", F_WEB),
        artK: HK.img("Web/art_keyt_ai-shopping-agents.png", F_WEB),
        museChat: HK.img("Screens/muse_chat_crop.png", F_SCR),
        museStatus: HK.img("Screens/muse_status.png", F_SCR),
        museBrief: HK.img("Screens/muse_brief_block.png", F_SCR),
        sqGrid: HK.img("Screens/squatch_grid.png", F_SCR),
        sqHome: HK.img("Screens/squatch_home.png", F_SCR),
        dash: HK.img("Screens/amboras_dashboard.png", F_SCR),
        sfHome: HK.img("Screens/stoneface_home.png", F_SCR),
        dotsChat: HK.img("Screens/ab_dots_chat.png", F_SCR),
        variant: HK.img("Screens/ab_variant_benefits.png", F_SCR),
        xai: HK.img("Logos/logo_xai.png", F_LOGO),
        metaIcon: HK.img("Logos/logo_meta_icon.png", F_LOGO),
        openai: HK.img("Logos/logo_openai.png", F_LOGO),
        dotsLineup: HK.img("Logos/dots_lineup_cutout.png", F_LOGO),
        amb: HK.img("Logos/logo_amboras_icon.png", F_LOGO),
        slack: HK.img("Logos/logo_slack.png", F_LOGO)
    };
    function card(n, img, cw, opt) { opt = opt || {}; opt.fold = F_CARDS; opt.radius = opt.radius || 40; return soft(HK.card(n + "_v3", img, cw, opt)); }
    function web(n, img, cw, url) { return card(n, img, cw, { bar: url, border: HK.C.orange, bw: 10 }); }
    function pill(n, label, opt) { opt = opt || {}; opt.fold = F_CARDS; opt.shadow = 16; return soft(HK.pill(n + "_v3", label, opt)); }
    function whitePill(n, label, icon, size) { return pill(n, label, { fill: HK.C.white, text: HK.C.ink, stroke: HK.C.border, sw: 4, icon: icon, size: size || 92 }); }
    function orangePill(n, label, size) { return pill(n, label, { fill: HK.C.pill, text: HK.C.white, size: size || 92, font: "Inter-SemiBold" }); }
    function tile(n, logo, label, size) {
        var c = HK.comp(n + "_v3", size + 160, size + 300, 1440, F_CARDS), cx = c.width / 2, cy = 80 + size / 2;
        var sh = HK.shape(c, "shadow"); HK.rect(sh, size, size, size * 0.22, "#000000"); P(sh).setValue([cx, cy + 30]);
        sh.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
        var bg = HK.shape(c, "tile"); HK.rect(bg, size, size, size * 0.22, HK.C.white, HK.C.border, 4); P(bg).setValue([cx, cy]);
        var lg = c.layers.add(logo); var k = size * 0.5 / Math.max(logo.width, logo.height) * 100; S(lg).setValue([k, k]); P(lg).setValue([cx, cy]);
        var t = HK.text(c, label, "Inter-Bold", 84, HK.C.ink, -40); P(t).setValue([cx, 80 + size + 110]);
        return soft(c, true);
    }
    // segment: archive v2, empty, plain cream board + drift rig (no camera moves)
    function seg(name) {
        var c = find(name);
        if (!find(name + " (v2 archived)")) { var d = c.duplicate(); d.name = name + " (v2 archived)"; d.parentFolder = F_AR; }
        while (c.numLayers > 0) c.layer(1).remove();
        var rg = HK.rig(c);
        var bg = c.layers.addSolid(hex(CREAM), "BG cream", HK.W, HK.H, 1, c.duration); bg.moveToEnd();
        return { c: c, w: rg.world };
    }
    function put(sg, item, pos, name, f, dur, inF, outF) {
        var L = HK.place(sg.c, item, pos, sg.w, name);
        if (f != null) popIn(L, f, dur);
        if (inF != null) HK.span(L, inF, outF);
        return L;
    }
    // title row built word by word: words [[text, frame, colour?]]
    function title(sg, words, y, size, font, inF, outF) {
        var Ls = [], tot = 0, gap = Math.round(size * 0.28), i;
        for (i = 0; i < words.length; i++) { var t = HK.text(sg.c, words[i][0], font || "Inter-Bold", size, words[i][2] || HK.C.ink, -30); t.parent = sg.w; Ls.push(t); tot += HK.textW(t) + (i ? gap : 0); }
        var x = HK.W / 2 - tot / 2;
        for (i = 0; i < Ls.length; i++) { var w = HK.textW(Ls[i]); P(Ls[i]).setValue([x + w / 2, y]); HK.dropIn(Ls[i], words[i][1]); x += w + gap; if (inF != null) HK.span(Ls[i], inF, outF); }
        return Ls;
    }
    function sub(sg, str, f, inF, outF) { return title(sg, [[str, f, HK.C.orange]], SY, SS, "Inter-Bold", inF, outF); }
    // card image px -> comp px for a card layer at pos (scale 100)
    function scr(cc, pos, ix, iy) { var m = HK.map(cc, ix, iy); return [pos[0] - cc.width / 2 + m[0], pos[1] - cc.height / 2 + m[1]]; }
    function highlight(cc, rows, f, per) {
        var t = f;
        for (var i = 0; i < rows.length; i++) {
            var r = rows[i], a = HK.map(cc, r[0], r[2]), b = HK.map(cc, r[1], r[2]), h = r[3] * HK.meta[cc.id].s;
            var L = HK.shape(cc, "highlight " + (i + 1));
            HK.path(L, [[a[0] - 10, a[1]], [b[0] + 10, b[1]]], false, HK.C.hl, h, 1);
            L.blendingMode = BlendingMode.MULTIPLY; A(L).setValue([0, 0]); P(L).setValue([0, 0]);
            L.moveBefore(cc.layer("border"));
            HK.drawOn(L, t, t + per[i]); t += per[i];
        }
    }
    function line(sg, name, pts, f0, f1, inF, outF) {
        var s = HK.shape(sg.c, name); s.parent = sg.w; A(s).setValue([0, 0]); P(s).setValue([0, 0]);
        HK.path(s, pts, false, HK.C.orange, 12, 2); HK.ellipse(s, 34, HK.C.orange, pts[pts.length - 1]);
        HK.drawOn(s, f0, f1); s.moveBefore(sg.c.layer("BG cream"));
        if (inF != null) HK.span(s, inF, outF);
        return s;
    }

    // ---------- HK02 articles (25-130): "a pressing topic in e-commerce" - the real headlines, one card at a time ----------
    (function () {
        var a = 25, sg = seg("HK02_Articles"), Lf = function (f) { return f - a; }, end = 105;
        title(sg, [["A", Lf(28)], ["pressing", Lf(32)], ["topic", Lf(41)], ["in", Lf(74)], ["e-commerce", Lf(80), HK.C.orange]], TY, TS);
        var cE = web("CARD_Art_eCommerceNews", I.artE, 2240, "ecommercenews.com.au");
        var cM = web("CARD_Art_ModernRetail", I.artM, 2400, "modernretail.co");
        var cK = web("CARD_Art_KEYT", I.artK, 1640, "keyt.com");
        highlight(cE, [[1760, 2212, 352, 104], [1316, 1700, 472, 104]], Lf(39), [8, 6]);
        highlight(cM, [[378, 1430, 488, 112]], Lf(60), [12]);
        highlight(cK, [[131, 745, 107, 84]], Lf(81), [10]);
        put(sg, cE, [1920, 1260], "eCommerceNews", Lf(33), 18, 0, Lf(60));
        put(sg, cM, [1920, 1260], "Modern Retail", Lf(54), 18, Lf(54), Lf(81));
        put(sg, cK, [1920, 1260], "KEYT / Stacker", Lf(75), 18, Lf(75), end);
        log("HK02 ok");
    })();

    // ---------- HK03 agents (130-388): own computer -> customer side -> brand owner side ----------
    (function () {
        var a = 130, sg = seg("HK03_AgentsBoard"), Lf = function (f) { return f - a; }, B = Lf(197), C = Lf(258), end = Lf(388);
        // A "assistants that operate their own computer": Muse's real chat window + avatar + pill
        title(sg, [["Assistants", Lf(139)], ["that", Lf(148)], ["operate", Lf(156)], ["their", Lf(163)], ["own", Lf(169)], ["computer", Lf(174), HK.C.orange]], TY, TS, null, 0, B);
        put(sg, web("CARD_Muse_Chat", I.museChat, 1560, "meta.ai / Muse"), [1920, 1270], "Muse chat window", Lf(139), 18, 0, B);
        put(sg, card("CARD_Muse_Avatar", I.museStatus, 560, { bg: HK.C.white }), [2900, 820], "Muse avatar", Lf(150), 12, 0, B);
        put(sg, orangePill("PILL_ItsOwnComputer", "Its own computer", 96), [1920, 1985], "pill Its own computer", Lf(174), 12, 0, B);
        // B "help customers shop and choose products": the real Dr. Squatch grid, red box on "choose"
        title(sg, [["Help", B], ["customers", Lf(201)], ["shop", Lf(214)]], TY, TS, null, B, C);
        sub(sg, "Customer side", Lf(203), B, C);
        var cSq = web("CARD_Squatch_Grid", I.sqGrid, 3000, "drsquatch.com"), pSq = [1920, 1300];
        put(sg, cSq, pSq, "Squatch grid", B, 18, B, C);
        var tl = scr(cSq, pSq, 768, 360), br = scr(cSq, pSq, 1308, 1270);
        var rb = HK.shape(sg.c, "red box choose"); rb.parent = sg.w;
        HK.rect(rb, br[0] - tl[0] + 40, br[1] - tl[1] + 40, 16, null, HK.C.red, 12);
        P(rb).setValue([(tl[0] + br[0]) / 2, (tl[1] + br[1]) / 2]);
        HK.drawOn(rb, Lf(231), Lf(237)); HK.span(rb, B, C);
        // C "help brand owners run their store, staff, admin, refunds, autonomously": the real Amboras admin + the jobs
        title(sg, [["Help", C], ["brand", Lf(262)], ["owners", Lf(268)], ["run", Lf(285)], ["their", Lf(290)], ["store", Lf(294)]], TY, TS, null, C, end);
        sub(sg, "Brand owner side", Lf(270), C, end);
        put(sg, web("CARD_Amboras_Dashboard", I.dash, 2100, "admin.amboras.com"), [1920, 1170], "Amboras dashboard", C, 18, C, end);
        var row = [[whitePill("PILL_TalkToStaff", "Talk to staff", I.slack, 88), 317], [whitePill("PILL_HandleAdmin", "Handle admin", null, 88), 336],
                   [whitePill("PILL_Refunds", "Refunds", null, 88), 352], [orangePill("PILL_Autonomously", "Autonomously", 96), 365]];
        var gap = 48, tot = 0, i;
        for (i = 0; i < row.length; i++) tot += HK.meta[row[i][0].id].w + (i ? gap : 0);
        var x = 1920 - tot / 2;
        for (i = 0; i < row.length; i++) { var w = HK.meta[row[i][0].id].w; put(sg, row[i][0], [x + w / 2, 1930], "job " + (i + 1), Lf(row[i][1]), 12, C, end); x += w + gap; }
        log("HK03 ok");
    })();

    // ---------- HK08 the claim (409-483) ----------
    (function () {
        var a = 409, sg = seg("HK08_JarvisClaim"), Lf = function (f) { return f - a; };
        put(sg, orangePill("PILL_TheClaim", "THE CLAIM", 72), [1920, 760], "tag The claim", Lf(425), 12);
        title(sg, [["Jarvis", Lf(437)], ["for", Lf(448)], ["e-commerce", Lf(455), HK.C.orange]], 1090, 240, "Inter-Black");
        put(sg, pill("PILL_HasBeenReleased", "has been released?", { fill: HK.C.white, text: HK.C.ink2, stroke: HK.C.border, sw: 4, size: 92, font: "Inter-Bold" }), [1920, 1420], "has been released", Lf(470), 12);
        log("HK08 ok");
    })();

    // ---------- HK09 the big players (483-646): tiles on each name, their assistants under them ----------
    (function () {
        var a = 483, sg = seg("HK09_BigPlayers"), Lf = function (f) { return f - a; };
        title(sg, [["Largest", Lf(507)], ["tech", Lf(517)], ["companies", Lf(524)]], TY, TS);
        sub(sg, "Releasing personal assistants", Lf(600));
        var tiles = [["TILE_xAI", I.xai, "xAI", 546, 1120], ["TILE_Meta", I.metaIcon, "Meta", 567, 1920], ["TILE_OpenAI", I.openai, "OpenAI", 583, 2720]];
        for (var i = 0; i < tiles.length; i++) put(sg, tile(tiles[i][0], tiles[i][1], tiles[i][2], 400), [tiles[i][4], 1000], tiles[i][2] + " tile", Lf(tiles[i][3]), 14);
        put(sg, card("CARD_Muse_Avatar_Players", I.museStatus, 560, { bg: HK.C.white }), [1920, 1700], "Muse (Meta)", Lf(606), 14);
        put(sg, card("CARD_Dots_Lineup", I.dotsLineup, 760, { bg: HK.C.white }), [2720, 1700], "Dots (OpenAI)", Lf(612), 14);
        log("HK09 ok");
    })();

    // ---------- HK13 the test (726-856): the two real assistants side by side ----------
    (function () {
        var a = 726, sg = seg("HK13_TheTest"), Lf = function (f) { return f - a; }, W2 = Lf(835), end = Lf(856);
        title(sg, [["Meta", Lf(746)], ["Muse", Lf(757)], ["vs", Lf(763), HK.C.grey], ["OpenAI", Lf(769)], ["Dots", Lf(780)]], TY, TS);
        sub(sg, "Put to the test", Lf(796), Lf(796), W2);
        sub(sg, "In an e-commerce workflow", Lf(835), W2, end);
        put(sg, web("CARD_Muse_Test", I.museChat, 1380, "meta.ai / Muse"), [1060, 1220], "Muse card", Lf(746), 18);
        put(sg, whitePill("CHIP_MetaMuse", "Meta Muse", I.metaIcon, 84), [1060, 1950], "chip Meta Muse", Lf(757), 12);
        put(sg, web("CARD_Dots_Test", I.dotsChat, 1480, "chatgpt.com / Dots"), [2780, 1220], "Dots card", Lf(769), 18);
        put(sg, whitePill("CHIP_OpenAIDots", "OpenAI Dots", I.openai, 84), [2780, 1950], "chip OpenAI Dots", Lf(780), 12);
        log("HK13 ok");
    })();

    // ---------- HK16 roadmap (958-1295): "in this video" + three steps, one centred scene each ----------
    (function () {
        var a = 958, sg = seg("HK16_Roadmap"), Lf = function (f) { return f - a; }, S2 = Lf(1108), S3 = Lf(1216), end = Lf(1295);
        title(sg, [["In", Lf(960)], ["this", Lf(963)], ["video", Lf(966)]], TY, TS);
        // 1 "create a brand inspired by Dr. Squatch using Muse to research and generate a brief"
        sub(sg, "1   Brand brief", Lf(992), 0, S2);
        put(sg, web("CARD_Squatch_Home", I.sqHome, 1100, "drsquatch.com"), [760, 1250], "Dr Squatch home", Lf(1030), 18, 0, S2);
        line(sg, "arrow squatch-muse", [[1360, 1250], [1560, 1250]], Lf(1040), Lf(1048), 0, S2);
        put(sg, card("CARD_Muse_Avatar_Road", I.museStatus, 560, { bg: HK.C.white }), [1920, 1170], "Muse", Lf(1048), 14, 0, S2);
        put(sg, orangePill("PILL_Research", "Research", 84), [1920, 1480], "pill Research", Lf(1063), 12, 0, S2);
        line(sg, "arrow muse-brief", [[2280, 1250], [2480, 1250]], Lf(1085), Lf(1093), 0, S2);
        put(sg, card("CARD_Muse_Brief", I.museBrief, 900, {}), [3020, 1250], "brand brief", Lf(1095), 13, 0, S2);
        // 2 "use Amboras because it helps you connect these AI agents into your e-com store"
        sub(sg, "2   Build the store", Lf(1116), S2, S3);
        put(sg, whitePill("CHIP_Amboras", "Amboras", I.amb, 104), [1380, 1250], "Amboras hub", Lf(1121), 12, S2, S3);
        put(sg, whitePill("CHIP_Muse_Agent", "Muse", I.metaIcon, 88), [430, 900], "agent Muse", Lf(1169), 12, S2, S3);
        put(sg, whitePill("CHIP_Dots_Agent", "Dots", I.openai, 88), [430, 1600], "agent Dots", Lf(1176), 12, S2, S3);
        line(sg, "line muse-hub", [[640, 960], [1020, 1180]], Lf(1176), Lf(1186), S2, S3);
        line(sg, "line dots-hub", [[640, 1540], [1020, 1320]], Lf(1180), Lf(1190), S2, S3);
        put(sg, orangePill("PILL_Connected", "Connected", 76), [1380, 1520], "tag Connected", Lf(1182), 12, S2, S3);
        line(sg, "line hub-store", [[1760, 1250], [2030, 1250]], Lf(1188), Lf(1198), S2, S3);
        put(sg, web("CARD_StoneFace_Home", I.sfHome, 1480, "stoneface store"), [2840, 1250], "Stone Face home", Lf(1196), 18, S2, S3);
        // 3 "jump into OpenAI Dots to create A/B tests": the real Dots reply with its three tests, then a real variant
        sub(sg, "3   A/B tests", Lf(1220), S3, end);
        var cD = web("CARD_Dots_Chat_Road", I.dotsChat, 1560, "chatgpt.com / Dots");
        highlight(cD, [[42, 762, 316, 34], [42, 1079, 351, 34], [42, 1064, 420, 34]], Lf(1256), [6, 6, 6]);
        put(sg, cD, [1000, 1250], "Dots A/B chat", Lf(1236), 18, S3, end);
        line(sg, "arrow chat-variant", [[1810, 1250], [2000, 1250]], Lf(1268), Lf(1276), S3, end);
        put(sg, web("CARD_Variant_Benefits", I.variant, 1640, "stoneface store / variant B"), [2860, 1250], "variant Benefits", Lf(1276), 16, S3, end);
        log("HK16 ok");
    })();

    app.endUndoGroup();
    app.project.save();
    log("saved");
} catch (e) { log("ERR line " + e.line + ": " + e.toString()); }
OUT.close();
