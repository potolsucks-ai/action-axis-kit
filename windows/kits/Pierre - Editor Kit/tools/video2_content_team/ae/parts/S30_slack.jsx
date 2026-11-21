    // the channel (user 2026-10-15: "when he says Slack, make the exact Slack UI"): a real Slack window, #shout-outs
    var WW = 1300, WH = 760, sd = U.slackDesk("S30_ShoutOuts", WW, WH, D, { ws: "Content Team", channels: ["general", "team-updates", "long-form", "short-form", "shout-outs"], sel: 4, title: "shout-outs", members: 24 });
    var pc = sd.pc, X = sd.x0, S = U.SL, scr = L.camNull(pc, "SCROLL", 0, 0);
    L.text(pc, "TXT_IntroTitle", "# shout-outs", 24, S.ink, X, 140, { font: L.F.bold, track: 0, parent: scr });
    L.text(pc, "TXT_IntroSub", "Celebrate great work. Tag the person.", 15, S.sec, X, 168, { font: L.F.reg, track: 0, parent: scr });
    function mention(nm, txt, x, yb, self) {   // Slack mention chip (blue), or the "mentions you" style (amber)
        var t = L.text(pc, "TXT_" + nm, txt, 16, self ? S.ink : S.blue, x + 3, yb, { font: self ? L.F.bold : L.F.semi, track: 0, parent: scr });
        var b = U.box(pc, "CARD_" + nm, x, yb - 17, U.w(t) + 6, 22, 4, self ? L.hex("fbeac0") : S.mention, { parent: scr }); t.moveBefore(b); return [b, t];
    }
    function shout(nm, y, who, time, col, tag, self, barW) {   // one shout-out message: head + "Shout-out to @tag" + a line of text
        var parts = [];
        if (self) { parts.push(U.box(pc, "CARD_" + nm + "Hi", sd.side, y - 10, WW - sd.side, 112, 0, L.hex("fff8e6"), { parent: scr })); parts.push(U.box(pc, "FX_" + nm + "HiBar", sd.side, y - 10, 4, 112, 0, L.hex("e8912d"), { parent: scr })); }
        var h = U.msgHead(pc, nm, X, y, who, time, { avCol: col, letter: who.charAt(0), av: 40, parent: scr }); parts = parts.concat(h.all);
        var b0 = L.text(pc, "TXT_" + nm + "Body", "Shout-out to", 16, S.ink, h.x, y + 40, { font: L.F.reg, track: 0, parent: scr }), bx = h.x + U.w(b0) + 6;
        var mc = mention(nm + "At", tag, bx, y + 40, self), bw = U.w(mc[1]) + 14;
        parts = parts.concat([b0], mc, [K.bar(pc, "FX_" + nm + "Line", barW || 220, bx + bw, y + 35, L.hex("cfcfcf"), scr, 10)]);
        return { all: parts, x: h.x, y: y };
    }
    var tOpen = T(4651);
    var h1 = shout("Old", 210, "Producer", "10:12 AM", L.hex("2bac76"), "@thumbnail-designer", false, 260); var hr = U.reaction(pc, "OldReact", h1.x, 266, 4, scr);
    U.show(h1.all.concat(hr.all), tOpen + 0.3, {});
    // "I like sending a little shout-out" -> yours posts; "people are looking forward ..." -> reactions climb, people typing
    var tMe = T(4668), me = shout("Me", 330, "You", "4:05 PM", S.blue, "@editor", false, 240); U.show(me.all, tMe, { dy: 16 });
    var mr = U.reaction(pc, "MeReact", me.x, 386, 1, scr), mr2 = U.reaction(pc, "MeReact2", me.x + 70, 386, 1, scr, L.hex("f2994a"));
    U.show(mr.all, T(4675), { from: 0.6 }); U.show(mr2.all, T(4680), { from: 0.6 });
    U.count(mr.t, [[T(4675) + 0.4, "3"], [T(4677), "5"], [T(4680), "8"], [T(4684), "11"]]); U.count(mr2.t, [[T(4682), "2"], [T(4685), "4"]]);
    var ty = L.text(pc, "TXT_Typing", "Several people are typing...", 13, S.sec, X, WH - 104, { font: L.F.reg, track: 0 });
    var tyD = []; for (var dd = 0; dd < 3; dd++) tyD.push(L.ellipse(pc, "FX_TypingDot" + dd, 5, S.mut, X + 196 + dd * 9, WH - 108, {}));
    K.gate([ty].concat(tyD), T(4679)); L.K(L.opa(ty), [[T(4679), 0], [T(4679) + 0.15, 100], [T(4690), 100], [T(4690) + 0.2, 0]], "lin");
    for (var dd2 = 0; dd2 < 3; dd2++) L.opa(tyD[dd2]).expression = "var t0 = " + T(4679).toFixed(2) + ", t1 = " + T(4690).toFixed(2) + "; (time < t0 || time > t1) ? 0 : 40 + 60 * Math.max(0, Math.sin((time - t0) * 7 - " + dd2 + "))";
    // "it's hard to get a shout-out" -> they keep going to other people
    var o1 = shout("O1", 450, "Strategist", "4:21 PM", L.hex("e01e5a"), "@scriptwriter", false, 200), o2 = shout("O2", 570, "Producer", "4:40 PM", L.hex("2bac76"), "@short-form-editor", false, 180);
    U.show(o1.all, T(4703), { dy: 16 }); U.show(o2.all, T(4707), { dy: 16 });
    // "eventually I got one ... really happy": the mention-of-you message (amber highlight), reactions burst
    var tGot = T(4741), got = shout("Got", 690, "Producer", "Thu 11:03 AM", L.hex("2bac76"), "@Pierre", true, 230);
    U.show(got.all, tGot, { dy: 18 });
    var gr = U.reaction(pc, "GotReact", got.x, 746, 1, scr), gr2 = U.reaction(pc, "GotReact2", got.x + 70, 746, 1, scr, L.hex("f2994a")), gr3 = U.reaction(pc, "GotReact3", got.x + 140, 746, 1, scr, L.hex("eb5757"));
    U.show(gr.all, T(4744), { from: 0.5 }); U.show(gr2.all, T(4744) + 0.15, { from: 0.5 }); U.show(gr3.all, T(4744) + 0.3, { from: 0.5 });
    U.count(gr.t, [[T(4744) + 0.3, "4"], [T(4744) + 0.6, "9"], [T(4744) + 0.9, "14"]]); U.count(gr2.t, [[T(4744) + 0.5, "3"], [T(4744) + 0.9, "6"]]); U.count(gr3.t, [[T(4744) + 0.7, "5"]]);
    L.K(L.pos(scr), [[tGot - 0.35, [0, 0]], [tGot + 0.1, [0, -160]]], "io");
    // the window in the scene
    var win = L.camNull(c, "WINDOW", 1160, 590); win.parent = W; L.pos(win).setValue([1160, 590]);
    var wbg = L.rrect(c, "CARD_WinShadow", WW, WH, 14, C.white, 0, 0, { parent: win }); L.shadow(wbg, 14, 70, 30);
    var wl = U.place(c, pc, 0, 0, 14, win);
    K.gate([wbg, wl], tOpen); L.appear(wbg, tOpen, { dy: 40 }); L.appear(wl, tOpen, { dy: 40 });
    var hz = K.pill(c, "Hormozi", "At Hormozi", 1210, 140, { size: 24, fill: C.white, col: C.sec, ref: null, parent: W }); L.shadow(hz.bg, 4, 20, 20); K.gate(hz.all, T(4690)); K.pop(hz.all, T(4690));
    var hg = K.pill(c, "HardToGet", "Hard to get", 1500, 140, { size: 24, fill: C.white, col: C.sec, ref: null, parent: W, stroke: C.line, sw: 3 }); K.gate(hg.all, T(4705)); K.pop(hg.all, T(4705));
    var id = K.pill(c, "Identity", "Reinforce identity", 1160, 1022, { size: 28, parent: W }); K.gate(id.all, T(4785)); K.pop(id.all, T(4785));
    var chAll = [wbg, wl].concat(hz.all, hg.all, id.all, rp.all);
    K.hideAll(chAll, T(4798) - 0.2, 0.2);
