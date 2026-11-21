// scenes_b6.jsx -- after-hook batch 6 (10:13-11:23): S25_ShareRespect (hub + ring), S25B_CrossTalk (pods talking even without you).
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/ui_kit.jsx"));
(function () {
    var L = V2, C = L.C, K = K2, out = [];
    function workCard(c, name, x, y, parent) {   // small white card with two bars = "what you're working on"
        var n = L.camNull(c, name, x, y); if (parent) { n.parent = parent; L.pos(n).setValue([x, y]); }
        var bg = L.rrect(c, "CARD_" + name, 96, 66, 14, C.white, 0, 0, { parent: n }); L.shadow(bg, 4, 18, 30);
        var b1 = K.bar(c, "FX_" + name + "a", 60, -34, -10, C.bur, n, 9), b2 = K.bar(c, "FX_" + name + "b", 42, -34, 12, C.line, n, 9);
        return { n: n, all: [bg, b1, b2] };
    }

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
    L.K(L.pos(win), [[tA, [1240, 545]], [tA + 0.6, [1240, 1700]]], "io"); L.K(L.opa(wl), [[tA + 0.2, 100], [tA + 0.55, 0]], "lin"); L.K(L.opa(wbg), [[tA + 0.2, 100], [tA + 0.55, 0]], "lin");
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

    // ===================================================== S25B  10:58.4-11:22.9  give the team things to talk about -> long form <-> short form, even without you
    sc = K.scene("S25B_CrossTalk", K.fr(L.w(4510) - 0.1), K.fr((L.w(4619, 1) + L.w(3979)) / 2), "S25B"); c = sc.c; T = sc.T; D = sc.d;
    W = K.world(c); all = [];
    var top = { x: 960, y: 250, w: 300, h: 300, circle: true, zoom: 2.0 }; hs = K.host(c, sc.cs, top, 0.04, 0.56, D - 0.6, D - 0.06);
    var POD = [["Long form", 520, 720, 4586], ["Short form", 1400, 720, 4589]], pods = [];
    for (var pd = 0; pd < 2; pd++) {
        var px = POD[pd][1], py = POD[pd][2], pbg = L.rrect(c, "CARD_Pod" + pd, 420, 300, 40, C.white, px, py, { parent: W }); L.shadow(pbg, 8, 40, 22);
        var pt = L.text(c, "TXT_Pod" + pd, POD[pd][0], 36, C.ink, px, py + 110, { just: "C", parent: W, track: -30 });
        var mem = [];
        for (var m = 0; m < 3; m++) { var mt = L.token(c, "Pod" + pd + "_" + m, px - 110 + m * 110, py - 30, 90, { parent: W }); mem.push(mt.l); }
        var tp = T(4514) + pd * 0.15;   // "create that in your team"
        K.gate([pbg, pt].concat(mem), tp); L.appear(pbg, tp, { from: 0.8 }); L.appear(pt, tp + 0.05, { dy: 10 }); for (var m2 = 0; m2 < 3; m2++) L.appear(mem[m2], tp + 0.08 + m2 * 0.05, { from: 0.4 });
        K.bump(pbg, T(POD[pd][3]), 1.05);
        pods.push({ x: px, y: py, bg: pbg }); all = all.concat([pbg, pt], mem);
    }
    // "just a leader, like head of media, but not the actual founder"
    var hm = K.pill(c, "HeadOfMedia", "Head of media", 960, 455, { size: 26, parent: W }); K.gate(hm.all, T(4552)); K.pop(hm.all, T(4552));
    var fd = K.pill(c, "Founder", "Founder", 960, 520, { size: 22, fill: C.card, col: C.sec, ref: null, parent: W }); K.gate(fd.all, T(4559)); K.pop(fd.all, T(4559));
    var fx = K.strike(c, "FounderX", 960 - fd.w / 2 + 10, 960 + fd.w / 2 - 10, 520, T(4559) + 0.15, W);
    K.hideAll(hm.all.concat(fd.all, [fx]), T(4569) - 0.2, 0.2);
    // "give stuff your team can actually talk about with you" -> links from you to both pods + work cards
    var hl = [];
    for (var h = 0; h < 2; h++) {
        var hp = L.path(c, "FX_YouLink" + h, [[960 + (h ? 120 : -120), 360], [pods[h].x + (h ? -60 : 60), pods[h].y - 160]], { stroke: C.bur, sw: 5, strokeRef: "Accent", parent: W });
        L.K(hp.trimEnd, [[T(4569), 0], [T(4569) + 0.35, 100]], "out"); hl.push(hp);
        var wk = workCard(c, "Give" + h, 960, 330, W), tg = T(4574) + h * 0.15;
        K.gate(wk.all, tg); for (var g = 0; g < wk.all.length; g++) L.appear(wk.all[g], tg, {});
        L.K(L.pos(wk.n), [[tg, [960, 330]], [tg + 0.55, [pods[h].x, pods[h].y - 150]]], "out"); K.hideAll(wk.all, tg + 0.8, 0.15);
    }
    // "long form to the short form guys and short form to the long form guys" -> cards hop across through you
    var XS = [[0, 1, 4586], [1, 0, 4594]];
    for (var x = 0; x < 2; x++) {
        var a0 = pods[XS[x][0]], b0 = pods[XS[x][1]], tx0 = T(XS[x][2]), xc = workCard(c, "Hop" + x, a0.x, a0.y - 150, W);
        K.gate(xc.all, tx0); for (var g2 = 0; g2 < xc.all.length; g2++) L.appear(xc.all[g2], tx0, {});
        L.K(L.pos(xc.n), [[tx0, [a0.x, a0.y - 150]], [tx0 + 0.45, [960, 400]], [tx0 + 0.9, [b0.x, b0.y - 150]]], "io"); K.hideAll(xc.all, tx0 + 1.1, 0.15);
    }
    // "they might have ideas and end up messaging each other ... collaboration even without you"
    var dir = L.path(c, "FX_PodLink", [[pods[0].x + 210, pods[0].y], [pods[1].x - 210, pods[1].y]], { stroke: C.ink, sw: 5, parent: W });
    L.K(dir.trimEnd, [[T(4609), 0], [T(4610) + 0.3, 100]], "out");
    for (var mb = 0; mb < 4; mb++) {
        var lr = mb % 2 === 0, bx0 = lr ? pods[0].x + 230 : pods[1].x - 230, bx1 = lr ? pods[1].x - 230 : pods[0].x + 230, tb = T(4609) + 0.2 + mb * 0.55;
        var bub = L.rrect(c, "CARD_Msg" + mb, 74, 52, 18, lr ? C.bur : C.pill, bx0, pods[0].y - 40, { ref: lr ? "Accent" : "Pill", parent: W });
        var dts = L.text(c, "TXT_Msg" + mb, "\u2022\u2022\u2022", 22, C.white, bx0, pods[0].y - 32, { just: "C", parent: W, track: 40 });
        K.gate([bub, dts], tb); L.appear(bub, tb, { from: 0.4 }); L.appear(dts, tb, {});
        L.K(L.pos(bub), [[tb, [bx0, pods[0].y - 40]], [tb + 0.5, [bx1, pods[0].y - 40]]], "io"); L.K(L.pos(dts), [[tb, [bx0, pods[0].y - 32]], [tb + 0.5, [bx1, pods[0].y - 32]]], "io");
        K.hideAll([bub, dts], tb + 0.5, 0.1);
    }
    var co = K.pill(c, "Collab", "Collaboration", 960, 960, { size: 30, ref: "Accent", fill: C.bur, parent: W }); K.gate(co.all, T(4616)); K.pop(co.all, T(4616));
    for (var h2 = 0; h2 < 2; h2++) L.K(L.opa(hl[h2]), [[T(4618), 100], [T(4619, 1), 15]], "lin");   // "even without you"
    K.hideAll(all.concat(hl, [dir], co.all), D - 0.6, 0.2);
    K.top([hs[0], hs[1]]);
    out.push(K.done(sc));
    return out.join(" || ");
})();
