// build_premium.jsx -- premium real-UI rebuilds of the body scenes (same comp names + lengths as build_body.jsx -> Dynamic Link updates in place).
// Windows come from data/body_scenes.json (written by build_body.jsx; not rewritten here). Optional global PREMIUM_ONLY = ["BODY_01_PROMISE", ...].
$.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/ui.jsx"));
(function () {
    var A = PL, C = PL.C, U = UI, Y = UI.YT, OUT = [];
    var ONLY = (typeof PREMIUM_ONLY !== "undefined" && PREMIUM_ONLY) ? PREMIUM_ONLY : null;
    function want(n) { if (!ONLY) return true; for (var i = 0; i < ONLY.length; i++) if (ONLY[i] === n) return true; return false; }
    function safe(n, fn) { try { fn(); OUT.push(n + " ok"); } catch (e) { var m = "?", ln = "?"; try { m = e.message; } catch (e1) {} try { ln = e.line; } catch (e2) {} OUT.push(n + " ERR " + m + " line " + ln); } }
    var J = A.rd(A.ROOT + "_pipeline/data/body_scenes.json"), S = {};
    for (var q = 0; q < J.length; q++) S[J[q][0]] = { id: J[q][0], t0: J[q][1], t1: J[q][2], dur: J[q][2] - J[q][1], ov: !!J[q][3] };
    function scene(id) {
        var sp = S[id], c = A.comp(id + "_IN", A.W, A.H, sp.dur, C.bg, "BODY_PARTS"); A.stage(c);
        sp.c = c; sp.r = function (wid, off) { return Math.min(sp.dur - 0.2, Math.max(0.02, A.ws(wid) - sp.t0 + (off || 0))); };
        return sp;
    }
    function done(sp) { A.wrap(sp.id, sp.c, "BODY"); }
    var XB = A.pickFont(["Inter-ExtraBold", "Inter18pt-ExtraBold", A.BOLD]);   // real Inter first (installed 2026-10-21)

    // ---------------------------------------------------------------- YouTube results page (1900 x 1120 canvas) with an optional live player as row 1's thumbnail
    // rows: [{src, title, meta, ch, desc, dur, tt:[lemon line, dark line]}]; player = comp 1280x720 used for row 1 (scaled 50 %)
    function ytResults(name, dur, query, rows, player) {
        var c = A.comp(name, 1900, 1120, dur, Y.white, "BODY_PARTS"); c.layers.addSolid(Y.white, "PAGE_bg", 1900, 1120, 1, dur);
        var H = U.ytLogo(c, "LOGO", 40, 46, 30), sx = 560, sw = 760;
        H.push(U.box(c, "SEARCH", sx, 20, sw, 52, 26, Y.white, { stroke: Y.search, sw: 2 }));
        H.push(U.box(c, "SEARCH_btn", sx + sw - 74, 21, 73, 50, 25, Y.chip));
        H.push(U.icon(c, "SEARCH_ic", "search", sx + sw - 36, 46, 24, Y.ink));
        H.push(U.txt(c, "QUERY", query, 22, Y.ink, sx + 26, 54, { font: A.REG, track: 0 }));
        H.push(A.circle(c, "MIC_bg", 50, Y.chip, sx + sw + 44, 46)); H.push(U.icon(c, "MIC", "mic", sx + sw + 44, 46, 22, Y.ink));
        H.push(U.icon(c, "BELL", "bell", 1760, 46, 26, Y.ink));
        H.push(A.circle(c, "ME", 40, A.hex("#7B5CD6"), 1840, 46)); H.push(U.txt(c, "ME_t", "T", 20, Y.white, 1840, 53, { font: A.SEMI, just: "C" }));
        var R = [];
        for (var i = 0; i < rows.length; i++) {
            var y = 120 + i * 400, o = rows[i], L = [], th;
            if (i === 0 && player) { th = c.layers.add(player); th.name = "R0_player"; th.property("Scale").setValue([50, 50]); th.property("Position").setValue([60 + 320, y + 180]); U.rmask(th, 0, 0, 1280, 720, 24); }
            else {
                th = U.still(c, "R" + i + "_thumb", o.src, 60, y, 640, 360, 14);
                var b1 = A.rrect(c, "R" + i + "_tt1", A.measure(c, o.tt[0], 40, XB, -20) + 30, 58, 8, C.lemon, 84, y + 56, { anchor: "L" }), t1 = A.text(c, "R" + i + "_tt1t", o.tt[0], 40, C.ink, 99, y + 70, { font: XB, track: -20 });
                var b2 = A.rrect(c, "R" + i + "_tt2", A.measure(c, o.tt[1], 40, XB, -20) + 30, 58, 8, Y.ink, 84, y + 122, { anchor: "L" }), t2 = A.text(c, "R" + i + "_tt2t", o.tt[1], 40, C.white, 99, y + 136, { font: XB, track: -20 });
                L = L.concat([b1, t1, b2, t2]);
            }
            var bd = A.rrect(c, "R" + i + "_dur", 70, 30, 6, Y.ink, 60 + 640 - 44, y + 360 - 24, { opa: 85 }), bt = U.txt(c, "R" + i + "_durT", o.dur, 18, Y.white, 60 + 640 - 44, y + 360 - 17, { font: A.SEMI, just: "C", track: 0 });
            var ti = U.txt(c, "R" + i + "_title", o.title, 32, Y.ink, 740, y + 40, { font: A.MED, track: -10, leading: 44 });
            var me = U.txt(c, "R" + i + "_meta", o.meta, 20, Y.grey, 740, y + 138, { font: A.REG, track: 0 });
            var ca = A.circle(c, "R" + i + "_chAv", 34, o.chCol || A.hex("#2d2d2d"), 757, y + 188), cn = U.txt(c, "R" + i + "_ch", o.ch, 20, Y.grey, 784, y + 195, { font: A.REG, track: 0 });
            var de = U.txt(c, "R" + i + "_desc", o.desc, 19, Y.grey, 740, y + 250, { font: A.REG, track: 0 });
            var kb = U.icon(c, "R" + i + "_kebab", "kebab", 1840, y + 34, 26, Y.ink);
            R.push({ y: y, thumb: th, over: L.concat([bd, bt]), text: [ti, me, ca, cn, de, kb], title: ti });
        }
        return { c: c, header: H, rows: R };
    }
    // the player comp (1280 x 720): live host (lip-synced to the edit) under a frozen thumbnail frame + thumbnail text; YouTube controls on top
    function ytPlayer(name, sp, freezeSrc, tt) {
        var pc = A.comp(name, 1280, 720, sp.dur, Y.ink, "BODY_PARTS"); pc.layers.addSolid(Y.ink, "BLACK", 1280, 720, 1, sp.dur);
        var live = A.hostComp(name + "_HOST", sp.t0, sp.dur, 1280, 720, 100 / 3, 640, 360), LL = pc.layers.add(live); LL.name = "LIVE"; try { LL.audioEnabled = false; } catch (e) {}
        var fz = U.still(pc, "FREEZE", freezeSrc, 0, 0, 1280, 720, 0);
        var b1 = A.rrect(pc, "TT1", A.measure(pc, tt[0], 80, XB, -20) + 60, 116, 14, C.lemon, 48, 112, { anchor: "L" }), t1 = A.text(pc, "TT1t", tt[0], 80, C.ink, 78, 140, { font: XB, track: -20 });
        var b2 = A.rrect(pc, "TT2", A.measure(pc, tt[1], 80, XB, -20) + 60, 116, 14, Y.ink, 48, 244, { anchor: "L" }), t2 = A.text(pc, "TT2t", tt[1], 80, C.white, 78, 272, { font: XB, track: -20 });
        // controls
        var gr = pc.layers.addSolid(C.black, "CTRL_shade", 1280, 200, 1, sp.dur); gr.property("Position").setValue([640, 620]);
        var gm = gr.Masks.addProperty("ADBE Mask Atom"), gs = new Shape(); gs.vertices = [[0, 90], [1280, 90], [1280, 260], [0, 260]]; gs.closed = true; gm.property("ADBE Mask Shape").setValue(gs); gm.property("ADBE Mask Feather").setValue([0, 120]);
        gr.property("Opacity").setValue(0);
        var segs = [[20, 160], [166, 520], [526, 900], [906, 1260]], TR = [];
        for (var s = 0; s < segs.length; s++) TR.push(A.rrect(pc, "TRACK_" + s, segs[s][1] - segs[s][0], 6, 3, C.white, segs[s][0], 646, { anchor: "L", opa: 0 }));
        var fill = A.rrect(pc, "PLAYED", 140, 6, 3, Y.red, 20, 646, { anchor: "L" }); fill.property("Opacity").setValue(0);
        var dot = A.circle(pc, "SCRUB", 18, Y.red, 160, 646); dot.property("Opacity").setValue(0);
        var ic = [U.icon(pc, "I_pause", "pause", 44, 690, 26, C.white), U.icon(pc, "I_next", "next", 100, 690, 26, C.white), U.icon(pc, "I_vol", "volume", 158, 690, 26, C.white)];
        var tc = U.txt(pc, "TIME", "0:14 / 12:48", 20, C.white, 200, 697, { font: A.MED, track: 0 });
        tc.property("Source Text").expression = "var v = Math.floor(time * 0.8 + 3); \"0:\" + (v < 10 ? \"0\" : \"\") + v + \" / 12:48\";";
        var ch = U.txt(pc, "CHAPTER", "\u2022  My morning routine  >", 20, C.white, 340, 697, { font: A.MED, track: 0 }); ch.property("Opacity").setValue(0);
        return { c: pc, freeze: [fz, b1, t1, b2, t2], ctrl: [fill, dot].concat(ic).concat([tc]), shade: gr, fill: fill, dot: dot, chapter: ch, track: TR };
    }

    // ================================================================ 01 PROMISE (real YouTube): search result title = the promise -> click -> the video opens on
    // "my morning routine" -> YouTube Studio retention falls -> back -> "Don't recommend channel"
    if (want("BODY_01_PROMISE")) safe("BODY_01_PROMISE", function () {
        var sp = scene("BODY_01_PROMISE"), c = sp.c, r = sp.r, D = sp.dur;
        // Studio floats over the right half of the page (short camera moves: user wants no camera travel after "don't recommend channel")
        var CW = 3300, CH = 1700, BX = 100, BY = 120, BW = 1900, PY = BY + 72, SX = BX + 980, SY = BY + 230, SW = 1060, SH = 820;
        var ui = A.comp("BODY_01_UI", CW, CH, D, C.bg, "BODY_PARTS");
        // browser window
        var win = U.box(ui, "WIN", BX, BY, BW, 1192, 22, Y.white, { stroke: C.edge, sw: 2 });
        var chrome = U.box(ui, "CHROME", BX + 1, BY + 1, BW - 2, 71, 21, A.hex("#F1F1F1"));
        var dots = []; for (var d = 0; d < 3; d++) dots.push(A.circle(ui, "DOT" + d, 14, [A.hex("#FF5F57"), A.hex("#FEBC2E"), A.hex("#28C840")][d], BX + 30 + d * 22, BY + 36));
        var nav = [U.icon(ui, "NAV_back", "back", BX + 130, BY + 36, 22, Y.grey), U.icon(ui, "NAV_fwd", "fwd", BX + 170, BY + 36, 22, A.hex("#B0B0B0")), U.icon(ui, "NAV_reload", "reload", BX + 210, BY + 36, 22, Y.grey)];
        var url = U.box(ui, "URL", BX + 250, BY + 16, 1100, 40, 20, Y.white);
        var urlT = U.txt(ui, "URL_t", "youtube.com/results?search_query=how+to+get+clients", 18, Y.grey, BX + 276, BY + 42, { font: A.REG, track: 0 });
        // page + live player
        var player = ytPlayer("BODY_01_PLAYER", sp, 312.0, ["FIRST 10", "CLIENTS"]);
        var rows = [
            { title: "How to Get Your First 10 Clients\rWithout Paid Ads", meta: "4.8K views  \u2022  2 days ago", ch: "Your Channel", chCol: A.hex("#2d2d2d"), desc: "The exact outreach system I used to land my first ten clients...", dur: "12:48" },
            { src: 140.0, title: "I Tried Every Client Strategy for 30 Days\r(Here's What Actually Worked)", meta: "12K views  \u2022  3 weeks ago", ch: "Growth Desk", chCol: A.hex("#C2410C"), desc: "Cold email, referrals, content, ads. One clear winner.", dur: "18:02", tt: ["30 DAYS", "TESTED"] },
            { src: 560.0, title: "Cold Outreach vs Content:\rWhich Gets More Clients?", meta: "7.1K views  \u2022  1 month ago", ch: "Service Pro", chCol: A.hex("#0E7490"), desc: "We ran both for a year. The numbers surprised us.", dur: "9:31", tt: ["OUTREACH", "VS CONTENT"] }
        ];
        var pg = ytResults("BODY_01_PAGE", D, "how to get clients", rows, player.c);   // client 2026-10-23: the search reads "how to get clients"
        var PL_ = ui.layers.add(pg.c); PL_.name = "PAGE"; PL_.property("Position").setValue([BX + 950, PY + 560]);
        var P = pg.c, R0 = pg.rows[0];
        // promise highlight on row 1's title (lemon marker behind the two lines) + "The promise" tag
        var th = r(370, -0.15), tl = R0.title, lw1 = A.measure(P, "How to Get Your First 10 Clients", 32, A.MED, -10), lw2 = A.measure(P, "Without Paid Ads", 32, A.MED, -10);
        var hl1 = A.rrect(P, "HL_1", lw1 + 16, 40, 8, C.lemon, 732, R0.y + 29, { anchor: "L" }), hl2 = A.rrect(P, "HL_2", lw2 + 16, 40, 8, C.lemon, 732, R0.y + 73, { anchor: "L" });
        hl1.moveAfter(tl); hl2.moveAfter(tl);
        hl1.property("Scale").setValue([0, 100]); hl2.property("Scale").setValue([0, 100]);
        U.mv(hl1.property("Scale"), th, 0.7, [0, 100], [100, 100], "fastSettle"); U.mv(hl2.property("Scale"), th + 0.25, 0.6, [0, 100], [100, 100], "fastSettle");
        var tg = A.pill(P, "PROMISE_tag", "The promise", 22, 740 + lw2 + 34, R0.y + 73, { plain: true }); U.inn(tg.bg, r(372, -0.1), { dy: 16 }); U.inn(tg.txt, r(372, -0.1), { dy: 16 });
        // click -> morph row-1 thumbnail into the watch-page player
        var tc = r(400, -0.05), tm = tc + 0.05, MD = 1.0;
        var PLy = R0.thumb;
        U.mv(PLy.property("Scale"), tm, MD, [50, 50], [100, 100], "easyEase"); U.mv(PLy.property("Position"), tm, MD, [380, R0.y + 180], [60 + 640, 110 + 360], "easyEase");
        var outs = R0.over.concat(R0.text).concat([hl1, hl2, tg.bg, tg.txt]);
        for (var o = 0; o < outs.length; o++) U.out(outs[o], tm + o * 0.02, { dy: -24, d: 0.5 });
        for (var rr = 1; rr < pg.rows.length; rr++) { var RL = [pg.rows[rr].thumb].concat(pg.rows[rr].over).concat(pg.rows[rr].text); for (var o2 = 0; o2 < RL.length; o2++) U.out(RL[o2], tm + rr * 0.06, { dy: 60, d: 0.6 }); }
        for (var f = 0; f < player.freeze.length; f++) U.mv(player.freeze[f].property("Opacity"), tm + 0.55, 0.45, 100, 0, "easyEase");
        U.mv(player.shade.property("Opacity"), tm + 0.8, 0.5, 0, 60, "easyEase");
        for (var k = 0; k < player.ctrl.length; k++) U.mv(player.ctrl[k].property("Opacity"), tm + 0.85 + k * 0.02, 0.4, 0, 100, "easyEase");
        for (var k2 = 0; k2 < player.track.length; k2++) U.mv(player.track[k2].property("Opacity"), tm + 0.85, 0.4, 0, 35, "easyEase");
        A.anim(player.fill.property("Scale"), tm + 0.85, D - tm - 0.85, [100, 100], [260, 100], "lin");
        player.dot.property("Position").expression = "var f = thisComp.layer(\"PLAYED\"); [20 + 140 * f.transform.scale[0] / 100, 646];";
        A.setText(urlT, tm, "youtube.com/watch?v=k3x9TqPl2a0");
        // watch-page elements come in under the player
        var W = [], tw = tm + 0.6;
        W.push(U.txt(P, "W_title", "How to Get Your First 10 Clients Without Paid Ads", 34, Y.ink, 60, 880, { font: A.SEMI, track: -15 }));
        W.push(A.circle(P, "W_av", 50, A.hex("#2d2d2d"), 85, 950)); W.push(U.txt(P, "W_ch", "Your Channel", 24, Y.ink, 124, 944, { font: A.SEMI, track: -10 }));
        W.push(U.txt(P, "W_subs", "3.2K subscribers", 18, Y.grey, 124, 970, { font: A.REG, track: 0 }));
        var sb = A.pill(P, "W_sub", "Subscribe", 22, 330, 950, { plain: true }); A.boxFill(sb.bg).setValue(Y.ink); W.push(sb.bg); W.push(sb.txt);
        var lk = U.box(P, "W_like", 980, 926, 200, 50, 25, Y.chip); W.push(lk); W.push(U.icon(P, "W_likeI", "like", 1012, 951, 24, Y.ink)); W.push(U.txt(P, "W_likeT", "3.2K", 20, Y.ink, 1036, 958, { font: A.SEMI, track: 0 }));
        W.push(A.rrect(P, "W_likeSep", 2, 28, 1, A.hex("#D0D0D0"), 1112, 951)); W.push(U.icon(P, "W_dis", "dislike", 1146, 953, 24, Y.ink));
        var shb = U.box(P, "W_share", 1196, 926, 130, 50, 25, Y.chip); W.push(shb); W.push(U.icon(P, "W_shareI", "share", 1226, 951, 24, Y.ink)); W.push(U.txt(P, "W_shareT", "Share", 20, Y.ink, 1250, 958, { font: A.SEMI, track: 0 }));
        var UP = [[140.0, "I Tried Every Client Strategy\rfor 30 Days", "Growth Desk"], [560.0, "Cold Outreach vs Content", "Service Pro"], [240.0, "Pricing Your Offer\rthe Right Way", "Your Channel"], [700.0, "The Referral Machine", "Agency Lab"], [400.0, "Why Your Calls Don't Close", "Your Channel"]];
        for (var u = 0; u < UP.length; u++) {
            var uy = 110 + u * 150, us = U.still(P, "UP_" + u, UP[u][0], 1380, uy, 230, 130, 10), ut = U.txt(P, "UP_" + u + "_t", UP[u][1], 19, Y.ink, 1626, uy + 24, { font: A.SEMI, track: -10, leading: 25 }), uc = U.txt(P, "UP_" + u + "_c", UP[u][2], 16, Y.grey, 1626, uy + 82, { font: A.REG, track: 0 });
            W.push(us); W.push(ut); W.push(uc);
        }
        for (var w = 0; w < W.length; w++) U.inn(W[w], tw + Math.min(w, 14) * 0.035, { dy: 26, d: 0.8 });
        U.inn(player.chapter, r(424, -0.25), { dy: 10, d: 0.6 });
        // YouTube Studio retention card on the right of the canvas
        var ts = r(430, -0.45), SL = [];
        SL.push(U.box(ui, "ST_card", SX, SY, SW, SH, 26, Y.white, { stroke: C.edge, sw: 2 }));
        SL = SL.concat(U.ytLogo(ui, "ST_logo", SX + 40, SY + 52, 24, "Studio"));
        SL.push(U.txt(ui, "ST_title", "Audience retention", 34, Y.ink, SX + 40, SY + 128, { font: A.SEMI, track: -20 }));
        SL.push(U.txt(ui, "ST_sub", "How many viewers are still watching", 20, Y.grey, SX + 40, SY + 162, { font: A.REG, track: 0 }));
        var pct = U.txt(ui, "ST_pct", "100%", 64, Y.ink, SX + SW - 40, SY + 140, { font: A.SEMI, just: "R", track: -30 }); SL.push(pct);
        SL.push(U.txt(ui, "ST_pctL", "still watching", 18, Y.grey, SX + SW - 40, SY + 168, { font: A.REG, just: "R", track: 0 }));
        var GX0 = SX + 110, GX1 = SX + SW - 50, GY0 = SY + 250, GY1 = SY + SH - 110;
        var yl = [["100%", GY0], ["50%", (GY0 + GY1) / 2], ["0%", GY1]];
        for (var g = 0; g < 3; g++) { SL.push(A.line(ui, "ST_grid" + g, [[GX0, yl[g][1]], [GX1, yl[g][1]]], Y.line, 2, null, null, { dash: 4, gap: 6 })); SL.push(U.txt(ui, "ST_y" + g, yl[g][0], 16, Y.grey, GX0 - 16, yl[g][1] + 6, { font: A.REG, just: "R", track: 0 })); }
        var xl = [["0:00", 0], ["1:00", 0.12], ["5:00", 0.4], ["12:48", 1]];
        for (var x = 0; x < xl.length; x++) SL.push(U.txt(ui, "ST_x" + x, xl[x][0], 16, Y.grey, GX0 + (GX1 - GX0) * xl[x][1], GY1 + 32, { font: A.REG, just: x === 3 ? "R" : (x ? "C" : "L"), track: 0 }));
        var band = U.box(ui, "ST_intro", GX0, GY0 - 6, (GX1 - GX0) * 0.12, GY1 - GY0 + 6, 8, C.lemon, { opa: 0 });
        var bl = A.pill(ui, "ST_introTag", "Intro: my morning routine", 18, GX0 + 10, GY0 + 30, { plain: true }); A.boxFill(bl.bg).setValue(C.lemon); var bdt = bl.txt.property("Source Text").value; bdt.fillColor = C.ink; bl.txt.property("Source Text").setValue(bdt);
        for (var s2 = 0; s2 < SL.length; s2++) U.inn(SL[s2], ts + Math.min(s2, 12) * 0.03, { dx: 50, dy: 0, d: 0.8 });
        var gw = GX1 - GX0, gh = GY1 - GY0, PTS = [[0, 0], [0.03, 0.06], [0.07, 0.3], [0.12, 0.72], [0.2, 0.84], [0.45, 0.87], [1, 0.9]], LP = [];
        for (var p = 0; p < PTS.length; p++) LP.push([GX0 + gw * PTS[p][0], GY0 + gh * PTS[p][1]]);
        var ln = A.line(ui, "ST_line", LP, Y.blue, 5), te = ln.trim.property("End"); te.setValue(0);
        var t0l = r(430, -0.1), t1l = r(440, 0.1); U.mv(te, t0l, t1l - t0l, 0, 100, "slowBuild");
        U.mv(band.property("Opacity"), r(431, -0.1), 0.6, 0, 40, "easyEase"); U.inn(bl.bg, r(431, 0.1), { dy: 10 }); U.inn(bl.txt, r(431, 0.1), { dy: 10 });   // soft lemon wash behind the intro, the curve stays the hero
        A.counter(pct, t0l, t1l, 100, 12, "", "%");
        // back to the results page, then "never click on one of your videos again": the row menu -> Don't recommend channel -> toast
        var tb = r(439, -0.05), cur = U.cursor(ui, "CURSOR", BX + 1500, PY + 900);
        U.click(ui, cur, [BX + 1500, PY + 900], [BX + 60 + 320, PY + 120 + 180], tc, { glide: 0.9 });
        U.click(ui, cur, null, [BX + 130, BY + 36], tb, { glide: 0.75 });
        var tr2 = tb + 0.05;
        var STX = SL.concat([band, bl.bg, bl.txt, ln]); for (var sx = 0; sx < STX.length; sx++) U.out(STX[sx], tb - 0.2, { dx: 60, d: 0.6 });   // the Studio window slides away on "click away"
        U.mv(PLy.property("Scale"), tr2, 0.9, [100, 100], [50, 50], "easyEase"); U.mv(PLy.property("Position"), tr2, 0.9, [700, 470], [380, R0.y + 180], "easyEase");
        for (var w2 = 0; w2 < W.length; w2++) U.out(W[w2], tr2, { dy: 30, d: 0.45 });
        U.out(player.chapter, tr2, { d: 0.3 }); U.out(player.shade, tr2, { d: 0.3 }); var CT = player.ctrl.concat(player.track); for (var k3 = 0; k3 < CT.length; k3++) U.out(CT[k3], tr2, { d: 0.3 });
        for (var f2 = 0; f2 < player.freeze.length; f2++) U.mv(player.freeze[f2].property("Opacity"), tr2 + 0.3, 0.4, 0, 100, "easyEase");
        var back = R0.over.concat(R0.text);
        for (var b = 0; b < back.length; b++) { U.to(back[b].property("Opacity"), tr2 + 0.4 + b * 0.02, 0.4, 100, "easyEase"); var bp = back[b].property("Position"); U.to(bp, tr2 + 0.4 + b * 0.02, 0.6, U.val(bp, 0), "fastSettle"); }
        for (var rr2 = 1; rr2 < pg.rows.length; rr2++) { var RL2 = [pg.rows[rr2].thumb].concat(pg.rows[rr2].over).concat(pg.rows[rr2].text); for (var o3 = 0; o3 < RL2.length; o3++) { U.to(RL2[o3].property("Opacity"), tr2 + 0.45, 0.45, 100, "easyEase"); var pp = RL2[o3].property("Position"); U.to(pp, tr2 + 0.45, 0.6, U.val(pp, 0), "fastSettle"); } }
        A.setText(urlT, tr2, "youtube.com/results?search_query=how+to+get+clients");
        var tk = r(442, -0.25), KX = BX + 1840, KY = PY + R0.y + 34;
        U.click(ui, cur, null, [KX, KY], tk, { glide: 0.55 });
        var MX = BX + 1440, MY = PY + R0.y + 60, MW = 380, M = [];
        M.push(U.box(ui, "MENU", MX, MY, MW, 200, 16, Y.white, { stroke: C.edge, sw: 2 }));
        var items = [["notInterested", "Not interested"], ["noChannel", "Don't recommend channel"], ["kebab", "Report"]];
        var hov = U.box(ui, "MENU_hover", MX + 2, MY + 76, MW - 4, 56, 0, Y.hover, { opa: 0 }); M.push(hov);
        for (var it = 0; it < 3; it++) { M.push(U.icon(ui, "MENU_i" + it, items[it][0], MX + 40, MY + 40 + it * 62, 24, Y.ink)); M.push(U.txt(ui, "MENU_t" + it, items[it][1], 22, Y.ink, MX + 76, MY + 48 + it * 62, { font: A.REG, track: 0 })); }
        var tmn = tk + 0.12; for (var mm = 0; mm < M.length; mm++) if (M[mm] !== hov) U.inn(M[mm], tmn, { dy: -10, d: 0.45 });
        var tpick = Math.min(D - 1.3, tk + 0.95);
        U.mv(hov.property("Opacity"), tpick - 0.35, 0.25, 0, 100, "easyEase");
        U.click(ui, cur, null, [MX + 200, MY + 104], tpick, { glide: 0.35 });
        for (var m2 = 0; m2 < M.length; m2++) U.out(M[m2], tpick + 0.15, { d: 0.3 });
        // toast inside the final camera view (user: the camera must not move after "don't recommend channel")
        var TX = BX + 760, TY = PY + R0.y + 470, tw2 = A.measure(ui, "Got it. We won't recommend this channel.", 22, A.REG, 0);
        var toast = U.box(ui, "TOAST", TX, TY, tw2 + 170, 64, 10, A.hex("#212121")), tt = U.txt(ui, "TOAST_t", "Got it. We won't recommend this channel.", 22, C.white, TX + 24, TY + 40, { font: A.REG, track: 0 });
        var un = U.txt(ui, "TOAST_undo", "UNDO", 20, A.hex("#3EA6FF"), TX + tw2 + 70, TY + 40, { font: A.SEMI, track: 20 });
        U.stag([toast, tt, un], tpick + 0.3, 0.05, U.inn, { dy: 30, d: 0.6 });
        cur.moveToBeginning();
        // camera
        var cam = U.rig(c, ui, "CANVAS"), CX = BX + 950;
        cam.set(CX, PY + 520, 0.86);
        // user 2026-10-21: smooth but too fast -> fewer moves with time to read between them; strong ease in/out (camera ease); last move = the menu, then hold
        cam.focus(0.05, 1.4, BX + 760, PY + 300, 1.25);
        cam.focus(r(388, -0.5), 1.3, CX - 120, PY + 320, 1.1);
        cam.focus(tm + 0.05, 1.4, BX + 640, PY + 600, 1.08);   // watch page, framed so the chapter label reads without another zoom
        cam.focus(ts - 0.3, 1.3, SX + SW / 2, SY + SH / 2 + 20, 1.15);
        cam.focus(tb - 0.3, 1.4, BX + 1400, PY + R0.y + 240, 1.12);   // back to results + menu in one short move, then the camera holds
        var CQ = [[th, "pop", "title highlight"], [r(372, -0.1), "click2", "the promise tag"], [tc, "click", "click result"], [tm + 0.05, "mini", "thumbnail morphs"], [tw, "pop", "watch page"], [r(424, -0.25), "pop", "chapter morning routine"],
            [ts, "pop", "studio card"], [t0l, "count", "retention falls"], [tb, "click", "back"], [tr2 + 0.05, "mini", "morph back"], [tk, "click", "row menu"], [tpick, "click2", "dont recommend"], [tpick + 0.3, "pop", "toast"]];
        for (var cq = 0; cq < CQ.length; cq++) U.cue(sp.t0 + CQ[cq][0], CQ[cq][1], "01 " + CQ[cq][2]);
        done(sp);
    });

    // ---------------------------------------------------------------- shared: browser window chrome (returns the URL text layer)
    function browser(ui, BX, BY, BW, H, urlStr) {
        U.box(ui, "WIN", BX, BY, BW, H, 22, Y.white, { stroke: C.edge, sw: 2 });
        U.box(ui, "CHROME", BX + 1, BY + 1, BW - 2, 71, 21, A.hex("#F1F1F1"));
        for (var d = 0; d < 3; d++) A.circle(ui, "DOT" + d, 14, [A.hex("#FF5F57"), A.hex("#FEBC2E"), A.hex("#28C840")][d], BX + 30 + d * 22, BY + 36);
        U.icon(ui, "NAV_back", "back", BX + 130, BY + 36, 22, Y.grey); U.icon(ui, "NAV_fwd", "fwd", BX + 170, BY + 36, 22, A.hex("#B0B0B0")); U.icon(ui, "NAV_reload", "reload", BX + 210, BY + 36, 22, Y.grey);
        U.box(ui, "URL", BX + 250, BY + 16, BW - 500, 40, 20, Y.white);
        return U.txt(ui, "URL_t", urlStr, 18, Y.grey, BX + 276, BY + 42, { font: A.REG, track: 0 });
    }
    // ---------------------------------------------------------------- shared: a phone running TikTok ("tt") or Instagram Reels ("ig"), live vertical feed that swipes
    function phone(ui, name, kind, cx, cy, srcs, swipes, D) {
        var SW = 442, SH = 932, W = Y.white, fc = A.comp(name + "_FEED", SW, SH, D, C.black, "BODY_PARTS");
        fc.layers.addSolid(C.black, "BLACK", SW, SH, 1, D);
        var strip = A.nul(fc, "STRIP", 0, 0), POSTS = [];
        for (var i = 0; i < srcs.length; i++) {
            var y0 = i * SH, P = [];
            if (typeof srcs[i] === "number") P.push(U.vert(fc, "POST_" + i, srcs[i], SW / 2, y0 + SH / 2, SW, SH, false, 0));
            else {   // client 2026-10-23: "different videos in it ... or just make it kinda plain" -> plain colour post with one big caption
                P.push(U.box(fc, "POST_" + i, 0, y0, SW, SH, 0, A.hex(srcs[i].bg)));
                P.push(A.text(fc, "POST_" + i + "_big", srcs[i].txt, 40, srcs[i].ink ? C.ink : C.white, (SW - 90) / 2, y0 + SH / 2 - 60, { font: A.BOLD, just: "C", track: -30, leading: 48 }));   // clear of the right-hand rail
            }
            var sh = fc.layers.addSolid(C.black, "POST_" + i + "_shade", SW, 360, 1, D); sh.property("Position").setValue([SW / 2, y0 + SH - 180]);
            var m = sh.Masks.addProperty("ADBE Mask Atom"), s = new Shape(); s.vertices = [[0, 80], [SW, 80], [SW, 560], [0, 560]]; s.closed = true; m.property("ADBE Mask Shape").setValue(s); m.property("ADBE Mask Feather").setValue([0, 160]); sh.property("Opacity").setValue(55); P.push(sh);
            if (kind === "tt") {
                var RX = 400;
                P.push(A.circle(fc, "P" + i + "_av", 50, A.hex("#3a3a3a"), RX, y0 + 430, { stroke: W, sw: 2 })); P.push(U.txt(fc, "P" + i + "_avT", "G", 22, W, RX, y0 + 438, { font: A.SEMI, just: "C" }));
                P.push(A.circle(fc, "P" + i + "_plus", 20, U.TT.red, RX, y0 + 456)); P.push(U.icon(fc, "P" + i + "_plusI", "plus", RX, y0 + 456, 14, W, { sw: 3 }));
                var rail = [["heart", "128K", 530], ["comment", "1,204", 610], ["bookmark", "8,412", 688], ["shareArrow", "Share", 766]];
                for (var k = 0; k < rail.length; k++) { P.push(U.icon(fc, "P" + i + "_" + rail[k][0], rail[k][0], RX, y0 + rail[k][2], 34, W, { fill: true })); P.push(U.txt(fc, "P" + i + "_" + rail[k][0] + "N", rail[k][1], 13, W, RX, y0 + rail[k][2] + 36, { font: A.SEMI, just: "C", track: 0 })); }
                var disc = A.circle(fc, "P" + i + "_disc", 44, A.hex("#2a2a2a"), RX, y0 + 856, { stroke: A.hex("#555555"), sw: 6 }); disc.property("Rotation").expression = "time * 90"; P.push(disc);
                P.push(U.txt(fc, "P" + i + "_user", "@growthcoach", 18, W, 16, y0 + 790, { font: A.SEMI, track: 0 }));
                P.push(U.txt(fc, "P" + i + "_cap", ["3 ways to land clients this week", "Stop doing this on sales calls", "My client got 10 calls in 7 days", "The offer that sells itself"][i % 4], 15, W, 16, y0 + 818, { font: A.REG, track: 0 }));
                P.push(U.txt(fc, "P" + i + "_snd", "original sound - growthcoach", 13, W, 16, y0 + 846, { font: A.REG, track: 0 }));
            } else {
                var RI = 404, ir = [["heart", "48.2K", 560], ["comment", "1,204", 640], ["shareArrow", "312", 720]];
                for (var k2 = 0; k2 < ir.length; k2++) { P.push(U.icon(fc, "P" + i + "_" + ir[k2][0], ir[k2][0], RI, y0 + ir[k2][2], 30, W, { sw: 2.2 })); P.push(U.txt(fc, "P" + i + "_" + ir[k2][0] + "N", ir[k2][1], 13, W, RI, y0 + ir[k2][2] + 34, { font: A.SEMI, just: "C", track: 0 })); }
                P.push(U.icon(fc, "P" + i + "_more", "kebab", RI, y0 + 790, 24, W));
                P.push(U.box(fc, "P" + i + "_album", RI - 15, y0 + 838, 30, 30, 7, A.hex("#3a3a3a"), { stroke: W, sw: 2 }));
                P.push(A.circle(fc, "P" + i + "_av", 32, A.hex("#3a3a3a"), 32, y0 + 786, { stroke: W, sw: 1.5 }));
                P.push(U.txt(fc, "P" + i + "_user", "growthcoach", 16, W, 56, y0 + 792, { font: A.SEMI, track: 0 }));
                P.push(U.box(fc, "P" + i + "_follow", 168, y0 + 772, 70, 28, 8, null, { stroke: W, sw: 1.5 })); P.push(U.txt(fc, "P" + i + "_followT", "Follow", 13, W, 203, y0 + 791, { font: A.SEMI, just: "C", track: 0 }));
                P.push(U.txt(fc, "P" + i + "_cap", ["The 3 calls every coach needs", "Raise prices without losing clients", "Why your offer isn't selling", "How I plan a week of content"][i % 4], 15, W, 16, y0 + 830, { font: A.REG, track: 0 }));
                P.push(U.txt(fc, "P" + i + "_snd", "growthcoach  •  Original audio", 13, W, 16, y0 + 856, { font: A.REG, track: 0 }));
            }
            for (var q2 = 0; q2 < P.length; q2++) P[q2].parent = strip;
            POSTS.push(P);
        }
        // fixed chrome: header, progress line, bottom nav
        if (kind === "tt") {
            U.txt(fc, "H_following", "Following", 17, A.hex("#BBBBBB"), SW / 2 - 52, 52, { font: A.SEMI, just: "C", track: 0 });
            U.txt(fc, "H_foryou", "For You", 17, W, SW / 2 + 50, 52, { font: A.BOLD, just: "C", track: 0 }); A.rrect(fc, "H_under", 30, 3, 1.5, W, SW / 2 + 50, 66);
            U.txt(fc, "H_live", "LIVE", 14, W, 18, 52, { font: A.BOLD, track: 20 }); U.icon(fc, "H_search", "search", SW - 26, 46, 24, W, { sw: 2.4 });
        } else {
            U.txt(fc, "H_reels", "Reels", 24, W, 16, 54, { font: A.BOLD, track: -20 }); U.icon(fc, "H_cam", "reels", SW - 28, 46, 24, W, { sw: 2 });
        }
        var pt = A.rrect(fc, "PROG_track", SW, 3, 0, W, 0, SH - 66, { anchor: "L", opa: 30 }), pf = A.rrect(fc, "PROG_fill", SW, 3, 0, W, 0, SH - 66, { anchor: "L" });
        pf.property("Scale").expression = "[((time * 0.35) % 1) * 100, 100]";
        A.rrect(fc, "NAV", SW, 64, 0, C.black, SW / 2, SH - 32);
        var nav = kind === "tt" ? [["home", 44], ["friends", 132], ["PLUS", 221], ["inbox", 310], ["user", 398]] : [["home", 44], ["search", 132], ["PLUS", 221], ["reels", 310], ["user", 398]];
        for (var n = 0; n < nav.length; n++) {
            if (nav[n][0] !== "PLUS") U.icon(fc, "NAV_" + n, nav[n][0], nav[n][1], SH - 34, 26, W, { fill: n === 0 && kind === "tt", sw: 2 });
            else if (kind === "tt") { A.rrect(fc, "NAV_pc", 44, 30, 9, U.TT.cyan, 216, SH - 34); A.rrect(fc, "NAV_pr", 44, 30, 9, U.TT.red, 226, SH - 34); A.rrect(fc, "NAV_pw", 42, 30, 9, W, 221, SH - 34); U.icon(fc, "NAV_pi", "plus", 221, SH - 34, 18, C.black, { sw: 3 }); }
            else { U.box(fc, "NAV_sq", 208, SH - 47, 26, 26, 7, null, { stroke: W, sw: 2 }); U.icon(fc, "NAV_sqI", "plus", 221, SH - 34, 14, W, { sw: 2.4 }); }
        }
        for (var w = 0; w < swipes.length; w++) U.mv(strip.property("Position"), swipes[w], 0.5, [0, -w * SH], [0, -(w + 1) * SH], "easyEase");
        // the device
        var body = A.rrect(ui, name + "_body", SW + 28, SH + 28, 70, A.hex("#0A0A0A"), cx, cy, { stroke: A.hex("#3a3a3a"), sw: 2 });
        var L = ui.layers.add(fc); L.name = name + "_SCREEN"; L.collapseTransformation = true; L.property("Position").setValue([cx, cy]); U.rmask(L, 0, 0, SW, SH, 56);
        var isl = A.rrect(ui, name + "_island", 110, 30, 15, C.black, cx, cy - SH / 2 + 26);
        return { fc: fc, L: L, body: body, isl: isl, posts: POSTS, strip: strip };
    }

    // ================================================================ 02 SWIPE vs CLICK (real Instagram Reels + TikTok phones -> real YouTube search / hover preview / watch page)
    if (want("BODY_02_SWIPE_CLICK")) safe("BODY_02_SWIPE_CLICK", function () {
        var sp = scene("BODY_02_SWIPE_CLICK"), c = sp.c, r = sp.r, D = sp.dur;
        var ui = A.comp("BODY_02_UI", 4300, 1700, D, C.bg, "BODY_PARTS");
        // client 2026-10-23: one phone (not two) with different videos in the feed; Reels + TikTok named as labels above it
        var PX1 = 855, PCY = 880, PTX = PX1;
        var POSTS0 = [{ bg: "#2B2B2B", txt: "POV: you\rfinally raised\ryour prices" }, 250.0, { bg: "#F1E6D6", ink: true, txt: "3 hooks\rthat always\rwork" }, { bg: "#DD8D45", txt: "Day 12 of\rposting until\rI get a client" }];
        var tt = phone(ui, "TT", "tt", PX1, PCY, POSTS0, [r(499, -0.3), r(504, -0.2), r(506, -0.1)], D);
        var dev = [tt.body, tt.L, tt.isl];
        for (var d = 0; d < dev.length; d++) U.inn(dev[d], 0.1, { dy: 60, d: 1.0 });
        // platform labels on the words, left and right above the phone
        var IGX = PX1 - 330, TTX = PX1 + 150;
        var igl = [A.rrect(ui, "IG_logo", 40, 40, 12, null, IGX, 340, { stroke: U.IG.pink, sw: 4 }), A.circle(ui, "IG_logoC", 18, null, IGX, 340, { stroke: U.IG.pink, sw: 4 }), A.circle(ui, "IG_logoD", 6, U.IG.pink, IGX + 12, 329), U.txt(ui, "IG_name", "Instagram Reels", 30, Y.ink, IGX + 32, 351, { font: A.SEMI, track: -20 })];
        U.stag(igl, r(491, -0.15), 0.04, U.inn, { dy: 20, d: 0.7 });
        var ttl = [A.text(ui, "TT_c", "TikTok", 40, U.TT.cyan, TTX - 2, 355, { font: A.BOLD, track: -30 }), A.text(ui, "TT_r", "TikTok", 40, U.TT.red, TTX + 2, 359, { font: A.BOLD, track: -30 }), A.text(ui, "TT_k", "TikTok", 40, Y.ink, TTX, 357, { font: A.BOLD, track: -30 })];
        U.stag(ttl, r(493, -0.15), 0.04, U.inn, { dy: 20, d: 0.7 });
        // "half a second": a countdown ring between the phones
        var tH = r(510, -0.2), TX = PX1 + 420, TYc = 640;   // beside the single phone
        var tdisc = A.circle(ui, "HALF_disc", 96, C.lemon, TX, TYc), tring = A.circle(ui, "HALF_ring", 112, null, TX, TYc, { stroke: Y.ink, sw: 6 });
        var ttr = tring.property("Contents").property("dot").property("Contents").addProperty("ADBE Vector Filter - Trim");
        var ttx = A.text(ui, "HALF_t", "0.5s", 30, Y.ink, TX, TYc + 11, { font: A.BOLD, just: "C", track: -20 });
        U.stag([tdisc, tring, ttx], tH, 0.04, U.inn, { dy: 0, s0: 60, d: 0.6 });
        U.mv(ttr.property("End"), tH + 0.3, 0.5, 100, 0, "easyEase");
        // "grabbing the attention": TikTok double-tap heart + the rail heart turns red
        var tg = r(519, -0.15), big = U.icon(tt.fc, "TAP_heart", "heart", 221, 420, 150, U.TT.red, { fill: true }); big.property("Rotation").setValue(-12); big.property("Opacity").setValue(0);
        U.mv(big.property("Opacity"), tg, 0.15, 0, 100, "easyEase"); U.mv(big.property("Scale"), tg, 0.35, [40, 40], [118, 118], "expoOut"); U.mv(big.property("Scale"), tg + 0.35, 0.3, [118, 118], [100, 100], "easyEase");
        U.mv(big.property("Opacity"), tg + 0.8, 0.4, 100, 0, "easyEase"); U.mv(big.property("Position"), tg + 0.8, 0.4, [221, 420], [221, 360], "expoIn");
        var cur2 = tt.posts[3], rh = U.icon(tt.fc, "P3_heartRed", "heart", 400, 3 * 932 + 530, 34, U.TT.red, { fill: true }); rh.parent = tt.strip; rh.property("Opacity").setValue(0);
        U.mv(rh.property("Opacity"), tg + 0.1, 0.2, 0, 100, "easyEase"); U.mv(rh.property("Scale"), tg + 0.1, 0.4, [60, 60], [100, 100], "expoOut");
        for (var cn = 0; cn < cur2.length; cn++) if (cur2[cn].name === "P3_heartN") A.setText(cur2[cn], tg + 0.2, "129K");
        // YouTube on the right: search results, hover preview plays, click, watch page, "matches the title"
        // BX far enough right that the wide phone shot never shows the browser
        var BX = 2250, BY = 270, BW = 1900, PY = BY + 72, urlT = browser(ui, BX, BY, BW, 1192, "youtube.com/results?search_query=how+to+get+more+clients");
        var player = ytPlayer("BODY_02_PLAYER", sp, 420.0, ["MORE", "CLIENTS"]);
        var rows = [
            { title: "How to Get More Clients\r(Without Posting Every Day)", meta: "2.9K views  •  5 days ago", ch: "Your Channel", desc: "The 3-step system I use with every service business...", dur: "14:06" },
            { src: 300.0, title: "Client Acquisition Explained\rin 10 Minutes", meta: "18K views  •  1 year ago", ch: "Founder Notes", chCol: A.hex("#7C3AED"), desc: "Everything I wish I knew before my first sale.", dur: "10:12", tt: ["CLIENTS", "EXPLAINED"] },
            { src: 610.0, title: "Why Nobody Buys Your Service", meta: "5.4K views  •  2 weeks ago", ch: "Agency Lab", chCol: A.hex("#0E7490"), desc: "It's not your price. It's this.", dur: "8:44", tt: ["NOBODY", "BUYS"] }
        ];
        var pg = ytResults("BODY_02_PAGE", D, "how to get more clients", rows, player.c);
        var PG = ui.layers.add(pg.c); PG.name = "PAGE"; PG.property("Position").setValue([BX + 950, PY + 560]);
        var P = pg.c, R0 = pg.rows[0], tb0 = r(522, -0.6);
        var cur = U.cursor(ui, "CURSOR", BX + 1500, PY + 900);
        var tho = r(526, -0.25), tc = r(528, -0.05), tm = tc + 0.05;
        U.mv(cur.property("Opacity"), tho - 0.8, 0.3, 0, 100, "easyEase"); U.mv(cur.property("Position"), tho - 0.8, 0.8, [BX + 1500, PY + 900], [BX + 400, PY + 330], "easyEase");
        // hover: the frozen thumbnail fades to the live preview + "Keep hovering to play" chip, then the click
        for (var f = 0; f < player.freeze.length; f++) U.mv(player.freeze[f].property("Opacity"), tho + 0.1, 0.45, 100, 0, "easyEase");
        var kh = A.rrect(P, "KEEP_bg", 230, 34, 6, Y.ink, 60 + 640 - 128, R0.y + 26, { opa: 0 }), kt = U.txt(P, "KEEP_t", "Keep hovering to play", 15, Y.white, 60 + 640 - 128, R0.y + 31, { font: A.MED, just: "C", track: 0 }); kt.property("Opacity").setValue(0);
        U.mv(kh.property("Opacity"), tho + 0.1, 0.3, 0, 85, "easyEase"); U.mv(kt.property("Opacity"), tho + 0.1, 0.3, 0, 100, "easyEase");
        U.click(ui, cur, null, [BX + 400, PY + 330], tc, { glide: 0.3 });
        U.out(kh, tm, { d: 0.3 }); U.out(kt, tm, { d: 0.3 });
        U.mv(R0.thumb.property("Scale"), tm, 1.0, [50, 50], [100, 100], "easyEase"); U.mv(R0.thumb.property("Position"), tm, 1.0, [380, R0.y + 180], [700, 470], "easyEase");
        var outs = R0.over.concat(R0.text); for (var o = 0; o < outs.length; o++) U.out(outs[o], tm + o * 0.02, { dy: -24, d: 0.5 });
        for (var rr = 1; rr < pg.rows.length; rr++) { var RL = [pg.rows[rr].thumb].concat(pg.rows[rr].over).concat(pg.rows[rr].text); for (var o2 = 0; o2 < RL.length; o2++) U.out(RL[o2], tm + rr * 0.06, { dy: 60, d: 0.6 }); }
        U.mv(player.shade.property("Opacity"), tm + 0.8, 0.5, 0, 60, "easyEase");
        for (var k = 0; k < player.ctrl.length; k++) U.mv(player.ctrl[k].property("Opacity"), tm + 0.85, 0.4, 0, 100, "easyEase");
        for (var k2 = 0; k2 < player.track.length; k2++) U.mv(player.track[k2].property("Opacity"), tm + 0.85, 0.4, 0, 35, "easyEase");
        A.anim(player.fill.property("Scale"), tm + 0.85, D - tm - 0.85, [100, 100], [200, 100], "lin");
        player.dot.property("Position").expression = "var f = thisComp.layer(\"PLAYED\"); [20 + 140 * f.transform.scale[0] / 100, 646];";
        player.chapter.property("Source Text").setValue("•  Intro  >");
        U.inn(player.chapter, tm + 1.0, { dy: 10, d: 0.6 });
        A.setText(urlT, tm, "youtube.com/watch?v=Qm81xVr3cTs");
        var W = [], tw = tm + 0.6, ttl2 = "How to Get More Clients (Without Posting Every Day)";
        var wt = U.txt(P, "W_title", ttl2, 34, Y.ink, 60, 880, { font: A.SEMI, track: -15 }); W.push(wt);
        W.push(A.circle(P, "W_av", 50, A.hex("#2d2d2d"), 85, 950)); W.push(U.txt(P, "W_ch", "Your Channel", 24, Y.ink, 124, 944, { font: A.SEMI, track: -10 })); W.push(U.txt(P, "W_subs", "3.2K subscribers", 18, Y.grey, 124, 970, { font: A.REG, track: 0 }));
        var sb = A.pill(P, "W_sub", "Subscribe", 22, 330, 950, { plain: true }); A.boxFill(sb.bg).setValue(Y.ink); W.push(sb.bg); W.push(sb.txt);
        var UP = [[300.0, "Client Acquisition Explained", "Founder Notes"], [610.0, "Why Nobody Buys Your Service", "Agency Lab"], [240.0, "Pricing Your Offer the Right Way", "Your Channel"], [700.0, "The Referral Machine", "Agency Lab"], [400.0, "Why Your Calls Don't Close", "Your Channel"]];
        for (var u = 0; u < UP.length; u++) { var uy = 110 + u * 150; W.push(U.still(P, "UP_" + u, UP[u][0], 1380, uy, 230, 130, 10)); W.push(U.txt(P, "UP_" + u + "_t", UP[u][1], 19, Y.ink, 1626, uy + 30, { font: A.SEMI, track: -10 })); W.push(U.txt(P, "UP_" + u + "_c", UP[u][2], 16, Y.grey, 1626, uy + 60, { font: A.REG, track: 0 })); }
        for (var w = 0; w < W.length; w++) U.inn(W[w], tw + Math.min(w, 12) * 0.035, { dy: 26, d: 0.8 });
        // "confirming that they made the right choice": the search query is struck through the title, a lemon "Matches what you searched" check
        var tcf = r(538, -0.25), mw = A.measure(P, "How to Get More Clients", 34, A.SEMI, -15);
        var ul = A.rrect(P, "MATCH_ul", mw, 6, 3, C.lemon, 60, 900, { anchor: "L" }); ul.property("Scale").setValue([0, 100]); U.mv(ul.property("Scale"), tcf, 0.7, [0, 100], [100, 100], "fastSettle");
        var mp = A.pill(P, "MATCH", "Matches what you searched", 22, 60 + A.measure(P, ttl2, 34, A.SEMI, -15) + 60, 868, { plain: true }); A.boxFill(mp.bg).setValue(C.lemon); var mt = mp.txt.property("Source Text").value; mt.fillColor = C.ink; mp.txt.property("Source Text").setValue(mt);
        var mx = mp.bg.property("Position").value[0];
        var mc = U.icon(P, "MATCH_ck", "check", mx - 22, 868, 26, Y.ink, { sw: 3 });
        U.stag([mc, mp.bg, mp.txt], tcf + 0.15, 0.05, U.inn, { dy: 14, d: 0.6 });
        var ql = A.rrect(P, "Q_ul", A.measure(P, "how to get more clients", 22, A.REG, 0), 4, 2, C.lemonDeep, 586, 64, { anchor: "L" }); ql.property("Scale").setValue([0, 100]); U.mv(ql.property("Scale"), tcf + 0.1, 0.6, [0, 100], [100, 100], "fastSettle");
        cur.moveToBeginning();
        // camera: wide on the phones -> half-second ring -> TikTok heart -> whip to YouTube -> the hovered result -> watch page -> the match
        var cam = U.rig(c, ui, "CANVAS");
        // user 2026-10-21: fewer, calmer moves (no whip): slow push on the phones, ring, heart, one long slide to YouTube, the hovered result, the match
        cam.set(855, 860, 0.9);
        cam.focus(0.2, 2.4, 855, 830, 0.97);
        cam.focus(r(510, -1.2), 1.4, PX1 + 160, 720, 1.04);
        cam.focus(r(517, -0.9), 1.4, PX1, 780, 1.1);
        cam.focus(tb0 - 0.3, 2.0, BX + 760, PY + 440, 1.0);   // one slide that lands on the results before the hover / click
        cam.focus(tcf - 1.5, 1.5, BX + 700, PY + 720, 1.1);
        var CQ = [[0.1, "pop", "phones in"], [r(491, -0.15), "pop", "instagram reels"], [r(493, -0.15), "pop", "tiktok"], [r(499, -0.3), "mini", "swipe"], [r(504, -0.2), "mini", "swipe 2"], [r(506, -0.1), "mini", "swipe 3"], [tH, "count", "half second ring"],
            [tg, "click2", "double-tap heart"], [tb0, "whoosh", "whip to youtube"], [tho, "pop", "hover preview"], [tc, "click", "click"], [tm + 0.05, "mini", "thumbnail morphs"], [tcf, "click2", "matches what you searched"]];
        for (var cq = 0; cq < CQ.length; cq++) U.cue(sp.t0 + CQ[cq][0], CQ[cq][1], "02 " + CQ[cq][2]);
        done(sp);
    });

    A.save();
    return OUT.join(" | ") + (A.LOG.length ? " | LOG " + A.LOG.slice(0, 10).join("; ") : "");
})();
