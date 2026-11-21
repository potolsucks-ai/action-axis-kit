// build_body.jsx -- Template BODY graphics (edit 48.32 -> end). Pierre light theme + Lemon Green (lib.jsx), ideas carried over from the hook.
// User 2026-10-21: animations only on the important / impactful lines (not every scene), minimal; host is CENTRED in the body (V1 scale 125,
// position 0.3796) -> overlays live in the free side zone left of him (x 60..440). Full scenes = stage with a slow push-in; overlays float + fade out.
// Scene windows come from word ids (data/edit_words.json) and start on the A-roll cut that holds the first word; written to data/body_scenes.json.
// Optional global BODY_ONLY = ["BODY_03_5P", ...].
$.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/lib.jsx"));
(function () {
    var A = PL, C = PL.C, OUT = [];
    var ONLY = (typeof BODY_ONLY !== "undefined" && BODY_ONLY) ? BODY_ONLY : null;
    function want(n) { if (!ONLY) return true; for (var i = 0; i < ONLY.length; i++) if (ONLY[i] === n) return true; return false; }
    function safe(n, fn) { try { fn(); OUT.push(n + " ok"); } catch (e) { var m = "?", ln = "?"; try { m = e.message; } catch (e1) {} try { ln = e.line; } catch (e2) {} OUT.push(n + " ERR " + m + " line " + ln); } }
    function cutAt(wid) { var t = A.ws(wid), AR = A.TL.aroll; for (var i = 0; i < AR.length; i++) if (AR[i][1] - 0.001 <= t && t < AR[i][2]) return AR[i][1]; A.LOG.push("no clip for word " + wid); return t; }
    var END = A.TL.aroll[A.TL.aroll.length - 1][2];
    // [name, first word id, word id where the next host stretch starts (null = end of video), overlay?]
    var DEF = [
        ["BODY_01_PROMISE", 368, 451, 0], ["BODY_02_SWIPE_CLICK", 481, 552, 0], ["BODY_03_5P", 568, 655, 0], ["BODY_04_5P_RAIL", 655, 866, 1],
        ["BODY_05_THIS_VIDEO", 866, 983, 0], ["BODY_06_RETENTION", 1018, 1062, 0], ["BODY_07_PLAN_BULLETS", 1113, 1184, 0], ["BODY_08_123", 1284, 1381, 0],
        ["BODY_09_QUESTION", 1381, 1439, 1], ["BODY_10_ALBUM", 1499, 1614, 0], ["BODY_11_AI", 1688, 1743, 0], ["BODY_12_COURSE", 1750, 1799, 1],
        ["BODY_13_ASK", 1873, 1957, 0], ["BODY_14_OUTRO", 1957, 2136, 0], ["BODY_15_FUNNEL", 2173, 2250, 0], ["BODY_16_RECAP", 2250, 2398, 1],
        ["BODY_17_CTA", 2434, null, 1]
    ];
    var S = {}, JS = [];
    for (var q = 0; q < DEF.length; q++) {
        var t0 = cutAt(DEF[q][1]), t1 = DEF[q][2] ? cutAt(DEF[q][2]) : END;
        S[DEF[q][0]] = { id: DEF[q][0], t0: t0, t1: t1, dur: t1 - t0, ov: !!DEF[q][3] };
        JS.push('["' + DEF[q][0] + '",' + t0 + "," + t1 + "," + DEF[q][3] + "]");
    }
    var SCF = new File(A.ROOT + "_pipeline/data/body_scenes.json"); SCF.open("w"); SCF.write("[" + JS.join(",") + "]"); SCF.close();

    function scene(id) {
        var sp = S[id], c = A.comp(id + "_IN", A.W, A.H, sp.dur, sp.ov ? C.black : C.bg, "BODY_PARTS");
        if (!sp.ov) A.stage(c);
        sp.c = c; sp.r = function (wid, off) { return Math.min(sp.dur - 0.3, Math.max(0.02, A.ws(wid) - sp.t0 + (off || 0))); };
        return sp;
    }
    function done(sp) {
        var w = A.wrap(sp.id, sp.c, "BODY"), L = w.layer(1);
        if (sp.ov) {   // overlay: gentle float, soft fade back to the host
            L.property("Position").expression = "value + [0, 8 * Math.sin(time * 1.3)]";
            A.anim(L.property("Opacity"), sp.dur - 0.4, 0.36, 100, 0, "io");
        } else A.anim(L.property("Scale"), 0, sp.dur, [200, 200], [204, 204], "lin");   // full scene: slow push-in, never static
    }

    // ---------------------------------------------------------------- small parts
    function ink(l, col) { var st = l.property("Source Text"), d = st.value; d.fillColor = col || C.ink; st.setValue(d); }
    function lemonP(p) { A.boxFill(p.bg).setValue(C.lemon); ink(p.txt); return p; }
    function lightP(p) { A.boxFill(p.bg).setValue(C.card); ink(p.txt); return p; }
    function pw(c, str, size) { return A.measure(c, str, size, A.SEMI, -20) + 2 * Math.round(size * 0.62); }
    function pillC(c, name, str, size, cx, cy) { return A.pill(c, name, str, size, cx - pw(c, str, size) / 2, cy, { plain: true }); }
    // fixed-width row pill (dark, lemon twin with ink text for A.pillOn)
    function rowPill(c, name, str, size, x, cy, w) {
        var h = Math.round(size * 1.85), px = Math.round(size * 0.62);
        var bg = A.rrect(c, name + "_bg", w, h, h / 2, C.pill, x, cy, { anchor: "L" });
        var on = A.rrect(c, name + "_on", w, h, h / 2, C.lemon, x, cy, { anchor: "L", opa: 0 });
        var tx = A.text(c, name + "_txt", str, size, C.white, x + px, cy + size * 0.36, { track: -20 });
        var ti = A.text(c, name + "_txtOn", str, size, C.ink, x + px, cy + size * 0.36, { track: -20 }); ti.property("Opacity").setValue(0);
        return { bg: bg, on: on, txt: tx, txtOn: ti, w: w, h: h, all: [bg, on, tx, ti] };
    }
    function dim(L, t, to) { for (var i = 0; i < L.length; i++) { var o = L[i].property("Opacity"); A.anim(o, t, 0.4, o.valueAtTime(Math.max(0, t - 0.01), false), to, "io"); } }
    function check(c, name, cx, cy, t, d) {
        d = d || 44; var k = d / 54, ck = A.circle(c, name, d, C.lemon, cx, cy); A.enter(ck, t, { dy: 0, s0: 50, d: 0.35 });
        var tk = A.line(c, name + "_tick", [[cx - 14 * k, cy], [cx - 3 * k, cy + 11 * k], [cx + 16 * k, cy - 10 * k]], C.ink, 4, t + 0.12, 0.3);
        return [ck, tk];
    }
    function arrow(c, name, p0, p1, t, col) {
        col = col || C.pill; var l = A.line(c, name, [p0, p1], col, 5, t, 0.35), a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), s = 16;
        var h = A.line(c, name + "_head", [[p1[0] - s * Math.cos(a - 0.6), p1[1] - s * Math.sin(a - 0.6)], p1, [p1[0] - s * Math.cos(a + 0.6), p1[1] - s * Math.sin(a + 0.6)]], col, 5);
        h.property("Opacity").setValue(0); A.anim(h.property("Opacity"), t + 0.3, 0.15, 0, 100);
        return [l, h];
    }
    function cursor(c, name, x, y) {
        var l = A.shape(c, name), g = A.group(l, "arrow"); A.path(g, [[0, 0], [0, 44], [11, 33], [19, 51], [27, 47], [19, 30], [34, 30]], true);
        A.stroke(g, C.ink, 3); A.fill(g, C.white); l.property("Position").setValue([x, y]); return l;
    }
    function click(cur, from, to, tClick) {   // cursor glides in, presses, leaves
        cur.property("Opacity").setValue(0); A.anim(cur.property("Opacity"), tClick - 0.75, 0.25, 0, 100);
        A.anim(cur.property("Position"), tClick - 0.75, 0.65, from, to);
        A.anim(cur.property("Scale"), tClick - 0.06, 0.12, [100, 100], [82, 82], "io"); A.anim(cur.property("Scale"), tClick + 0.08, 0.2, [82, 82], [100, 100], "io");
        A.anim(cur.property("Opacity"), tClick + 0.9, 0.3, 100, 0, "io");
    }
    function sideCard(c, name, x0, y0, w, h, t) { var cd = A.rrect(c, name, w, h, 28, C.card, x0 + w / 2, y0 + h / 2, { stroke: C.edge, sw: 2 }); A.enter(cd, t, { dy: 30, s0: 96 }); return cd; }
    function head(c, str, x, y, t) { var l = A.text(c, "HEAD", str, 20, C.sec, x, y, { font: A.REG, track: 80 }); A.fadeIn(l, t, 0.3); return l; }
    function title(c, name, str, t, y) { var l = A.text(c, name, str, 72, C.ink, 146, y || 290, { track: -40 }); A.appleIn(l, t, 0.5); return l; }
    function swap(c, l1, str, t, y) { A.appleOut(l1, t - 0.25, 0.25); l1.outPoint = A.snap(t + 0.05); return title(c, l1.name + "_B", str, t + 0.05, y); }
    function slot(c, nm, x, n, ttl, tCard, tOn, CW, CH, CY) {   // numbered card like hook scene 4
        var card = A.rrect(c, nm + "_card", CW, CH, 28, C.card, x + CW / 2, CY, { stroke: C.edge, sw: 2 }); A.enter(card, tCard, { dy: 26, s0: 97 });
        var num = A.pill(c, nm + "_num", "0" + (n + 1), 24, x + 34, CY - CH / 2 + 54); A.pillIn(num, tCard + 0.1, { dy: 20 });
        var tl = A.text(c, nm + "_title", ttl, 40, C.ink, x + 34 + num.w + 18, CY - CH / 2 + 68, { track: -25 }); A.appleIn(tl, tOn, 0.45);
        return num;
    }

    // ================================================================ 01 PROMISE: the click -> a morning-routine intro -> viewers leave
    if (want("BODY_01_PROMISE")) safe("BODY_01_PROMISE", function () {
        var sp = scene("BODY_01_PROMISE"), c = sp.c, r = sp.r;
        A.kicker(c, "Before the hook", 150, 200, 0.06, { hw: 1620 });
        title(c, "TITLE", "Your title is a promise", 0.2);
        var VX = 150, VW = 780, VY = 380, VH = 600, vcx = VX + VW / 2, TH = 404, thy = VY + 20 + TH / 2;
        var vc = A.rrect(c, "VID_card", VW, VH, 28, C.card, vcx, VY + VH / 2, { stroke: C.edge, sw: 2 }); A.enter(vc, 0.3, { dy: 30, s0: 97 });
        var th = A.rrect(c, "VID_thumb", VW - 40, TH, 20, C.pill, vcx, thy); A.enter(th, 0.4, { dy: 30 });
        var pd = A.circle(c, "VID_play", 110, C.lemon, vcx, thy); A.enter(pd, 0.55, { dy: 0, s0: 60 });
        var pt = A.shape(c, "VID_tri"), pg = A.group(pt, "t"); A.path(pg, [[-14, -22], [24, 0], [-14, 22]], true); A.fill(pg, C.ink); pt.property("Position").setValue([vcx + 4, thy]); A.enter(pt, 0.6, { dy: 0, s0: 60 });
        var tb1 = A.rrect(c, "VID_bar1", 560, 22, 11, A.hex("#d6d6d6"), VX + 30, VY + TH + 70, { anchor: "L" }), tb2 = A.rrect(c, "VID_bar2", 380, 22, 11, A.hex("#d6d6d6"), VX + 30, VY + TH + 110, { anchor: "L" });
        A.fadeIn(tb1, 0.6, 0.3); A.fadeIn(tb2, 0.7, 0.3);
        var tClick = r(400, -0.05), tTitle = r(405, -0.15);
        A.fadeOut(tb1, tTitle, 0.25); A.fadeOut(tb2, tTitle, 0.25);
        var vt = A.text(c, "VID_title", "How to get your first 10 clients\rwithout paid ads", 34, C.ink, VX + 30, VY + TH + 82, { track: -20, leading: 44 }); A.appleIn(vt, tTitle + 0.05, 0.5);
        var chn = A.text(c, "VID_channel", "Your channel", 22, C.sec, VX + 30, VY + TH + 166, { font: A.MED, track: 0 }); A.fadeIn(chn, tTitle + 0.2, 0.3);
        // click: play button goes, the progress bar starts, the intro chapter is "my morning routine"
        A.fadeOut(pd, tClick + 0.1, 0.3); A.fadeOut(pt, tClick + 0.1, 0.3);
        var pb = A.rrect(c, "VID_track", VW - 80, 8, 4, A.hex("#555555"), VX + 40, thy + TH / 2 - 28, { anchor: "L" }); A.fadeIn(pb, tClick + 0.2, 0.3);
        var pf = A.rrect(c, "VID_fill", VW - 80, 8, 4, C.lemon, VX + 40, thy + TH / 2 - 28, { anchor: "L" }); pf.property("Scale").setValue([0, 100]);
        A.fadeIn(pf, tClick + 0.2, 0.3); A.anim(pf.property("Scale"), tClick + 0.2, Math.max(1, sp.dur - tClick - 0.5), [0, 100], [45, 100], "lin");
        var chp = lightP(A.pill(c, "CHAPTER", "0:00  My morning routine", 24, VX + 40, VY + 70, { plain: true })); A.pillIn(chp, r(424, -0.25), { dy: 14 });
        click(cursor(c, "CURSOR", 1180, 900), [1180, 900], [vcx + 40, thy + 40], tClick);
        // retention: the line holds, then falls during the off-topic intro
        var RX = 990, RW = 780, rcx = RX + RW / 2;
        var rc = A.rrect(c, "RET_card", RW, VH, 28, C.card, rcx, VY + VH / 2, { stroke: C.edge, sw: 2 }); A.enter(rc, 0.4, { dy: 30, s0: 97 });
        var rl = A.text(c, "RET_label", "STILL WATCHING", 22, C.sec, RX + 36, VY + 60, { font: A.REG, track: 80 }); A.fadeIn(rl, 0.6, 0.3);
        var pc = A.text(c, "RET_pct", "100%", 64, C.ink, RX + 36, VY + 140, { track: -35 }); A.fadeIn(pc, 0.6, 0.3);
        var tA = r(424, -0.2), tB = r(440, 0.2); A.counter(pc, tA, tB, 100, 12, "", "%");
        var base = VY + VH - 60, ax = A.rrect(c, "RET_axis", RW - 72, 2, 1, C.line, RX + 36, base, { anchor: "L" }); A.fadeIn(ax, 0.6, 0.3);
        var P = [[RX + 40, VY + 200], [RX + 200, VY + 210], [RX + 330, VY + 228], [RX + 420, VY + 330], [RX + 520, VY + 430], [RX + 620, VY + 490], [RX + 740, VY + 505]];
        var ln = A.line(c, "RET_line", P, C.ink, 6), te = ln.trim.property("End"); te.setValue(0);
        A.anim(te, tClick + 0.2, Math.max(0.5, tA - tClick - 0.2), 0, 38, "io"); A.anim(te, tA + 0.1, Math.max(0.6, tB - tA), 38, 100, "io");
        var p1 = A.pill(c, "LEAVE_1", "Clicks away", 26, RX + 440, VY + 250, { plain: true }); A.pillIn(p1, r(439, -0.25), { dy: 14 });
        var p2 = lemonP(A.pill(c, "LEAVE_2", "Never comes back", 26, RX + 36, base - 52, { plain: true })); A.pillIn(p2, r(442, -0.15), { dy: 14 });
        done(sp);
    });

    // ================================================================ 02 SWIPE vs CLICK: short-form feed swipes past, YouTube viewer chooses a result
    if (want("BODY_02_SWIPE_CLICK")) safe("BODY_02_SWIPE_CLICK", function () {
        var sp = scene("BODY_02_SWIPE_CLICK"), c = sp.c, r = sp.r;
        A.kicker(c, "Why YouTube is different", 150, 200, 0.06, { hw: 1620 });
        title(c, "TITLE", "Swipe vs click", 0.2);
        var CW = 785, CH = 600, CY = 690, X1 = 150, X2 = 985, ta = r(491, -0.2), tb = r(524, -0.2);
        var n1 = slot(c, "SHORT", X1, 0, "Instagram / TikTok", 0.3, ta, CW, CH, CY), n2 = slot(c, "YT", X2, 1, "YouTube", 0.42, tb, CW, CH, CY);
        A.pillOn(n1, ta + 0.1, tb); A.pillOn(n2, tb + 0.1, null);
        // phone feed (2x precomp, rounded) swiping up post after post
        var PW = 250, PH = 430, px = X1 + CW / 2 - 60, py = CY + 40;
        var fd = A.comp("BODY_02_FEED", PW * 2, PH * 2, sp.dur, C.screen, "BODY_PARTS"); fd.layers.addSolid(C.screen, "SCREEN_bg", PW * 2, PH * 2, 1, sp.dur);
        var strip = A.nul(fd, "STRIP", 0, 0), cols = ["#3a3a3a", "#4a4a4a", "#333333", "#454545", "#3d3d3d"];
        for (var i = 0; i < 5; i++) {
            var yy = PH + i * PH * 2, tile = A.rrect(fd, "POST_" + i, PW * 2 - 40, PH * 2 - 40, 36, A.hex(cols[i]), PW, yy);
            var av = A.circle(fd, "POST_" + i + "_av", 70, i % 2 ? C.lemon : C.white, 80, yy + PH - 120);
            var b1 = A.rrect(fd, "POST_" + i + "_l1", 260, 18, 9, A.hex("#9b9b9b"), 130, yy + PH - 132, { anchor: "L" }), b2 = A.rrect(fd, "POST_" + i + "_l2", 180, 14, 7, A.hex("#777777"), 130, yy + PH - 98, { anchor: "L" });
            var L = [tile, av, b1, b2]; for (var k = 0; k < L.length; k++) L[k].parent = strip;
        }
        var sw = [r(499, -0.25), r(504, -0.1), r(510, -0.1), r(519, -0.1)];
        for (var s = 0; s < sw.length; s++) A.anim(strip.property("Position"), sw[s], 0.35, [0, -s * PH * 2], [0, -(s + 1) * PH * 2], "io");
        var FL = c.layers.add(fd); FL.name = "FEED"; FL.property("Scale").setValue([50, 50]); FL.property("Position").setValue([px, py]); A.roundMask(FL, PW * 2, PH * 2, 70);
        var bz = A.rrect(c, "PHONE_bezel", PW + 14, PH + 14, 40, null, px, py, { stroke: C.pill, sw: 8 });
        A.enter(FL, ta + 0.15, { dy: 24 }); A.enter(bz, ta + 0.15, { dy: 24 });
        var hs = lemonP(A.pill(c, "HALF_SEC", "0.5 s", 28, px + PW / 2 + 36, py - 110, { plain: true })); A.pillIn(hs, r(510, -0.2), { dy: 14 });
        var ga = A.pill(c, "GRAB", "Grab attention", 24, px + PW / 2 + 36, py + 40, { plain: true }); A.pillIn(ga, r(519, -0.2), { dy: 14 });
        // YouTube results: viewer picks one, it is the right choice
        var x2 = X2 + 34, RY = [CY - 100, CY + 20, CY + 140];
        var hl = A.rrect(c, "PICK_hl", CW - 48, 124, 20, C.lemon, X2 + CW / 2, RY[1], { opa: 0 });
        for (var j = 0; j < 3; j++) {
            var tj = tb + 0.25 + j * 0.1, thb = A.rrect(c, "RES_" + j + "_thumb", 200, 106, 14, C.pill, x2 + 100, RY[j]);
            var tpl = A.shape(c, "RES_" + j + "_play"), tg = A.group(tpl, "t"); A.path(tg, [[-10, -14], [16, 0], [-10, 14]], true); A.fill(tg, C.white); tpl.property("Position").setValue([x2 + 102, RY[j]]);
            var l1 = A.rrect(c, "RES_" + j + "_l1", 400 - j * 40, 18, 9, A.hex("#bdbdbd"), x2 + 230, RY[j] - 20, { anchor: "L" }), l2 = A.rrect(c, "RES_" + j + "_l2", 240, 14, 7, A.hex("#d6d6d6"), x2 + 230, RY[j] + 14, { anchor: "L" });
            var RL = [thb, tpl, l1, l2]; for (var q2 = 0; q2 < RL.length; q2++) A.enter(RL[q2], tj, { dy: 18 });
        }
        var tc = r(528, -0.05); click(cursor(c, "CURSOR", X2 + CW - 60, CY + 280), [X2 + CW - 60, CY + 280], [x2 + 130, RY[1] + 20], tc);
        A.anim(hl.property("Opacity"), tc, 0.3, 0, 100, "io");
        var tr = r(538, -0.15); check(c, "RIGHT_ok", x2 + 22, CY + 240, tr);
        var rt = A.text(c, "RIGHT_txt", "Confirms the click", 32, C.ink, x2 + 58, CY + 251, { track: -20 }); A.appleIn(rt, tr + 0.05, 0.45);
        done(sp);
    });

    // ================================================================ 03 5P: plenty of hook types -> the five Ps light up as he says them
    if (want("BODY_03_5P")) safe("BODY_03_5P", function () {
        var sp = scene("BODY_03_5P"), c = sp.c, r = sp.r;
        A.kicker(c, "Hook options", 150, 200, 0.06, { hw: 1620 });
        var t1 = title(c, "TITLE", "Plenty of hooks work", 0.2), tS = r(614, -0.3); swap(c, t1, "The 5P framework", tS);
        var types = [["Question", 579], ["Contrarian", 581], ["Info gap", 583], ["First person", 585]], x = 150;
        for (var i = 0; i < types.length; i++) {
            var p = A.pill(c, "TYPE_" + i, types[i][0], 34, x, 400, { plain: true }); A.pillIn(p, r(types[i][1], -0.15), { dy: 16 }); x += p.w + 22;
            A.anim(p.bg.property("Opacity"), tS, 0.4, 100, 30, "io"); A.anim(p.txt.property("Opacity"), tS, 0.4, 100, 30, "io");
        }
        var P5 = [["Proof", 626], ["Promise", 627], ["Plant", 628], ["Pivot", 629], ["Plan", 631]], tC = r(622, -0.35), CY = 700;
        for (var k = 0; k < 5; k++) {
            var cx = 300 + k * 330, tk = tC + k * 0.07;
            var cd = A.rrect(c, "P_" + k + "_card", 300, 400, 26, C.card, cx, CY, { stroke: C.edge, sw: 2 }); A.enter(cd, tk, { dy: 30, s0: 96 });
            var nm = A.text(c, "P_" + k + "_num", "0" + (k + 1), 24, C.sec, cx - 118, CY - 140, { font: A.MED, track: 20 }); A.fadeIn(nm, tk + 0.1, 0.3);
            var bp = A.text(c, "P_" + k + "_P", "P", 150, C.mut, cx, CY + 50, { just: "C", track: 0 }); A.fadeIn(bp, tk + 0.1, 0.35);
            var on = r(P5[k][1], -0.1), off = k < 4 ? Math.max(on + 0.35, r(P5[k + 1][1], -0.1)) : Math.max(on + 0.35, r(645, -0.2));
            var lb = A.text(c, "P_" + k + "_name", P5[k][0], 44, C.ink, cx, CY + 150, { just: "C", track: -25 }); A.appleIn(lb, on, 0.4);
            var fc = A.boxFill(cd); fc.setValueAtTime(A.snap(on), C.card); A.anim(fc, on, 0.3, C.card, C.lemon, "io"); A.anim(fc, off, 0.3, C.lemon, C.card, "io");
        }
        var te = r(647, -0.3), ex = "How to 3X service business revenue without hiring", w1 = pw(c, "Example", 24), w2 = pw(c, ex, 28), x0 = 960 - (w1 + 16 + w2) / 2;
        var pe = lemonP(A.pill(c, "EX_tag", "Example", 24, x0, 965, { plain: true })), pt = A.pill(c, "EX_title", ex, 28, x0 + w1 + 16, 965, { plain: true });
        A.pillIn(pe, te, { dy: 14 }); A.pillIn(pt, te + 0.08, { dy: 14 });
        done(sp);
    });

    // ================================================================ 04 5P RAIL (overlay, left of the host): the P he is explaining lights lemon
    if (want("BODY_04_5P_RAIL")) safe("BODY_04_5P_RAIL", function () {
        var sp = scene("BODY_04_5P_RAIL"), c = sp.c, r = sp.r, X0 = 60, W = 380, Y0 = 300, H = 520;
        sideCard(c, "RAIL_card", X0, Y0, W, H, 0.05); head(c, "THE 5P HOOK", X0 + 32, Y0 + 58, 0.15);
        var ids = [662, 692, 715, 790, 829], nm = ["Proof", "Promise", "Plant", "Pivot", "Plan"], RP = [];
        for (var i = 0; i < 5; i++) { var p = rowPill(c, "RAIL_" + i, nm[i], 30, X0 + 32, Y0 + 125 + i * 82, W - 64); A.pillIn(p, 0.15 + i * 0.07, { dy: 14 }); RP.push(p); }
        for (var k = 0; k < 5; k++) A.pillOn(RP[k], r(ids[k], -0.1), k < 4 ? r(ids[k + 1], -0.1) : null);
        done(sp);
    });

    // ================================================================ 05 THIS VIDEO: the hook of this very video, mapped onto the five Ps
    if (want("BODY_05_THIS_VIDEO")) safe("BODY_05_THIS_VIDEO", function () {
        var sp = scene("BODY_05_THIS_VIDEO"), c = sp.c, r = sp.r;
        A.kicker(c, "Did you catch it?", 150, 200, 0.06, { hw: 1620 });
        title(c, "TITLE", "This video's hook", 0.2);
        var rows = [["Proof", "300+ scripts since 2021", 888], ["Promise", "The template", 894], ["Plant", "Sounding like a robot, or rambling", 898],
            ["Pivot", "You don't need to be a great writer", 909], ["Plan", "Hooks, bodies and outros", 926]], RP = [], ON = [];
        for (var i = 0; i < 5; i++) ON.push(r(rows[i][2], -0.15));
        for (var k = 0; k < 5; k++) {
            var y = 420 + k * 108, p = rowPill(c, "P_" + k, rows[k][0], 34, 150, y, 250); A.pillIn(p, 0.3 + k * 0.07, { dy: 14 }); RP.push(p);
            var st = A.rrect(c, "P_" + k + "_strip", 1330, 70, 35, C.card, 430, y, { anchor: "L", stroke: C.edge, sw: 2 });
            var tx = A.text(c, "P_" + k + "_say", rows[k][1], 34, C.ink, 466, y + 12, { track: -20 });
            A.enter(st, ON[k], { dy: 16 }); A.appleIn(tx, ON[k] + 0.08, 0.45);
            A.pillOn(p, ON[k] + 0.05, k < 4 ? ON[k + 1] + 0.05 : null);
        }
        var t4 = r(980, -0.25), w4 = pw(c, "Aim for 4 of 5", 30), p4 = lemonP(A.pill(c, "AIM", "Aim for 4 of 5", 30, 1770 - w4, 268, { plain: true })); A.pillIn(p4, t4, { dy: 14 });
        done(sp);
    });

    // ================================================================ 06 RETENTION: everyone polishes the hook, the body is where the curve falls
    if (want("BODY_06_RETENTION")) safe("BODY_06_RETENTION", function () {
        var sp = scene("BODY_06_RETENTION"), c = sp.c, r = sp.r;
        A.kicker(c, "Audience retention", 150, 200, 0.06, { hw: 1620 });
        var t1 = title(c, "TITLE", "Everyone obsesses over the hook", 0.2), tB = r(1041, -0.3); swap(c, t1, "The body is where they leave", tB);
        var cd = A.rrect(c, "GRAPH_card", 1620, 580, 28, C.card, 960, 690, { stroke: C.edge, sw: 2 }); A.enter(cd, 0.3, { dy: 30, s0: 97 });
        var hb = A.rrect(c, "HOOK_band", 270, 440, 18, C.lemon, 335, 680, { opa: 0 }), HBO = 40;   // soft lemon wash behind the hook part of the curve
        var secs = [["Hook", 335], ["Body", 955], ["Outro", 1580]];
        for (var i = 0; i < 3; i++) { var lb = A.text(c, "SEC_" + i, secs[i][0], 26, C.sec, secs[i][1], 950, { font: A.MED, just: "C", track: 0 }); A.fadeIn(lb, 0.45 + i * 0.08, 0.3); }
        var dv1 = A.line(c, "DIV_1", [[470, 460], [470, 900]], C.line, 2, 0.5, 0.5, { dash: 6, gap: 8 }), dv2 = A.line(c, "DIV_2", [[1440, 460], [1440, 900]], C.line, 2, 0.55, 0.5, { dash: 6, gap: 8 });
        var P = [[200, 500], [330, 505], [470, 515], [620, 600], [780, 690], [950, 760], [1150, 800], [1440, 830], [1720, 840]];
        var ln = A.line(c, "RET_line", P, C.ink, 6), te = ln.trim.property("End"); te.setValue(0);
        A.anim(te, 0.5, 1.0, 0, 18, "io"); A.anim(te, tB, 2.0, 18, 100, "io");
        A.anim(hb.property("Opacity"), r(1031, -0.15), 0.35, 0, HBO, "io"); A.anim(hb.property("Opacity"), tB, 0.4, HBO, 0, "io");
        var pd = A.pill(c, "DROP", "Viewers drop off here", 28, 830, 600, { plain: true }); A.pillIn(pd, r(1046, -0.2), { dy: 14 });
        done(sp);
    });

    // ================================================================ 07 PLAN vs FILM + BULLETS: 80/20 bar, then a word-for-word doc vs bullet points, 97 % badge
    if (want("BODY_07_PLAN_BULLETS")) safe("BODY_07_PLAN_BULLETS", function () {
        var sp = scene("BODY_07_PLAN_BULLETS"), c = sp.c, r = sp.r;
        A.kicker(c, "Writing the body", 150, 200, 0.06, { hw: 1620 });
        title(c, "TITLE", "Plan more, film less", Math.min(1.2, r(1115, -0.4)));
        var BX = 150, BY = 410, BW = 1620, BH = 70, t80 = r(1119, -0.1), d80 = Math.max(0.6, Math.min(1.2, r(1129) - t80));
        var trk = A.rrect(c, "BAR_track", BW, BH, BH / 2, C.pill, BX, BY, { anchor: "L" }); A.enter(trk, Math.max(0.3, t80 - 0.5), { dy: 16 });
        var fl = A.rrect(c, "BAR_fill", BW * 0.8, BH, BH / 2, C.lemon, BX, BY, { anchor: "L" }); fl.property("Scale").setValue([0, 100]);
        fl.property("Opacity").setValue(0); A.anim(fl.property("Opacity"), t80, 0.1, 0, 100); A.anim(fl.property("Scale"), t80, d80, [0, 100], [100, 100], "io");
        var pl = A.text(c, "BAR_plan", "Planning", 28, C.ink, BX + 34, BY + 10, { track: -10 }); A.fadeIn(pl, t80 + 0.3, 0.3);
        var pc = A.text(c, "BAR_pct", "80%", 28, C.ink, BX + BW * 0.8 - 34, BY + 10, { just: "R", track: -10 }); A.counter(pc, t80, t80 + d80, 0, 80, "", "%"); A.fadeIn(pc, t80 + 0.3, 0.3);
        var fm = A.text(c, "BAR_film", "Filming  20%", 28, C.white, BX + BW - 34, BY + 10, { just: "R", track: -10 }); A.fadeIn(fm, r(1131, -0.15), 0.35);
        // word-for-word doc vs bullet points
        var tc = r(1151, -0.4), CY = 760, CH = 420, CW = 785, X1 = 150, X2 = 985;
        var dc = A.rrect(c, "DOC_card", CW, CH, 28, C.card, X1 + CW / 2, CY, { stroke: C.edge, sw: 2 }), dp = A.pill(c, "DOC_lab", "Word-for-word script", 24, X1 + 34, CY - CH / 2 + 50, { plain: true });
        var DL = [dc, dp.bg, dp.txt], wd = [0.95, 0.9, 0.97, 0.86, 0.93, 0.9, 0.95, 0.7];
        for (var i = 0; i < wd.length; i++) DL.push(A.rrect(c, "DOC_ln" + i, Math.round((CW - 70) * wd[i]), 12, 6, A.hex("#d6d6d6"), X1 + 35, CY - CH / 2 + 118 + i * 34, { anchor: "L" }));
        for (var j = 0; j < DL.length; j++) A.enter(DL[j], tc + 0.15 + (j > 2 ? (j - 3) * 0.03 : 0), { dy: 22 });
        var bc = A.rrect(c, "BUL_card", CW, CH, 28, C.card, X2 + CW / 2, CY, { stroke: C.edge, sw: 2 }), bpl = rowPill(c, "BUL_lab", "Bullet points", 24, X2 + 34, CY - CH / 2 + 50, pw(c, "Bullet points", 24));
        A.enter(bc, tc, { dy: 22 }); A.pillIn(bpl, tc, { dy: 22 }); A.pillOn(bpl, r(1151, 0), null);
        for (var b = 0; b < 3; b++) {
            var by = CY - CH / 2 + 135 + b * 88, tb = tc + 0.3 + b * 0.14, bd = A.circle(c, "BUL_dot" + b, 18, C.pill, X2 + 50, by);
            var bl = A.rrect(c, "BUL_l" + b, 420 - b * 50, 16, 8, C.pill, X2 + 76, by, { anchor: "L" }), bs = A.rrect(c, "BUL_s" + b, 260 - b * 30, 12, 6, A.hex("#9b9b9b"), X2 + 96, by + 32, { anchor: "L" });
            A.enter(bd, tb, { dy: 0, s0: 40, d: 0.3 });
            bl.property("Scale").setValue([0, 100]); A.fadeIn(bl, tb, 0.2); A.anim(bl.property("Scale"), tb + 0.05, 0.45, [0, 100], [100, 100], "io");
            bs.property("Scale").setValue([0, 100]); A.fadeIn(bs, tb + 0.1, 0.2); A.anim(bs.property("Scale"), tb + 0.15, 0.45, [0, 100], [100, 100], "io");
        }
        var tn = r(1155, -0.1); dim(DL, tn + 0.15, 40);
        A.line(c, "DOC_strike", [[X1 + 26, CY - CH / 2 + 50], [X1 + 44 + dp.w, CY - CH / 2 + 50]], C.ink, 5, tn, 0.4);
        // 97 % badge stamps onto the bullet card
        var t97 = r(1163, -0.15), BX2 = X2 + CW - 70, BY2 = CY - CH / 2 + 4;
        var bdg = A.rrect(c, "B97", 210, 92, 46, C.lemon, BX2, BY2), btx = A.text(c, "B97_txt", "97%", 54, C.ink, BX2, BY2 + 19, { just: "C", track: -30 });
        A.counter(btx, t97, t97 + 0.6, 0, 97, "", "%");
        var g = A.grp(c, "B97_grp", BX2, BY2, [bdg, btx]); g.property("Rotation").setValue(-6);
        bdg.property("Opacity").setValue(0); btx.property("Opacity").setValue(0); A.anim(bdg.property("Opacity"), t97, 0.12, 0, 100); A.anim(btx.property("Opacity"), t97, 0.12, 0, 100);
        A.anim(g.property("Scale"), t97, 0.22, [150, 150], [92, 92], "io"); A.anim(g.property("Scale"), t97 + 0.22, 0.3, [92, 92], [100, 100]);
        done(sp);
    });

    // ================================================================ 08 1-2-3: three main points x three sub points, then the pricing example fills in
    if (want("BODY_08_123")) safe("BODY_08_123", function () {
        var sp = scene("BODY_08_123"), c = sp.c, r = sp.r;
        A.kicker(c, "Body structure", 150, 200, 0.06, { hw: 1620 });
        title(c, "TITLE", "The 1-2-3 framework", Math.min(1.0, r(1290, -0.4)));
        var XS = [150, 700, 1250], CW = 520, CH = 560, CY = 690, yt = CY - CH / 2, TIN = [r(1291, -0.15), r(1292, -0.15), r(1293, -0.15)];
        var names = [["Pricing", 1345], ["Client retention", 1346], ["Systems", 1349]], tE = r(1353, -0.15), subs = [["Know you're undercharging", 1359], ["Raise prices on existing clients", 1364], ["Handle the pushback", 1372]];
        for (var k = 0; k < 3; k++) {
            var xl = XS[k], cx = xl + CW / 2, ti = Math.max(0.3, TIN[k]), CL = [];
            var cd = A.rrect(c, "PT_" + k + "_card", CW, CH, 28, C.card, cx, CY, { stroke: C.edge, sw: 2 }); A.enter(cd, ti, { dy: 30, s0: 96 });
            var nm = A.text(c, "PT_" + k + "_num", "0" + (k + 1), 26, C.sec, xl + 36, yt + 66, { font: A.MED, track: 20 }); A.fadeIn(nm, ti + 0.1, 0.3);
            var ph = A.rrect(c, "PT_" + k + "_ph", 240, 24, 12, A.hex("#d6d6d6"), xl + 36, yt + 128, { anchor: "L" }); A.fadeIn(ph, ti + 0.15, 0.3);
            var tn = r(names[k][1], -0.1); A.fadeOut(ph, tn, 0.2);
            var lb = A.text(c, "PT_" + k + "_name", names[k][0], 46, C.ink, xl + 36, yt + 144, { track: -30 }); A.appleIn(lb, tn, 0.45);
            CL = [cd, nm, lb];
            for (var j = 0; j < 3; j++) {
                var y = yt + 250 + j * 92, tj = r(1301, -0.2) + k * 0.12 + j * 0.06;
                var dt = A.circle(c, "PT_" + k + "_d" + j, 16, C.pill, xl + 48, y), br = A.rrect(c, "PT_" + k + "_b" + j, 340 - j * 40, 14, 7, A.hex("#c9c9c9"), xl + 72, y, { anchor: "L" });
                A.enter(dt, tj, { dy: 0, s0: 40, d: 0.3 }); br.property("Scale").setValue([0, 100]); A.fadeIn(br, tj, 0.2); A.anim(br.property("Scale"), tj + 0.05, 0.45, [0, 100], [100, 100], "io");
                CL.push(dt); CL.push(br);
                if (k === 0) { var ts = r(subs[j][1], -0.15); A.fadeOut(br, ts, 0.2); var sx = A.text(c, "PT_0_sub" + j, subs[j][0], 27, C.ink, xl + 72, y + 9, { track: -15 }); A.appleIn(sx, ts, 0.4); }
            }
            if (k === 0) { var fc = A.boxFill(cd); fc.setValueAtTime(A.snap(tE), C.card); A.anim(fc, tE, 0.4, C.card, C.lemon, "io"); }
            else dim(CL, tE, 40);
        }
        done(sp);
    });

    // ================================================================ 09 QUESTION (overlay): a statement bullet turns into a question you answer on camera
    if (want("BODY_09_QUESTION")) safe("BODY_09_QUESTION", function () {
        var sp = scene("BODY_09_QUESTION"), c = sp.c, r = sp.r, X0 = 60, W = 380, Y0 = 330, H = 440;
        sideCard(c, "Q_card", X0, Y0, W, H, 0.05); head(c, "BULLET TRICK", X0 + 32, Y0 + 58, 0.15);
        var tS = Math.max(0.3, r(1394, -0.3)), tQ = r(1415, -0.2);
        var c1 = A.pill(c, "STATEMENT", "Statement", 22, X0 + 32, Y0 + 112, { plain: true }); A.pillIn(c1, tS, { dy: 12 });
        var s1 = A.text(c, "S_txt", "Raise prices on\rexisting clients", 34, C.ink, X0 + 32, Y0 + 190, { track: -25, leading: 42 }); A.appleIn(s1, tS + 0.08, 0.45);
        A.appleOut(s1, tQ - 0.25, 0.25); s1.outPoint = A.snap(tQ + 0.05); A.fadeOut(c1.bg, tQ - 0.25, 0.25); A.fadeOut(c1.txt, tQ - 0.25, 0.25);
        var c2 = lemonP(A.pill(c, "QUESTION", "Question", 22, X0 + 32, Y0 + 112, { plain: true })); A.pillIn(c2, tQ, { dy: 12 });
        var s2 = A.text(c, "Q_txt", "How do I raise\rprices without\rlosing clients?", 34, C.ink, X0 + 32, Y0 + 190, { track: -25, leading: 42 }); A.appleIn(s2, tQ + 0.08, 0.45);
        var ta = r(1429, -0.2), an = A.pill(c, "ANSWER", "Answer it on camera", 22, X0 + 32, Y0 + H - 58, { plain: true }); A.pillIn(an, ta, { dy: 12 });
        done(sp);
    });

    // ================================================================ 10 ALBUM: best single is track 2 -> energy builds -> order your points the same way
    if (want("BODY_10_ALBUM")) safe("BODY_10_ALBUM", function () {
        var sp = scene("BODY_10_ALBUM"), c = sp.c, r = sp.r;
        A.kicker(c, "Point order", 150, 200, 0.06, { hw: 1620 });
        var t1 = title(c, "TITLE", "Think like an album", 0.2), tB = r(1598, -0.3); swap(c, t1, "Order your points the same way", tB);
        // album cover with a spinning disc
        var AX = 430, AY = 690;
        var cov = A.rrect(c, "COVER", 560, 560, 28, C.pill, AX, AY); A.enter(cov, 0.3, { dy: 30, s0: 96 });
        var disc = A.shape(c, "DISC"), g1 = A.group(disc, "groove"); g1.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([300, 300]); A.stroke(g1, A.hex("#a9a9a9"), 3);
        var g4 = A.group(disc, "shine"); A.path(g4, [[-150, -60], [-60, -150]], false); A.stroke(g4, C.white, 10);
        var g3 = A.group(disc, "label"); g3.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([130, 130]); A.fill(g3, C.lemon);
        var g2 = A.group(disc, "disc"); g2.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([420, 420]); A.fill(g2, A.hex("#cfcfcf"));
        var hole = A.circle(c, "DISC_hole", 26, C.pill, AX, AY);
        disc.property("Position").setValue([AX, AY]); disc.property("Rotation").expression = "time * 40";
        A.enter(disc, 0.45, { dy: 0, s0: 80 }); A.enter(hole, 0.45, { dy: 0, s0: 80 });
        // tracklist
        var TX = 790, TW = 980, ROWY = [480, 600, 720, 840];
        var tc = A.rrect(c, "TRACKS_card", TW, 560, 28, C.card, TX + TW / 2, 690, { stroke: C.edge, sw: 2 }); A.enter(tc, 0.35, { dy: 30, s0: 97 });
        var hl = A.rrect(c, "BEST_hl", TW - 40, 96, 20, C.lemon, TX + TW / 2, ROWY[1], { opa: 0 });   // above the card, under the row text
        var NAMES = [], FILL = [];
        for (var i = 0; i < 4; i++) {
            var y = ROWY[i], ti = 0.45 + i * 0.08;
            var nn = A.text(c, "TR_" + i + "_n", "0" + (i + 1), 26, C.sec, TX + 40, y + 9, { font: A.MED, track: 20 }); A.fadeIn(nn, ti, 0.3);
            var tn = A.text(c, "TR_" + i + "_name", "Track " + (i + 1), 34, C.ink, TX + 110, y + 12, { track: -20 }); A.appleIn(tn, ti, 0.45); NAMES.push(tn);
            var et = A.rrect(c, "TR_" + i + "_etrack", 260, 16, 8, A.hex("#dedede"), TX + TW - 300, y, { anchor: "L" }); A.fadeIn(et, ti + 0.1, 0.3);
            var ef = A.rrect(c, "TR_" + i + "_efill", 260, 16, 8, C.pill, TX + TW - 300, y, { anchor: "L" }); ef.property("Scale").setValue([0, 100]); FILL.push(ef);
            if (i === 3) dim([nn, tn, et], tB, 0);
        }
        var tbest = r(1522, -0.15), bt = lemonP(A.pill(c, "BEST_tag", "Best single", 22, TX + 300, ROWY[1], { plain: true })); A.pillIn(bt, tbest, { dy: 12 });
        A.anim(bt.bg.property("Opacity"), tB, 0.3, 100, 0, "io"); A.anim(bt.txt.property("Opacity"), tB, 0.3, 100, 0, "io");
        var EN = [[1567, 55], [1575, 80], [1580, 100]];
        for (var e = 0; e < 3; e++) A.anim(FILL[e].property("Scale"), r(EN[e][0], -0.2), 0.6, [0, 100], [EN[e][1], 100], "io");
        // phase 2: points
        A.setText(NAMES[0], r(1600, -0.1), "Your 2nd best point"); A.setText(NAMES[1], r(1611, -0.1), "Your best point"); A.setText(NAMES[2], tB + 0.1, "Point 3");
        A.anim(hl.property("Opacity"), r(1611, -0.1), 0.35, 0, 100, "io");
        done(sp);
    });

    // ================================================================ 11 AI: basic in -> basic out, then stories / results / opinions in -> a 1-2-3 structure out
    if (want("BODY_11_AI")) safe("BODY_11_AI", function () {
        var sp = scene("BODY_11_AI"), c = sp.c, r = sp.r;
        A.kicker(c, "Writing with AI", 150, 200, 0.06, { hw: 1620 });
        var t1 = title(c, "TITLE", "Basic in, basic out", 0.2), tB = r(1707, -0.3); swap(c, t1, "Bring everything you know", tB);
        var BX = 960, BY = 660;
        var box = A.rrect(c, "AI_box", 280, 280, 56, C.pill, BX, BY), ai = A.text(c, "AI_txt", "AI", 100, C.white, BX, BY + 36, { just: "C", track: -20 });
        var dot = A.circle(c, "AI_dot", 26, C.lemon, BX + 100, BY - 100); dot.property("Scale").expression = "var s = 100 + 12 * Math.sin(time * 4); [s, s]";
        A.enter(box, 0.3, { dy: 24, s0: 92 }); A.enter(ai, 0.35, { dy: 24 }); A.enter(dot, 0.45, { dy: 0, s0: 40 });
        // phase 1
        var ti = Math.max(0.5, r(1692, -0.4)), bi = A.pill(c, "BASIC_in", "Basic info", 30, 0, BY, { plain: true }), bx0 = 420 - bi.w / 2;
        for (var a = 0; a < 2; a++) { var L = [bi.bg, bi.txt][a], pv = L.property("Position").value; L.property("Position").setValue([pv[0] + bx0, pv[1]]); }
        A.pillIn(bi, ti, { dy: 14 });
        for (var b = 0; b < 2; b++) { var L2 = [bi.bg, bi.txt][b], v = L2.property("Position").valueAtTime(A.snap(ti + 0.7), false); A.anim(L2.property("Position"), ti + 0.7, 0.5, v, [v[0] + 300, v[1]]); A.anim(L2.property("Opacity"), ti + 0.95, 0.25, 100, 0, "io"); }
        var to = r(1701, -0.2), bo = A.pill(c, "BASIC_out", "Basic output", 30, 1230, BY, { plain: true }); A.boxFill(bo.bg).setValue(C.mut); A.pillIn(bo, to, { dy: 14 });
        A.anim(bo.bg.property("Opacity"), tB, 0.3, 100, 0, "io"); A.anim(bo.txt.property("Opacity"), tB, 0.3, 100, 0, "io");
        // phase 2
        var ins = [["Your stories", 1718], ["Client results", 1721], ["Your opinions", 1723]];
        for (var i = 0; i < 3; i++) {
            var y = BY - 130 + i * 130, tp = r(ins[i][1], -0.2), w = pw(c, ins[i][0], 30), p = A.pill(c, "IN_" + i, ins[i][0], 30, 560 - w, y, { plain: true });
            A.pillIn(p, tp, { dy: 14 }); arrow(c, "IN_" + i + "_arr", [580, y], [BX - 160, BY + (i - 1) * 50], tp + 0.15);
        }
        var tO = r(1726, -0.2); arrow(c, "OUT_arr", [BX + 160, BY], [1230, BY], tO);
        var oc = A.rrect(c, "OUT_card", 440, 330, 28, C.lemon, 1470, BY); A.enter(oc, tO + 0.2, { dy: 20, s0: 94 });
        var ot = A.text(c, "OUT_title", "1-2-3 structure", 36, C.ink, 1290, BY - 90, { track: -25 }); A.appleIn(ot, tO + 0.3, 0.45);
        var T3 = [r(1730, -0.1), r(1731, -0.1), r(1732, -0.1)];
        for (var k = 0; k < 3; k++) {
            var yy = BY - 10 + k * 64, dd = A.circle(c, "OUT_d" + k, 30, C.pill, 1306, yy), nk = A.text(c, "OUT_n" + k, String(k + 1), 18, C.white, 1306, yy + 6, { just: "C", track: 0 });
            var ll = A.rrect(c, "OUT_l" + k, 260 - k * 30, 14, 7, C.ink, 1340, yy, { anchor: "L" });
            A.enter(dd, T3[k], { dy: 0, s0: 40, d: 0.3 }); A.fadeIn(nk, T3[k] + 0.05, 0.25); ll.property("Scale").setValue([0, 100]); A.fadeIn(ll, T3[k], 0.2); A.anim(ll.property("Scale"), T3[k] + 0.05, 0.45, [0, 100], [100, 100], "io");
        }
        done(sp);
    });

    // ================================================================ 12 COURSE (overlay): re-hooks + open loops -> free 3-hour course, in the description
    if (want("BODY_12_COURSE")) safe("BODY_12_COURSE", function () {
        var sp = scene("BODY_12_COURSE"), c = sp.c, r = sp.r, X0 = 60, W = 380, Y0 = 320, H = 440, tc0 = Math.max(0.05, r(1764, -0.7));   // card lands just before the first row (no empty card)
        sideCard(c, "C_card", X0, Y0, W, H, tc0); head(c, "GO FURTHER", X0 + 32, Y0 + 58, tc0 + 0.1);
        var rows = [["Re-hooks", 1764], ["Open loops", 1766]];
        for (var i = 0; i < 2; i++) {
            var y = Y0 + 125 + i * 70, t = Math.max(0.3 + i * 0.1, r(rows[i][1], -0.2)); check(c, "C_ok" + i, X0 + 54, y, t, 40);
            var tx = A.text(c, "C_row" + i, rows[i][0], 32, C.ink, X0 + 88, y + 11, { track: -20 }); A.appleIn(tx, t + 0.05, 0.4);
        }
        var hr = A.rrect(c, "C_rule", W - 64, 2, 1, C.line, X0 + 32, Y0 + 262, { anchor: "L" }); A.fadeIn(hr, tc0 + 0.3, 0.3);
        var tf = r(1779, -0.25), fr = lemonP(A.pill(c, "C_free", "Free", 22, X0 + 32, Y0 + 316, { plain: true })); A.pillIn(fr, tf, { dy: 12 });
        var ct = A.text(c, "C_course", "3-hour course", 34, C.ink, X0 + 46 + fr.w, Y0 + 328, { track: -25 }); A.appleIn(ct, tf + 0.05, 0.45);
        var td = r(1785, -0.25), dp = A.pill(c, "C_desc", "In the description", 24, X0 + 32, Y0 + H - 50, { plain: true }); A.pillIn(dp, td, { dy: 12 });
        var ar = A.line(c, "C_arrow", [[X0 + 50 + dp.w, Y0 + H - 64], [X0 + 50 + dp.w, Y0 + H - 36]], C.pill, 4, td + 0.2, 0.3), ah = A.line(c, "C_arrow_h", [[X0 + 40 + dp.w, Y0 + H - 46], [X0 + 50 + dp.w, Y0 + H - 36], [X0 + 60 + dp.w, Y0 + H - 46]], C.pill, 4, td + 0.4, 0.2);
        ar.property("Position").expression = ah.property("Position").expression = "value + [0, 4 * Math.sin(time * 5)]";
        done(sp);
    });

    // ================================================================ 13 ASK: hook | body | outro bar - hard CTA struck in the hook, quick one mid-body, the big ask in the outro
    if (want("BODY_13_ASK")) safe("BODY_13_ASK", function () {
        var sp = scene("BODY_13_ASK"), c = sp.c, r = sp.r;
        A.kicker(c, "Where the ask goes", 150, 200, 0.06, { hw: 1620 });
        title(c, "TITLE", "Earn the ask", 0.2);
        var SG = [["Hook", 150, 290], ["Body", 455, 850], ["Outro", 1320, 450]], Y = 640, SL = [];
        for (var i = 0; i < 3; i++) {
            var sg = A.rrect(c, "SEG_" + i, SG[i][2], 120, 24, C.card, SG[i][1] + SG[i][2] / 2, Y, { stroke: C.edge, sw: 2 }); A.enter(sg, 0.3 + i * 0.1, { dy: 24 });
            var sl = A.text(c, "SEG_" + i + "_txt", SG[i][0], 36, C.ink, SG[i][1] + SG[i][2] / 2, Y + 13, { just: "C", track: -20 }); A.appleIn(sl, 0.4 + i * 0.1, 0.4); SL.push(sg);
        }
        var to = r(1875, -0.1), fo = A.boxFill(SL[2]); fo.setValueAtTime(A.snap(to), C.card); A.anim(fo, to, 0.4, C.card, C.lemon, "io");
        var ocx = 1545, tv = r(1885, -0.2), tcu = r(1888, -0.2), wv = pw(c, "Viewer", 28), wc = pw(c, "Customer", 28), x0 = ocx - (wv + 70 + wc) / 2;
        var pv = A.pill(c, "VIEWER", "Viewer", 28, x0, 500, { plain: true }); A.pillIn(pv, tv, { dy: 12 });
        arrow(c, "VC_arr", [x0 + wv + 12, 500], [x0 + wv + 58, 500], tcu - 0.1);
        var pcu = lemonP(A.pill(c, "CUSTOMER", "Customer", 28, x0 + wv + 70, 500, { plain: true })); A.pillIn(pcu, tcu, { dy: 12 });
        var tb = r(1896, -0.15); A.line(c, "BIG_conn", [[ocx, Y + 62], [ocx, Y + 118]], C.pill, 4, tb - 0.1, 0.25);
        var bg = pillC(c, "BIG_ASK", "The big ask", 36, ocx, Y + 160); A.pillIn(bg, tb, { dy: 14 });
        var th = r(1921, -0.15), hc = pillC(c, "HARD_CTA", "Hard CTA", 30, 295, Y + 160); A.pillIn(hc, th, { dy: 14 });
        var tx = r(1929, -0.05); A.line(c, "HARD_strike", [[295 - hc.w / 2 - 10, Y + 160], [295 + hc.w / 2 + 10, Y + 160]], C.ink, 5, tx, 0.4); dim([hc.bg, hc.txt], tx + 0.15, 35);
        var tq = r(1947, -0.15), qc = pillC(c, "QUICK_CTA", "Quick CTA", 26, 880, Y + 150); A.boxFill(qc.bg).setValue(A.hex("#555555")); A.pillIn(qc, tq, { dy: 14 });
        done(sp);
    });

    // ================================================================ 14 OUTRO: 01 review (stuck -> know the 3 things), 02 two paths (on your own / work with me)
    if (want("BODY_14_OUTRO")) safe("BODY_14_OUTRO", function () {
        var sp = scene("BODY_14_OUTRO"), c = sp.c, r = sp.r;
        A.kicker(c, "The outro", 150, 200, 0.06, { hw: 1620 });
        title(c, "TITLE", "Two things", Math.min(1.0, r(1964, -0.4)));
        var CW = 785, CH = 560, CY = 660, X1 = 150, X2 = 985, ta = r(2033, -0.15), tb = r(2079, -0.15);
        var n1 = slot(c, "REVIEW", X1, 0, "Review", 0.3, ta, CW, CH, CY), n2 = slot(c, "PATHS", X2, 1, "Two paths", 0.42, tb, CW, CH, CY);
        A.pillOn(n1, ta + 0.1, tb); A.pillOn(n2, tb + 0.1, null);
        var t1 = r(2061, -0.5), t2 = r(2070, -0.3), cx = X1 + CW / 2;
        var r1 = A.rrect(c, "THEN_row", CW - 68, 84, 22, C.white, cx, CY - 50, { stroke: C.edge, sw: 2 }), r1t = A.text(c, "THEN_txt", "Stuck at your current revenue level", 28, C.ink, X1 + 64, CY - 40, { track: -15 });
        A.enter(r1, t1, { dy: 16 }); A.appleIn(r1t, t1 + 0.05, 0.45);
        arrow(c, "REV_arr", [cx, CY + 2], [cx, CY + 70], t2 - 0.35);
        var r2 = A.rrect(c, "NOW_row", CW - 68, 84, 22, C.lemon, cx, CY + 122), r2t = A.text(c, "NOW_txt", "You know the 3 things holding you back", 28, C.ink, X1 + 64, CY + 132, { track: -15 });
        A.enter(r2, t2, { dy: 16 }); A.appleIn(r2t, t2 + 0.05, 0.45);
        var ox = X2 + 70, oy = CY + 40, tp = r(2088, -0.2), tA = r(2101, -0.3), tBp = r(2124, -0.3);
        A.line(c, "PATH_stem", [[ox, oy], [ox + 120, oy]], C.pill, 5, tp, 0.35);
        A.line(c, "PATH_up", [[ox + 120, oy], [ox + 200, oy - 110], [ox + 240, oy - 110]], C.pill, 5, tA - 0.3, 0.35);
        var pa = A.pill(c, "PATH_a", "Do it on your own", 30, ox + 256, oy - 110, { plain: true }); A.pillIn(pa, tA, { dy: 14 });
        A.line(c, "PATH_dn", [[ox + 120, oy], [ox + 200, oy + 110], [ox + 240, oy + 110]], C.pill, 5, tBp - 0.3, 0.35);
        var pb = lemonP(A.pill(c, "PATH_b", "Work with me", 30, ox + 256, oy + 110, { plain: true })); A.pillIn(pb, r(2133, -0.3), { dy: 14 });
        done(sp);
    });

    // ================================================================ 15 FUNNEL: top -> middle -> bottom (free course) -> booked call, each CTA one step down
    if (want("BODY_15_FUNNEL")) safe("BODY_15_FUNNEL", function () {
        var sp = scene("BODY_15_FUNNEL"), c = sp.c, r = sp.r;
        A.kicker(c, "Match your CTA", 150, 200, 0.06, { hw: 1620 });
        title(c, "TITLE", "Send them one step down", 0.2);
        var ST = [["TOP OF FUNNEL", "Broad video", 2190, 440], ["MIDDLE OF FUNNEL", "Deeper video", 2198, 380], ["BOTTOM OF FUNNEL", "Free course", 2214, 320], ["THE GOAL", "Booked call", 2236, 260]], CY = 690, W = 360;
        for (var i = 0; i < 4; i++) {
            var x = 150 + i * 420, h = ST[i][3], ti = r(ST[i][2], -0.3), last = i === 3;
            var cd = A.rrect(c, "ST_" + i, W, h, 26, last ? C.lemon : C.card, x + W / 2, CY, last ? {} : { stroke: C.edge, sw: 2 }); A.enter(cd, ti, { dy: 24, s0: 94 });
            var lb = A.text(c, "ST_" + i + "_lab", ST[i][0], 20, last ? C.ink : C.sec, x + W / 2, CY - h / 2 + 52, { font: A.REG, just: "C", track: 60 }); A.fadeIn(lb, ti + 0.1, 0.3);
            var nm = A.text(c, "ST_" + i + "_name", ST[i][1], 40, C.ink, x + W / 2, CY + 16, { just: "C", track: -25 }); A.appleIn(nm, ti + 0.1, 0.45);
            if (last) check(c, "ST_ok", x + W / 2, CY + 80, ti + 0.4, 48);
            if (i > 0) arrow(c, "ST_arr" + i, [x - 52, CY], [x - 10, CY], ti - 0.25);
        }
        done(sp);
    });

    // ================================================================ 16 RECAP (overlay): a blank doc fills with the three parts of the template
    if (want("BODY_16_RECAP")) safe("BODY_16_RECAP", function () {
        var sp = scene("BODY_16_RECAP"), c = sp.c, r = sp.r, X0 = 60, W = 380, Y0 = 320, H = 420;
        sideCard(c, "R_card", X0, Y0, W, H, 0.05);
        var bar = A.rrect(c, "R_bar", W - 2, 54, 0, A.hex("#ebebeb"), X0 + W / 2, Y0 + 40); A.fadeIn(bar, 0.15, 0.3);
        for (var d = 0; d < 3; d++) A.fadeIn(A.circle(c, "R_dot" + d, 12, C.edge, X0 + 30 + d * 20, Y0 + 40), 0.2, 0.3);
        var fn = A.text(c, "R_name", "script.doc", 20, C.sec, X0 + W / 2 + 20, Y0 + 47, { font: A.MED, just: "C", track: 0 }); A.fadeIn(fn, 0.2, 0.3);
        var rows = [["5P hook", 2276], ["1-2-3 body", 2282], ["Entire template", 2290]];
        for (var i = 0; i < 3; i++) {
            var y = Y0 + 140 + i * 88, t = r(rows[i][1], -0.2), last = i === 2;
            if (last) { var lr = A.rrect(c, "R_hl", W - 40, 70, 18, C.lemon, X0 + W / 2, y); A.enter(lr, t - 0.05, { dy: 12 }); }
            check(c, "R_ok" + i, X0 + 52, y, t, 40);
            var tx = A.text(c, "R_row" + i, rows[i][0], 32, C.ink, X0 + 86, y + 11, { track: -20 }); A.appleIn(tx, t + 0.05, 0.4);
        }
        done(sp);
    });

    // ================================================================ 17 CTA (overlay, to the end): the 3-hour course, what is in it, 10+ calls a month, click it
    if (want("BODY_17_CTA")) safe("BODY_17_CTA", function () {
        var sp = scene("BODY_17_CTA"), c = sp.c, r = sp.r, X0 = 60, W = 380, Y0 = 250, H = 580;
        var t0 = Math.max(0.05, r(2451, -0.6)); sideCard(c, "CTA_card", X0, Y0, W, H, t0); head(c, "FREE COURSE", X0 + 32, Y0 + 58, t0 + 0.1);
        var tt = A.text(c, "CTA_title", "3-hour course", 44, C.ink, X0 + 30, Y0 + 124, { track: -35 }); A.appleIn(tt, t0 + 0.15, 0.5);
        var rows = [["Funnel videos", 2472], ["Thumbnails", 2493], ["Ideas", 2496]];
        for (var i = 0; i < 3; i++) {
            var y = Y0 + 200 + i * 66, t = r(rows[i][1], -0.2); check(c, "CTA_ok" + i, X0 + 52, y, t, 38);
            var tx = A.text(c, "CTA_row" + i, rows[i][0], 30, C.ink, X0 + 84, y + 10, { track: -20 }); A.appleIn(tx, t + 0.05, 0.4);
        }
        var ts = r(2506, -0.25), sb = A.rrect(c, "CTA_stat", W - 64, 96, 22, C.lemon, X0 + W / 2, Y0 + 430); A.enter(sb, ts, { dy: 14, s0: 94 });
        var sn = A.text(c, "CTA_n", "10+", 54, C.ink, X0 + 54, Y0 + 449, { track: -30 }); A.counter(sn, ts, ts + 0.7, 0, 10, "", "+"); A.fadeIn(sn, ts + 0.05, 0.3);
        var sl = A.text(c, "CTA_nl", "sales calls / month", 24, C.ink, X0 + 160, Y0 + 440, { font: A.MED, track: -10 }); A.appleIn(sl, ts + 0.1, 0.4);
        var td = Math.max(t0 + 0.3, r(2457, -0.25)), dp = A.pill(c, "CTA_desc", "In the description", 26, X0 + 32, Y0 + H - 56, { plain: true }); A.pillIn(dp, td, { dy: 12 });
        var ax = X0 + 54 + dp.w, ar = A.line(c, "CTA_arrow", [[ax, Y0 + H - 72], [ax, Y0 + H - 40]], C.pill, 4, td + 0.2, 0.3), ah = A.line(c, "CTA_arrow_h", [[ax - 10, Y0 + H - 50], [ax, Y0 + H - 40], [ax + 10, Y0 + H - 50]], C.pill, 4, td + 0.4, 0.2);
        ar.property("Position").expression = ah.property("Position").expression = "value + [0, 4 * Math.sin(time * 5)]";
        var tk = r(2522, -0.15), on = A.rrect(c, "CTA_desc_on", dp.w, dp.h, dp.h / 2, C.lemon, X0 + 32, Y0 + H - 56, { anchor: "L", opa: 0 }); on.moveAfter(dp.txt);
        A.anim(on.property("Opacity"), tk, 0.3, 0, 100, "io"); var dt = dp.txt.property("Source Text").value; dp.txt.property("Source Text").setValueAtTime(A.snap(tk), dt); dt.fillColor = C.ink; dp.txt.property("Source Text").setValueAtTime(A.snap(tk + 0.15), dt);
        done(sp);
    });

    A.save();
    return OUT.join(" | ") + (A.LOG.length ? " | LOG " + A.LOG.slice(0, 10).join("; ") : "");
})();
