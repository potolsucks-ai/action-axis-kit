// scenes_b5.jsx -- after-hook batch 5 (7:52-10:13): S22_PhoneScorecard (over A-roll), S23_MeetingWins (over A-roll), S24_ActionItems.
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/ui_kit.jsx"));
(function () {
    var L = V2, C = L.C, K = K2, out = [];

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
    var SC = [[0, 0], [T(2807), 0], [T(2811) + 0.6, -190], [tEOD - 0.05, -190], [tEOD + 0.5, -305], [T(2872), -305], [T(2872) + 0.45, -372], [T(2877), -372], [T(2877) + 0.45, -456],
              [T(2884), -456], [T(2884) + 0.45, -616], [tSat - 0.05, -616], [tSat + 0.6, -760], [T(2918), -760], [T(2918) + 0.45, -842], [T(2922), -842], [T(2922) + 0.45, -934],
              [T(2926), -934], [T(2926) + 0.45, -1026], [T(2929), -1026], [T(2929) + 0.45, -1118], [T(2963), -1118], [T(2963) + 1.1, 0]];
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

    // ===================================================== S23  8:36.2-9:30.6  the meeting: chitchat -> wins of the week: output vs process (over A-roll, flanking the host)
    sc = K.scene("S23_MeetingWins", K.fr(L.w(3579) - 0.06), K.fr((L.w(3792, 1) + L.w(3793)) / 2), "S23", true); c = sc.c; T = sc.T; D = sc.d;
    all = [];
    function card(name, x, y, w, h) { var n = L.camNull(c, name, x, y), bg = L.rrect(c, "CARD_" + name, w, h, 28, C.white, 0, 0, { parent: n }); L.shadow(bg, 10, 50, 35); return { n: n, bg: bg }; }
    var ag = card("Agenda", 300, 250, 440, 250);
    var agT = L.text(c, "TXT_Agenda", "Meeting", 30, C.ink, -186, -64, { parent: ag.n, track: -20 });
    L.appear(ag.bg, T(3588), { from: 0.8 }); L.appear(agT, T(3588) + 0.05, { dy: 10 });
    var AG = [["Chitchat", 3602, 3615], ["Wins of the week", 3621, null]], agl = [ag.bg, agT];
    for (var a = 0; a < AG.length; a++) {
        var ay = -4 + a * 64, box = L.ellipse(c, "FX_AgBox" + a, 34, null, -170, ay - 9, { parent: ag.n, stroke: C.line, sw: 4 });
        var at = L.text(c, "TXT_AgItem" + a, AG[a][0], 28, C.ink, -140, ay, { parent: ag.n, font: L.F.semi, track: -10 });
        K.gate([box, at], T(AG[a][1])); L.appear(box, T(AG[a][1]), { from: 0.4 }); L.appear(at, T(AG[a][1]), { dx: -12 });
        agl.push(box, at);
        if (AG[a][2]) { var ck = K.check(c, "AgCheck" + a, -170, ay - 9, 36, ag.n); K.checkIn(ck, T(AG[a][2])); agl = agl.concat(ck.all); }
    }
    var cur = L.rrect(c, "FX_AgNow", 8, 40, 4, C.bur, -208, 51, { ref: "Accent", parent: ag.n }); K.gate([cur], T(3621)); L.appear(cur, T(3621), { from: 0.3 }); agl.push(cur);
    // "two types of wins: output wins and process wins"
    var oc = card("Output", 300, 650, 460, 360), pc = card("Process", 1620, 560, 460, 420);
    var oT = L.text(c, "TXT_OutputWins", "Output wins", 40, C.ink, -196, -110, { parent: oc.n, track: -30 });
    var pT = L.text(c, "TXT_ProcessWins", "Process wins", 40, C.ink, -196, -150, { parent: pc.n, track: -30 });
    K.gate([oc.bg, oT], T(3672)); L.appear(oc.bg, T(3672), { from: 0.7 }); L.appear(oT, T(3673), { dy: 12 });
    K.gate([pc.bg, pT], T(3676)); L.appear(pc.bg, T(3676), { from: 0.7 }); L.appear(pT, T(3676), { dy: 12 });
    var OW = [["More views", 3683, -20], ["More leads", 3687, 60]], ol = [];
    for (var o = 0; o < OW.length; o++) {
        var arr = L.path(c, "FX_Up" + o, [[-180, OW[o][2] + 2], [-180, OW[o][2] - 30], [-192, OW[o][2] - 18], [-180, OW[o][2] - 30], [-168, OW[o][2] - 18]], { stroke: C.bur, sw: 5, strokeRef: "Accent", trim: false, parent: oc.n });
        var ot = L.text(c, "TXT_Output" + o, OW[o][0], 32, C.ink, -150, OW[o][2], { parent: oc.n, font: L.F.semi, track: -20 });
        K.gate([arr, ot], T(OW[o][1])); L.appear(arr, T(OW[o][1]), { dy: 16 }); L.appear(ot, T(OW[o][1]), { dx: -14 }); ol.push(arr, ot);
    }
    var obv = L.text(c, "TXT_Obvious", "The obvious one", 24, C.sec, -196, 130, { parent: oc.n, font: L.F.med, track: 0 }); K.gate([obv], T(3698)); L.appear(obv, T(3698), { dy: 8 }); ol.push(obv);
    // "Enzo on your team edited a video better ... got better at graphics"
    var ez = L.token(c, "Enzo", -160, -60, 70, { parent: pc.n, active: true }); L.hold0(ez.on, 0);
    var ezT = L.text(c, "TXT_Enzo", "Enzo", 34, C.ink, -110, -48, { parent: pc.n, track: -20 });
    K.gate([ez.l, ezT], T(3711)); L.appear(ez.l, T(3711), { from: 0.4 }); L.appear(ezT, T(3711) + 0.05, { dx: -12 }); L.K(L.opa(ez.on), [[T(3715) - 0.01, 0], [T(3715) + 0.1, 100]], "lin");
    var PW = [["Edited a video better", 3715, 40], ["Better at graphics", 3724, 120]], pl = [ez.l, ez.on, ezT];
    for (var p = 0; p < PW.length; p++) {
        var pk = K.check(c, "ProcCheck" + p, -176, PW[p][2] - 9, 34, pc.n);
        var pt = L.text(c, "TXT_Process" + p, PW[p][0], 28, C.ink, -144, PW[p][2], { parent: pc.n, font: L.F.semi, track: -20 });
        K.checkIn(pk, T(PW[p][1])); K.gate([pt], T(PW[p][1])); L.appear(pt, T(PW[p][1]), { dx: -14 }); pl = pl.concat(pk.all, [pt]);
    }
    var imp = L.text(c, "TXT_Improve", "Improved something", 24, C.sec, -196, 180, { parent: pc.n, font: L.F.med, track: 0 }); K.gate([imp], T(3738)); L.appear(imp, T(3738), { dy: 8 }); pl.push(imp);
    // "separate the two ... you still have some wins" -> both columns pulse; "regular wins ... we're winning"
    K.bump(oc.n, T(3749), 1.04); K.bump(pc.n, T(3749) + 0.1, 1.04); K.bump(pc.n, T(3773), 1.06);
    var rw = K.pill(c, "Regular", "Regular wins", 960, 990, { size: 30, ref: "Accent", fill: C.bur });
    K.gate(rw.all, T(3786)); K.pop(rw.all, T(3786)); K.bump(rw.bg, T(3792), 1.12);
    all = all.concat(agl, [oc.bg, oT, pc.bg, pT], ol, pl, rw.all);
    K.hideAll(all, D - 0.28, 0.2);
    out.push(K.done(sc));

    // ===================================================== S24  9:30.9-10:12.9  scorecards -> action items (last week ticked, this week set) -> WHO / WHAT / WHEN
    sc = K.scene("S24_ActionItems", K.fr(L.w(3793) - 0.08), K.fr((L.w(3978, 1) + L.w(4296)) / 2), "S24"); c = sc.c; T = sc.T; D = sc.d;
    var Wd = K.world(c); all = [];
    var hb2 = { x: 330, y: 560, w: 480, h: 700, r: 34 }, hs = K.host(c, sc.cs, hb2, 0.04, 0.56, D - 0.6, D - 0.06);
    var doc = L.window(c, "Notes", 1215, 545, 1080, 880, "Meeting notes", { parent: Wd });
    var dl = [doc.bg, doc.bar, doc.title]; for (var d1 = 1; d1 <= c.numLayers; d1++) if (c.layer(d1).name.indexOf("FX_Notes_Dot") === 0) dl.push(c.layer(d1));
    for (var d2 = 0; d2 < dl.length; d2++) L.appear(dl[d2], 0.4 + d2 * 0.03, { dy: 40 });
    function row(name, txt, y, t, size, col) { var l = L.text(c, "TXT_" + name, txt, size || 34, col || C.ink, -460, y, { parent: doc.p, track: -25 }); K.gate([l], t); L.appear(l, t, { dx: -14 }); return l; }
    var r1 = row("Scorecards", "Review the scorecards", -300, T(3800));
    var opt = K.pill(c, "Optional", "Optional", 160, -312, { size: 20, fill: C.card, col: C.sec, ref: null, parent: doc.p }); K.gate(opt.all, T(3806)); K.pop(opt.all, T(3806));
    var r2 = row("ActionItems", "Action items", -215, T(3820));
    var lw = row("LastWeek", "Last week", -150, T(3851), 24, C.sec);
    var tw = row("ThisWeek", "This week", 90, T(3880), 24, C.sec);
    var ai = [];
    for (var i = 0; i < 6; i++) {
        var yy = i < 3 ? -95 + i * 58 : 145 + (i - 3) * 58, ti = i < 3 ? T(3843) + i * 0.1 : T(3874) + (i - 3) * 0.1;
        var cb = L.rrect(c, "FX_Box" + i, 30, 30, 8, null, -445, yy, { parent: doc.p, stroke: C.mut, sw: 4 });
        var b = K.bar(c, "FX_Item" + i, [380, 300, 340, 360, 280, 320][i], -410, yy, C.line, doc.p, 14);
        K.gate([cb, b], ti); L.appear(cb, ti, { from: 0.4 }); L.appear(b, ti, {}); K.grow(b, ti);
        ai.push(cb, b);
        if (i < 3) { var tk = K.check(c, "Done" + i, -445, yy, 34, doc.p); K.checkIn(tk, T(3864) + i * 0.15); ai = ai.concat(tk.all); }
    }
    var pri = K.pill(c, "Priority", "Priority", 70, -95, { size: 20, ref: "Accent", fill: C.bur, parent: doc.p }); K.gate(pri.all, T(3856)); K.pop(pri.all, T(3856));
    // "finish this meeting with who, what, when" -> the form slides over the notes
    var fm = L.camNull(c, "FORM", 1250, 1500); fm.parent = Wd; L.pos(fm).setValue([1250, 1500]);
    var fbg = L.rrect(c, "CARD_Form", 820, 560, 34, C.white, 0, 0, { parent: fm }); L.shadow(fbg, 16, 80, 35);
    var tF = T(3905); L.K(L.pos(fm), [[tF - 0.05, [1250, 1500]], [tF + 0.4, [1250, 600]]], "out");
    var FL = [["Who", 3906, 3923], ["What", 3907, 3926], ["When", 3908, 3928]], fields = [];
    for (var f = 0; f < 3; f++) {
        var fy = -150 + f * 140, ft = T(FL[f][1]);
        var lab = L.text(c, "TXT_Field" + f, FL[f][0].toUpperCase(), 34, C.bur, -360, fy + 12, { parent: fm, track: 20 });
        var slot = L.rrect(c, "FX_Field" + f, 520, 92, 22, C.card, 120, fy, { parent: fm });
        K.gate([lab, slot], ft); L.appear(lab, ft, { dx: -16 }); L.appear(slot, ft, {}); K.bump(lab, ft, 1.15);
        fields.push(lab, slot);
        var fv = T(FL[f][2]), val;
        if (f === 0) { var wt0 = L.token(c, "Who", -80, fy, 70, { parent: fm, active: true }); val = [wt0.l]; L.hold0(wt0.on, 0); fields.push(wt0.on); }
        else if (f === 1) { val = [K.bar(c, "FX_What", 400, -100, fy, C.ink, fm, 18)]; }
        else { var clk = U.clock(c, "FX_Clock", -70, fy, 58, C.bur, fm); val = clk.all.concat([K.bar(c, "FX_When", 220, -20, fy, C.ink, fm, 18)]);   // user 2026-10-15: clock icon on "when"
            L.K(L.rot(clk.min), [[fv, -300], [fv + 0.8, 0]], "out"); L.K(L.rot(clk.hr), [[fv, -40], [fv + 0.8, 0]], "out"); }
        K.gate(val, fv); for (var v = 0; v < val.length; v++) L.appear(val[v], fv + v * 0.04, { from: v ? undefined : 0.5 });
        if (f > 0) K.grow(val[val.length - 1], fv + 0.05);
        fields = fields.concat(val);
    }
    // "100 % of productive meetings finish like that"
    var st = L.camNull(c, "STAMP", 0, 0); st.parent = fm; L.pos(st).setValue([250, -330]);
    var sbg = L.rrect(c, "CARD_Stamp", 380, 92, 20, C.white, 0, 0, { parent: st, stroke: C.bur, sw: 6, strokeRef: "Accent" });
    var s1 = L.text(c, "TXT_Stamp", "100%", 38, C.bur, -165, 14, { parent: st, track: -20 });
    var s2 = L.text(c, "TXT_StampSub", "of productive meetings", 20, C.bur, -60, 8, { parent: st, font: L.F.semi, track: 0 });
    L.rot(st).setValue(-6); K.gate([sbg, s1, s2], T(3913)); L.appear(sbg, T(3913), {}); L.appear(s1, T(3913), {}); L.appear(s2, T(3913), {});
    L.K(L.scl(st), [[T(3913), [150, 150]], [T(3913) + 0.22, [100, 100]]], "out");
    // "unclear expectations" -> the fields blur; "very explicitly" -> sharp again
    for (var g = 0; g < fields.length; g++) {
        var bl = fields[g].property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2"), bp = bl.property("ADBE Gaussian Blur 2-0001");
        L.K(bp, [[T(3946), 0], [T(3947, 1), 14], [T(3962), 14], [T(3962) + 0.35, 0]], "out");
    }
    var ck2 = K.check(c, "Reviewed", 380, 240, 70, fm); K.checkIn(ck2, T(3977));
    all = all.concat(dl, [r1, r2, lw, tw], opt.all, ai, pri.all, [fbg, sbg, s1, s2], fields, ck2.all);
    K.hideAll(all, D - 0.6, 0.2);
    out.push(K.done(sc));
    return out.join(" || ");
})();
