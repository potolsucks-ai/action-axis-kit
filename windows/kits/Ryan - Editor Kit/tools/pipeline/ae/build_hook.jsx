// build_hook.jsx -- Template hook (edit 0 -> "...leave calls on the table.", scene windows from word ids). Client brand (lib.jsx): white / black Inter / orange.
// Client revision 2026-10-22 (Frame.io, Ryan): host zoomed in + dragged right (Premiere V1 118 % at x 0.546), animations on the LEFT, portrait on the
// RIGHT (no left/right jumps), shadow on the paper, script alone in the middle first, lower view count, no topic web, no "done both" chips.
// Seven graphics, each starting on an A-roll cut (cuts read from data/timeline.json). Overlays (host stays on V1) = transparent comps;
// scenes = full-screen stage (live host portrait only in 2 and 6; user 2026-10-19: scenes 3 and 4 without it). Word times come from data/edit_words.json by word id (data/transcript_ids.txt).
// Optional global HOOK_ONLY = ["HOOK_03_TEMPLATE", ...].
$.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/lib.jsx"));
(function () {
    var A = PL, C = PL.C, OUT = [];
    var ONLY = (typeof HOOK_ONLY !== "undefined" && HOOK_ONLY) ? HOOK_ONLY : null;
    function want(n) { if (!ONLY) return true; for (var i = 0; i < ONLY.length; i++) if (ONLY[i] === n) return true; return false; }
    function safe(n, fn) { try { fn(); OUT.push(n + " ok"); } catch (e) { var m = "?", ln = "?"; try { m = e.message; } catch (e1) {} try { ln = e.line; } catch (e2) {} OUT.push(n + " ERR " + m + " line " + ln); } }
    // scene windows on the cut grid (edit seconds): each scene starts on the A-roll clip that holds its first word (word ids, so re-cuts follow)
    function cutAt(wid) { var t = A.ws(wid), AR = A.TL.aroll; for (var i = 0; i < AR.length; i++) if (AR[i][1] - 0.001 <= t && t < AR[i][2]) return AR[i][1]; A.LOG.push("no clip for word " + wid); return t; }
    var B = [15, 25, 53, 111, 158, 191, 293, 326], NM = ["HOOK_01_PROOF", "HOOK_02_WHO", "HOOK_03_TEMPLATE", "HOOK_04_TWO_PLACES", "HOOK_05_CAMERA", "HOOK_06_STRUCTURE", "HOOK_07_THREE_PARTS"];
    var SC = []; for (var b0 = 0; b0 < NM.length; b0++) SC.push([NM[b0], b0 === 0 ? 0 : cutAt(B[b0]), cutAt(B[b0 + 1])]);
    var SCF = new File(A.ROOT + "_pipeline/data/hook_scenes.json"); SCF.open("w"); SCF.write("[" + (function () { var o = []; for (var k = 0; k < SC.length; k++) o.push('["' + SC[k][0] + '",' + SC[k][1] + "," + SC[k][2] + "]"); return o.join(","); })() + "]"); SCF.close();
    var S = {};
    for (var q = 0; q < SC.length; q++) {
        var onCut = false; for (var z = 0; z < A.TL.aroll.length; z++) if (Math.abs(A.TL.aroll[z][1] - SC[q][1]) < 0.002) onCut = true;
        if (!onCut) A.LOG.push(SC[q][0] + " start " + SC[q][1] + " is not on a cut");
        S[SC[q][0]] = { id: SC[q][0], t0: SC[q][1], t1: SC[q][2], dur: SC[q][2] - SC[q][1] };
    }
    function scene(id, overlay) {
        var sp = S[id], c = A.comp(id + "_IN", A.W, A.H, sp.dur, overlay ? C.black : C.bg, "HOOK_PARTS");
        if (!overlay) A.stage(c);
        sp.c = c; sp.r = function (wid, off) { return Math.max(0.02, A.ws(wid) - sp.t0 + (off || 0)); };
        return sp;
    }
    function done(sp) { A.wrap(sp.id, sp.c, "HOOK"); }

    // ================================================================ 1  PROOF (overlay on the host): a deck of script pages deals in, flicks through #001 -> #300,
    // a lemon "300+" badge stamps on, then "Business channel" (card footer) and "Since 2021" (pill) land on the spoken words. User 2026-10-19: more practical / eye-catching.
    if (want("HOOK_01_PROOF")) safe("HOOK_01_PROOF", function () {
        var sp = scene("HOOK_01_PROOF", true), c = sp.c, r = sp.r;
        // client: "darken the background, or add more shadow to the paper so it's easier to read" -> both, gently: a soft dark wash on the left + paper shadows
        var wash = c.layers.addSolid(C.black, "WASH_left", 1100, 1080, 1, sp.dur), wm = wash.Masks.addProperty("ADBE Mask Atom"), wsh = new Shape();
        wsh.vertices = [[-200, -100], [760, -100], [760, 1180], [-200, 1180]]; wsh.closed = true; wm.property("ADBE Mask Shape").setValue(wsh); wm.property("ADBE Mask Feather").setValue([420, 0]);
        wash.property("Position").setValue([550, 540]); wash.property("Opacity").setValue(0); A.anim(wash.property("Opacity"), 0.02, 0.6, 0, 32);
        var DX = 400, DY = 470, W = 420, H = 520, xl = DX - W / 2, yt = DY - H / 2;
        function page(name, lines) {   // one shape layer = a script page (paper + grey lines), centred on its position
            var l = A.shape(c, name), g = A.group(l, "paper"), rc = g.property("Contents").addProperty("ADBE Vector Shape - Rect");
            rc.property("Size").setValue([W, H]); rc.property("Roundness").setValue(26); A.stroke(g, C.edge, 2); A.fill(g, C.white);
            for (var i = 0; i < lines.length; i++) {
                var gl = A.group(l, "ln" + i), rr = gl.property("Contents").addProperty("ADBE Vector Shape - Rect");
                rr.property("Size").setValue([lines[i][1], 16]); rr.property("Roundness").setValue(8); rr.property("Position").setValue([-W / 2 + 30 + lines[i][1] / 2, lines[i][0]]);
                A.fill(gl, A.hex("#dcdcdc"));
            }
            l.property("Position").setValue([DX, DY]); A.shadow(l, name === "FRONT" ? 2.6 : 1.4); return l;
        }
        var deck = A.nul(c, "DECK", DX, DY), PG = [[-150, 300], [-110, 240], [-70, 330], [-10, 280], [30, 320], [70, 200], [110, 300]];
        // back pages deal out into a loose fan
        var fan = [[-26, 18, -9], [22, 10, 7], [-12, 6, -4], [14, -2, 4]];
        for (var b = 0; b < fan.length; b++) {
            var bp = page("BACK_" + (b + 1), PG); bp.parent = deck; var tb = 0.04 + b * 0.05;
            bp.property("Opacity").setValue(0); A.anim(bp.property("Opacity"), tb, 0.2, 0, 100);
            A.anim(bp.property("Position"), tb, 0.5, [50, 170], [50 + fan[b][0], 50 + fan[b][1]]);   // parent = DECK null (100 px source, anchor 50,50)
            A.anim(bp.property("Rotation"), tb, 0.55, 0, fan[b][2]);
        }
        // front page: script header with a number that runs #001 -> #300 while pages flick off the top
        var front = page("FRONT", []); front.parent = deck; front.property("Position").setValue([50, 50]); A.enter(front, 0.22, { dy: 40, d: 0.4 });
        var kk = A.text(c, "FRONT_kicker", "SCRIPT", 22, C.sec, xl + 30, yt + 58, { font: A.REG, track: 120 });
        var num = A.text(c, "FRONT_num", "#300", 76, C.ink, xl + 26, yt + 138, { track: -40 });
        var tc0 = r(18, -0.2), tc1 = r(19, 0.25); A.counter(num, tc0, tc1, 1, 300, "#", "", 3);
        var hk = A.rrect(c, "FRONT_hook", 300, 18, 9, C.lemon, xl + 30, yt + 190, { anchor: "L" });
        var FL = [[226, 340], [256, 280], [306, 320], [336, 250], [366, 300], [396, 210]], FLL = [];
        for (var f = 0; f < FL.length; f++) FLL.push(A.rrect(c, "FRONT_ln" + f, FL[f][1], 14, 7, A.hex("#dcdcdc"), xl + 30, yt + FL[f][0], { anchor: "L" }));
        var foot = A.rrect(c, "FRONT_foot", W - 40, 64, 32, C.card, DX, yt + H - 56);
        var fdot = A.circle(c, "FRONT_play", 44, C.pill, xl + 52, yt + H - 56);
        var ftri = A.shape(c, "FRONT_playtri"), tg = A.group(ftri, "t"); A.path(tg, [[-6, -9], [10, 0], [-6, 9]], true); A.fill(tg, C.lemon); ftri.property("Position").setValue([xl + 54, yt + H - 56]);
        var ftx = A.text(c, "FRONT_channel", "Business channel", 26, C.ink, xl + 86, yt + H - 47, { track: -15 });
        var inner = [kk, num, hk].concat(FLL).concat([foot, fdot, ftri, ftx]);
        for (var q = 0; q < inner.length; q++) inner[q].parent = deck;
        A.fadeIn(kk, 0.3, 0.3); A.fadeIn(num, 0.3, 0.3); hk.property("Scale").setValue([0, 100]); A.fadeIn(hk, 0.35, 0.2); A.anim(hk.property("Scale"), 0.35, 0.45, [0, 100], [100, 100], "io");
        for (var q2 = 0; q2 < FLL.length; q2++) { FLL[q2].property("Scale").setValue([0, 100]); A.fadeIn(FLL[q2], 0.4 + q2 * 0.05, 0.2); A.anim(FLL[q2].property("Scale"), 0.4 + q2 * 0.05, 0.4, [0, 100], [100, 100], "io"); }
        var tch = r(21, -0.15), FT = [foot, fdot, ftri, ftx];
        for (var q3 = 0; q3 < FT.length; q3++) { FT[q3].property("Opacity").setValue(0); A.anim(FT[q3].property("Opacity"), tch, 0.3, 0, 100); A.rise(FT[q3], tch, 0.45, 18); }
        // flicks: pages fly out from BEHIND the front page to the upper right while the number runs (the count stays readable)
        var nF = 9, step = (tc1 - tc0 - 0.15) / nF;
        for (var k = 0; k < nF; k++) {
            var fp = page("FLICK_" + (k + 1), PG), tf = tc0 + k * step; fp.parent = deck; fp.moveAfter(front); fp.property("Position").setValue([50, 50]);
            A.anim(fp.property("Opacity"), tf + 0.14, 0.2, 100, 0, "io");
            A.anim(fp.property("Position"), tf, 0.34, [50, 50], [50 + 300 + (k % 3) * 40, 50 - 150 + (k % 2) * 60], "lin");
            A.anim(fp.property("Rotation"), tf, 0.3, 0, 14 + (k % 3) * 4, "lin");
            fp.inPoint = A.snap(tf); fp.outPoint = A.snap(Math.min(sp.dur, tf + 0.36));
        }
        // deck scale-in, then a slow float so the frame never sits still
        A.anim(deck.property("Scale"), 0.04, 0.55, [98, 98], [112, 112]);   // client: animation on the left a bit more prominent
        deck.property("Position").expression = "value + [0, 5 * Math.sin(time * 1.7)]";
        deck.property("Rotation").expression = "value + 0.8 * Math.sin(time * 1.1 + 0.6)";
        // lemon 300+ badge stamps onto the corner when the count lands
        var tbg = tc1 - 0.05, BX = xl + W - 40, BY = yt - 6;
        var bdg = A.rrect(c, "BADGE", 210, 92, 46, C.lemon, BX, BY), btx = A.text(c, "BADGE_txt", "300+", 54, C.ink, BX, BY + 19, { just: "C", track: -30 });
        var bg2 = A.grp(c, "BADGE_grp", BX, BY, [bdg, btx]); bg2.parent = deck; bg2.property("Rotation").setValue(-8);
        bdg.property("Opacity").setValue(0); btx.property("Opacity").setValue(0); A.anim(bdg.property("Opacity"), tbg, 0.12, 0, 100); A.anim(btx.property("Opacity"), tbg, 0.12, 0, 100);
        A.anim(bg2.property("Scale"), tbg, 0.22, [150, 150], [92, 92], "io"); A.anim(bg2.property("Scale"), tbg + 0.22, 0.3, [92, 92], [100, 100]);
        // "since 2021": dark pill with a lemon calendar chip, under the deck
        var ts = r(23, -0.12), py = DY + H * 0.56 + 100;
        var sp1 = A.pill(c, "SINCE", "Since 2021", 34, xl + 74, py, { plain: true });
        var cal = A.circle(c, "SINCE_cal", 62, C.lemon, xl + 32, py), cbar = A.rrect(c, "SINCE_calbody", 26, 24, 4, null, xl + 32, py + 2, { stroke: C.ink, sw: 3 });
        var crg = A.rrect(c, "SINCE_calbar", 26, 3, 0, C.ink, xl + 32, py - 4);
        A.pillIn(sp1, ts, { dy: 20 }); var CI = [cal, cbar, crg]; for (var q4 = 0; q4 < CI.length; q4++) A.enter(CI[q4], ts, { dy: 20, s0: 60 });
        done(sp);
    });

    // ================================================================ 2  WHO: portrait + three icon cards (spoken one lights lemon) + a marquee of channel tiles
    if (want("HOOK_02_WHO")) safe("HOOK_02_WHO", function () {
        var sp = scene("HOOK_02_WHO"), c = sp.c, r = sp.r;
        A.portrait(c, sp.t0, 0.04, { x: A.W - A.PORT.x - A.PORT.w });   // client: he stays on the right (no jump from right to left)
        A.kicker(c, "Who I've written for", 150, 250, 0.08, { hw: 1110 });
        var ttl = A.text(c, "TITLE", "Service businesses", 80, C.ink, 146, 350, { track: -45 }); A.appleIn(ttl, 0.22, 0.5);
        var cards = [["Coaches", "coach", 29], ["Consulting", "consult", 30], ["Agencies", "agency", 31]];   // client 2026-10-23: consulting and agencies are two separate businesses
        var CW = 350, CH = 330, CY = 600, GAP = 30, ON = [];
        for (var i = 0; i < 3; i++) ON.push(r(cards[i][2], -0.05));
        for (var k = 0; k < 3; k++) {
            var cx = 150 + CW / 2 + k * (CW + GAP), tIn = Math.max(0.25 + k * 0.08, ON[k] - 0.35);
            var cd = A.rrect(c, "CARD_" + (k + 1), CW, CH, 26, C.card, cx, CY, { stroke: C.edge, sw: 2 });
            var disc = A.circle(c, "CARD_" + (k + 1) + "_disc", 170, A.hex("#e2e2e2"), cx, CY - 45);
            var ic = A.icon(c, "CARD_" + (k + 1) + "_icon", cards[k][1], cx, CY - 45, tIn + 0.15, 0.75);
            var lb = A.text(c, "CARD_" + (k + 1) + "_label", cards[k][0], 30, C.ink, cx, CY + 115, { just: "C", track: -20 });
            var L = [cd, disc, ic, lb], g = A.grp(c, "CARD_" + (k + 1) + "_grp", cx, CY, L);
            for (var j = 0; j < L.length; j++) { L[j].property("Opacity").setValue(0); A.anim(L[j].property("Opacity"), tIn, 0.35, 0, 100); }
            A.anim(g.property("Scale"), tIn, 0.6, [82, 82], [100, 100]); A.anim(g.property("Position"), tIn, 0.6, [cx, CY + 40], [cx, CY]);
            g.property("Position").expression = "value + [0, " + (k % 2 ? 4 : -4) + " * Math.sin((time - " + (tIn + 0.6).toFixed(2) + ") * 1.6) * (time > " + (tIn + 0.6).toFixed(2) + ")]";
            // spoken card: the disc turns lemon (and stays: all three are "who")
            var dc = disc.property("Contents").property("dot").property("Contents").property("ADBE Vector Graphic - Fill").property("Color");
            dc.setValueAtTime(A.snap(ON[k]), A.hex("#e2e2e2")); A.anim(dc, ON[k], 0.35, A.hex("#e2e2e2"), C.lemon, "io");
            A.anim(disc.property("Scale"), ON[k], 0.45, [86, 86], [100, 100]);
        }
        // "all kinds of service business channels": channel tiles stream past under the cards (clipped strip, 2x precomp, soft edges)
        var MW = 1110, MH = 120, mt = r(39, -0.25);
        var mq = A.comp("HOOK_02_MARQUEE", MW * 2, MH * 2, sp.dur, C.bg, "HOOK_PARTS"), mv = A.nul(mq, "STRIP", 0, 0);
        var niches = ["Coaching", "Consulting", "Agency", "Accounting", "Law firm", "Real estate", "Fitness", "Marketing", "Recruiting", "Dental"];
        for (var n = 0; n < niches.length; n++) {
            var tx = 30 + n * 520, ty = MH;
            var tile = A.rrect(mq, "TILE_" + n, 490, 180, 36, C.white, tx + 245, ty, { stroke: C.edge, sw: 3 });
            var av = A.circle(mq, "TILE_" + n + "_av", 104, n % 3 === 0 ? C.lemon : C.pill, tx + 92, ty);
            var pl = A.shape(mq, "TILE_" + n + "_play"), pg = A.group(pl, "p"); A.path(pg, [[-12, -16], [18, 0], [-12, 16]], true); A.fill(pg, n % 3 === 0 ? C.ink : C.white); pl.property("Position").setValue([tx + 96, ty]);
            var nm = A.text(mq, "TILE_" + n + "_name", niches[n], 44, C.ink, tx + 170, ty - 6, { track: -20 });
            var sb = A.rrect(mq, "TILE_" + n + "_subs", 150, 14, 7, A.hex("#d6d6d6"), tx + 170, ty + 32, { anchor: "L" });
            var T = [tile, av, pl, nm, sb]; for (var z = 0; z < T.length; z++) T[z].parent = mv;
        }
        mv.property("Position").setValue([0, 0]); A.anim(mv.property("Position"), mt, sp.dur - mt + 0.6, [0, 0], [-1500, 0], "lin");
        var ML = c.layers.add(mq); ML.name = "MARQUEE"; ML.property("Scale").setValue([50, 50]); ML.property("Position").setValue([150 + MW / 2, 880]);
        var fe = ML.Masks.addProperty("ADBE Mask Atom"), fs = new Shape(); fs.vertices = [[60, -20], [MW * 2 - 60, -20], [MW * 2 - 60, MH * 2 + 20], [60, MH * 2 + 20]]; fs.closed = true;
        fe.property("ADBE Mask Shape").setValue(fs); fe.property("ADBE Mask Feather").setValue([120, 0]);
        A.enter(ML, mt, { dy: 24 });
        done(sp);
    });

    // ================================================================ 3  TEMPLATE (full scene, no portrait): a script doc writes itself, then "book calls, not just views"
    if (want("HOOK_03_TEMPLATE")) safe("HOOK_03_TEMPLATE", function () {
        var sp = scene("HOOK_03_TEMPLATE"), c = sp.c, r = sp.r;
        A.kicker(c, "In this video", 150, 230, 0.06, { hw: 1620 });
        var t1 = A.text(c, "TITLE_1", "The template I keep coming back to", 66, C.ink, 146, 320, { track: -40 });
        A.appleIn(t1, Math.min(0.9, r(63, -0.3)), 0.5);
        var tSwap = r(69, -0.05); A.appleOut(t1, tSwap - 0.25, 0.25); t1.outPoint = A.snap(tSwap + 0.05);
        var t2 = A.text(c, "TITLE_2", "Scripts that book calls", 66, C.ink, 146, 320, { track: -40 }); A.appleIn(t2, tSwap + 0.1, 0.5);
        // client: "move the script to the middle so it's the one thing people look at" -> the doc is alone and centred, then slides left on "book calls"
        var DX = (A.W - 760) / 2, DY = 380, DW = 760, DH = 600, dcx = DX + DW / 2, DOC = A.nul(c, "DOC_grp", 50, 50);   // identity null: children keep comp coords
        var win = A.rrect(c, "DOC_window", DW, DH, 24, C.white, dcx, DY + DH / 2, { stroke: C.edge, sw: 2 });
        var bar = A.rrect(c, "DOC_bar", DW - 2, 54, 0, C.card, dcx, DY + 28);
        var dots = []; for (var d = 0; d < 3; d++) dots.push(A.circle(c, "DOC_dot" + d, 14, C.edge, DX + 32 + d * 24, DY + 28));
        var fn = A.text(c, "DOC_name", "script_template.doc", 21, C.sec, dcx, DY + 35, { font: A.MED, just: "C", track: 0 });
        var head = [win, bar, fn].concat(dots); for (var h = 0; h < head.length; h++) A.enter(head[h], 0.2, { dy: 30 });
        var secs = [["HOOK", [0.92, 0.78, 0.6]], ["BODY", [0.9, 0.82, 0.86, 0.5]], ["OUTRO", [0.88, 0.62]]], y = DY + 112, t = 0.5, LW = DW - 90;
        for (var s = 0; s < secs.length; s++) {
            var lab = A.pill(c, "DOC_sec" + s, secs[s][0], 20, DX + 44, y, { plain: true }); A.pillIn(lab, t, { dy: 10 });
            y += 48; t += 0.18;
            for (var li = 0; li < secs[s][1].length; li++) {
                var w = Math.round(LW * secs[s][1][li]), ln = A.rrect(c, "DOC_ln" + s + "_" + li, w, 13, 6, A.hex("#d6d6d6"), DX + 44, y, { anchor: "L" });
                ln.property("Opacity").setValue(0); A.anim(ln.property("Opacity"), t, 0.15, 0, 100);
                A.anim(ln.property("Scale"), t, 0.45, [0, 100], [100, 100], "io");
                y += 30; t += 0.2;
            }
            y += 24;
        }
        var mk = A.rrect(c, "DOC_mark", LW, 4, 2, C.lemonDeep, DX + 44, DY + 112 + 48 + 3 * 30 - 6, { anchor: "L" });
        mk.property("Opacity").setValue(0); A.anim(mk.property("Opacity"), r(63), 0.2, 0, 100); A.anim(mk.property("Scale"), r(63), 0.6, [0, 100], [100, 100], "io");
        for (var di = 1; di <= c.numLayers; di++) { var dl = c.layer(di); if (dl.name.indexOf("DOC_") === 0 && dl.name !== "DOC_grp") dl.parent = DOC; }
        A.shadow(win, 1.6);
        var tM = r(78, -0.5); A.anim(DOC.property("Position"), tM, 1.1, [50, 50], [50 - (DX - 150), 50], "io");
        var RX = 990, RW = 780, rcx = RX + RW / 2;
        var vc = A.rrect(c, "VIEWS_card", RW, 200, 24, C.card, rcx, 480, { stroke: C.edge, sw: 2 });
        var vk = A.text(c, "VIEWS_label", "VIEWS", 24, C.sec, RX + 36, 422, { font: A.REG, track: 80 });
        var vn = A.text(c, "VIEWS_count", "6,240", 84, C.ink, RX + 34, 522, { track: -35 });
        var tv = r(85, -0.5); A.counter(vn, tv, r(87, -0.15), 300, 6240, "", "");   // client: "lower the view amount" (realistic for a service channel)
        var VL = [vc, vk, vn]; for (var v = 0; v < VL.length; v++) A.enter(VL[v], tv, { dy: 26 });
        var tg = r(87, -0.1);
        for (var v2 = 0; v2 < VL.length; v2++) A.anim(VL[v2].property("Opacity"), tg, 0.4, 100, 40, "io");
        A.line(c, "VIEWS_strike", [[RX + 28, 496], [RX + 340, 496]], C.ink, 5, tg + 0.05, 0.4);
        var cc = A.rrect(c, "CALLS_card", RW, 360, 24, C.card, rcx, 790, { stroke: C.edge, sw: 2 });
        var ck = A.text(c, "CALLS_label", "BOOKED CALLS", 24, C.sec, RX + 36, 652, { font: A.REG, track: 80 });
        var tcI = Math.min(tM + 0.6, sp.dur - 3); A.enter(cc, tcI, { dy: 26 }); A.enter(ck, tcI, { dy: 26 });
        var days = ["M", "T", "W", "T", "F"], tb = r(83, -0.05), filled = [[0, 1], [1, 0], [1, 2], [2, 1], [3, 0], [3, 2], [4, 1]], SX0 = RX + 60, STEP = 140;
        for (var dd = 0; dd < 5; dd++) {
            var dx = SX0 + dd * STEP, dl = A.text(c, "CAL_day" + dd, days[dd], 22, C.sec, dx + 55, 706, { font: A.MED, just: "C", track: 0 }); A.fadeIn(dl, tcI + 0.1, 0.3);
            for (var row = 0; row < 3; row++) { var sl = A.rrect(c, "CAL_" + dd + "_" + row, 110, 56, 12, A.hex("#e3e3e3"), dx + 55, 752 + row * 68); A.fadeIn(sl, tcI + 0.12 + dd * 0.04, 0.3); }
        }
        for (var fi = 0; fi < filled.length; fi++) {
            var fx = SX0 + filled[fi][0] * STEP + 55, fy = 752 + filled[fi][1] * 68, tf = tb + fi * 0.11;
            var fl = A.rrect(c, "CAL_booked" + fi, 110, 56, 12, C.lemon, fx, fy); fl.property("Opacity").setValue(0);
            A.anim(fl.property("Opacity"), tf, 0.2, 0, 100); A.anim(fl.property("Scale"), tf, 0.4, [60, 60], [100, 100]);
            A.line(c, "CAL_check" + fi, [[fx - 12, fy], [fx - 3, fy + 9], [fx + 14, fy - 9]], C.ink, 4, tf + 0.12, 0.25);
        }
        done(sp);
    });

    // ================================================================ 4  TWO PLACES (full scene, no portrait): teleprompter robot vs. 20-minute ramble
    if (want("HOOK_04_TWO_PLACES")) safe("HOOK_04_TWO_PLACES", function () {
        var sp = scene("HOOK_04_TWO_PLACES"), c = sp.c, r = sp.r;
        A.kicker(c, "Writing scripts", 150, 230, 0.06, { hw: 1620 });
        var t1 = A.text(c, "TITLE_1", "Tried writing one before?", 66, C.ink, 146, 320, { track: -40 }); A.appleIn(t1, 0.2, 0.5);
        var tS = r(123, -0.25); A.appleOut(t1, tS - 0.25, 0.25); t1.outPoint = A.snap(tS + 0.05);
        var t2 = A.text(c, "TITLE_2", "You ended up in one of two places", 66, C.ink, 146, 320, { track: -40 }); A.appleIn(t2, tS + 0.05, 0.5);
        var CW = 785, CH = 600, CY = 680, X1 = 150, X2 = 985, ta = r(127, -0.1), tb = r(143, -0.1);
        function slot(name, x, n, title, tOn) {
            var dash = A.rrect(c, name + "_slot", CW, CH, 28, null, x + CW / 2, CY, { stroke: C.mut, sw: 2, dash: 10, gap: 10 }); A.fadeIn(dash, 0.3 + n * 0.12, 0.4);
            var card = A.rrect(c, name + "_card", CW, CH, 28, C.card, x + CW / 2, CY, { stroke: C.edge, sw: 2 }); A.enter(card, tOn, { dy: 26, s0: 97 });
            var num = A.pill(c, name + "_num", "0" + (n + 1), 24, x + 34, CY - CH / 2 + 54); A.pillIn(num, tOn, { dy: 26 });
            var nm = A.text(c, name + "_title", title, 44, C.ink, x + 34 + num.w + 18, CY - CH / 2 + 69, { track: -25 }); A.appleIn(nm, tOn + 0.1, 0.45);
            var big = A.text(c, name + "_n", String(n + 1), 140, C.mut, x + CW / 2, CY + 48, { just: "C", track: 0 }); A.fadeIn(big, 0.3 + n * 0.12, 0.4); A.fadeOut(big, tOn - 0.1, 0.25);
            return num;
        }
        var n1 = slot("WFW", X1, 0, "Word for word", ta), n2 = slot("WING", X2, 1, "Winged it", tb);
        A.pillOn(n1, ta + 0.1, tb); A.pillOn(n2, tb + 0.1, null);
        // card 1: teleprompter + reading line; robot = flat identical waveform bars
        var TW = CW - 68, TH = 320, tpx = X1 + 34, tpy = CY - CH / 2 + 110;
        var tp = A.comp("HOOK_04_TELEPROMPTER", TW * 2, TH * 2, sp.dur, C.screen, "HOOK_PARTS");
        tp.layers.addSolid(C.screen, "SCREEN_bg", TW * 2, TH * 2, 1, sp.dur);   // nested comps render their bg colour transparent
        var lines = ["I've written over 300 scripts", "for business channels since 2021.", "And these have been coaches,", "consulting agencies, all kinds", "of service business channels.", "And in this video, I'm going to", "give you the template I keep", "coming back to. So you can write", "scripts for your own channel", "that are designed to book calls."];
        var body = A.text(tp, "SCRIPT", lines.join("\r"), 56, C.white, 70, 300, { font: A.MED, track: 0, leading: 84 });
        A.anim(body.property("Position"), ta, sp.dur - ta, [70, 340], [70, 340 - 84 * 7], "lin");
        var dim = tp.layers.addSolid(C.screen, "DIM_top", TW * 2, 210, 1, sp.dur); dim.property("Position").setValue([TW, 105]); dim.property("Opacity").setValue(55);
        var dim2 = tp.layers.addSolid(C.screen, "DIM_bottom", TW * 2, 230, 1, sp.dur); dim2.property("Position").setValue([TW, TH * 2 - 115]); dim2.property("Opacity").setValue(55);
        var rl = A.rrect(tp, "READ_line", TW * 2 - 40, 5, 2, C.lemon, TW, 284); rl.moveToBeginning();
        var TPL = c.layers.add(tp); TPL.name = "TELEPROMPTER"; TPL.property("Scale").setValue([50, 50]); TPL.property("Position").setValue([tpx + TW / 2, tpy + TH / 2]);
        A.roundMask(TPL, TW * 2, TH * 2, 32); A.enter(TPL, ta + 0.15, { dy: 20 });
        var tr = r(138, -0.05), wy = tpy + TH + 66;
        for (var b = 0; b < 30; b++) {
            var bx = tpx + 8 + b * ((TW - 16) / 29), bl = A.rrect(c, "ROBOT_bar" + b, 8, 34, 4, C.pill, bx, wy);
            bl.property("Opacity").setValue(0); A.anim(bl.property("Opacity"), tr + b * 0.014, 0.15, 0, 100); A.anim(bl.property("Scale"), tr + b * 0.014, 0.3, [100, 0], [100, 100]);
        }
        var rt = A.text(c, "ROBOT_tag", "Sounds like a robot", 30, C.sec, tpx, wy + 66, { font: A.MED, track: -10 }); A.appleIn(rt, tr + 0.25, 0.45);
        // card 2: timer runs to 20:00, then six topics pop around a tangled dotted path
        var x2 = X2 + 34, tt0 = r(149, -0.1), tt1 = r(153, 0.25);
        var tl = A.text(c, "TIMER_label", "TALKING FOR", 24, C.sec, x2, CY - CH / 2 + 240, { font: A.REG, track: 80 }); A.fadeIn(tl, tb + 0.2, 0.35);
        var tm = A.text(c, "TIMER", "00:00", 124, C.ink, x2 - 4, CY - CH / 2 + 358, { track: -30 });
        tm.property("Source Text").expression = "var v = Math.floor(ease(time, " + A.snap(tt0).toFixed(3) + ", " + A.snap(tt1).toFixed(3) + ", 0, 1200));\n" +
            "var m = Math.floor(v / 60), s = v % 60; (m < 10 ? \"0\" : \"\") + m + \":\" + (s < 10 ? \"0\" : \"\") + s;";
        A.appleIn(tm, tb + 0.2, 0.45);
        var tbar = A.rrect(c, "TIMER_track", CW - 68, 10, 5, A.hex("#dedede"), x2, CY - CH / 2 + 400, { anchor: "L" }); A.fadeIn(tbar, tb + 0.25, 0.3);
        var tfill = A.rrect(c, "TIMER_fill", CW - 68, 10, 5, C.pill, x2, CY - CH / 2 + 400, { anchor: "L" }); tfill.property("Scale").setValue([0, 100]);
        A.anim(tfill.property("Scale"), tt0, tt1 - tt0, [0, 100], [100, 100], "io"); A.fadeIn(tfill, tb + 0.25, 0.3);
        // client 2026-10-22 ("would cut this"): no six-topic web - the timer + bar carry "rambled on for 20 minutes"
        done(sp);
    });

    // ================================================================ 5  CAMERA (overlay on the host): "I've done both" chips, word-by-word captions, camera face frame
    if (want("HOOK_05_CAMERA")) safe("HOOK_05_CAMERA", function () {
        var sp = scene("HOOK_05_CAMERA", true), c = sp.c, r = sp.r;
        // client 2026-10-22: the "Word for word / Winged it" chips were "an extra edit that shouldn't be there" -> removed
        // captions: plain white, no punctuation, word by word on the spoken word (fade-up + slight blur), one line at a time
        var cap = [["You know what you want to say", [165, 166, 167, 168, 169, 170, 171], 172], ["but it just doesn't come out right on camera", [172, 173, 174, 175, 176, 177, 178, 179, 180], null]];
        for (var j = 0; j < cap.length; j++) {
            var ids = cap[j][1], tIn = r(ids[0], -0.08), l = A.text(c, "CAP_" + (j + 1), cap[j][0], 56, C.white, 960, 990, { font: A.SEMI, just: "C", track: -10 });
            var tw = []; for (var q = 0; q < ids.length; q++) tw.push(r(ids[q], -0.08));
            A.wordsIn(l, tw, 0.38);
            l.inPoint = A.snap(tIn);
            if (cap[j][2]) { var to = r(cap[j][2], -0.2); A.appleOut(l, to, 0.2); l.outPoint = A.snap(to + 0.22); }
        }
        var tc = r(172, 0.1), FX = 1267, FY = 425, FW = 530, FH = 605,   /* host right: V1 118 % at x 0.546 -> face ~ (1267, 363) */ L2 = 70, x0 = FX - FW / 2, x1 = FX + FW / 2, y0 = FY - FH / 2, y1 = FY + FH / 2;
        var corners = [[[x0, y0 + L2], [x0, y0], [x0 + L2, y0]], [[x1 - L2, y0], [x1, y0], [x1, y0 + L2]], [[x1, y1 - L2], [x1, y1], [x1 - L2, y1]], [[x0 + L2, y1], [x0, y1], [x0, y1 - L2]]], CL = [];
        for (var q2 = 0; q2 < 4; q2++) CL.push(A.line(c, "FRAME_c" + q2, corners[q2], C.white, 6));
        var fr = A.grp(c, "FRAME_grp", FX, FY, CL);
        for (var q3 = 0; q3 < 4; q3++) A.fadeIn(CL[q3], tc, 0.3);
        A.anim(fr.property("Scale"), tc, 0.6, [112, 112], [100, 100]);
        var rec = A.rrect(c, "REC_chip", 150, 50, 25, C.pill, x0 + 75, y0 - 50), rd = A.circle(c, "REC_dot", 16, C.lemon, x0 + 32, y0 - 50);
        var rt = A.text(c, "REC_txt", "REC", 24, C.white, x0 + 52, y0 - 41, { font: A.SEMI, track: 40 });
        var tcd = A.rrect(c, "TC_chip", 190, 50, 25, C.pill, x1 - 95, y0 - 50), tct = A.text(c, "TC_txt", "00:00:04", 24, C.white, x1 - 95, y0 - 41, { font: A.MED, just: "C", track: 20 });
        tct.property("Source Text").expression = "var v = Math.floor(timeToFrames(time) + 112); var s = Math.floor(v / 25), f = v % 25; \"00:00:\" + (s < 10 ? \"0\" : \"\") + s + \":\" + (f < 10 ? \"0\" : \"\") + f;";
        var RL = [rec, rd, rt, tcd, tct]; for (var q4 = 0; q4 < RL.length; q4++) A.enter(RL[q4], tc + 0.1, { dy: 14 });
        rd.property("Opacity").expression = "var t = Math.max(0, time - " + A.snap(tc + 0.6).toFixed(2) + "); t > 0 ? (Math.floor(t * 2) % 2 ? 25 : 100) * (value / 100) : value;";
        done(sp);
    });

    // ================================================================ 6  STRUCTURE: you don't need X / Y (struck), you need a structure that does most of the work
    if (want("HOOK_06_STRUCTURE")) safe("HOOK_06_STRUCTURE", function () {
        var sp = scene("HOOK_06_STRUCTURE"), c = sp.c, r = sp.r;
        A.portrait(c, sp.t0, 0.04, { x: A.W - A.PORT.x - A.PORT.w });
        A.kicker(c, "What I learned", 150, 230, 0.08, { hw: 1110 });
        var t1 = A.text(c, "TITLE_1", "You don't need to be", 72, C.ink, 146, 330, { track: -40 }); A.appleIn(t1, Math.min(0.6, r(196, -0.3)), 0.5);
        var tY = r(280, -0.05);
        var need = [["A great writer", 202], ["Supernatural on camera", 205]], P = [];
        for (var i = 0; i < 2; i++) {
            var p = A.pill(c, "NOT_" + (i + 1), need[i][0], 52, 150, 470 + i * 112); A.pillIn(p, r(need[i][1], -0.3)); P.push(p);
            var sk = A.line(c, "NOT_" + (i + 1) + "_strike", [[140, 470 + i * 112], [150 + p.w + 10, 470 + i * 112]], C.ink, 5, tY + i * 0.12, 0.4);
            A.anim(p.bg.property("Opacity"), tY + 0.1 + i * 0.12, 0.4, 100, 30, "io"); A.anim(p.txt.property("Opacity"), tY + 0.1 + i * 0.12, 0.4, 100, 30, "io");
        }
        A.appleOut(t1, tY - 0.2, 0.25); t1.outPoint = A.snap(tY + 0.1);
        // "You just need a structure." with a lemon highlighter behind "structure"
        var pre = "You just need a ", ts = r(284, -0.05), sw = A.measure(c, "structure", 72, A.SEMI, -40), tw = A.measure(c, pre + "structure.", 72, A.SEMI, -40) - A.measure(c, "structure.", 72, A.SEMI, -40);
        var hl = A.rrect(c, "HL_structure", sw + 24, 82, 12, C.lemon, 146 + tw - 12, 306, { anchor: "L" }); hl.property("Scale").setValue([0, 100]);
        hl.property("Opacity").setValue(0); A.anim(hl.property("Opacity"), ts, 0.15, 0, 100); A.anim(hl.property("Scale"), ts, 0.5, [0, 100], [100, 100], "io");
        var t2 = A.text(c, "TITLE_2", pre + "structure.", 72, C.ink, 146, 330, { track: -40 }); A.appleIn(t2, tY + 0.05, 0.5);
        // who does the work: structure 80 % vs you 20 %
        var tw0 = r(287, -0.1), BX = 150, BY = 820, BW = 1110, BH = 70;
        var lab = A.text(c, "WORK_label", "WHO DOES THE WORK", 22, C.sec, BX, BY - 62, { font: A.REG, track: 80 }); A.fadeIn(lab, tw0 - 0.3, 0.35);
        var trk = A.rrect(c, "WORK_track", BW, BH, BH / 2, C.pill, BX, BY, { anchor: "L" }); A.enter(trk, tw0 - 0.3, { dy: 16 });
        var you = A.text(c, "WORK_you", "You", 28, C.white, BX + BW - 40, BY + 10, { font: A.SEMI, just: "R", track: -10 }); A.fadeIn(you, tw0 - 0.2, 0.35);
        var fill = A.rrect(c, "WORK_fill", BW * 0.8, BH, BH / 2, C.lemon, BX, BY, { anchor: "L" }); fill.property("Scale").setValue([0, 100]);
        fill.property("Opacity").setValue(0); A.anim(fill.property("Opacity"), tw0, 0.1, 0, 100);
        A.anim(fill.property("Scale"), tw0, Math.min(1.1, r(292, 0) - tw0), [0, 100], [100, 100], "io");
        var st = A.text(c, "WORK_structure", "Structure", 28, C.ink, BX + 34, BY + 10, { font: A.SEMI, track: -10 }); A.fadeIn(st, tw0 + 0.35, 0.3);
        var pc = A.text(c, "WORK_pct", "80%", 28, C.ink, BX + BW * 0.8 - 34, BY + 10, { font: A.SEMI, just: "R", track: -10 });
        A.counter(pc, tw0, tw0 + Math.min(1.1, r(292, 0) - tw0), 0, 80, "", "%"); A.fadeIn(pc, tw0 + 0.35, 0.3);
        done(sp);
    });

    // ================================================================ 7  THREE PARTS: hook (5 parts) / body (don't overthink it) / outro (2 parts); spoken card goes lemon
    if (want("HOOK_07_THREE_PARTS")) safe("HOOK_07_THREE_PARTS", function () {
        var sp = scene("HOOK_07_THREE_PARTS"), c = sp.c, r = sp.r;
        A.kicker(c, "The template", 150, 200, 0.06, { hw: 1620 });
        var ttl = A.text(c, "TITLE", "Three parts", 80, C.ink, 146, 296, { track: -45 }); A.appleIn(ttl, Math.min(1.0, r(300, -0.4)), 0.5);
        var CW = 520, CH = 590, CY = 665, XS = [150, 700, 1250];
        var parts = [["01", "Hook", "5-part system", 303], ["02", "Body", "Don't overthink it", 307], ["03", "Outro", "2-part close", 314]], ON = [];
        for (var i = 0; i < 3; i++) ON.push(r(parts[i][3], -0.1));
        for (var k = 0; k < 3; k++) {
            var xl = XS[k], yt = CY - CH / 2, cx = xl + CW / 2, tOn = ON[k], tOff = k < 2 ? ON[k + 1] : null;
            var card = A.rrect(c, "PART_" + (k + 1) + "_card", CW, CH, 28, C.card, cx, CY, { stroke: C.edge, sw: 2 });
            A.enter(card, 0.15 + k * 0.1, { dy: 30, s0: 97 });
            var fc = A.boxFill(card); fc.setValueAtTime(A.snap(tOn), C.card); A.anim(fc, tOn, 0.35, C.card, C.lemon, "io");
            if (tOff !== null) A.anim(fc, tOff, 0.35, C.lemon, C.card, "io");
            var num = A.text(c, "PART_" + (k + 1) + "_num", parts[k][0], 28, C.sec, xl + 38, yt + 66, { font: A.MED, track: 20 }); A.fadeIn(num, 0.3 + k * 0.1, 0.35);
            var nm = A.text(c, "PART_" + (k + 1) + "_name", parts[k][1], 66, C.ink, xl + 36, yt + 152, { track: -40 }); A.appleIn(nm, tOn - 0.2, 0.45);
            var sb = A.text(c, "PART_" + (k + 1) + "_sub", parts[k][2], 30, C.sec, xl + 38, yt + 204, { font: A.MED, track: -10 }); A.appleIn(sb, tOn - 0.05, 0.45);
            var vy = yt + 300, vt = tOn + 0.15;
            if (k === 0) {   // five parts: five numbered dots filling one by one
                for (var d = 0; d < 5; d++) {
                    var dx = xl + 38 + 42 + d * 90, dot = A.circle(c, "HOOK_p" + (d + 1), 74, C.pill, dx, vy + 60);
                    var dn = A.text(c, "HOOK_p" + (d + 1) + "_n", String(d + 1), 30, C.white, dx, vy + 71, { font: A.SEMI, just: "C", track: 0 });
                    var td = vt + d * 0.12; A.enter(dot, td, { dy: 0, s0: 60, d: 0.35 }); A.fadeIn(dn, td + 0.08, 0.3);
                }
            } else if (k === 1) {   // bullets, not a word-for-word script: 3 points x 2 sub points
                for (var b = 0; b < 3; b++) {
                    var by = vy + 10 + b * 74, bd = A.circle(c, "BODY_b" + b, 18, C.pill, xl + 50, by);
                    var bl = A.rrect(c, "BODY_l" + b, 300 - b * 30, 14, 7, C.pill, xl + 76, by, { anchor: "L" });
                    var s1 = A.rrect(c, "BODY_s" + b, 200 - b * 20, 10, 5, A.hex("#7a7a7a"), xl + 96, by + 30, { anchor: "L" });
                    var tb = vt + b * 0.16;
                    A.enter(bd, tb, { dy: 0, s0: 40, d: 0.3 });
                    bl.property("Scale").setValue([0, 100]); A.fadeIn(bl, tb, 0.2); A.anim(bl.property("Scale"), tb + 0.05, 0.45, [0, 100], [100, 100], "io");
                    s1.property("Scale").setValue([0, 100]); A.fadeIn(s1, tb + 0.1, 0.2); A.anim(s1.property("Scale"), tb + 0.15, 0.45, [0, 100], [100, 100], "io");
                }
            } else {   // two paths after the recap
                var ox = xl + 60, oy = vy + 80;
                var stem = A.line(c, "OUTRO_stem", [[ox, oy], [ox + 110, oy]], C.pill, 5, vt, 0.3);
                var up = A.line(c, "OUTRO_up", [[ox + 110, oy], [ox + 170, oy - 60], [ox + 200, oy - 60]], C.pill, 5, vt + 0.25, 0.35);
                var dn2 = A.line(c, "OUTRO_dn", [[ox + 110, oy], [ox + 170, oy + 60], [ox + 200, oy + 60]], C.pill, 5, vt + 0.35, 0.35);
                var pA = A.pill(c, "OUTRO_a", "Do it yourself", 22, ox + 212, oy - 60, { plain: true }); A.pillIn(pA, vt + 0.55, { dy: 12 });
                var pB = A.pill(c, "OUTRO_b", "Work with me", 22, ox + 212, oy + 60, { plain: true }); A.pillIn(pB, vt + 0.7, { dy: 12 });
            }
        }
        // "where most people leave calls on the table": tag above the outro card
        var tw = r(318, -0.15), tg = A.pill(c, "TABLE_tag", "Where most people leave calls on the table", 26, 0, 318, { plain: true });
        var tx = XS[2] + CW - tg.w; for (var t3 = 0; t3 < tg.all.length; t3++) { var pp = tg.all[t3].property("Position"), pv = pp.value; pp.setValue([pv[0] + tx, pv[1]]); }
        A.pillIn(tg, tw, { dy: 16 });
        done(sp);
    });

    A.save();
    return OUT.join(" | ") + (A.LOG.length ? " | LOG " + A.LOG.slice(0, 8).join("; ") : "");
})();
