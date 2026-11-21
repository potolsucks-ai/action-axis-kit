    // ===================================================== S22  daily scorecards: a real Slack DM with the Scorecard bot on an iPhone (user 2026-10-15: improve S22)
    // he says "Slack bot" (transcribed "stack bot"). Flow on his words: history of past scorecards -> "catch up" scroll -> "end of the day"
    // today's scorecard arrives -> the 3 questions as Block Kit inputs -> answered + Submit -> "Saturday" weekly scorecard with 1-5 ratings.
    var sc = K.scene("S22_PhoneScorecard", K.fr(L.w(2775) - 0.1), K.fr((L.w(2970, 1) + L.w(3579)) / 2), "S22", true), c = sc.c, T = sc.T, D = sc.d;
    var SW = 400, SH = 860, S = U.SL, all = [];
    var pc = U.pc("S22_SlackScreen", SW, SH, D);
    var scroll = L.camNull(pc, "SCROLL", 0, 0);
    function day(label, y) {   // one past day: divider, bot "Daily scorecard", the member's reply (answer bars)
        var a = U.dayDivider(pc, "Div" + label, label, SW, y, scroll);
        var h1 = U.msgHead(pc, "Bot" + label, 16, y + 26, "Scorecard bot", "6:00 PM", { app: true, letter: "S", av: 36, parent: scroll });
        var b1 = L.text(pc, "TXT_Body" + label, "Daily scorecard", 16, S.ink, h1.x, y + 82, { font: L.F.reg, track: 0, parent: scroll });
        var h2 = U.msgHead(pc, "You" + label, 16, y + 98, "You", "6:1" + (y % 7) + " PM", { avCol: S.blue, letter: "Y", av: 36, parent: scroll });
        var bars = [];
        for (var i = 0; i < 3; i++) bars.push(U.box(pc, "FX_Ans" + label + i, h2.x, y + 146 + i * 18, [230, 180, 205][(i + y) % 3], 9, 4, L.hex("dcdcdc"), { parent: scroll }));
        return a.concat(h1.all, [b1], h2.all, bars);
    }
    var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday"];
    for (var d0 = 0; d0 < 4; d0++) day(DAYS[d0], 140 + d0 * 210);
    // today (y 980): bot message + the three questions + submit
    var Y0 = 980, tEOD = T(2839);
    var td = U.dayDivider(pc, "DivToday", "Today", SW, Y0, scroll);
    var th = U.msgHead(pc, "BotToday", 16, Y0 + 26, "Scorecard bot", "6:00 PM", { app: true, letter: "S", av: 36, parent: scroll });
    var tb = L.text(pc, "TXT_TodayTitle", "Daily scorecard", 17, S.ink, th.x, Y0 + 84, { font: L.F.bold, track: 0, parent: scroll });
    U.show(td.concat(th.all, [tb]), tEOD, { dy: 18 });
    var QS = [["What are you working on?", 2872], ["Which projects moved forward?", 2877], ["What did you spend time on?", 2884]];
    for (var q = 0; q < 3; q++) {
        var qy = Y0 + 120 + q * 84, tq = T(QS[q][1]), aw = [210, 160, 190][q];
        var ql = L.text(pc, "TXT_Q" + q, QS[q][0], 15, S.ink, th.x, qy, { font: L.F.semi, track: 0, parent: scroll });
        var qb = U.box(pc, "CARD_Input" + q, th.x, qy + 12, SW - th.x - 18, 42, 6, [1, 1, 1], { parent: scroll, stroke: L.hex("bbbbbb"), sw: 1 });
        U.show([ql, qb], tq, { dy: 14 });
        var tA = T(2890) + q * 0.3, an = K.bar(pc, "FX_Typed" + q, aw, th.x + 12, qy + 33, S.ink, scroll, 9);
        K.gate([an], tA); L.appear(an, tA, {}); K.grow(an, tA, 0.45);
    }
    var tSub = T(2893), btn = U.button(pc, "Submit", "Submit", th.x, Y0 + 372, { primary: true, parent: scroll });
    U.show(btn.all, T(2884) + 0.25, {}); K.bump(btn.bg, tSub, 0.93);
    var ok = L.text(pc, "TXT_Submitted", "Submitted", 15, S.green, th.x + btn.w + 34, Y0 + 394, { font: L.F.bold, track: 0, parent: scroll });
    var okc = L.path(pc, "FX_SubmittedCheck", [[th.x + btn.w + 12, Y0 + 388], [th.x + btn.w + 18, Y0 + 394], [th.x + btn.w + 28, Y0 + 382]], { stroke: S.green, sw: 3, parent: scroll });
    K.gate([ok, okc], tSub + 0.15); L.appear(ok, tSub + 0.15, { dx: -8 }); L.appear(okc, tSub + 0.15, {}); L.K(okc.trimEnd, [[tSub + 0.15, 0], [tSub + 0.4, 100]], "out");
    // Saturday (y 1440): weekly scorecard with 1-5 ratings, the member's pick lands on each spoken question
    var Y1 = 1440, tSat = T(2897), tWk = T(2905);
    var sd = U.dayDivider(pc, "DivSat", "Saturday", SW, Y1, scroll);
    var sh = U.msgHead(pc, "BotSat", 16, Y1 + 26, "Scorecard bot", "10:00 AM", { app: true, letter: "S", av: 36, parent: scroll });
    U.show(sd.concat(sh.all), tSat, { dy: 18 });
    var wt = L.text(pc, "TXT_WeeklyTitle", "Weekly scorecard", 17, S.ink, sh.x, Y1 + 84, { font: L.F.bold, track: 0, parent: scroll }); U.show([wt], tWk, { dy: 10 });
    var RS = [["Overwhelmed?", 2918, 2], ["How did you feel?", 2922, 4], ["Productive?", 2926, 4], ["Enjoyed the week?", 2929, 5]];
    for (var r = 0; r < 4; r++) {
        var ry = Y1 + 122 + r * 92, tr = T(RS[r][1]);
        var rl = L.text(pc, "TXT_Rate" + r, RS[r][0], 15, S.ink, sh.x, ry, { font: L.F.semi, track: 0, parent: scroll }); U.show([rl], tr, { dy: 12 });
        for (var n = 1; n <= 5; n++) {
            var bx = sh.x + (n - 1) * 56, bb = U.button(pc, "Rate" + r + "_" + n, String(n), bx, ry + 14, { w: 48, h: 36, parent: scroll });
            U.show(bb.all, tr + 0.08 + n * 0.04, {});
            if (n === RS[r][2]) { var pk = U.button(pc, "Pick" + r, String(n), bx, ry + 14, { w: 48, h: 36, primary: true, parent: scroll }); U.show(pk.all, tr + 0.75, { from: 0.8 }); }
        }
    }
    // scroll: the list lives between the header (y 114) and the composer (y 784)
    var SC = [[0, 0], [T(2807), 0], [T(2811) + 0.6, -260], [tEOD - 0.05, -260], [tEOD + 0.5, -600], [T(2872), -600], [T(2872) + 0.45, -690], [T(2877), -690], [T(2877) + 0.45, -760],
              [T(2884), -760], [T(2884) + 0.45, -850], [tSat - 0.05, -850], [tSat + 0.6, -1100], [T(2918), -1100], [T(2918) + 0.45, -1180], [T(2922), -1180], [T(2922) + 0.45, -1270],
              [T(2926), -1270], [T(2926) + 0.45, -1360], [T(2929), -1360], [T(2929) + 0.45, -1450], [T(2963), -1450], [T(2963) + 1.1, -150]];
    for (var k = 0; k < SC.length; k++) SC[k][1] = [0, SC[k][1]];
    L.K(L.pos(scroll), SC, "io");
    // chrome on top of the list: status bar, DM header, composer, home indicator
    U.box(pc, "CARD_Header", 0, 0, SW, 114, 0, [1, 1, 1], {});
    U.statusBar(pc, SW, "6:00", S.ink);
    U.chev(pc, "FX_Back", 22, 84, 18, S.ink, "L");
    var hav = U.avatar(pc, "HeaderAv", 44, 66, 34, S.aub, "S");
    var hn = L.text(pc, "TXT_HeaderName", "Scorecard bot", 18, S.ink, 90, 82, { font: L.F.bold, track: 0 });
    U.appTag(pc, "HeaderApp", 90 + U.w(hn) + 8, 82);
    L.text(pc, "TXT_HeaderSub", "Direct message", 12, S.sec, 90, 100, { font: L.F.reg, track: 0 });
    U.line(pc, "FX_HeaderLine", 0, 114, SW, 114, S.line, 1);
    U.box(pc, "CARD_ComposerBg", 0, 784, SW, 76, 0, [1, 1, 1], {});
    U.line(pc, "FX_ComposerLine", 0, 784, SW, 784, S.line, 1);
    U.box(pc, "CARD_Composer", 14, 796, SW - 28, 42, 10, [1, 1, 1], { stroke: L.hex("cccccc"), sw: 1 });
    L.text(pc, "TXT_Composer", "Message Scorecard bot", 15, S.mut, 30, 822, { font: L.F.reg, track: 0 });
    U.box(pc, "FX_Home", SW / 2 - 70, 848, 140, 5, 2.5, S.ink, {});
    K.bump(hav[0], T(2834), 1.18); K.bump(hn, T(2834), 1.06);   // "a Slack bot"
    // the phone in the scene: dark body, side button, dynamic island, the screen precomp clipped by a rounded mask
    var ph = L.camNull(c, "PHONE", 1580, 560);
    var body = L.rrect(c, "CARD_PhoneBody", SW + 34, SH + 34, 68, L.hex("1b1b1d"), 0, 0, { parent: ph, stroke: L.hex("4a4a4f"), sw: 3 }); L.shadow(body, 18, 80, 50);
    var btnL = L.rrect(c, "CARD_PhoneBtn", 6, 90, 3, L.hex("3a3a3e"), -(SW + 34) / 2 - 2, -150, { parent: ph }); btnL.moveAfter(body);
    var scrL = U.place(c, pc, 0, 0, 52, ph);
    var isl = L.rrect(c, "FX_Island", 118, 34, 17, [0, 0, 0], 0, -SH / 2 + 26, { parent: ph });
    all.push(body, btnL, scrL, isl);
    var tUp = T(2782);
    L.K(L.pos(ph), [[tUp - 0.02, [1580, 1620]], [tUp + 0.55, [1580, 560]], [D - 0.45, [1580, 560]], [D - 0.04, [1580, 1620]]], "out");
    L.K(L.rot(ph), [[tUp - 0.02, 4], [tUp + 0.55, 0]], "out");
    K.gate(all, tUp); for (var a2 = 0; a2 < all.length; a2++) L.K(L.opa(all[a2]), [[tUp - 0.01, 0], [tUp + 0.12, 100]], "lin");
    out.push(K.done(sc));

