// build_premium2.jsx -- premium real-UI rebuilds of BODY_03..BODY_17 (same comp names + lengths -> Dynamic Link updates in place).
// Each scene logs its SFX cues (U.cue, edit seconds) -> data/premium_sfx.json (written by run_premium2.jsx) -> py/sfx_premium.py.
// Optional global PREMIUM_ONLY = ["BODY_03_5P", ...].
$.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/ui.jsx"));
(function () {
    var A = PL, C = PL.C, U = UI, Y = UI.YT, OUT = [];
    var ONLY = (typeof PREMIUM_ONLY !== "undefined" && PREMIUM_ONLY) ? PREMIUM_ONLY : null;
    function want(n) { if (!ONLY) return true; for (var i = 0; i < ONLY.length; i++) if (ONLY[i] === n) return true; return false; }
    function safe(n, fn) { try { fn(); OUT.push(n + " ok"); } catch (e) { var m = "?", ln = "?", fl = "?"; try { m = e.message; } catch (e1) {} try { ln = e.line; } catch (e2) {} try { fl = String(e.fileName).split("/").pop(); } catch (e3) {} OUT.push(n + " ERR " + m + " line " + ln + " in " + fl); } }
    var J = A.rd(A.ROOT + "_pipeline/data/body_scenes.json"), S = {};
    for (var q = 0; q < J.length; q++) S[J[q][0]] = { id: J[q][0], t0: J[q][1], t1: J[q][2], dur: J[q][2] - J[q][1], ov: !!J[q][3] };
    function scene(id) {
        var sp = S[id], c = A.comp(id + "_IN", A.W, A.H, sp.dur, sp.ov ? C.black : C.bg, "BODY_PARTS"); if (!sp.ov) A.stage(c);
        sp.c = c; sp.r = function (wid, off) { return Math.min(sp.dur - 0.2, Math.max(0.02, A.ws(wid) - sp.t0 + (off || 0))); };
        sp.cue = function (t, kind, why) { U.cue(sp.t0 + t, kind, id.substr(5, 2) + " " + why); };
        return sp;
    }
    function done(sp) {
        var w = A.wrap(sp.id, sp.c, "BODY"), L = w.layer(1);
        // client 2026-10-22: host zoomed + dragged right in Premiere (V1 118 % at x 0.546), overlay cards live LEFT and bigger (scaled sp.big around the left edge)
        if (sp.ov) { var bg = sp.big || 1.3; L.property("Anchor Point").setValue([60, 540]); L.property("Position").setValue([120, 1080]); L.property("Scale").setValue([200 * bg, 200 * bg]); }
        if (sp.ov) { L.property("Position").expression = "value + [0, 6 * Math.sin(time * 1.3)]"; U.mv(L.property("Opacity"), sp.dur - 0.45, 0.4, 100, 0, "easyEase"); }
    }
    var XB = A.pickFont(["Inter-ExtraBold", "Inter18pt-ExtraBold", A.BOLD]);   // real Inter first (installed 2026-10-21)
    function ink(l, col) { var st = l.property("Source Text"), d = st.value; d.fillColor = col || C.ink; st.setValue(d); }
    function lemonPill(c, name, str, size, x, cy) { var p = A.pill(c, name, str, size, x, cy, { plain: true }); A.boxFill(p.bg).setValue(C.lemon); ink(p.txt); return p; }
    // client 2026-10-23: his real course thumbnail (drop it in template/assets/course_thumb.png|jpg); until then a still of him
    var CT = null; (function () { var e = ["png", "jpg", "jpeg"]; for (var i = 0; i < e.length; i++) { var f = new File(A.ROOT + "assets/course_thumb." + e[i]); if (f.exists) { CT = f; return; } } })();
    var CTITLE = "Full YouTube Course for Coaches & Agencies (3 Hours)";
    function courseThumb(c, name, x, y, w, h, rr) {
        if (!CT) return U.still(c, name, 470.0, x, y, w, h, rr);
        var it = null; for (var i = 1; i <= app.project.numItems; i++) { var p = app.project.item(i); if (p instanceof FootageItem && p.file && p.file.fsName === CT.fsName) it = p; }
        if (!it) { it = app.project.importFile(new ImportOptions(CT)); it.parentFolder = A.folder("BODY_PARTS"); }
        var L = c.layers.add(it); L.name = name; var sc = Math.max(w / it.width, h / it.height) * 100; L.property("Scale").setValue([sc, sc]); L.property("Position").setValue([x + w / 2, y + h / 2]);
        var fw = w / (sc / 100), fh = h / (sc / 100); U.rmask(L, it.width / 2 - fw / 2, it.height / 2 - fh / 2, fw, fh, rr / (sc / 100));
        return L;
    }
    function pillIn(p, t, o) { U.inn(p.bg, t, o); U.inn(p.txt, t, o); }
    function fadeTo(L, t, v, d) { for (var i = 0; i < L.length; i++) U.to(L[i].property("Opacity"), t, d || 0.5, v, "easyEase"); }
    // YouTube header row inside a window content rect
    function ytHead(c, n, X, Yy, W, studio) {
        var L = U.ytLogo(c, n + "_logo", X + 30, Yy + 34, 26, studio ? "Studio" : "YouTube");
        L.push(U.box(c, n + "_search", X + W / 2 - 330, Yy + 12, 660, 44, 22, Y.white, { stroke: Y.search, sw: 2 }));
        L.push(U.icon(c, n + "_searchI", "search", X + W / 2 + 296, Yy + 34, 22, Y.ink));
        L.push(U.icon(c, n + "_bell", "bell", X + W - 100, Yy + 34, 24, Y.ink)); L.push(A.circle(c, n + "_me", 36, A.hex("#7B5CD6"), X + W - 44, Yy + 34));
        return L;
    }
    // player comp (1280x720): the host re-cut from edit time T0s[k] (k = chapter), switched at sw[k]; YouTube controls with chapter gaps
    function player(name, D, T0s, sw, o) {
        o = o || {}; var pc = A.comp(name, 1280, 720, D, Y.ink, "BODY_PARTS"); pc.layers.addSolid(Y.ink, "BLACK", 1280, 720, 1, D);
        for (var k = 0; k < T0s.length; k++) {
            var hc = A.hostComp(name + "_H" + k, T0s[k], D, 1280, 720, 100 / 3, 640, 360), L = pc.layers.add(hc); L.name = "LIVE_" + k; try { L.audioEnabled = false; } catch (e) {}
            L.startTime = k ? A.snap(sw[k]) : 0;   // each cut plays from its own T0 when it appears
            if (k < T0s.length - 1) L.outPoint = A.snap(sw[k + 1]);
        }
        var gr = pc.layers.addSolid(C.black, "SHADE", 1280, 200, 1, D); gr.property("Position").setValue([640, 620]);
        var gm = gr.Masks.addProperty("ADBE Mask Atom"), gs = new Shape(); gs.vertices = [[0, 90], [1280, 90], [1280, 260], [0, 260]]; gs.closed = true; gm.property("ADBE Mask Shape").setValue(gs); gm.property("ADBE Mask Feather").setValue([0, 120]); gr.property("Opacity").setValue(55);
        var seg = o.segs || [[20, 1260]], TR = [];
        for (var s = 0; s < seg.length; s++) TR.push(A.rrect(pc, "TRACK_" + s, seg[s][1] - seg[s][0], 6, 3, C.white, seg[s][0], 646, { anchor: "L", opa: 35 }));
        var fill = A.rrect(pc, "PLAYED", 100, 6, 3, Y.red, 20, 646, { anchor: "L" }), dot = A.circle(pc, "SCRUB", 18, Y.red, 120, 646);
        fill.property("Scale").setValue([o.p0 || 10, 100]);
        dot.property("Position").expression = "var f = thisComp.layer(\"PLAYED\"); [20 + f.transform.scale[0], 646];";
        U.icon(pc, "I_pause", "pause", 44, 690, 26, C.white); U.icon(pc, "I_next", "next", 100, 690, 26, C.white); U.icon(pc, "I_vol", "volume", 158, 690, 26, C.white);
        var tc = U.txt(pc, "TIME", o.time || "0:00 / 8:15", 20, C.white, 200, 697, { font: A.MED, track: 0 });
        var ch = U.txt(pc, "CHAPTER", o.chapter || "", 20, C.white, 340, 697, { font: A.MED, track: 0 });
        return { c: pc, fill: fill, dot: dot, time: tc, chapter: ch, track: TR, shade: gr };
    }

    // ================================================================ 01B DELIVER (user 2026-10-21: 77.88-85.32 he looks away, needs a graphic): YouTube watch page -
    // the title = the promise, the hook (first chapter) delivers it right away, the rest of the video over-delivers
    if (want("BODY_01B_DELIVER")) safe("BODY_01B_DELIVER", function () {
        var sp = scene("BODY_01B_DELIVER"), c = sp.c, r = sp.r, D = sp.dur;
        var ui = A.comp("BODY_01B_UI", 2600, 1500, D, C.bg, "BODY_PARTS");
        var Wn = U.win(ui, "WIN", 100, 80, 2400, 1340, { title: "youtube.com/watch?v=k3x9TqPl2a0" }), X = Wn.x, Yy = Wn.y; ytHead(ui, "YH", X, Yy, Wn.w);
        var PW = 1500, PH = 844, PX = X + 40, PY = Yy + 90, s = PW / 1280;
        var pl = player("BODY_01B_PLAYER", D, [sp.t0], [0], { segs: [[20, 190], [196, 1260]], time: "0:09 / 12:48", chapter: "•  Hook  >", p0: 120 });
        var PL_ = ui.layers.add(pl.c); PL_.name = "PLAYER"; PL_.property("Scale").setValue([s * 100, s * 100]); PL_.property("Position").setValue([PX + PW / 2, PY + PH / 2]); U.rmask(PL_, 0, 0, 1280, 720, 12); PL_.collapseTransformation = true;
        function px(x) { return PX + x * s; } function py(y) { return PY + y * s; }
        var TT = "How to Get Your First 10 Clients Without Paid Ads", tl = U.txt(ui, "W_title", TT, 34, Y.ink, PX, PY + PH + 54, { font: A.SEMI, track: -15 });
        U.inn(tl, 0.1, { dy: 14 });
        // the three parts, lit on the words: title highlight, hook segment, rest of the bar
        var t1 = r(453, -0.2), t2 = r(460, -0.2), t3 = r(471, -0.2);
        var th = A.rrect(ui, "HL_title", A.measure(ui, TT, 34, A.SEMI, -15) + 18, 50, 8, C.lemon, PX - 9, PY + PH + 42, { anchor: "L" }); th.moveAfter(tl); th.property("Scale").setValue([0, 100]);
        U.mv(th.property("Scale"), t1, 1.0, [0, 100], [100, 100], "fastSettle");
        var hk = A.rrect(ui, "HL_hook", (190 - 20) * s, 12, 6, C.lemon, px(20), py(646), { anchor: "L" }); hk.property("Scale").setValue([0, 100]); U.mv(hk.property("Scale"), t2, 0.9, [0, 100], [100, 100], "fastSettle");
        var rs = A.rrect(ui, "HL_rest", (1260 - 196) * s, 12, 6, C.lemon, px(196), py(646), { anchor: "L" }); rs.property("Scale").setValue([0, 100]); U.mv(rs.property("Scale"), t3, 1.6, [0, 100], [100, 100], "fastSettle");
        // right: the three jobs, one row per spoken part
        var CXp = PX + PW + 40, CW = Wn.w - PW - 120, pn = U.box(ui, "PANEL", CXp, PY, CW, PH, 16, Y.white, { stroke: C.edge, sw: 2 });
        var ph = U.txt(ui, "PANEL_h", "How the promise works", 26, Y.ink, CXp + 30, PY + 56, { font: A.BOLD, track: -15 }); U.stag([pn, ph], 0.15, 0.06, U.inn, { dx: 30, dy: 0 });
        var ROWS = [["Title", "Creates the promise", t1], ["Hook", "Delivers it right away", t2], ["Rest of the video", "Over-delivers on it", t3]];
        for (var k = 0; k < 3; k++) {
            var ry = PY + 140 + k * 200, tk = ROWS[k][2], nb = A.circle(ui, "R" + k + "_n", 56, C.lemon, CXp + 58, ry + 20), nt = U.txt(ui, "R" + k + "_nt", String(k + 1), 26, Y.ink, CXp + 58, ry + 30, { font: A.BOLD, just: "C", track: 0 });
            var lb = U.txt(ui, "R" + k + "_l", ROWS[k][0], 30, Y.ink, CXp + 104, ry + 14, { font: A.SEMI, track: -15 }), sb = U.txt(ui, "R" + k + "_s", ROWS[k][1], 22, Y.grey, CXp + 104, ry + 48, { font: A.REG, track: 0 });
            U.stag([nb, nt, lb, sb], tk, 0.05, U.inn, { dy: 18 }); sp.cue(tk, k ? "click" : "pop", ROWS[k][0]);
        }
        var cam = U.rig(c, ui, "CANVAS");
        cam.set(PX + PW / 2 + 380, PY + PH / 2 + 40, 0.8);
        cam.focus(t2 - 0.6, 1.6, PX + PW / 2 + 420, PY + PH / 2 + 90, 0.86);
        done(sp);
    });

    // ================================================================ 03 5P (Google Docs): hook options listed -> greyed -> "The 5P framework" rows on the words -> example title becomes the doc title
    if (want("BODY_03_5P")) safe("BODY_03_5P", function () {
        var sp = scene("BODY_03_5P"), c = sp.c, r = sp.r, D = sp.dur;
        var ui = A.comp("BODY_03_UI", 2700, 1500, D, C.bg, "BODY_PARTS");
        var dc = U.docs(ui, "DOC", 100, 80, 2100, 1340, "Untitled document"), X = dc.px, Yp = dc.py;
        var h1 = U.txt(ui, "H_hook", "Hook", 40, Y.ink, X, Yp + 10, { font: A.BOLD, track: -20 }), lab = U.txt(ui, "H_opts", "Hook options", 22, Y.grey, X, Yp + 70, { font: A.REG, track: 0 });
        U.inn(h1, 0.3, { dy: 16 }); U.inn(lab, 0.45, { dy: 16 });
        var types = [["Question hook", 579], ["Contrarian hook", 581], ["Info gap", 583], ["First-person POV", 585]], TL = [];
        for (var i = 0; i < types.length; i++) {
            var y = Yp + 120 + i * 46, t = r(types[i][1], -0.15), dt = A.circle(ui, "T_dot" + i, 8, Y.ink, X + 10, y - 7), tx = U.txt(ui, "T_" + i, types[i][0], 24, Y.ink, X + 30, y, { font: A.REG, track: 0 });
            U.inn(dt, t, { dy: 12 }); U.inn(tx, t, { dy: 12 }); TL.push(dt); TL.push(tx); sp.cue(t, "pop", "hook type " + i);
        }
        var tS = r(593, -0.2); fadeTo(TL.concat([lab]), tS, 30, 0.6); sp.cue(tS, "mini", "options grey out");
        var t5 = r(614, -0.35), Y5 = Yp + 340;
        var h2 = U.txt(ui, "H_5p", "The 5P framework", 34, Y.ink, X, Y5, { font: A.SEMI, track: -20 }); U.inn(h2, t5, { dy: 16 }); sp.cue(t5, "pop", "5P heading");
        var hu = A.rrect(ui, "H_5pU", A.measure(ui, "The 5P framework", 34, A.SEMI, -20), 8, 4, C.lemon, X, Y5 + 12, { anchor: "L" }); hu.property("Scale").setValue([0, 100]); U.mv(hu.property("Scale"), t5 + 0.2, 0.8, [0, 100], [100, 100], "fastSettle");
        var P5 = [["Proof", "Something you've actually done", 626], ["Promise", "What they're going to get", 627], ["Plant", "Meet them where they're at", 628], ["Pivot", "The turning point", 629], ["Plan", "What's coming, step by step", 631]];
        for (var k = 0; k < 5; k++) {
            var yy = Y5 + 70 + k * 64, tk = r(P5[k][2], -0.12);
            var bx = A.rrect(ui, "P_" + k + "_b", 44, 44, 10, C.lemon, X + 22, yy - 9), bp = U.txt(ui, "P_" + k + "_bt", "P", 24, Y.ink, X + 22, yy, { font: A.BOLD, just: "C", track: 0 });
            var nm = U.txt(ui, "P_" + k + "_n", P5[k][0], 28, Y.ink, X + 64, yy + 1, { font: A.SEMI, track: -15 }), ds = U.txt(ui, "P_" + k + "_d", P5[k][1], 22, Y.grey, X + 230, yy + 1, { font: A.REG, track: 0 });
            U.inn(bx, tk, { dy: 0, s0: 40, d: 0.5, ease: "expoOut" }); U.inn(bp, tk + 0.04, { dy: 10 }); U.inn(nm, tk + 0.06, { dy: 12 }); U.inn(ds, tk + 0.2, { dy: 12 });
            sp.cue(tk, "click", "P " + P5[k][0]);
        }
        // Docs comment in the margin with the example title, then it becomes the document title
        var te = r(633, -0.2), CX0 = dc.px + dc.pw + 150, CY0 = Y5 - 40, cmt = [];
        cmt.push(U.box(ui, "CMT", CX0, CY0, 440, 210, 14, Y.white, { stroke: C.edge, sw: 2 }));
        cmt.push(A.circle(ui, "CMT_av", 34, A.hex("#7B5CD6"), CX0 + 34, CY0 + 36)); cmt.push(U.txt(ui, "CMT_n", "Business growth coach", 17, Y.ink, CX0 + 62, CY0 + 34, { font: A.SEMI, track: 0 }));
        cmt.push(U.txt(ui, "CMT_t", "Just now", 14, Y.grey, CX0 + 62, CY0 + 54, { font: A.REG, track: 0 }));
        cmt.push(U.txt(ui, "CMT_x", "Example title:\r\"How to 3X Service Business\rRevenue Without Hiring\"", 20, Y.ink, CX0 + 24, CY0 + 100, { font: A.REG, track: 0, leading: 28 }));
        for (var m = 0; m < cmt.length; m++) U.inn(cmt[m], te + m * 0.04, { dx: 30, dy: 0, d: 0.7 });
        var cl = A.line(ui, "CMT_link", [[dc.px + dc.pw + 10, CY0 + 60], [CX0, CY0 + 60]], A.hex("#FBBC04"), 3, te + 0.1, 0.5); sp.cue(te, "pop", "comment");
        var tt = r(647, -0.2); A.setText(dc.title, tt, "How to 3X Service Business Revenue Without Hiring");
        var ttl = A.rrect(ui, "TITLE_hl", A.measure(ui, "How to 3X Service Business Revenue Without Hiring", 20, A.REG, 0) + 12, 32, 6, C.lemon, 100 + 66 - 6, 80 + 52 + 34 - 7, { anchor: "L", opa: 0 }); ttl.moveAfter(dc.title);
        U.mv(ttl.property("Opacity"), tt, 0.4, 0, 100, "easyEase"); sp.cue(tt, "click2", "doc title = video title");
        var cam = U.rig(c, ui, "CANVAS");
        cam.set(1150, 760, 0.62);
        cam.focus(0.1, 1.2, X + 380, Yp + 160, 1.05, "easyEase");
        cam.focus(t5 - 0.4, 1.1, X + 420, Y5 + 170, 1.05, "easyEase");
        cam.focus(te - 0.3, 1.0, X + 700, Y5 + 120, 0.88, "easyEase");
        cam.focus(tt - 0.6, 1.0, 560, 220, 1.3, "easyEase");
        done(sp);
    });

    // ================================================================ 05 THIS VIDEO (YouTube watch page replaying this video's hook + Chapters panel = the five Ps)
    if (want("BODY_05_THIS_VIDEO")) safe("BODY_05_THIS_VIDEO", function () {
        var sp = scene("BODY_05_THIS_VIDEO"), c = sp.c, r = sp.r, D = sp.dur;
        var ui = A.comp("BODY_05_UI", 2700, 1450, D, C.bg, "BODY_PARTS");
        var Wn = U.win(ui, "WIN", 100, 80, 2500, 1290, { title: "youtube.com/watch?v=Tmpl300Scripts" }), X = Wn.x, Yy = Wn.y;
        ytHead(ui, "YH", X, Yy, Wn.w);
        var CH = [["Proof", "300+ scripts since 2021", 0.0, 888], ["Promise", "The template", 7.48, 894], ["Plant", "Sounding like a robot, or rambling", 15.48, 898], ["Pivot", "You don't need to be a great writer", 32.4, 909], ["Plan", "Hooks, bodies and outros", 38.92, 926]];
        var ON = []; for (var i = 0; i < 5; i++) ON.push(r(CH[i][3], -0.15));
        var T0s = [0.0], swt = [0]; for (var k = 0; k < 5; k++) { T0s.push(CH[k][2]); swt.push(ON[k]); }
        var pl = player("BODY_05_PLAYER", D, T0s, swt, { segs: [[20, 120], [126, 250], [256, 440], [446, 560], [566, 660], [666, 1260]], time: "0:00 / 8:15" });
        var PX = X + 40, PY = Yy + 90, PW = 1600, PH = 900;
        var PL_ = ui.layers.add(pl.c); PL_.name = "PLAYER"; PL_.property("Scale").setValue([125, 125]); PL_.property("Position").setValue([PX + PW / 2, PY + PH / 2]); U.rmask(PL_, 0, 0, 1280, 720, 14); PL_.collapseTransformation = true;
        var segx = [20, 126, 256, 446, 566];
        for (var k2 = 0; k2 < 5; k2++) { A.hold(pl.fill.property("Scale"), ON[k2], [segx[k2] - 20 + 30, 100]); A.setText(pl.time, ON[k2], "0:" + (CH[k2][2] < 10 ? "0" : "") + Math.floor(CH[k2][2]) + " / 8:15"); A.setText(pl.chapter, ON[k2], "\u2022  " + CH[k2][0] + "  >"); }
        var ttl = U.txt(ui, "W_title", "I've Written 300+ Business Channel Scripts - Here's the Perfect Template", 30, Y.ink, PX, PY + PH + 50, { font: A.SEMI, track: -15 });
        U.inn(ttl, 0.4, { dy: 14 });
        // chapters panel
        var CXp = PX + PW + 40, CW = Wn.w - PW - 120, CYp = PY, rows = [];
        var pnl = U.box(ui, "CH_panel", CXp, CYp, CW, 900, 16, Y.white, { stroke: C.edge, sw: 2 });
        var ph = U.txt(ui, "CH_head", "Chapters", 26, Y.ink, CXp + 28, CYp + 50, { font: A.BOLD, track: -15 }), pc = U.txt(ui, "CH_count", "5 chapters", 16, Y.grey, CXp + 28, CYp + 76, { font: A.REG, track: 0 });
        U.stag([pnl, ph, pc], 0.3, 0.05, U.inn, { dx: 30, dy: 0, d: 0.8 });
        for (var j = 0; j < 5; j++) {
            var ry = CYp + 110 + j * 154, hv = U.box(ui, "CH_" + j + "_hv", CXp + 10, ry - 6, CW - 20, 146, 12, Y.chip, { opa: 0 }), bar = A.rrect(ui, "CH_" + j + "_bar", 6, 120, 3, C.lemon, CXp + 18, ry + 67, { opa: 0 });
            var th = U.still(ui, "CH_" + j + "_th", [380.0, 30.0, 120.0, 260.0, 470.0][j], CXp + 36, ry + 7, 200, 113, 8);
            var nm = U.txt(ui, "CH_" + j + "_n", CH[j][0], 24, Y.ink, CXp + 256, ry + 38, { font: A.SEMI, track: -15 }), ds = U.txt(ui, "CH_" + j + "_d", CH[j][1], 17, Y.grey, CXp + 256, ry + 66, { font: A.REG, track: 0 });
            var tm = U.box(ui, "CH_" + j + "_tm", CXp + 256, ry + 82, 60, 28, 6, A.hex("#DEF1FF")), tt = U.txt(ui, "CH_" + j + "_tmT", "0:" + (CH[j][2] < 10 ? "0" : "") + Math.floor(CH[j][2]), 15, Y.blue, CXp + 286, ry + 102, { font: A.SEMI, just: "C", track: 0 });
            var L = [th, nm, ds, tm, tt]; for (var q2 = 0; q2 < L.length; q2++) U.inn(L[q2], 0.5 + j * 0.08 + q2 * 0.02, { dy: 20, d: 0.7 });
            U.mv(hv.property("Opacity"), ON[j], 0.3, 0, 100, "easyEase"); U.mv(bar.property("Opacity"), ON[j], 0.3, 0, 100, "easyEase");
            if (j < 4) { U.mv(hv.property("Opacity"), ON[j + 1], 0.3, 100, 0, "easyEase"); U.mv(bar.property("Opacity"), ON[j + 1], 0.3, 100, 0, "easyEase"); }
            rows.push({ y: ry, L: L }); sp.cue(ON[j], "click", "chapter " + CH[j][0]);
        }
        // "you don't need all five": Promise row greys out, "Aim for 4 of 5" lands
        var t4 = r(945, -0.2); fadeTo(rows[1].L, t4, 35, 0.6); sp.cue(t4, "mini", "one chapter greyed");
        var ta = r(980, -0.3), ap = lemonPill(ui, "AIM", "Aim for 4 of 5", 26, CXp + 10, CYp + 950); pillIn(ap, ta, { dy: 14 }); sp.cue(ta, "click2", "aim for 4 of 5");   // under the panel, clear of the rows
        var cam = U.rig(c, ui, "CANVAS");
        cam.set(1350, 740, 0.66);
        cam.focus(0.1, 1.2, PX + PW / 2 + 200, PY + PH / 2 + 60, 0.88, "easyEase");
        cam.focus(ON[0] - 0.5, 1.0, CXp + CW / 2 - 120, CYp + 300, 1.15, "easyEase");
        cam.focus(ON[3] - 0.5, 1.2, CXp + CW / 2 - 120, CYp + 620, 1.15, "easyEase");
        cam.focus(t4 - 0.4, 1.0, CXp - 200, CYp + 470, 0.82, "easyEase");
        cam.focus(ta - 0.4, 0.9, CXp + CW / 2, CYp + 700, 1.15, "easyEase");
        done(sp);
    });

    // ================================================================ 06 RETENTION (YouTube Studio analytics page: Intro moment vs body dips)
    if (want("BODY_06_RETENTION")) safe("BODY_06_RETENTION", function () {
        var sp = scene("BODY_06_RETENTION"), c = sp.c, r = sp.r, D = sp.dur;
        var ui = A.comp("BODY_06_UI", 2500, 1450, D, C.bg, "BODY_PARTS");
        var Wn = U.win(ui, "WIN", 100, 80, 2300, 1290, { title: "studio.youtube.com" }), X = Wn.x, Yy = Wn.y;
        ytHead(ui, "YH", X, Yy, Wn.w, true);
        var SBW = 280; U.box(ui, "SIDE", X + 1, Yy + 70, SBW, Wn.h - 71, 0, Y.white);
        A.line(ui, "SIDE_div", [[X + SBW, Yy + 70], [X + SBW, Yy + Wn.h]], Y.line, 2);
        A.circle(ui, "SIDE_av", 110, A.hex("#2d2d2d"), X + SBW / 2, Yy + 170); U.txt(ui, "SIDE_yc", "Your channel", 17, Y.ink, X + SBW / 2, Yy + 260, { font: A.SEMI, just: "C", track: 0 }); U.txt(ui, "SIDE_ycn", "Your Channel", 15, Y.grey, X + SBW / 2, Yy + 284, { font: A.REG, just: "C", track: 0 });
        var nav = ["Dashboard", "Content", "Analytics", "Comments", "Subtitles", "Earn"];
        for (var i = 0; i < nav.length; i++) { var ny = Yy + 340 + i * 56; if (i === 2) { U.box(ui, "NAV_sel", X + 1, ny - 28, SBW - 1, 52, 0, Y.chip); A.rrect(ui, "NAV_selBar", 4, 52, 0, Y.red, X + 3, ny - 2); }
            A.rrect(ui, "NAV_i" + i, 22, 22, 5, null, X + 40, ny - 2, { stroke: i === 2 ? Y.red : Y.grey, sw: 2 }); U.txt(ui, "NAV_" + i, nav[i], 18, i === 2 ? Y.red : Y.ink, X + 72, ny + 5, { font: i === 2 ? A.SEMI : A.REG, track: 0 }); }
        var MX = X + SBW + 60, MY = Yy + 110, MW = Wn.w - SBW - 120;
        U.txt(ui, "M_title", "Video analytics", 34, Y.ink, MX, MY + 30, { font: A.BOLD, track: -20 });
        var tabs = ["Overview", "Reach", "Engagement", "Audience"], tx = MX;
        for (var t = 0; t < 4; t++) { var tl = U.txt(ui, "TAB_" + t, tabs[t], 18, t === 2 ? Y.ink : Y.grey, tx, MY + 96, { font: A.SEMI, track: 0 }); var tw = A.measure(ui, tabs[t], 18, A.SEMI, 0); if (t === 2) A.rrect(ui, "TAB_u", tw, 3, 1, Y.ink, tx, MY + 112, { anchor: "L" }); tx += tw + 48; }
        A.line(ui, "TAB_div", [[MX, MY + 114], [MX + MW, MY + 114]], Y.line, 2);
        var CX0 = MX, CY0 = MY + 150, CWd = MW, CHt = 880, card = [];
        card.push(U.box(ui, "CARD", CX0, CY0, CWd, CHt, 14, Y.white, { stroke: C.edge, sw: 2 }));
        card.push(U.txt(ui, "CARD_t", "Key moments for audience retention", 24, Y.ink, CX0 + 36, CY0 + 54, { font: A.SEMI, track: -10 }));
        var segs = ["Intro", "Top moments", "Spikes", "Dips"], SG = [], sx = CX0 + 36;
        for (var s = 0; s < 4; s++) { var w = A.measure(ui, segs[s], 17, A.SEMI, 0) + 40, b = U.box(ui, "SEG_" + s, sx, CY0 + 82, w, 40, 20, Y.chip), bt = U.txt(ui, "SEG_" + s + "_t", segs[s], 17, Y.ink, sx + w / 2, CY0 + 108, { font: A.SEMI, just: "C", track: 0 }); SG.push([b, bt, sx, w]); card.push(b); card.push(bt); sx += w + 12; }
        for (var cc = 0; cc < card.length; cc++) U.inn(card[cc], 0.25 + Math.min(cc, 8) * 0.04, { dy: 24, d: 0.8 });
        var GX0 = CX0 + 110, GX1 = CX0 + CWd - 60, GY0 = CY0 + 200, GY1 = CY0 + CHt - 110;
        for (var g = 0; g < 5; g++) { var gy = GY0 + (GY1 - GY0) * g / 4; A.line(ui, "GRID" + g, [[GX0, gy], [GX1, gy]], Y.line, 2, null, null, { dash: 4, gap: 6 }); U.txt(ui, "GY" + g, (100 - g * 25) + "%", 16, Y.grey, GX0 - 18, gy + 6, { font: A.REG, just: "R", track: 0 }); }
        var xl = ["0:00", "0:30", "2:00", "4:00", "6:00", "8:15"], xf = [0, 0.06, 0.24, 0.48, 0.73, 1];
        for (var x = 0; x < 6; x++) U.txt(ui, "GX" + x, xl[x], 16, Y.grey, GX0 + (GX1 - GX0) * xf[x], GY1 + 34, { font: A.REG, just: x === 5 ? "R" : (x ? "C" : "L"), track: 0 });
        var gw = GX1 - GX0, gh = GY1 - GY0, PTS = [[0, 0.02], [0.03, 0.08], [0.06, 0.16], [0.12, 0.3], [0.2, 0.42], [0.3, 0.55], [0.45, 0.6], [0.5, 0.66], [0.62, 0.7], [0.8, 0.74], [1, 0.78]], LP = [];
        for (var p = 0; p < PTS.length; p++) LP.push([GX0 + gw * PTS[p][0], GY0 + gh * PTS[p][1]]);
        var tI = r(1031, -0.2), tB = r(1041, -0.3), tL = r(1046, -0.2);
        var band = U.box(ui, "INTRO_band", GX0, GY0 - 8, gw * 0.06, gh + 8, 6, C.lemon, { opa: 0 });
        var ln = A.line(ui, "LINE", LP, Y.blue, 6), te = ln.trim.property("End"); te.setValue(0);
        U.mv(te, 0.6, 1.2, 0, 8, "fastSettle"); U.mv(te, tB, 2.2, 8, 100, "slowBuild");
        // Intro moment (the hook)
        var segOn = function (k, t, off) { var bb = SG[k][0], fc = A.boxFill(bb); fc.setValueAtTime(A.snap(t), Y.chip); U.mv(fc, t, 0.3, Y.chip, Y.ink, "easyEase"); var st = SG[k][1].property("Source Text"); var dd = st.value; st.setValueAtTime(A.snap(t), dd); dd.fillColor = Y.white; st.setValueAtTime(A.snap(t + 0.15), dd); if (off) { U.mv(fc, off, 0.3, Y.ink, Y.chip, "easyEase"); var d2 = st.valueAtTime(off - 0.01, false); d2.fillColor = Y.ink; st.setValueAtTime(A.snap(off + 0.15), d2); } };
        segOn(0, tI, tB); U.mv(band.property("Opacity"), tI, 0.5, 0, 45, "easyEase"); sp.cue(tI, "click", "Intro moment");
        var ip = A.pill(ui, "INTRO_tag", "Intro: 92% still watching", 20, GX0 + 20, GY0 + 40, { plain: true }); A.boxFill(ip.bg).setValue(C.lemon); ink(ip.txt); pillIn(ip, tI + 0.15, { dy: 12 });
        // body: Dips
        segOn(3, tB, null); sp.cue(tB, "mini", "curve falls through the body");
        var DIP = [0.12, 0.3, 0.5], DL = [];
        for (var dI = 0; dI < 3; dI++) {
            var fx = PTS.length, pxp = GX0 + gw * DIP[dI], pyp = 0; for (var pp = 1; pp < PTS.length; pp++) if (PTS[pp][0] >= DIP[dI]) { var a0 = PTS[pp - 1], a1 = PTS[pp], u = (DIP[dI] - a0[0]) / (a1[0] - a0[0]); pyp = GY0 + gh * (a0[1] + u * (a1[1] - a0[1])); break; }
            var dm = A.circle(ui, "DIP_" + dI, 22, Y.white, pxp, pyp, { stroke: Y.ink, sw: 4 }); U.inn(dm, tL + dI * 0.2, { dy: 0, s0: 30, d: 0.5, ease: "expoOut" }); DL.push(dm);
        }
        var dp = A.pill(ui, "DIP_tag", "Dip: viewers leave here", 22, GX0 + gw * 0.14, GY0 + gh * 0.3 - 70, { plain: true }); pillIn(dp, tL + 0.1, { dy: 12 }); sp.cue(tL, "pop", "dips marked");
        var cam = U.rig(c, ui, "CANVAS");
        cam.set(1250, 760, 0.68);
        cam.focus(0.1, 1.1, CX0 + CWd / 2, CY0 + CHt / 2, 0.95, "easyEase");
        cam.focus(tI - 0.4, 1.0, GX0 + 260, GY0 + 220, 1.35, "easyEase");
        cam.focus(tB, 1.4, GX0 + gw * 0.36, GY0 + gh * 0.45, 1.15, "easyEase");
        done(sp);
    });

    // ================================================================ 07 PLAN / BULLETS (Google Calendar 80/20 -> Docs wall of text vs Notes bullets -> YouTube community poll 97 %)
    if (want("BODY_07_PLAN_BULLETS")) safe("BODY_07_PLAN_BULLETS", function () {
        var sp = scene("BODY_07_PLAN_BULLETS"), c = sp.c, r = sp.r, D = sp.dur;
        var ui = A.comp("BODY_07_UI", 4200, 1500, D, C.bg, "BODY_PARTS");
        // A: Google Calendar week
        var Wn = U.win(ui, "CAL", 100, 120, 1500, 1260, { title: "calendar.google.com" }), X = Wn.x, Yy = Wn.y;
        U.box(ui, "CAL_logo", X + 30, Yy + 22, 40, 40, 8, A.hex("#4285F4")); U.txt(ui, "CAL_logoT", "21", 18, Y.white, X + 50, Yy + 49, { font: A.BOLD, just: "C", track: 0 });
        U.txt(ui, "CAL_name", "Calendar", 24, Y.grey, X + 84, Yy + 50, { font: A.REG, track: 0 }); U.txt(ui, "CAL_month", "October 2026", 26, Y.ink, X + 330, Yy + 50, { font: A.REG, track: 0 });
        var days = ["MON", "TUE", "WED", "THU", "FRI"], GX = X + 110, CWc = (Wn.w - 140) / 5, GY = Yy + 160, HH = 110;
        for (var dd = 0; dd < 5; dd++) { U.txt(ui, "CAL_d" + dd, days[dd], 15, Y.grey, GX + CWc * dd + CWc / 2, Yy + 110, { font: A.MED, just: "C", track: 40 }); U.txt(ui, "CAL_n" + dd, String(19 + dd), 30, Y.ink, GX + CWc * dd + CWc / 2, Yy + 146, { font: A.REG, just: "C", track: 0 }); }
        for (var h = 0; h < 9; h++) { A.line(ui, "CAL_h" + h, [[GX, GY + 20 + h * HH], [GX + CWc * 5, GY + 20 + h * HH]], Y.line, 1.5); U.txt(ui, "CAL_hl" + h, (h + 9 > 12 ? h - 3 : h + 9) + (h + 9 >= 12 ? " PM" : " AM"), 13, Y.grey, GX - 14, GY + 25 + h * HH, { font: A.REG, just: "R", track: 0 }); }
        for (var v = 0; v <= 5; v++) A.line(ui, "CAL_v" + v, [[GX + CWc * v, GY], [GX + CWc * v, GY + 20 + 8 * HH]], Y.line, 1.5);
        var t80 = r(1119, -0.15), t20 = r(1131, -0.15), EV = [];
        // client 2026-10-23: short blocks so it doesn't look like a week per video - Mon planning 2 h, Tue packaging 1 h, Wed script 1 h, Thu filming 1.5 h
        var BK = [["Video planning", "9 - 11 AM", 2], ["Video packaging", "9 - 10 AM", 1], ["Script writing", "9 - 10 AM", 1]];
        for (var e = 0; e < BK.length; e++) {
            var ex = GX + CWc * e + 6, ey = GY + 24, eh = HH * BK[e][2] - 8;
            var eb = U.box(ui, "EV_" + e, ex, ey, CWc - 12, eh, 10, C.lemon), et = U.txt(ui, "EV_" + e + "_t", BK[e][0], 18, Y.ink, ex + 14, ey + 30, { font: A.SEMI, track: -10 });
            var es = U.txt(ui, "EV_" + e + "_s", BK[e][1], 14, Y.ink, ex + 14, ey + 52, { font: A.REG, track: 0 });
            U.inn(eb, t80 + e * 0.12, { dy: 0, s0: 92, d: 0.6 }); U.inn(et, t80 + e * 0.12 + 0.1, { dy: 10 }); U.inn(es, t80 + e * 0.12 + 0.12, { dy: 10 }); sp.cue(t80 + e * 0.12, "click", "plan block " + e);
        }
        var fb = U.box(ui, "EV_film", GX + CWc * 3 + 6, GY + 24, CWc - 12, HH * 1.5 - 8, 10, Y.ink), ft = U.txt(ui, "EV_film_t", "Filming", 18, Y.white, GX + CWc * 3 + 20, GY + 24 + 30, { font: A.SEMI, track: -10 });
        var fs2 = U.txt(ui, "EV_film_s", "9 - 10:30 AM", 14, Y.white, GX + CWc * 3 + 20, GY + 24 + 52, { font: A.REG, track: 0 });
        U.inn(fb, t20, { dy: 0, s0: 92, d: 0.6 }); U.inn(ft, t20 + 0.1, { dy: 10 }); U.inn(fs2, t20 + 0.12, { dy: 10 }); sp.cue(t20, "pop", "film block");
        var p80 = lemonPill(ui, "P80", "80% planning", 26, GX, Yy + Wn.h - 50), p20 = A.pill(ui, "P20", "20% filming", 26, GX + 260, Yy + Wn.h - 50, { plain: true });
        pillIn(p80, t80 + 0.5, { dy: 14 }); pillIn(p20, t20 + 0.3, { dy: 14 });
        // B: Docs wall of text vs Notes bullets
        var tB = r(1151, -0.5), BX = 1800;
        var dw = U.win(ui, "DW", BX, 260, 900, 980, { title: "Script - word for word" }), dl = [];
        for (var i = 0; i < 24; i++) dl.push(A.rrect(ui, "DW_l" + i, Math.round(780 * [0.98, 0.94, 0.97, 0.9, 0.96, 0.62][i % 6]), 12, 6, A.hex("#D9D9D9"), BX + 60, 260 + 52 + 70 + i * 34, { anchor: "L" }));
        var nt = U.notes(ui, "NT", BX + 980, 300, 700, 900, "Body"), nb = [];
        var bl = [["Pricing", 0], ["How do I know I'm undercharging?", 1], ["Client retention", 0], ["Systems", 0]];
        for (var b = 0; b < bl.length; b++) { var by = nt.y + 30 + b * 70; nb.push(A.circle(ui, "NT_d" + b, 10, Y.ink, nt.x + 12 + bl[b][1] * 30, by - 8)); nb.push(U.txt(ui, "NT_b" + b, bl[b][0], bl[b][1] ? 22 : 26, Y.ink, nt.x + 32 + bl[b][1] * 30, by, { font: bl[b][1] ? A.REG : A.SEMI, track: -10 })); }
        var DWL = dw.L.concat(dl); for (var q = 0; q < DWL.length; q++) U.inn(DWL[q], tB + Math.min(q, 10) * 0.02, { dy: 30, d: 0.8 });
        var NTL = nt.L.concat(nb); for (var q2 = 0; q2 < NTL.length; q2++) U.inn(NTL[q2], tB + 0.15 + Math.min(q2, 10) * 0.03, { dy: 30, d: 0.8 }); sp.cue(tB, "pop", "docs vs notes");
        var tn = r(1155, -0.1); fadeTo(DWL, tn + 0.2, 35, 0.6);
        A.line(ui, "DW_x1", [[BX + 40, 300], [BX + 860, 1220]], Y.ink, 6, tn, 0.5); sp.cue(tn + 0.2, "mini", "word for word struck");
        // C: community poll
        var tP = r(1161, -0.4), CX0 = 3500 - 250, CY0 = 380, PW = 860, PL2 = [];
        PL2.push(U.box(ui, "POLL", CX0, CY0, PW, 640, 18, Y.white, { stroke: C.edge, sw: 2 }));
        PL2.push(A.circle(ui, "POLL_av", 48, A.hex("#2d2d2d"), CX0 + 50, CY0 + 52)); PL2.push(U.txt(ui, "POLL_ch", "Your Channel", 19, Y.ink, CX0 + 86, CY0 + 50, { font: A.SEMI, track: 0 })); PL2.push(U.txt(ui, "POLL_ago", "2 days ago", 16, Y.grey, CX0 + 86, CY0 + 74, { font: A.REG, track: 0 }));
        PL2.push(U.txt(ui, "POLL_q", "How do you film your videos?", 28, Y.ink, CX0 + 40, CY0 + 150, { font: A.SEMI, track: -15 }));
        var opt = [["Word-for-word script", 3], ["Bullet points", 97]], FL = [];
        for (var o = 0; o < 2; o++) {
            var oy = CY0 + 210 + o * 110; PL2.push(U.box(ui, "POLL_o" + o, CX0 + 40, oy, PW - 80, 80, 12, Y.white, { stroke: Y.line, sw: 2 }));
            var f = U.box(ui, "POLL_f" + o, CX0 + 41, oy + 1, (PW - 82) * opt[o][1] / 100, 78, 11, o ? C.lemon : Y.chip); f.property("Anchor Point").setValue([0, 39]); f.property("Position").setValue([CX0 + 41, oy + 40]); f.property("Scale").setValue([0, 100]); FL.push(f);   // fill grows from the left edge
            PL2.push(U.txt(ui, "POLL_ot" + o, opt[o][0], 24, Y.ink, CX0 + 70, oy + 50, { font: o ? A.SEMI : A.REG, track: -10 }));
            var pc = U.txt(ui, "POLL_p" + o, "0%", 24, Y.ink, CX0 + PW - 70, oy + 50, { font: A.SEMI, just: "R", track: 0 }); PL2.push(pc); A.counter(pc, r(1163, -0.1), r(1163, 0.9), 0, opt[o][1], "", "%");
        }
        PL2.push(U.txt(ui, "POLL_votes", "412 votes", 18, Y.grey, CX0 + 40, CY0 + 470, { font: A.REG, track: 0 }));
        var ck = U.icon(ui, "POLL_ck", "check", CX0 + PW - 140, CY0 + 360, 28, Y.ink, { sw: 3 });
        for (var pq = 0; pq < PL2.length; pq++) U.inn(PL2[pq], tP + Math.min(pq, 8) * 0.04, { dy: 26, d: 0.8 });
        for (var ff = 0; ff < FL.length; ff++) { var fsp = FL[ff].property("Scale"); U.mv(fsp, r(1163, -0.1), 1.0, [0, 100], [100, 100], "fastSettle"); }
        U.inn(ck, r(1163, 0.8), { dy: 0, s0: 40, ease: "expoOut" }); sp.cue(r(1163, -0.1), "count", "poll 97 %"); sp.cue(r(1163, 0.8), "click2", "poll check");
        var cam = U.rig(c, ui, "CANVAS");
        cam.set(850, 760, 0.72);
        cam.focus(0.1, 1.0, 850, 720, 0.82, "easyEase");
        cam.focus(t80 - 0.4, 1.0, 760, 640, 0.95, "easyEase");
        cam.focus(tB - 0.5, 1.1, BX + 830, 760, 0.82, "easyEase");
        cam.focus(tP - 0.3, 1.0, CX0 + PW / 2, CY0 + 300, 1.08, "easyEase");
        done(sp);
    });

    // ================================================================ 08 1-2-3 (Notion outline: three toggles x three sub points, the Pricing toggle fills in)
    if (want("BODY_08_123")) safe("BODY_08_123", function () {
        var sp = scene("BODY_08_123"), c = sp.c, r = sp.r, D = sp.dur, NI = A.hex("#37352F"), NG = A.hex("#9B9A97");
        var ui = A.comp("BODY_08_UI", 2600, 1500, D, C.bg, "BODY_PARTS");
        var nt = U.notion(ui, "NO", 100, 80, 2400, 1340, "3X Revenue Without Hiring", ["Video ideas", "Scripts", "Thumbnails", "Client notes"]), X = nt.x, Y0 = nt.y;
        var t1 = r(1290, -0.3), tg = U.box(ui, "TAG", X, Y0 + 10, 210, 34, 6, A.hex("#E9E5E3")), tgt = U.txt(ui, "TAG_t", "Framework: 1-2-3", 17, NI, X + 105, Y0 + 33, { font: A.MED, just: "C", track: 0 });
        var tgl = U.txt(ui, "TAG_l", "Structure", 17, NG, X - 150, Y0 + 33, { font: A.REG, track: 0 });
        U.stag([tgl, tg, tgt], t1, 0.05, U.inn, { dy: 14 }); sp.cue(t1, "pop", "framework tag");
        var tc = r(1297, -0.3), co = U.box(ui, "CALLOUT", X, Y0 + 70, 1300, 74, 6, A.hex("#F1F1EF")), cot = U.txt(ui, "CALLOUT_t", "3 main points  x  3 sub points each", 22, NI, X + 64, Y0 + 116, { font: A.MED, track: -10 });
        var coi = A.rrect(ui, "CALLOUT_i", 26, 26, 6, C.lemon, X + 36, Y0 + 107);
        U.stag([co, coi, cot], tc, 0.05, U.inn, { dy: 14 }); sp.cue(tc, "pop", "callout");
        var te = r(1314, -0.3), qt = A.rrect(ui, "QUOTE_bar", 4, 36, 2, NI, X + 4, Y0 + 186), qtt = U.txt(ui, "QUOTE_t", "Basically a high-school essay", 20, NG, X + 24, Y0 + 193, { font: A.REG, track: 0 });
        U.inn(qt, te, { dy: 10 }); U.inn(qtt, te + 0.05, { dy: 10 });
        var names = [["Pricing", 1345], ["Client retention", 1346], ["Systems", 1349]], subs = [["How to know you're undercharging", 1359], ["Raising prices on existing clients", 1366], ["What to say when someone pushes back", 1372]];
        var tE = r(1353, -0.15), ROW = [], TY = Y0 + 270;
        for (var k = 0; k < 3; k++) {
            var y = TY + k * 250, tk = Math.max(tc + 0.4, r(1297, 0.2)) + k * 0.15, L = [];
            var hl = U.box(ui, "T" + k + "_sel", X - 20, y - 36, 1340, 236, 6, A.hex("#E8F1FB"), { opa: 0 });
            var tri = A.shape(ui, "T" + k + "_tri"), g = A.group(tri, "t"); A.path(g, [[-6, -9], [8, 0], [-6, 9]], true); A.fill(g, NI); tri.property("Position").setValue([X + 8, y - 9]); tri.property("Rotation").setValue(90);
            var num = U.txt(ui, "T" + k + "_num", (k + 1) + ".", 30, NI, X + 34, y, { font: A.SEMI, track: 0 });
            var ph = U.txt(ui, "T" + k + "_ph", "Main point", 30, A.hex("#C7C6C4"), X + 70, y, { font: A.SEMI, track: -15 });
            var nm = U.txt(ui, "T" + k + "_name", names[k][0], 30, NI, X + 70, y, { font: A.SEMI, track: -15 });
            L = [tri, num, ph]; for (var q2 = 0; q2 < L.length; q2++) U.inn(L[q2], tk + q2 * 0.03, { dy: 18 });
            var tn = r(names[k][1], -0.1); nm.property("Opacity").setValue(0); U.mv(nm.property("Opacity"), tn, 0.35, 0, 100, "easyEase"); U.mv(ph.property("Opacity"), tn, 0.25, 100, 0, "easyEase");
            sp.cue(tn, "click", "toggle " + names[k][0]);
            var SL = [tri, num, nm];
            for (var j = 0; j < 3; j++) {
                var sy = y + 56 + j * 46, tj = r(1301, -0.2) + k * 0.12 + j * 0.05;
                var dt = A.circle(ui, "T" + k + "_d" + j, 8, NI, X + 82, sy - 7), pl = A.rrect(ui, "T" + k + "_p" + j, 300 - j * 40, 14, 7, A.hex("#E3E2E0"), X + 102, sy - 7, { anchor: "L" });
                U.inn(dt, tj, { dy: 10 }); U.inn(pl, tj + 0.03, { dy: 10 }); SL.push(dt); SL.push(pl);
                if (k === 0) { var ts = r(subs[j][1], -0.15), sx = U.txt(ui, "T0_s" + j, subs[j][0], 24, NI, X + 102, sy, { font: A.REG, track: -10 }); sx.property("Opacity").setValue(0); U.mv(sx.property("Opacity"), ts, 0.35, 0, 100, "easyEase"); U.mv(pl.property("Opacity"), ts, 0.25, 100, 0, "easyEase"); sp.cue(ts, "pop", "sub " + j); }
            }
            if (k === 0) { U.mv(hl.property("Opacity"), tE, 0.4, 0, 100, "easyEase"); sp.cue(tE, "click2", "Pricing toggle selected"); } else fadeTo(SL, tE, 40, 0.6);
            ROW.push(y);
        }
        sp.cue(r(1301, -0.2), "mini", "sub points appear");
        var cam = U.rig(c, ui, "CANVAS");
        cam.set(1300, 760, 0.66);
        cam.focus(0.1, 1.2, X + 420, Y0 - 20, 1.15, "easyEase");
        cam.focus(tc - 0.3, 1.0, X + 520, Y0 + 260, 0.95, "easyEase");
        cam.focus(r(1297, 0.3), 1.2, X + 560, TY + 300, 0.86, "easyEase");
        cam.focus(tE - 0.3, 1.0, X + 420, TY + 70, 1.3, "easyEase");
        done(sp);
    });

    // ================================================================ 10 ALBUM (Spotify album page: the single is track 2 -> likes -> rows become points and get reordered)
    if (want("BODY_10_ALBUM")) safe("BODY_10_ALBUM", function () {
        var sp = scene("BODY_10_ALBUM"), c = sp.c, r = sp.r, D = sp.dur, SG = A.hex("#1ED760"), SB = A.hex("#121212"), SGr = A.hex("#B3B3B3"), W = Y.white;
        var ui = A.comp("BODY_10_UI", 2600, 1500, D, C.bg, "BODY_PARTS");
        U.box(ui, "WIN", 100, 80, 2400, 1340, 20, C.black, { stroke: A.hex("#2a2a2a"), sw: 2 });
        for (var d = 0; d < 3; d++) A.circle(ui, "DOT" + d, 12, [A.hex("#FF5F57"), A.hex("#FEBC2E"), A.hex("#28C840")][d], 126 + d * 20, 106);
        U.box(ui, "LIB", 112, 132, 380, 1276, 12, SB); U.txt(ui, "LIB_t", "Your Library", 20, W, 140, 176, { font: A.BOLD, track: -10 });
        for (var l = 0; l < 5; l++) { U.still(ui, "LIB_c" + l, [80.0, 200.0, 333.0, 420.0, 610.0][l], 140, 210 + l * 86, 64, 64, 6); U.txt(ui, "LIB_n" + l, ["Liked Songs", "Your Next Video", "Hooks That Work", "Daily Mix 1", "Focus Flow"][l], 17, W, 220, 240 + l * 86, { font: A.MED, track: 0 }); U.txt(ui, "LIB_s" + l, l ? "Playlist  •  Your Channel" : "Playlist  •  312 songs", 14, SGr, 220, 262 + l * 86, { font: A.REG, track: 0 }); }
        var MX = 504, MY = 132, MW = 1984, MH = 1276;
        var mp = ui.layers.addSolid(SB, "MAIN", MW, MH, 1, D); mp.property("Position").setValue([MX + MW / 2, MY + MH / 2]); U.rmask(mp, 0, 0, MW, MH, 12);
        var rg = mp.property("Effects").addProperty("ADBE Ramp"); rg.property("ADBE Ramp-0001").setValue([MW / 2, 0]); rg.property("ADBE Ramp-0002").setValue(A.hex("#4A5A1E")); rg.property("ADBE Ramp-0003").setValue([MW / 2, 620]); rg.property("ADBE Ramp-0004").setValue(SB);
        var cov = U.still(ui, "COVER", 312.0, MX + 50, MY + 70, 300, 300, 8), cb = A.rrect(ui, "COVER_t", 220, 52, 6, C.lemon, MX + 70, MY + 110, { anchor: "L" }), ct = A.text(ui, "COVER_tt", "THE VIDEO", 34, C.ink, MX + 84, MY + 123, { font: XB, track: -10 });
        U.txt(ui, "H_type", "Album", 18, W, MX + 390, MY + 200, { font: A.MED, track: 0 });
        U.txt(ui, "H_title", "Your Next Video", 92, W, MX + 384, MY + 290, { font: A.BOLD, track: -40 });
        U.txt(ui, "H_meta", "Your Channel  •  2026  •  4 songs, 14 min", 18, SGr, MX + 390, MY + 340, { font: A.MED, track: 0 });
        A.circle(ui, "PLAY", 70, SG, MX + 85, MY + 470); U.icon(ui, "PLAY_i", "play", MX + 88, MY + 470, 30, C.black);
        U.icon(ui, "HEARTH", "heart", MX + 170, MY + 470, 34, SGr, { sw: 1.6 }); U.icon(ui, "MOREH", "kebab", MX + 236, MY + 470, 26, SGr);
        U.txt(ui, "TH_n", "#", 17, SGr, MX + 70, MY + 560, { font: A.REG, track: 0 }); U.txt(ui, "TH_t", "Title", 17, SGr, MX + 130, MY + 560, { font: A.REG, track: 0 }); U.txt(ui, "TH_p", "Plays", 17, SGr, MX + 1300, MY + 560, { font: A.REG, track: 0 });
        A.line(ui, "TH_div", [[MX + 50, MY + 580], [MX + MW - 50, MY + 580]], A.hex("#2a2a2a"), 2);
        var TR = [["Opening Track", "18,204", "3:12"], ["The Single", "412,880", "3:45"], ["Deep Cut", "9,448", "4:02"], ["Outro", "4,204", "2:51"]], RN = [], RL = [], RY = [];   // client: the single = the hit, by far the most plays
        for (var i = 0; i < 4; i++) {
            var y = MY + 640 + i * 82, L = [];
            var hv = U.box(ui, "R" + i + "_hv", MX + 40, y - 36, MW - 80, 72, 8, A.hex("#2A2A2A"), { opa: 0 }); L.push(hv);
            var nn = U.txt(ui, "R" + i + "_n", String(i + 1), 20, SGr, MX + 74, y + 7, { font: A.REG, just: "C", track: 0 }); L.push(nn);
            var th = U.still(ui, "R" + i + "_th", [150.0, 312.0, 480.0, 700.0][i], MX + 110, y - 26, 52, 52, 4); L.push(th);
            var nm = U.txt(ui, "R" + i + "_name", TR[i][0], 21, W, MX + 180, y - 1, { font: A.MED, track: 0 }); L.push(nm);
            L.push(U.txt(ui, "R" + i + "_art", "Your Channel", 16, SGr, MX + 180, y + 22, { font: A.REG, track: 0 }));
            var pl = U.txt(ui, "R" + i + "_plays", TR[i][1], 18, SGr, MX + 1300, y + 7, { font: A.REG, track: 0 }); L.push(pl);
            var hr = U.icon(ui, "R" + i + "_heart", "heart", MX + 1640, y, 26, SGr, { sw: 1.6 }); L.push(hr);
            L.push(U.txt(ui, "R" + i + "_dur", TR[i][2], 18, SGr, MX + 1780, y + 7, { font: A.REG, track: 0 }));
            var nul = A.grp(ui, "ROW_" + i, MX + MW / 2, y, L); RN.push(nul); RL.push({ L: L, hv: hv, name: nm, num: nn, heart: hr, plays: pl }); RY.push(y);
            for (var q2 = 1; q2 < L.length; q2++) U.inn(L[q2], 0.5 + i * 0.1 + q2 * 0.02, { dy: 20, d: 0.7 });
        }
        // "the best single wasn't the first track": track 2 lights up and plays
        var tb = r(1511, -0.2), R2 = RL[1];
        U.mv(R2.hv.property("Opacity"), tb, 0.4, 0, 100, "easyEase"); var nd = R2.name.property("Source Text").value; R2.name.property("Source Text").setValueAtTime(A.snap(tb), nd); nd.fillColor = SG; R2.name.property("Source Text").setValueAtTime(A.snap(tb + 0.2), nd);
        var eq = U.eq(ui, "R1_eq", MX + 68, RY[1] + 2, SG); for (var e = 0; e < eq.length; e++) { eq[e].parent = RN[1]; eq[e].property("Opacity").setValue(0); U.mv(eq[e].property("Opacity"), tb, 0.3, 0, 100, "easyEase"); }
        U.mv(R2.num.property("Opacity"), tb, 0.3, 100, 0, "easyEase");
        var bsT = lemonPill(ui, "BEST", "Best single", 16, MX + 330, RY[1] - 1); bsT.bg.parent = RN[1]; bsT.txt.parent = RN[1]; pillIn(bsT, r(1522, -0.15), { dy: 10 });
        sp.cue(tb, "click", "track 2 plays"); sp.cue(r(1522, -0.15), "pop", "best single tag");
        // banger, bigger banger, third? -> hearts fill
        var LK = [[1564, 0], [1575, 1], [1580, 2]];
        for (var h = 0; h < 3; h++) {
            var tl = r(LK[h][0], -0.15), hf = U.icon(ui, "R" + h + "_heartOn", "heart", MX + 1640, RY[h], 26, SG, { fill: true }); hf.parent = RN[h];
            U.inn(hf, tl, { dy: 0, s0: 40, d: 0.5, ease: "expoOut" }); sp.cue(tl, h < 2 ? "click" : "click2", "liked " + h);
        }
        var q3 = U.txt(ui, "R2_q", "?", 26, SG, MX + 1690, RY[2] + 9, { font: A.BOLD, track: 0 }); q3.parent = RN[2]; U.inn(q3, r(1580, 0.15), { dy: 10 });
        // phase 2: these are your points -> drag the second-best to the top
        var tP = r(1598, -0.35);
        A.setText(RL[0].name, tP, "Point A  (your best)"); A.setText(RL[1].name, tP, "Point B  (second best)"); A.setText(RL[2].name, tP, "Point C");
        U.out(bsT.bg, tP - 0.2, { d: 0.3 }); U.out(bsT.txt, tP - 0.2, { d: 0.3 }); U.mv(R2.hv.property("Opacity"), tP - 0.2, 0.3, 100, 0, "easyEase");
        sp.cue(tP, "mini", "tracks become points");
        var td = r(1600, -0.1), cur = U.cursor(ui, "CURSOR", MX + 900, MY + 1000);
        U.click(ui, cur, [MX + 900, MY + 1000], [MX + 420, RY[1]], td, { glide: 0.6 });
        var DV = RY[1] - RY[0];
        U.mv(RN[1].property("Position"), td + 0.1, 0.9, [MX + MW / 2, RY[1]], [MX + MW / 2, RY[0]], "easyEase"); U.mv(RN[0].property("Position"), td + 0.25, 0.8, [MX + MW / 2, RY[0]], [MX + MW / 2, RY[1]], "easyEase");
        U.mv(cur.property("Position"), td + 0.1, 0.9, [MX + 420, RY[1]], [MX + 420, RY[0]], "easyEase");
        A.setText(RL[0].num, td + 0.6, "2"); A.setText(R2.num, td + 0.6, "1"); U.mv(R2.num.property("Opacity"), td + 0.4, 0.3, 0, 100, "easyEase"); for (var e2 = 0; e2 < eq.length; e2++) U.mv(eq[e2].property("Opacity"), td + 0.3, 0.3, 100, 0, "easyEase");
        sp.cue(td + 0.1, "mini", "drag reorder");
        var tg1 = lemonPill(ui, "TAG1", "Second best goes first", 16, MX + 560, RY[0] - 1), tg2 = lemonPill(ui, "TAG2", "Best goes second", 16, MX + 500, RY[1] - 1);
        pillIn(tg1, td + 1.0, { dy: 10 }); pillIn(tg2, Math.max(td + 1.3, r(1611, -0.15)), { dy: 10 }); sp.cue(Math.max(td + 1.3, r(1611, -0.15)), "click2", "best second");
        var cam = U.rig(c, ui, "CANVAS");
        cam.set(1300, 760, 0.66);
        cam.focus(0.1, 1.2, MX + 700, MY + 420, 0.95, "easyEase");
        cam.focus(tb - 0.4, 1.0, MX + 760, RY[1], 1.2, "easyEase");
        cam.focus(r(1564, -0.6), 1.0, MX + 1100, RY[1] + 40, 1.0, "easyEase");
        cam.focus(tP - 0.3, 1.0, MX + 700, RY[1] - 20, 1.25, "easyEase");
        done(sp);
    });

    // ================================================================ 11 AI (ChatGPT: basic prompt -> basic answer; then stories / results / opinions attached -> a real 1-2-3 outline)
    if (want("BODY_11_AI")) safe("BODY_11_AI", function () {
        var sp = scene("BODY_11_AI"), c = sp.c, r = sp.r, D = sp.dur, GI = A.hex("#0D0D0D"), GG = A.hex("#8F8F8F");
        var ui = A.comp("BODY_11_UI", 2600, 1500, D, C.bg, "BODY_PARTS");
        var Wn = U.win(ui, "WIN", 100, 80, 2400, 1340, { title: "chatgpt.com" }), X = Wn.x, Yy = Wn.y;
        U.box(ui, "SIDE", X + 1, Yy, 300, Wn.h - 1, 0, A.hex("#F9F9F9"));
        U.txt(ui, "SIDE_new", "New chat", 18, GI, X + 70, Yy + 60, { font: A.MED, track: 0 }); A.circle(ui, "SIDE_newI", 26, null, X + 40, Yy + 54, { stroke: GI, sw: 2 });
        U.txt(ui, "SIDE_today", "Today", 14, GG, X + 26, Yy + 120, { font: A.SEMI, track: 0 });
        var hist = ["Video outline: clients", "Thumbnail ideas", "Hook rewrite", "Pricing email"]; for (var h = 0; h < 4; h++) { if (!h) U.box(ui, "SIDE_sel", X + 12, Yy + 136, 276, 40, 8, A.hex("#ECECEC")); U.txt(ui, "SIDE_h" + h, hist[h], 16, GI, X + 26, Yy + 162 + h * 44, { font: A.REG, track: 0 }); }
        U.txt(ui, "HEAD", "ChatGPT", 24, GI, X + 340, Yy + 52, { font: A.SEMI, track: -10 }); U.icon(ui, "HEAD_c", "fwd", X + 470, Yy + 46, 14, GG, { sw: 2.5 });
        var CX = X + 300 + (Wn.w - 300) / 2, CL = CX - 520, CR = CX + 520;
        function bubble(name, str, y, t) { var w = A.measure(ui, str, 22, A.REG, 0) + 52, b = U.box(ui, name, CR - w, y, w, 56, 28, A.hex("#F4F4F4")), tx = U.txt(ui, name + "_t", str, 22, GI, CR - w + 26, y + 36, { font: A.REG, track: 0 }); U.inn(b, t, { dy: 20 }); U.inn(tx, t + 0.04, { dy: 20 }); return [b, tx]; }
        function answer(name, lines, y, t, step, bold) {
            var lg = A.circle(ui, name + "_logo", 34, Y.white, CL + 17, y + 6, { stroke: A.hex("#D9D9D9"), sw: 2 }); var lgi = U.icon(ui, name + "_logoI", "reload", CL + 17, y + 6, 18, GI, { sw: 2 }); U.inn(lg, t, { dy: 10 }); U.inn(lgi, t + 0.03, { dy: 10 });
            var L = []; for (var i = 0; i < lines.length; i++) { var bl = bold && bold[i], tx = U.txt(ui, name + "_l" + i, lines[i], 22, bl ? GI : A.hex("#3C3C3C"), CL + 56, y + 14 + i * 40, { font: bl ? A.SEMI : A.REG, track: 0 }); U.inn(tx, t + 0.1 + i * step, { dy: 12, d: 0.5 }); L.push(tx); }
            return L;
        }
        var t1 = r(1691, -0.35); bubble("U1", "Write bullet points for my video about getting clients", Yy + 120, t1); sp.cue(t1, "pop", "basic prompt");
        var t2 = r(1700, -0.3), A1 = answer("A1", ["Here's a simple outline:", "1. Introduction", "2. Why clients matter", "3. Tips to get more clients", "4. Conclusion"], Yy + 230, t2, 0.08);
        sp.cue(t2, "pop", "basic answer");
        var gp = A.pill(ui, "GENERIC", "Basic in, basic out", 20, CL + 420, Yy + 314, { plain: true }); pillIn(gp, t2 + 0.6, { dy: 10 });
        // input bar with attachments
        var IB = Yy + 1040, ib = U.box(ui, "INPUT", CL, IB, 1040, 150, 28, Y.white, { stroke: A.hex("#E3E3E3"), sw: 2 });
        var iph = U.txt(ui, "INPUT_ph", "Message ChatGPT", 20, GG, CL + 30, IB + 116, { font: A.REG, track: 0 });
        var send = A.circle(ui, "SEND", 44, GI, CR - 40, IB + 110), sendI = U.icon(ui, "SEND_i", "back", CR - 40, IB + 110, 20, Y.white, { sw: 2.6 }); sendI.property("Rotation").setValue(90);
        var tB = r(1707, -0.3), FILES = [["my_stories.docx", A.hex("#2B7CD3"), 1718], ["client_results.pdf", A.hex("#E5484D"), 1721], ["my_opinions.txt", A.hex("#10A37F"), 1723]], FX = CL + 24, FC = [];
        for (var f = 0; f < 3; f++) {
            var tf = r(FILES[f][2], -0.2), fw = A.measure(ui, FILES[f][0], 17, A.MED, 0) + 86, fb = U.box(ui, "F" + f, FX, IB + 20, fw, 56, 12, Y.white, { stroke: A.hex("#E3E3E3"), sw: 2 });
            var fi = U.box(ui, "F" + f + "_i", FX + 10, IB + 30, 36, 36, 8, FILES[f][1]), ft = U.txt(ui, "F" + f + "_t", FILES[f][0], 17, GI, FX + 58, IB + 54, { font: A.MED, track: 0 });
            U.stag([fb, fi, ft], tf, 0.03, U.inn, { dy: 16, d: 0.6 }); FC.push(fb, fi, ft); FX += fw + 14; sp.cue(tf, "pop", "attach " + FILES[f][0]);
        }
        var tq = r(1726, -0.35), it = U.txt(ui, "INPUT_t", "Use all of this. Organize it into a 1-2-3 structure.", 20, GI, CL + 30, IB + 116, { font: A.REG, track: 0 }); it.property("Opacity").setValue(0);
        U.mv(it.property("Opacity"), tq - 0.5, 0.3, 0, 100, "easyEase"); U.mv(iph.property("Opacity"), tq - 0.5, 0.2, 100, 0, "easyEase");
        var cur = U.cursor(ui, "CURSOR", CR + 200, IB + 300); U.click(ui, cur, [CR + 200, IB + 300], [CR - 40, IB + 110], tq, { glide: 0.5 }); sp.cue(tq, "click", "send");
        var A2 = answer("A2", ["1. Pricing: how Sarah raised prices 30% and kept every client", "2. Client retention: the check-in call that saved a $4k account", "3. Systems: why I hire last, not first"], Yy + 600, tq + 0.35, 0.14, [1, 1, 1]);
        var hl = A.rrect(ui, "A2_hl", A.measure(ui, "1. Pricing", 22, A.SEMI, 0) + 10, 30, 6, C.lemon, CL + 52, Yy + 607, { anchor: "L", opa: 0 }); hl.moveAfter(A2[0]); U.mv(hl.property("Opacity"), tq + 0.7, 0.3, 0, 100, "easyEase");
        sp.cue(tq + 0.35, "sparkle", "structured answer");
        var cam = U.rig(c, ui, "CANVAS");
        cam.set(CX, Yy + 420, 0.78);
        cam.focus(0.1, 1.0, CX, Yy + 300, 1.1, "easyEase");
        cam.focus(tB - 0.2, 1.0, CX, Yy + 640, 0.86, "easyEase");   // keep the basic answer in view while files attach
        cam.focus(tq + 0.1, 1.0, CX, Yy + 760, 1.0, "easyEase");
        done(sp);
    });

    // ================================================================ 13 ASK (YouTube player: outro end screen = the big ask; hook "book a call" banner struck; quick card mid-video)
    if (want("BODY_13_ASK")) safe("BODY_13_ASK", function () {
        var sp = scene("BODY_13_ASK"), c = sp.c, r = sp.r, D = sp.dur;
        var ui = A.comp("BODY_13_UI", 2400, 1500, D, C.bg, "BODY_PARTS");
        var Wn = U.win(ui, "WIN", 100, 80, 2200, 1340, { title: "youtube.com/watch?v=Tmpl300Scripts" }), X = Wn.x, Yy = Wn.y; ytHead(ui, "YH", X, Yy, Wn.w);
        var PW = 1700, PH = 956, PX = X + (Wn.w - PW) / 2, PY = Yy + 90, s = PW / 1280;
        var pl = player("BODY_13_PLAYER", D, [sp.t0], [0], { segs: [[20, 260], [266, 1000], [1006, 1260]], time: "7:42 / 8:15", chapter: "•  Outro  >" });
        var PL_ = ui.layers.add(pl.c); PL_.name = "PLAYER"; PL_.property("Scale").setValue([s * 100, s * 100]); PL_.property("Position").setValue([PX + PW / 2, PY + PH / 2]); U.rmask(PL_, 0, 0, 1280, 720, 12); PL_.collapseTransformation = true;
        function px(x) { return PX + x * s; } function py(y) { return PY + y * s; }
        // chapter labels under the bar (big, so the three parts read)
        var CHL = [["Hook", 20, 260], ["Body", 266, 1000], ["Outro", 1006, 1260]], CLb = [];
        for (var k = 0; k < 3; k++) { var cx = px((CHL[k][1] + CHL[k][2]) / 2), b = U.box(ui, "CH_" + k, cx - 90, PY + PH + 26, 180, 54, 27, Y.chip), tx = U.txt(ui, "CH_" + k + "_t", CHL[k][0], 24, Y.ink, cx, PY + PH + 61, { font: A.SEMI, just: "C", track: -10 }); U.inn(b, 0.3 + k * 0.08, { dy: 16 }); U.inn(tx, 0.34 + k * 0.08, { dy: 16 }); CLb.push(b); }
        function chOn(k, t, off) { var fc = A.boxFill(CLb[k]); fc.setValueAtTime(A.snap(t), Y.chip); U.mv(fc, t, 0.35, Y.chip, C.lemon, "easyEase"); if (off) U.mv(fc, off, 0.35, C.lemon, Y.chip, "easyEase"); }
        var tO = r(1875, -0.2), tH = r(1918, -0.3), tM = r(1945, -0.3), tG = r(1894, -0.2);
        // scrubber jumps: outro -> hook -> middle
        A.hold(pl.fill.property("Scale"), tO, [1100, 100]); A.hold(pl.fill.property("Scale"), tH, [60, 100]); A.hold(pl.fill.property("Scale"), tM, [620, 100]);
        A.setText(pl.time, tH, "0:08 / 8:15"); A.setText(pl.chapter, tH, "•  Hook  >"); A.setText(pl.time, tM, "4:02 / 8:15"); A.setText(pl.chapter, tM, "•  Body  >");
        chOn(2, tO, tH); chOn(0, tH, tM); chOn(1, tM, null); sp.cue(tO, "click", "scrub to outro"); sp.cue(tH, "click", "scrub to hook"); sp.cue(tM, "click", "scrub to middle");
        // END SCREEN in the outro
        var dk = U.box(ui, "ES_dark", PX, PY, PW, PH - 110, 12, C.black, { opa: 0 }); U.mv(dk.property("Opacity"), tO + 0.1, 0.5, 0, 72, "easyEase"); U.mv(dk.property("Opacity"), tH, 0.4, 72, 0, "easyEase");
        var ES = [], ev = U.still(ui, "ES_video", 240.0, px(120), py(150), 480, 270, 10), evb = U.box(ui, "ES_videoB", px(120) - 3, py(150) - 3, 486, 276, 12, null, { stroke: Y.white, sw: 3 });
        var evt = U.txt(ui, "ES_videoT", "Watch next: The Client System", 20, Y.white, px(120), py(150) + 300, { font: A.SEMI, track: 0 });
        var lk = U.box(ui, "ES_link", px(700), py(150), 480, 270, 14, Y.white), lki = U.box(ui, "ES_linkI", px(700) + 30, py(150) + 30, 64, 64, 14, C.lemon), lkc = U.icon(ui, "ES_linkC", "check", px(700) + 62, py(150) + 62, 30, Y.ink, { sw: 3.5 });
        var lkt = U.txt(ui, "ES_linkT", "Book a free\rstrategy call", 34, Y.ink, px(700) + 30, py(150) + 156, { font: A.BOLD, track: -20, leading: 40 }), lku = U.txt(ui, "ES_linkU", "yourchannel.com/call", 18, Y.grey, px(700) + 30, py(150) + 240, { font: A.REG, track: 0 });
        var sub = A.circle(ui, "ES_sub", 150, A.hex("#2d2d2d"), px(640), py(560), { stroke: Y.white, sw: 4 }), subt = U.txt(ui, "ES_subT", "Subscribe", 20, Y.white, px(640), py(560) + 116, { font: A.SEMI, just: "C", track: 0 });
        ES = [ev, evb, evt, lk, lki, lkc, lkt, lku, sub, subt];
        for (var e = 0; e < ES.length; e++) { U.inn(ES[e], tO + 0.25 + Math.min(e, 6) * 0.05, { dy: 0, s0: 90, d: 0.6 }); U.out(ES[e], tH - 0.05, { d: 0.35 }); }
        sp.cue(tO + 0.25, "pop", "end screen");
        var ring = U.box(ui, "ES_ring", px(700) - 10, py(150) - 10, 500, 290, 20, null, { stroke: C.lemon, sw: 8 }); ring.property("Opacity").setValue(0); U.mv(ring.property("Opacity"), tG, 0.35, 0, 100, "easyEase"); U.out(ring, tH - 0.05, { d: 0.3 });
        var big = lemonPill(ui, "BIGASK", "The big ask", 26, px(700), py(150) - 50); pillIn(big, tG + 0.1, { dy: 12 }); U.out(big.bg, tH - 0.05, { d: 0.3 }); U.out(big.txt, tH - 0.05, { d: 0.3 }); sp.cue(tG, "click2", "big ask");
        // HOOK: a hard "book a call" banner too early -> struck
        var bn = U.box(ui, "HB", px(40), py(40), 560, 110, 14, Y.white), bni = U.box(ui, "HB_i", px(40) + 24, py(40) + 22, 66, 66, 12, Y.red), bnt = U.txt(ui, "HB_t", "BOOK A CALL NOW", 30, Y.ink, px(40) + 110, py(40) + 66, { font: XB, track: -10 });
        var HB = [bn, bni, bnt]; for (var hb = 0; hb < 3; hb++) { U.inn(HB[hb], tH + 0.3 + hb * 0.04, { dx: -30, dy: 0, d: 0.6 }); }
        var tx2 = r(1929, -0.1), strike = A.line(ui, "HB_x", [[px(40) - 10, py(40) + 55], [px(40) + 570, py(40) + 55]], Y.ink, 7, Math.max(tx2, tH + 0.9), 0.4);
        fadeTo(HB, Math.max(tx2, tH + 0.9) + 0.3, 35, 0.5); sp.cue(tH + 0.3, "pop", "hook banner"); sp.cue(Math.max(tx2, tH + 0.9), "mini", "banner struck");
        for (var hb2 = 0; hb2 < 3; hb2++) U.out(HB[hb2], tM - 0.1, { d: 0.35 }); U.out(strike, tM - 0.1, { d: 0.35 });
        // MIDDLE: the quick card teaser top-right
        var cw = A.measure(ui, "Free 3-hour course", 26, A.SEMI, -10) + 110, cdx = px(1240) - cw;
        var cd = U.box(ui, "CARD", cdx, py(40), cw, 70, 35, A.hex("#0F0F0F"), { opa: 85 }), cdi = A.circle(ui, "CARD_i", 30, C.lemon, cdx + 40, py(40) + 35), cdt = U.txt(ui, "CARD_t", "Free 3-hour course", 26, Y.white, cdx + 70, py(40) + 45, { font: A.SEMI, track: -10 });
        var cda = U.icon(ui, "CARD_a", "fwd", cdx + cw - 32, py(40) + 35, 18, Y.white, { sw: 3 });
        U.stag([cd, cdi, cdt, cda], tM + 0.25, 0.04, U.inn, { dx: 40, dy: 0, d: 0.7 }); sp.cue(tM + 0.25, "pop", "quick CTA card");
        var cam = U.rig(c, ui, "CANVAS");
        cam.set(PX + PW / 2, PY + PH / 2 + 60, 0.84);
        cam.focus(tO + 0.1, 1.0, PX + PW / 2 + 60, PY + PH / 2, 1.0, "easyEase");
        cam.focus(tG - 0.3, 0.9, px(940), py(300), 1.3, "easyEase");
        cam.focus(tH, 1.0, px(420), py(200), 1.25, "easyEase");
        cam.focus(tM, 1.0, px(1000), py(220), 1.25, "easyEase");
        done(sp);
    });

    // ================================================================ 14 OUTRO (YouTube: chapters panel = the review, then the end screen = two paths)
    if (want("BODY_14_OUTRO")) safe("BODY_14_OUTRO", function () {
        var sp = scene("BODY_14_OUTRO"), c = sp.c, r = sp.r, D = sp.dur;
        var ui = A.comp("BODY_14_UI", 2600, 1500, D, C.bg, "BODY_PARTS");
        var Wn = U.win(ui, "WIN", 100, 80, 2400, 1340, { title: "youtube.com/watch?v=3XRevenueNoHiring" }), X = Wn.x, Yy = Wn.y; ytHead(ui, "YH", X, Yy, Wn.w);
        var PW = 1500, PH = 844, PX = X + 40, PY = Yy + 90, s = PW / 1280;
        var pl = player("BODY_14_PLAYER", D, [sp.t0], [0], { segs: [[20, 300], [306, 700], [706, 1000], [1006, 1260]], time: "11:58 / 12:48", chapter: "•  Outro  >", p0: 1150 });
        var PL_ = ui.layers.add(pl.c); PL_.name = "PLAYER"; PL_.property("Scale").setValue([s * 100, s * 100]); PL_.property("Position").setValue([PX + PW / 2, PY + PH / 2]); U.rmask(PL_, 0, 0, 1280, 720, 12); PL_.collapseTransformation = true;
        function px(x) { return PX + x * s; } function py(y) { return PY + y * s; }
        U.inn(U.txt(ui, "W_title", "How to 3X Service Business Revenue Without Hiring", 30, Y.ink, PX, PY + PH + 50, { font: A.SEMI, track: -15 }), 0.3, { dy: 14 });
        // chapters panel = the review
        var CXp = PX + PW + 40, CW = Wn.w - PW - 120, CYp = PY, tR = r(2033, -0.25);
        var pn = U.box(ui, "CH_panel", CXp, CYp, CW, 844, 16, Y.white, { stroke: C.edge, sw: 2 }), ph = U.txt(ui, "CH_head", "In this video", 26, Y.ink, CXp + 28, CYp + 52, { font: A.BOLD, track: -15 });
        U.stag([pn, ph], 0.25, 0.06, U.inn, { dx: 30, dy: 0, d: 0.8 });
        var tS = r(2061, -0.5), bf = A.pill(ui, "BEFORE", "Before: stuck at your current revenue", 20, CXp + 28, CYp + 110, { plain: true }); pillIn(bf, tS, { dy: 12 }); sp.cue(tS, "pop", "before");
        var CH = [["Pricing", 120.0], ["Client retention", 330.0], ["Systems", 560.0]], tK = r(2070, -0.25), CK = [];
        for (var k = 0; k < 3; k++) {
            var ry = CYp + 170 + k * 150, th = U.still(ui, "CH_" + k + "_th", CH[k][1], CXp + 28, ry, 200, 113, 8), nm = U.txt(ui, "CH_" + k + "_n", CH[k][0], 24, Y.ink, CXp + 250, ry + 46, { font: A.SEMI, track: -15 });
            var ts = U.txt(ui, "CH_" + k + "_t", ["1:12", "4:40", "8:05"][k], 16, Y.blue, CXp + 250, ry + 76, { font: A.SEMI, track: 0 });
            U.stag([th, nm, ts], tR + 0.1 + k * 0.1, 0.03, U.inn, { dy: 18, d: 0.7 });
            var ck = A.circle(ui, "CH_" + k + "_ok", 40, C.lemon, CXp + CW - 60, ry + 56), cki = U.icon(ui, "CH_" + k + "_okI", "check", CXp + CW - 60, ry + 56, 22, Y.ink, { sw: 3 });
            U.inn(ck, tK + k * 0.25, { dy: 0, s0: 40, d: 0.5, ease: "expoOut" }); U.inn(cki, tK + k * 0.25 + 0.06, { dy: 0, s0: 40, d: 0.5, ease: "expoOut" }); sp.cue(tK + k * 0.25, "click", "chapter checked " + k);
        }
        sp.cue(tR, "pop", "chapters panel");
        var nw = lemonPill(ui, "NOW", "Now: you know the 3 things holding you back", 20, CXp + 28, CYp + 650); pillIn(nw, r(2068, -0.15), { dy: 12 });   // client 2026-10-23: a bit sooner - on "now"
        // client 2026-10-23: no end-screen boxes ("not how booking a call works on YouTube") - the camera settles on him in the player
        var tP = r(2079, -0.2);
        var cam = U.rig(c, ui, "CANVAS");
        cam.set(1300, 740, 0.68);
        cam.focus(0.1, 1.0, 1300, 700, 0.74, "easyEase");
        cam.focus(tR - 0.3, 1.0, CXp + CW / 2 - 60, CYp + 400, 1.15, "easyEase");
        cam.focus(tP - 0.3, 1.6, PX + PW / 2, PY + PH / 2 - 30, 1.12, "easyEase");
        done(sp);
    });

    // ================================================================ 15 FUNNEL (three real YouTube videos, each end screen sends one step down -> a Calendly booking page)
    if (want("BODY_15_FUNNEL")) safe("BODY_15_FUNNEL", function () {
        var sp = scene("BODY_15_FUNNEL"), c = sp.c, r = sp.r, D = sp.dur, CB = A.hex("#006BFF");
        var ui = A.comp("BODY_15_UI", 4700, 1500, D, C.bg, "BODY_PARTS");
        var V = [["Top of funnel", "5 Mistakes Every Coach Makes", "8.6K views", 610.0, 2190, ["5", "MISTAKES"]], ["Middle of funnel", "The 3-Step Client System", "3.1K views", 333.0, 2198, ["3-STEP", "SYSTEM"]], ["Bottom of funnel", CTITLE, "1.4K views", 470.0, 2214, ["FREE", "COURSE"]]];
        var XS = [150, 1350, 2550], VY = 420, VW = 960, VH = 540, tt0 = [];
        for (var i = 0; i < 3; i++) {
            var x = XS[i], ti = r(V[i][4], -0.3); tt0.push(ti);
            var lab = A.pill(ui, "V" + i + "_lab", V[i][0], 24, x, VY - 60, { plain: true }); if (i === 2) { A.boxFill(lab.bg).setValue(C.lemon); ink(lab.txt); }
            var card = U.box(ui, "V" + i + "_card", x, VY, VW, VH + 190, 20, Y.white, { stroke: C.edge, sw: 2 });
            var th = (i === 2) ? courseThumb(ui, "V" + i + "_th", x + 20, VY + 20, VW - 40, VH - 40, 12) : U.still(ui, "V" + i + "_th", V[i][3], x + 20, VY + 20, VW - 40, VH - 40, 12);
            var b1 = A.rrect(ui, "V" + i + "_b1", A.measure(ui, V[i][5][0], 64, XB, -20) + 40, 88, 10, C.lemon, x + 50, VY + 92, { anchor: "L" }), t1 = A.text(ui, "V" + i + "_t1", V[i][5][0], 64, C.ink, x + 70, VY + 114, { font: XB, track: -20 });
            var b2 = A.rrect(ui, "V" + i + "_b2", A.measure(ui, V[i][5][1], 64, XB, -20) + 40, 88, 10, Y.ink, x + 50, VY + 192, { anchor: "L" }), t2 = A.text(ui, "V" + i + "_t2", V[i][5][1], 64, C.white, x + 70, VY + 214, { font: XB, track: -20 });
            var tl = U.txt(ui, "V" + i + "_title", V[i][1], 34, Y.ink, x + 24, VY + VH + 50, { font: A.SEMI, track: -15 }), vw = U.txt(ui, "V" + i + "_views", "Your Channel  •  " + V[i][2], 22, Y.grey, x + 24, VY + VH + 92, { font: A.REG, track: 0 });
            // all three videos are on screen from the start (dimmed), each lights up and gets its funnel label on its word
            if (i === 2 && CT) { b1.enabled = false; t1.enabled = false; b2.enabled = false; t2.enabled = false; }   // the real thumbnail has its own text
            var L = [card, th, b1, t1, b2, t2, tl, vw], tin = 0.15 + i * 0.12;
            for (var q2 = 0; q2 < L.length; q2++) { U.inn(L[q2], tin + Math.min(q2, 6) * 0.03, { dy: 30, d: 0.8, opa: 35 }); U.to(L[q2].property("Opacity"), ti, 0.5, 100, "easyEase"); }
            pillIn(lab, ti, { dy: 14 });
            sp.cue(ti, "pop", V[i][0]);
            if (i < 2) { var ta = ti + 0.9, a = A.line(ui, "ARR" + i, [[x + VW + 30, VY + 300], [XS[i + 1] - 30, VY + 300]], Y.ink, 5, ta, 0.5); var hd = A.line(ui, "ARRH" + i, [[XS[i + 1] - 48, VY + 282], [XS[i + 1] - 30, VY + 300], [XS[i + 1] - 48, VY + 318]], Y.ink, 5, ta + 0.4, 0.2); var al = U.txt(ui, "ARRT" + i, "End screen", 20, Y.grey, (x + VW + XS[i + 1]) / 2, VY + 278, { font: A.MED, just: "C", track: 0 }); U.inn(al, ta + 0.2, { dy: 10 }); }
        }
        // Calendly booking page
        var tC = r(2236, -0.45), KX = 3780, KY = 300, KW = 820, KH = 900, K = [];
        K.push(U.box(ui, "K_card", KX, KY, KW, KH, 18, Y.white, { stroke: C.edge, sw: 2 }));
        K.push(A.circle(ui, "K_av", 64, A.hex("#2d2d2d"), KX + 72, KY + 76)); K.push(U.txt(ui, "K_who", "Your Channel", 20, Y.grey, KX + 120, KY + 68, { font: A.MED, track: 0 }));
        K.push(U.txt(ui, "K_title", "Strategy Call", 36, Y.ink, KX + 120, KY + 106, { font: A.BOLD, track: -20 })); K.push(U.txt(ui, "K_len", "30 min  •  Video call", 18, Y.grey, KX + 120, KY + 136, { font: A.REG, track: 0 }));
        K.push(A.line(ui, "K_div", [[KX + 30, KY + 170], [KX + KW - 30, KY + 170]], Y.line, 2));
        K.push(U.txt(ui, "K_sel", "Select a Date & Time", 24, Y.ink, KX + 40, KY + 220, { font: A.SEMI, track: -10 })); K.push(U.txt(ui, "K_month", "October 2026", 20, Y.ink, KX + 40, KY + 262, { font: A.REG, track: 0 }));
        var dn = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]; for (var d = 0; d < 7; d++) K.push(U.txt(ui, "K_dn" + d, dn[d], 13, Y.grey, KX + 70 + d * 66, KY + 306, { font: A.MED, just: "C", track: 20 }));
        var avail = { 22: 1, 23: 1, 27: 1, 28: 1, 29: 1, 30: 1 }, selC = null;
        for (var day = 19; day <= 31; day++) {
            var idx = day - 19, col = idx % 7, row = Math.floor(idx / 7), cx = KX + 70 + col * 66, cy = KY + 350 + row * 66;
            if (avail[day]) { var ac = A.circle(ui, "K_a" + day, 50, A.hex("#E6F0FF"), cx, cy); K.push(ac); if (day === 23) selC = ac; }
            K.push(U.txt(ui, "K_d" + day, String(day), 18, avail[day] ? CB : A.hex("#9A9A9A"), cx, cy + 7, { font: avail[day] ? A.BOLD : A.REG, just: "C", track: 0 }));
        }
        var slots = ["9:00am", "10:30am", "1:00pm"], SLB = [];
        for (var s2 = 0; s2 < 3; s2++) { var sb = U.box(ui, "K_s" + s2, KX + 40, KY + 520 + s2 * 80, KW - 80, 64, 8, Y.white, { stroke: CB, sw: 2 }); SLB.push(sb); K.push(sb); K.push(U.txt(ui, "K_st" + s2, slots[s2], 22, CB, KX + KW / 2, KY + 560 + s2 * 80, { font: A.SEMI, just: "C", track: 0 })); }
        for (var k2 = 0; k2 < K.length; k2++) U.inn(K[k2], tC + Math.min(k2, 10) * 0.03, { dy: 30, d: 0.8 });
        sp.cue(tC, "pop", "booking page");
        var arr = A.line(ui, "ARR2", [[XS[2] + VW + 30, VY + 300], [KX - 30, VY + 300]], Y.ink, 5, tC - 0.2, 0.5), arrh = A.line(ui, "ARRH2", [[KX - 48, VY + 282], [KX - 30, VY + 300], [KX - 48, VY + 318]], Y.ink, 5, tC + 0.2, 0.2);
        var tk = r(2240, -0.1), cur = U.cursor(ui, "CURSOR", KX + KW + 120, KY + 900);
        U.click(ui, cur, [KX + KW + 120, KY + 900], [KX + KW / 2, KY + 632], tk, { glide: 0.6 });
        var on = U.box(ui, "K_on", KX + 40, KY + 600, KW - 80, 64, 8, CB, { opa: 0 }), ont = U.txt(ui, "K_onT", "Booked: Fri 10:30am", 22, Y.white, KX + KW / 2, KY + 640, { font: A.SEMI, just: "C", track: 0 }); ont.property("Opacity").setValue(0);
        U.mv(on.property("Opacity"), tk + 0.05, 0.3, 0, 100, "easyEase"); U.mv(ont.property("Opacity"), tk + 0.1, 0.3, 0, 100, "easyEase");
        var bk = lemonPill(ui, "BOOKED", "Booked call", 28, KX + KW - 220, KY - 50); pillIn(bk, tk + 0.25, { dy: 12 }); sp.cue(tk, "ok", "booked");
        cur.moveToBeginning();
        var cam = U.rig(c, ui, "CANVAS");
        cam.set(XS[1] + VW / 2, 760, 0.5);
        cam.focus(0.1, 2.6, XS[1] + VW / 2 - 300, 760, 0.6, "easyEase");   // wide on the whole chain while he sets it up
        for (var cI = 0; cI < 3; cI++) cam.focus(tt0[cI] - 0.35, 1.0, XS[cI] + VW / 2 + (cI ? -200 : 0), 760, 0.9, "easyEase");
        cam.focus(tC - 0.35, 1.0, KX + KW / 2 - 150, 760, 0.95, "easyEase");
        done(sp);
    });

    // ================================================================ overlays (left of the host, who sits right of centre): Apple-style morph cards with real app UI
    var OX = 60, OW = 380;
    // 04 5P RAIL: Apple Notes checklist, the P being explained lights up, with his example under it
    if (want("BODY_04_5P_RAIL")) safe("BODY_04_5P_RAIL", function () {
        var sp = scene("BODY_04_5P_RAIL"), c = sp.c, r = sp.r, D = sp.dur, H = 640, Y0 = 210, NY = A.hex("#E0A800");
        var crd = U.morphCard(c, "CARD", OX + OW / 2, Y0 + H / 2, OW, H, 0.05, { w0: 160, h0: 52 }); sp.cue(0.05, "pop", "notes card");
        var tc = 0.6, hd = [U.icon(c, "N_back", "back", OX + 30, Y0 + 40, 18, NY, { sw: 2.6 }), U.txt(c, "N_backT", "Notes", 18, NY, OX + 46, Y0 + 46, { font: A.MED, track: 0 }), U.txt(c, "N_title", "The 5P hook", 30, Y.ink, OX + 28, Y0 + 100, { font: A.BOLD, track: -20 })];
        U.stag(hd, tc, 0.05, U.inn, { dy: 14 });
        var P = [["Proof", 662, "\"I've helped dozens triple\rrevenue without hiring.\""], ["Promise", 692, "\"I'll show you exactly\rhow they did it.\""], ["Plant", 715, "\"Fully booked, working\r60-hour weeks, hiring feels\rlike the only way.\""], ["Pivot", 790, "\"Hiring is the last thing\ryou need to fix.\""], ["Plan", 829, "\"The three changes we\rmake with every client.\""]], ON = [];
        for (var i = 0; i < 5; i++) ON.push(r(P[i][1], -0.15));
        var EX = [];
        for (var k = 0; k < 5; k++) {
            var y = Y0 + 160 + k * 56, hv = U.box(c, "R" + k + "_hv", OX + 14, y - 26, OW - 28, 48, 10, C.lemon, { opa: 0 });
            var cir = A.circle(c, "R" + k + "_c", 26, null, OX + 44, y - 2, { stroke: A.hex("#C7C7CC"), sw: 2 }), dn = A.circle(c, "R" + k + "_done", 26, NY, OX + 44, y - 2), dk = U.icon(c, "R" + k + "_doneI", "check", OX + 44, y - 2, 16, Y.white, { sw: 3 });
            dn.property("Opacity").setValue(0); dk.property("Opacity").setValue(0);
            var tx = U.txt(c, "R" + k + "_t", P[k][0], 24, Y.ink, OX + 70, y + 7, { font: A.MED, track: -10 });
            U.stag([cir, tx], tc + 0.15 + k * 0.06, 0.03, U.inn, { dy: 12 });
            U.mv(hv.property("Opacity"), ON[k], 0.35, 0, 100, "easyEase"); sp.cue(ON[k], "click", "P " + P[k][0]);
            if (k < 4) { U.mv(hv.property("Opacity"), ON[k + 1], 0.35, 100, 0, "easyEase"); U.mv(dn.property("Opacity"), ON[k + 1], 0.3, 0, 100, "easyEase"); U.mv(dk.property("Opacity"), ON[k + 1] + 0.05, 0.3, 0, 100, "easyEase"); U.mv(dn.property("Scale"), ON[k + 1], 0.45, [50, 50], [100, 100], "expoOut"); }
            // his example for this P, at the bottom of the note
            var ex = U.txt(c, "EX_" + k, P[k][2], 19, Y.grey, OX + 28, Y0 + 486, { font: A.REG, track: 0, leading: 26 }); ex.property("Opacity").setValue(0);
            U.mv(ex.property("Opacity"), ON[k] + 0.4, 0.4, 0, 100, "easyEase"); if (k < 4) U.mv(ex.property("Opacity"), ON[k + 1] - 0.3, 0.3, 100, 0, "easyEase");
        }
        var sep = A.rrect(c, "SEP", OW - 56, 2, 1, Y.line, OX + 28, Y0 + 452, { anchor: "L" }); U.inn(sep, tc + 0.5, { dy: 0 });
        var exl = U.txt(c, "EX_lab", "EXAMPLE", 13, A.hex("#8E8E93"), OX + 28, Y0 + 478 - 14, { font: A.SEMI, track: 80 }); U.inn(exl, ON[0] + 0.3, { dy: 8 });
        done(sp);
    });

    // 09 QUESTION: Apple Notes bullet, statement -> question, then "answer it on camera" (REC chip)
    if (want("BODY_09_QUESTION")) safe("BODY_09_QUESTION", function () {
        var sp = scene("BODY_09_QUESTION"), c = sp.c, r = sp.r, D = sp.dur, H = 470, Y0 = 300, NY = A.hex("#E0A800");
        var tS = Math.max(0.3, r(1394, -0.6)), tQ = r(1415, -0.2), tA = r(1429, -0.2);
        U.morphCard(c, "CARD", OX + OW / 2, Y0 + H / 2, OW, H, tS, { w0: 160, h0: 52 }); sp.cue(tS, "pop", "notes card");
        var hd = [U.icon(c, "N_back", "back", OX + 30, Y0 + 40, 18, NY, { sw: 2.6 }), U.txt(c, "N_backT", "Notes", 18, NY, OX + 46, Y0 + 46, { font: A.MED, track: 0 }), U.txt(c, "N_title", "Pricing", 30, Y.ink, OX + 28, Y0 + 100, { font: A.BOLD, track: -20 })];
        U.stag(hd, tS + 0.5, 0.05, U.inn, { dy: 14 });
        var dot = A.circle(c, "B_dot", 10, Y.ink, OX + 38, Y0 + 152), st = U.txt(c, "B_stmt", "Raise prices on\rexisting clients", 26, Y.ink, OX + 58, Y0 + 160, { font: A.REG, track: -10, leading: 34 });
        U.inn(dot, tS + 0.7, { dy: 10 }); U.inn(st, tS + 0.75, { dy: 10 });
        var lb1 = A.pill(c, "LAB_s", "Statement", 16, OX + 28, Y0 + 262, { plain: true }); pillIn(lb1, tS + 0.9, { dy: 10 });
        U.out(st, tQ - 0.3, { dy: -10, d: 0.35 }); U.out(lb1.bg, tQ - 0.3, { d: 0.3 }); U.out(lb1.txt, tQ - 0.3, { d: 0.3 });
        var qs = U.txt(c, "B_q", "How do I raise prices\rwithout losing clients?", 26, Y.ink, OX + 58, Y0 + 160, { font: A.MED, track: -10, leading: 34 }); U.inn(qs, tQ, { dy: 12 });
        var lb2 = lemonPill(c, "LAB_q", "Question", 16, OX + 28, Y0 + 262); pillIn(lb2, tQ + 0.15, { dy: 10 }); sp.cue(tQ, "click2", "statement to question");
        var rec = U.box(c, "REC", OX + 28, Y0 + 330, 230, 56, 28, A.hex("#1C1C1E")), rd = A.circle(c, "REC_d", 16, A.hex("#FF3B30"), OX + 56, Y0 + 358), rt = U.txt(c, "REC_t", "REC  00:00", 20, Y.white, OX + 76, Y0 + 365, { font: A.SEMI, track: 10 });
        rt.property("Source Text").expression = "var v = Math.max(0, Math.floor(time - " + tA.toFixed(2) + ")); \"REC  00:\" + (v < 10 ? \"0\" : \"\") + v;";
        rd.property("Opacity").expression = "value * (Math.floor(time * 2) % 2 ? 0.35 : 1)";   // blink on top of its fade-in
        U.stag([rec, rd, rt], tA, 0.04, U.inn, { dy: 12 });
        var an = U.txt(c, "ANS", "Answer it on camera", 18, Y.grey, OX + 28, Y0 + 420, { font: A.MED, track: 0 }); U.inn(an, tA + 0.2, { dy: 8 }); sp.cue(tA, "pop", "REC");
        done(sp);
    });

    // 12 COURSE: YouTube description box "...more" expands: chapters (re-hooks, open loops) + the free course link
    if (want("BODY_12_COURSE")) safe("BODY_12_COURSE", function () {
        var sp = scene("BODY_12_COURSE"), c = sp.c, r = sp.r, D = sp.dur, H = 190, Y0 = 340;   // client 2026-10-23: only re-hooks, open loops and the free course
        var t0 = Math.max(0.05, r(1764, -0.9));
        U.morphCard(c, "CARD", OX + OW / 2, Y0 + H / 2, OW, H, t0, { w0: 150, h0: 50, fill: Y.chip, stroke: false, r: 16 }); sp.cue(t0, "pop", "description expands");
        var CH = [["0:00", "Re-hooks", 1764], ["4:12", "Open loops", 1766]];
        for (var k = 0; k < 2; k++) { var y = Y0 + 56 + k * 40, ts = U.txt(c, "D_ts" + k, CH[k][0], 19, Y.blue, OX + 26, y, { font: A.MED, track: 0 }), tn = U.txt(c, "D_tn" + k, CH[k][1], 19, Y.ink, OX + 86, y, { font: A.REG, track: 0 }); var tk = Math.max(t0 + 0.6, r(CH[k][2], -0.2)); U.inn(ts, tk, { dy: 10 }); U.inn(tn, tk + 0.04, { dy: 10 }); sp.cue(tk, "click", CH[k][1]); }
        // user 2026-10-21: no URL; one clean "Link is in the description" at the bottom centre of the frame
        var tf = r(1779, -0.3), lnk = U.txt(c, "D_link", "FREE 3-hour course", 22, Y.ink, OX + 26, Y0 + 150, { font: A.SEMI, track: -5 });
        var lb = A.rrect(c, "D_free", A.measure(c, "FREE 3-hour course", 22, A.SEMI, -5) + 16, 34, 7, C.lemon, OX + 18, Y0 + 142, { anchor: "L", opa: 0 }); lb.moveAfter(lnk);
        U.inn(lnk, tf, { dy: 10 }); U.mv(lb.property("Opacity"), tf + 0.3, 0.5, 0, 100, "easyEase"); sp.cue(tf, "pop", "free course");
        // client 2026-10-23: the "Link is in the description" pill was not up long enough -> removed
        done(sp);
    });

    // 16 RECAP: a blank Google Doc fills with the template's parts and gets its name
    if (want("BODY_16_RECAP")) safe("BODY_16_RECAP", function () {
        var sp = scene("BODY_16_RECAP"), c = sp.c, r = sp.r, D = sp.dur, H = 520, Y0 = 280;
        U.morphCard(c, "CARD", OX + OW / 2, Y0 + H / 2, OW, H, 0.05, { w0: 160, h0: 52 }); sp.cue(0.05, "pop", "doc card");
        var ic = U.box(c, "D_icon", OX + 24, Y0 + 22, 26, 34, 4, A.hex("#4285F4")); for (var i = 0; i < 3; i++) A.rrect(c, "D_il" + i, 14, 3, 1, Y.white, OX + 30, Y0 + 34 + i * 6, { anchor: "L" });
        var tt = U.txt(c, "D_title", "Untitled document", 20, Y.ink, OX + 62, Y0 + 46, { font: A.REG, track: 0 });
        var bar = U.box(c, "D_bar", OX + 16, Y0 + 72, OW - 32, 30, 15, A.hex("#EDF2FA"));
        U.stag([ic, tt, bar], 0.5, 0.05, U.inn, { dy: 10 });
        var cur = A.rrect(c, "D_caret", 2, 30, 1, Y.ink, OX + 34, Y0 + 150); cur.property("Opacity").expression = "Math.floor(time * 2) % 2 ? 0 : 100";
        var RW = [["Hook", "5P: proof, promise, plant, pivot, plan", 2276], ["Body", "1-2-3: three points, three sub points", 2282], ["Outro", "Review + two paths", 2292]];   // he names only hook + body; the outro row lands on "entire template"
        for (var k = 0; k < 3; k++) {
            var y = Y0 + 160 + k * 92, tk = r(RW[k][2], -0.2), h = U.txt(c, "D_h" + k, RW[k][0], 26, Y.ink, OX + 30, y, { font: A.BOLD, track: -15 }), s = U.txt(c, "D_s" + k, RW[k][1], 17, Y.grey, OX + 30, y + 30, { font: A.REG, track: 0 });
            U.inn(h, tk, { dy: 12 }); U.inn(s, tk + 0.06, { dy: 12 }); sp.cue(tk, "click", RW[k][0]);
            U.to(cur.property("Position"), tk, 0.3, [OX + 34, y + 60], "easyEase");
        }
        var tn = r(2290, -0.2); A.setText(tt, tn, "Script template");
        var hl = A.rrect(c, "D_thl", A.measure(c, "Script template", 20, A.REG, 0) + 12, 30, 6, C.lemon, OX + 56, Y0 + 39, { anchor: "L", opa: 0 }); hl.moveAfter(tt); U.mv(hl.property("Opacity"), tn, 0.35, 0, 100, "easyEase");
        var ok = A.circle(c, "D_ok", 40, C.lemon, OX + OW - 40, Y0 + 40), oki = U.icon(c, "D_okI", "check", OX + OW - 40, Y0 + 40, 22, Y.ink, { sw: 3 });
        U.inn(ok, tn + 0.15, { dy: 0, s0: 40, ease: "expoOut", d: 0.5 }); U.inn(oki, tn + 0.2, { dy: 0, s0: 40, ease: "expoOut", d: 0.5 }); sp.cue(tn, "ok", "template named");
        done(sp);
    });

    // 17 CTA: the free course page card - what's inside, booked-call notifications stack to 10+, "Enroll free" gets clicked
    if (want("BODY_17_CTA")) safe("BODY_17_CTA", function () {
        var sp = scene("BODY_17_CTA"), c = sp.c, r = sp.r, D = sp.dur, H = 720, Y0 = 120;   // client 2026-10-22: host right -> card left; the dog now lies right of the card (x > 480 px) so it stays visible
        sp.big = 1.12;
        var t0 = Math.max(0.05, r(2451, -0.7));
        U.morphCard(c, "CARD", OX + OW / 2, Y0 + H / 2, OW, H, t0, { w0: 170, h0: 54 }); sp.cue(t0, "pop", "course card");
        var th = courseThumb(c, "C_th", OX + 18, Y0 + 18, OW - 36, 194, 14), tb = A.rrect(c, "C_thb", A.measure(c, "3-HOUR COURSE", 30, XB, -10) + 28, 46, 8, C.lemon, OX + 34, Y0 + 56, { anchor: "L" }), tbt = A.text(c, "C_tht", "3-HOUR COURSE", 30, C.ink, OX + 48, Y0 + 67, { font: XB, track: -10 });
        if (CT) { tb.enabled = false; tbt.enabled = false; }
        var tt = U.txt(c, "C_title", "Full YouTube Course for\rCoaches & Agencies (3 Hours)", 23, Y.ink, OX + 24, Y0 + 250, { font: A.BOLD, track: -20, leading: 29 }), mt = U.txt(c, "C_meta", "Free  •  3 hours  •  16 lessons", 17, Y.grey, OX + 24, Y0 + 308, { font: A.REG, track: 0 });   // client: his title, 16 lessons
        U.stag([th, tb, tbt, tt, mt], t0 + 0.45, 0.05, U.inn, { dy: 14 });
        var MD = [["Top-to-bottom funnel videos", 2472], ["Thumbnails", 2493], ["Coming up with ideas", 2496]];
        for (var k = 0; k < 3; k++) {
            var y = Y0 + 360 + k * 46, tk = Math.max(t0 + 0.8, r(MD[k][1], -0.2)), ck = A.circle(c, "M" + k + "_c", 28, C.lemon, OX + 38, y - 6), cki = U.icon(c, "M" + k + "_ci", "check", OX + 38, y - 6, 16, Y.ink, { sw: 3 });
            var mx = U.txt(c, "M" + k + "_t", MD[k][0], 18, Y.ink, OX + 62, y, { font: A.MED, track: -5 });
            U.stag([ck, cki, mx], tk, 0.04, U.inn, { dy: 10 }); sp.cue(tk, "click", "module " + k);
        }
        // booked-call notifications stack, counter to 10+
        var tn = r(2506, -0.35), NT = [];
        for (var n = 0; n < 3; n++) {
            var ny = Y0 + 524 + n * 10, nb = U.box(c, "N" + n, OX + 24 + n * 6, ny - n * 18, OW - 48 - n * 12, 64, 14, Y.white, { stroke: C.edge, sw: 2 }), ni = A.rrect(c, "N" + n + "_i", 34, 34, 8, A.hex("#006BFF"), OX + 56 + n * 6, ny - n * 18 + 32);
            var ntx = U.txt(c, "N" + n + "_t", "New call booked", 17, Y.ink, OX + 84 + n * 6, ny - n * 18 + 30, { font: A.SEMI, track: 0 }), nts = U.txt(c, "N" + n + "_s", ["Fri 10:30am", "Thu 2:00pm", "Mon 9:00am"][n], 14, Y.grey, OX + 84 + n * 6, ny - n * 18 + 50, { font: A.REG, track: 0 });
            U.stag([nb, ni, ntx, nts], tn + (2 - n) * 0.18, 0.03, U.inn, { dy: -24, d: 0.6 }); NT.push(nb);
        }
        sp.cue(tn, "pop", "booked notifications");
        var cnt = U.txt(c, "C_cnt", "10+", 40, Y.ink, OX + 24, Y0 + 650, { font: A.BOLD, track: -20 }), cl = U.txt(c, "C_cntL", "sales calls / month", 18, Y.grey, OX + 100, Y0 + 644, { font: A.MED, track: 0 });
        A.counter(cnt, tn + 0.3, tn + 1.2, 0, 10, "", "+"); U.inn(cnt, tn + 0.3, { dy: 10 }); U.inn(cl, tn + 0.35, { dy: 10 }); sp.cue(tn + 0.3, "count", "10+ calls");
        // client 2026-10-23: "there's no enrollment" -> no enroll button / click
        done(sp);
    });

    A.save();
    return OUT.join(" | ") + (A.LOG.length ? " | LOG " + A.LOG.slice(0, 10).join("; ") : "");
})();
