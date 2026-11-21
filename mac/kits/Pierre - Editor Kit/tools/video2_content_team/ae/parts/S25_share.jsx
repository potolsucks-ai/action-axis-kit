    // ===================================================== S25  share what you work on -> respect (user 2026-10-15: actual UI, photos on the names, better Respect button)
    // left: host card. right: a real Slack channel -> "share what you're working on": your update posts, the team reacts and replies;
    // "you're not sharing": the post is gone, the channel is empty; "respect" / "connect" struck; "the people you admire ... Alex, Leila,
    // Sharran": three profile cards (photos from ae/assets/people/*.jpg when present), "all the content": their videos stack, "respect": the button fires.
    var sc = K.scene("S25_ShareRespect", K.fr(L.w(4306) - 0.1), K.fr(L.w(4459, 1) + 0.12), "S25"), c = sc.c, T = sc.T, D = sc.d;
    var W = K.world(c), S = U.SL;
    var hb = { x: 330, y: 560, w: 480, h: 700, r: 34 }, hs = K.host(c, sc.cs, hb, 0.04, 0.56, D - 0.6, D - 0.06);
    // --- the Slack window
    var WW = 1180, WH = 800, sd = U.slackDesk("S25_SlackChannel", WW, WH, D, { ws: "Content Team", channels: ["general", "team-updates", "long-form", "short-form", "shout-outs"], sel: 1, title: "team-updates", members: 7 });
    var pc = sd.pc, X = sd.x0;
    L.text(pc, "TXT_IntroTitle", "# team-updates", 26, S.ink, X, 160, { font: L.F.bold, track: 0 });
    L.text(pc, "TXT_IntroSub", "This is the very beginning of the #team-updates channel.", 16, S.sec, X, 192, { font: L.F.reg, track: 0 });
    // your update (posted on "working on")
    var tP = T(4316) + 0.2, post = [], Y = 250;
    U.line(pc, "FX_TodayLine", sd.side, Y, WW, Y, S.line, 1); var tdl = L.text(pc, "TXT_TodayPill", "Today", 13, S.ink, sd.side + (WW - sd.side) / 2, Y + 5, { just: "C", font: L.F.bold, track: 0 });
    var tdp = U.box(pc, "CARD_TodayPill", sd.side + (WW - sd.side) / 2 - 34, Y - 13, 68, 26, 13, [1, 1, 1], { stroke: S.line, sw: 1 }); tdl.moveBefore(tdp);
    var mh = U.msgHead(pc, "You", X, Y + 30, "You", "9:02 AM", { avCol: S.blue, letter: "Y", av: 40 });
    var b0 = L.text(pc, "TXT_PostTitle", "Working on today", 16, S.ink, mh.x, Y + 92, { font: L.F.bold, track: 0 });
    post = post.concat([tdp, tdl], mh.all, [b0]);
    for (var i = 0; i < 3; i++) { var dy = Y + 122 + i * 28; post.push(L.ellipse(pc, "FX_Bullet" + i, 6, S.ink, mh.x + 8, dy - 4, {})); post.push(K.bar(pc, "FX_PostLine" + i, [330, 270, 300][i], mh.x + 24, dy - 4, L.hex("cfcfcf"), null, 10)); }
    var fc = U.box(pc, "CARD_File", mh.x, Y + 196, 360, 64, 8, [1, 1, 1], { stroke: S.line, sw: 1 });
    var fi = U.box(pc, "CARD_FileIcon", mh.x + 12, Y + 208, 40, 40, 6, S.blue, {});
    var ft = L.text(pc, "TXT_FileName", "Weekly plan", 15, S.ink, mh.x + 64, Y + 226, { font: L.F.bold, track: 0 }), fs = L.text(pc, "TXT_FileType", "Google Doc", 13, S.sec, mh.x + 64, Y + 246, { font: L.F.reg, track: 0 });
    post = post.concat([fc, fi, ft, fs]);
    U.show(post, tP, { dy: 16 });
    // the team reacts + replies ("with your content team ... as a founder, as a leader")
    var r1 = U.reaction(pc, "React1", mh.x, Y + 274, 1), r2 = U.reaction(pc, "React2", mh.x + 70, Y + 274, 1, null, L.hex("f2c94c"));
    var tR = T(4324); U.show(r1.all, tR, { from: 0.6 }); U.show(r2.all, T(4332), { from: 0.6 });
    U.count(r1.t, [[tR + 0.4, "2"], [tR + 0.8, "3"], [tR + 1.2, "4"], [tR + 1.6, "5"], [tR + 2.0, "6"]]); U.count(r2.t, [[T(4332) + 0.5, "2"], [T(4332) + 1.0, "3"]]);
    var rpAv = [], cols = [L.hex("e8912d"), L.hex("2bac76"), L.hex("e01e5a")];
    for (var a = 0; a < 3; a++) rpAv = rpAv.concat(U.avatar(pc, "ReplyAv" + a, mh.x + a * 26, Y + 316, 22, cols[a], "", {}));
    var rpt = L.text(pc, "TXT_Replies", "3 replies", 14, S.blue, mh.x + 84, Y + 332, { font: L.F.bold, track: 0 }), rpl = L.text(pc, "TXT_LastReply", "Last reply today at 9:14 AM", 13, S.sec, mh.x + 160, Y + 332, { font: L.F.reg, track: 0 });
    U.show(rpAv.concat([rpt, rpl]), T(4336), { dx: -10 });
    post = post.concat(r1.all, r2.all, rpAv, [rpt, rpl]);
    // "you're NOT sharing": the update is gone; "can't connect": the members drop offline
    var tN = T(4347);
    for (var p = 0; p < post.length; p++) L.K(L.opa(post[p]), [[tN, L.opa(post[p]).valueAtTime(tN, false)], [tN + 0.35, 0]], "lin");
    for (var h = 0; h < sd.head.length; h++) L.K(L.opa(sd.head[h]), [[T(4399), 100], [T(4399) + 0.4, 30]], "lin");
    var win = L.camNull(c, "WINDOW", 1240, 545); win.parent = W; L.pos(win).setValue([1240, 545]);
    var wbg = L.rrect(c, "CARD_WinShadow", WW, WH, 14, [1, 1, 1], 0, 0, { parent: win }); L.shadow(wbg, 14, 70, 30);
    var wl = U.place(c, pc, 0, 0, 14, win);
    U.show([wbg, wl], 0.4, { dy: 40 });
    // "can't gain respect ... can't connect": struck pills over the empty channel
    var rs = K.pill(c, "NoRespect", "Respect", 1330, 560, { size: 30, fill: C.white, col: C.ink, ref: null, parent: W }); L.shadow(rs.bg, 4, 20, 20);
    var cn = K.pill(c, "NoConnect", "Connection", 1330, 660, { size: 30, fill: C.white, col: C.ink, ref: null, parent: W }); L.shadow(cn.bg, 4, 20, 20);
    K.gate(rs.all, T(4393)); K.pop(rs.all, T(4393)); K.gate(cn.all, T(4399)); K.pop(cn.all, T(4399));
    var s1 = K.strike(c, "RespectX", 1330 - rs.w / 2 + 12, 1330 + rs.w / 2 - 12, 560, T(4396), W), s2 = K.strike(c, "ConnectX", 1330 - cn.w / 2 + 12, 1330 + cn.w / 2 - 12, 660, T(4399) + 0.3, W);
    // "the people you admire the most": the window leaves, the three of them arrive
    var tA = T(4420);
    L.K(L.pos(win), [[tA, [1240, 545]], [tA + 0.6, [1240, 1400]]], "io");
    K.hideAll(rs.all.concat(cn.all, [s1, s2]), tA, 0.2);
    var hk = L.text(c, "TXT_Hormozi", "HORMOZI", 22, C.sec, 1230, 196, { font: "Consolas", just: "C", track: 300, parent: W }); K.gate([hk], T(4430)); L.appear(hk, T(4430), { dy: 10 });
    var PEOPLE = [["Alex", 4439, "alex"], ["Leila", 4440, "leila"], ["Sharran", 4441, "sharran"]], PX = [840, 1230, 1620], PCOL = [L.hex("2d2d2d"), L.hex("5b0b18"), L.hex("3a3a3e")];
    for (var n = 0; n < 3; n++) {
        var tn = T(PEOPLE[n][1]) - 0.05, cd = L.camNull(c, "PERSON_" + PEOPLE[n][0], PX[n], 590); cd.parent = W; L.pos(cd).setValue([PX[n], 590]);
        var cb = L.rrect(c, "CARD_Person" + n, 340, 640, 30, C.white, 0, 0, { parent: cd }); L.shadow(cb, 10, 50, 26);
        var ring = L.ellipse(c, "FX_PhotoRing" + n, 166, null, 0, -190, { parent: cd, stroke: C.bur, sw: 4, strokeRef: "Accent" });
        var ph = U.photo(c, "Person" + n, "F:/Adobe PR X Claude/allegory1/V 2/ae/assets/people/" + PEOPLE[n][2] + ".jpg", 0, -190, 150, { parent: cd, letter: PEOPLE[n][0].charAt(0), fallback: PCOL[n] });
        var nmT = L.text(c, "TXT_Person" + n, PEOPLE[n][0], 36, C.ink, 0, -62, { just: "C", font: L.F.bold, track: -20, parent: cd });
        var card = [cb, ring, nmT].concat(ph);
        K.gate(card, tn); for (var q = 0; q < card.length; q++) L.appear(card[q], tn, {});
        L.K(L.pos(cd), [[tn, [PX[n], 700]], [tn + 0.5, [PX[n], 590]]], "out"); L.K(L.scl(cd), [[tn, [92, 92]], [tn + 0.5, [100, 100]]], "out");
        // "all the content": their videos stack in
        for (var v = 0; v < 6; v++) {
            var vx = -104 + (v % 3) * 104, vy = 6 + Math.floor(v / 3) * 66, tv = T(4453) + n * 0.12 + v * 0.06;
            var tile = L.rrect(c, "CARD_Video" + n + "_" + v, 96, 56, 8, L.hex(["1c1c1f", "2a1015", "232327"][(v + n) % 3]), vx, vy, { parent: cd });
            var pl = L.path(c, "FX_Play" + n + "_" + v, [[vx - 6, vy - 9], [vx + 9, vy], [vx - 6, vy + 9]], { closed: true, fill: C.white, trim: false, parent: cd });
            var tb2 = L.rrect(c, "FX_VidBar" + n + "_" + v, 70, 5, 2.5, L.hex("d8d8d8"), vx - 13, vy + 38, { parent: cd });
            K.gate([tile, pl, tb2], tv); L.appear(tile, tv, { from: 0.6 }); L.appear(pl, tv + 0.04, { from: 0.4 }); L.appear(tb2, tv + 0.06, {});
        }
        // the Respect button: outline -> on "respect" it fills, the heart pops, a ring bursts
        var bn = L.camNull(c, "RESPECT_" + n, 0, 232); bn.parent = cd; L.pos(bn).setValue([0, 232]);
        var tB = T(4453) + 0.3 + n * 0.12, tF = T(4457) + n * 0.14;
        var bo = L.rrect(c, "CARD_RespectOutline" + n, 230, 64, 32, C.white, 0, 0, { parent: bn, stroke: C.bur, sw: 3, strokeRef: "Accent" });
        var bf = L.rrect(c, "CARD_RespectFill" + n, 230, 64, 32, C.bur, 0, 0, { parent: bn, ref: "Accent" });
        function heart(nm2, col, ref) { var hn = L.camNull(c, "HEART_" + nm2, -62, 0); hn.parent = bn; L.pos(hn).setValue([-62, 0]);
            var e1 = L.ellipse(c, "FX_" + nm2 + "L", 13, col, -5, -3, { parent: hn, ref: ref }), e2 = L.ellipse(c, "FX_" + nm2 + "R", 13, col, 5, -3, { parent: hn, ref: ref });
            var tri = L.path(c, "FX_" + nm2 + "V", [[-11, -1], [11, -1], [0, 11]], { closed: true, fill: col, ref: ref, trim: false, parent: hn }); return { n: hn, all: [e1, e2, tri] }; }
        var h0 = heart("Heart" + n, C.bur, "Accent"), h1 = heart("HeartW" + n, C.white, null);
        var lt0 = L.text(c, "TXT_Respect" + n, "Respect", 26, C.bur, 18, 9, { just: "C", font: L.F.bold, track: -10, parent: bn }), lt1 = L.text(c, "TXT_RespectW" + n, "Respect", 26, C.white, 18, 9, { just: "C", font: L.F.bold, track: -10, parent: bn });
        var off = [bo, lt0].concat(h0.all), on = [bf, lt1].concat(h1.all);
        K.gate(off, tB); for (var o1 = 0; o1 < off.length; o1++) L.appear(off[o1], tB, {});
        K.gate(on, tF); for (var o2 = 0; o2 < on.length; o2++) L.K(L.opa(on[o2]), [[tF - 0.01, 0], [tF + 0.1, 100]], "lin");
        L.K(L.scl(bn), [[tF - 0.12, [100, 100]], [tF, [92, 92]], [tF + 0.16, [106, 106]], [tF + 0.42, [100, 100]]], "out");
        L.K(L.scl(h1.n), [[tF, [40, 40]], [tF + 0.2, [135, 135]], [tF + 0.45, [100, 100]]], "out");
        var burst = L.rrect(c, "FX_RespectBurst" + n, 230, 64, 32, null, 0, 0, { parent: bn, stroke: C.bur, sw: 3, strokeRef: "Accent" });
        K.gate([burst], tF); L.K(L.scl(burst), [[tF, [100, 100]], [tF + 0.5, [128, 160]]], "out"); L.K(L.opa(burst), [[tF, 90], [tF + 0.5, 0]], "lin");
        for (var sp = 0; sp < 6; sp++) {
            var an = -Math.PI / 2 + sp * Math.PI / 3, dot = L.ellipse(c, "FX_Spark" + n + "_" + sp, 8, C.bur, -62, 0, { parent: bn, ref: "Accent" });
            K.gate([dot], tF + 0.05); L.K(L.pos(dot), [[tF + 0.05, [-62, 0]], [tF + 0.45, [-62 + Math.cos(an) * 46, Math.sin(an) * 46]]], "out"); L.K(L.opa(dot), [[tF + 0.05, 100], [tF + 0.5, 0]], "lin");
        }
    }
    K.top([hs[0], hs[1]]);
    out.push(K.done(sc));

