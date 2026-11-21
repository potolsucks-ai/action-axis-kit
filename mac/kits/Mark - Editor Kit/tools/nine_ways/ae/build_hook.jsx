// build_hook.jsx -- 9 Ways hook (0:00 -> "Let's jump in."), Cashflow client look: warm-white paper stage, IBM Plex Mono only (weights for hierarchy),
// deep teal ink, emerald / lamp amber / red pen, red-pen marker marks (A.pen), static camera, smooth ease, NO SHADOWS (user 2026-10-19).
// Revision 5 (user 2026-10-19): back to the first colour theme (lamp amber accent, red pen); Revision 4's lemon green dropped.
// Revision 3 (user notes 2026-10-19): minimal Apple-style text only (appleIn), S1 one line at a time, S2 hierarchy / no overlaps, S5 only the way names blur.
// Revision 2 (user notes 2026-10-19): S1 three different caption treatments, slower; S2 no shadows + "amended" stamps + document flood;
// S3 real TikTok-style UI swiping through real-looking bad advice; S4 practical CPA licence card / team / clients / savings; S5 9-way roadmap,
// every way blurred, the way being talked about unblurs (cards are precomps RM_card_N, reused later in the body).
// Cues: data/hook_spec.json (py/hook_spec.py, edit seconds). Host re-cut from the placed A-roll (data/timeline.json), audio off. Optional HOOK_ONLY.
$.evalFile(new File("F:/Adobe PR X Claude/9 ways/_pipeline/ae/lib.jsx"));
(function () {
    var A = CF, C = CF.C, f = CF.f, OUT = [], LEAD = 0.03, ROOT = "F:/Adobe PR X Claude/9 ways/";
    var ONLY = (typeof HOOK_ONLY !== "undefined" && HOOK_ONLY) ? HOOK_ONLY : null;
    function want(n) { if (!ONLY) return true; for (var i = 0; i < ONLY.length; i++) if (ONLY[i] === n) return true; return false; }
    function rd(p) { var fl = new File(p); fl.encoding = "UTF-8"; fl.open("r"); var j = eval("(" + fl.read() + ")"); fl.close(); return j; }
    var SPEC = rd(ROOT + "_pipeline/data/hook_spec.json"), S = {};
    for (var q = 0; q < SPEC.length; q++) S[SPEC[q].id] = SPEC[q];
    function safe(n, fn) { try { fn(); OUT.push(n + " ok"); } catch (e) { var m = "?", ln = "?"; try { m = e.message; } catch (e1) {} try { ln = e.line; } catch (e2) {} OUT.push(n + " ERR " + m + " line " + ln); } }
    function measure(c, str, size, font, track) { var l = A.text(c, "_m", str, size, C.ink, 0, 0, { font: font, track: track }); var w = A.width(l); l.remove(); return w; }
    function nul(c, name, x, y) { var n = c.layers.addNull(c.duration); n.name = name; n.property("Anchor Point").setValue([50, 50]); n.property("Position").setValue([x, y]); return n; }
    function footage(clip) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FootageItem && it.name === clip + ".mp4") return it; }
        var ft = app.project.importFile(new ImportOptions(new File(ROOT + "Footage/" + clip + ".mp4"))); ft.parentFolder = A.folder("FOOTAGE"); return ft;
    }
    function sub(name, w, h, dur, bg) { var keep = A.FOLDER; A.FOLDER = "PARTS"; var p = A.comp(name, dur, bg || C.black); A.FOLDER = keep; p.width = w; p.height = h; return p; }
    // host re-cut from the placed A-roll between T0 and T0 + dur (edit seconds); optional window size / scale / position
    function hostComp(name, T0, dur, w, h, sc, px, py) {
        var p = sub(name, w || A.W, h || A.H, dur), AR = A.TIMELINE.aroll, t1 = T0 + dur;
        for (var i = 0; i < AR.length; i++) {
            var a = AR[i][1], b = AR[i][2]; if (b <= T0 || a >= t1) continue;
            var L = p.layers.add(footage(AR[i][0])); L.audioEnabled = false;
            L.startTime = (a - T0) - AR[i][3]; L.inPoint = Math.max(0, a - T0); L.outPoint = Math.min(dur, b - T0);
            if (sc) { L.property("Scale").setValue([sc, sc]); L.property("Position").setValue([px, py]); }
        }
        return p;
    }
    function roundMask(layer, w, h, r) {
        var m = layer.Masks.addProperty("ADBE Mask Atom"); m.maskMode = MaskMode.ADD;
        var k = 0.5523 * r, s = new Shape();
        s.vertices = [[r, 0], [w - r, 0], [w, r], [w, h - r], [w - r, h], [r, h], [0, h - r], [0, r]];
        s.inTangents = [[-k, 0], [0, 0], [0, -k], [0, 0], [k, 0], [0, 0], [0, k], [0, 0]];
        s.outTangents = [[0, 0], [k, 0], [0, 0], [0, k], [0, 0], [-k, 0], [0, 0], [0, -k]]; s.closed = true;
        m.property("ADBE Mask Shape").setValue(s); return m;
    }
    // facecam PiP (no shadow): rounded portrait window on the right, live host
    var PIP = { w: 440, h: 540, x: 1640, y: 560, s: 70, px: 185, py: 347 };
    function addPip(c, sp) {
        var L = c.layers.add(hostComp("PIP_" + sp.id, sp.t0, c.duration, PIP.w, PIP.h, PIP.s, PIP.px, PIP.py)); L.name = "FACECAM"; L.property("Position").setValue([PIP.x, PIP.y]);
        roundMask(L, PIP.w, PIP.h, 34);
        var ring = A.rrect(c, "PIP_ring", PIP.w, PIP.h, 34, null, PIP.x, PIP.y, { stroke: C.card, sw: 6 });
        var lay = [L, ring]; for (var i = 0; i < lay.length; i++) { A.fadeIn(lay[i], 0.0, 6); A.anim(lay[i].property("Scale"), 0.0, 8, [92, 92], [100, 100]); }
        return lay;
    }
    function kicker(c, str, x, y, t) {
        var d = A.circle(c, "K_dot", 20, C.accDeep, x + 10, y - 13), k = A.text(c, "KICKER", str, 38, C.sec, x + 30, y, { font: A.SEMI, track: -15 });
        A.fadeIn(d, t, 5); A.fadeIn(k, t, 6); A.slideUp(k, t, 8, 14); return [d, k];
    }
    function card(c, name, w, h, x, y, fill, stroke) { return A.rrect(c, name, w, h, 22, fill || C.card, x, y, { stroke: stroke || C.slot, sw: 2 }); }
    function group(c, name, x, y, layers) { var g = nul(c, name, x, y); for (var i = 0; i < layers.length; i++) layers[i].parent = g; return g; }
    // one shape layer = one small document (paper + 3 grey lines), centred at x,y
    function docShape(c, name, w, h, x, y) {
        var l = A.shape(c, name), g = A.group(l, "paper"), r = g.property("Contents").addProperty("ADBE Vector Shape - Rect");
        r.property("Size").setValue([w, h]); r.property("Roundness").setValue(10); A.stroke(g, C.slot, 2); A.fill(g, C.card);
        for (var i = 0; i < 4; i++) {
            var gl = A.group(l, "ln" + i), rr = gl.property("Contents").addProperty("ADBE Vector Shape - Rect"), lw = (i === 3 ? 0.55 : 0.8) * w;
            rr.property("Size").setValue([lw, 6]); rr.property("Roundness").setValue(3); rr.property("Position").setValue([-(0.8 * w - lw) / 2, -h / 2 + 40 + i * 22]); A.fill(gl, C.slot);
        }
        l.property("Position").setValue([x, y]); return l;
    }
    // text reveals: ONE minimal, Apple-like style everywhere (user 2026-10-19: never the tracking spread-in, no typewriter):
    // soft fade-up with a small rise and a slight blur-to-sharp, smooth ease-out
    function appleIn(l, t, n) {
        n = n || 8; var p = l.property("Position"), v = p.value;
        l.property("Opacity").setValue(0); A.anim(l.property("Opacity"), t, n, 0, 100);
        A.anim(p, t, n + 2, [v[0], v[1] + 14], v);
        var b = l.property("Effects").addProperty("ADBE Gaussian Blur 2"); A.anim(b.property("ADBE Gaussian Blur 2-0001"), t, n, 8, 0);
    }
    function appleOut(l, t, n) { A.anim(l.property("Opacity"), t, n || 4, 100, 0, "io"); }

    // ================================================================ S1  host + one caption line at a time (minimal reveal), red-pen underline on the point
    if (want("HOOK_01_OPEN")) safe("HOOK_01_OPEN", function () {
        var sp = S.HOOK_01_OPEN, T0 = sp.t0; A.FOLDER = "HOOK"; var c = A.comp(sp.id, sp.dur, C.black);
        var H = c.layers.add(hostComp("HOST_" + sp.id, sp.t0, sp.dur)); H.name = "HOST";
        var g = c.layers.addSolid(C.black, "CAPTION_scrim", A.W, A.H, 1, c.duration), m = g.Masks.addProperty("ADBE Mask Atom"), sh = new Shape();
        sh.vertices = [[-200, 840], [A.W + 200, 840], [A.W + 200, A.H + 300], [-200, A.H + 300]]; sh.closed = true;
        m.property("ADBE Mask Shape").setValue(sh); m.property("ADBE Mask Feather").setValue([0, 260]); g.property("Opacity").setValue(50);
        var cp = sp.caps, rel = function (t) { return Math.max(0, t - T0 - LEAD); }, Y = 990, SZ = 58;
        var txt = ["One of the most confusing topics", "for business owners", "is how to pay less in taxes."];
        for (var i = 0; i < 3; i++) {
            var tIn = Math.max(0, rel(cp[i][1][0]) - 0.06), tOut = i < 2 ? rel(cp[i + 1][1][0]) - 0.1 : c.duration;
            var l = A.text(c, "CAP_" + (i + 1), txt[i], SZ, C.white, 960, Y, { font: A.SEMI, just: "C", track: 0 });
            appleIn(l, tIn, 7); if (i < 2) appleOut(l, tOut, 3);
            l.inPoint = A.snap(tIn); l.outPoint = A.snap(i < 2 ? tOut + 0.14 : c.duration);
        }
        var W3 = measure(c, txt[2], SZ, A.SEMI, 0), x3 = 960 - W3 / 2, wPre = measure(c, "is how to ", SZ, A.SEMI, 0), wKey = measure(c, "pay less in taxes", SZ, A.SEMI, 0);
        A.pen(c, "PEN_taxes", "under", x3 + wPre + wKey / 2, Y + 22, wKey + 16, 0, Math.min(rel(cp[2][1][cp[2][1].length - 1]) + 0.25, c.duration - 0.55), { sw: 10 });
    });

    // ================================================================ S2  the rulebook. Hierarchy: kicker > title > ONE subtitle line > the documents.
    // Nothing overlaps text: stamps sit on the empty lower part of each card, the document flood stays behind the cards and below the titles.
    if (want("HOOK_02_RULES")) safe("HOOK_02_RULES", function () {
        var sp = S.HOOK_02_RULES, T0 = sp.t0, c = A.comp(sp.id, sp.dur), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        A.stageBg(c);
        // "more complex": documents pile up BEHIND the five rules (created first = lowest layers), never above y 430
        var seed = 7; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
        var tc = r(sp.tComplex);
        for (var d = 0; d < 34; d++) {
            var fx = 170 + rnd() * 1150, fy = 600 + rnd() * 440, dl = docShape(c, "FLOOD_" + (d + 1), 170, 220, fx, fy);
            dl.property("Rotation").setValue(-16 + rnd() * 32);
            var td = tc + d * 0.03; dl.property("Opacity").setValue(0); A.anim(dl.property("Opacity"), td, 5, 0, 100);
            A.anim(dl.property("Position"), td, 10, [fx, fy + 260], [fx, fy]);
        }
        kicker(c, "Why taxes feel impossible", 150, 150, 0.02);
        var ttl = A.text(c, "TITLE", "Thousands of tax rules", 66, C.ink, 146, 236, { track: -30 }); appleIn(ttl, r(sp.tRules), 8);
        // five rule documents (real Internal Revenue Code sections)
        var D = [["Tax rules", "§ 61", sp.tRules], ["Elections", "§ 338", sp.tElect], ["Deductions", "§ 162", sp.tDeduct],
                 ["Qualification", "§ 1202", sp.tQual], ["Tax brackets", "§ 1", sp.tBrack]];
        var CW = 270, CH = 380, x0 = 260, dx = 232, y0 = 630, rot = [-4, 2, -2, 3, -1], pos = [];
        for (var i = 0; i < D.length; i++) {
            var cx = x0 + i * dx, cy = y0 + (i % 2) * 18, t = r(D[i][2]);
            var cd = card(c, "DOC_" + (i + 1), CW, CH, cx, cy);
            var sec = A.text(c, "DOC_" + (i + 1) + "_sec", D[i][1], 30, C.neg, cx - CW / 2 + 26, cy - CH / 2 + 56, { font: A.BOLD, track: 0 });
            var nm = A.text(c, "DOC_" + (i + 1) + "_name", D[i][0], 28, C.ink, cx - CW / 2 + 26, cy - CH / 2 + 102, { font: A.BOLD, track: -10 });
            var ln = docShape(c, "DOC_" + (i + 1) + "_lines", CW - 50, 230, cx, cy + 40);   // grey text lines only (paper hidden)
            ln.property("Contents").property("paper").property("Contents").property("ADBE Vector Graphic - Fill").property("Opacity").setValue(0);
            ln.property("Contents").property("paper").property("Contents").property("ADBE Vector Graphic - Stroke").property("Opacity").setValue(0);
            var all = [cd, sec, nm, ln], g = group(c, "DOC_" + (i + 1) + "_grp", cx, cy, all);
            g.property("Rotation").setValue(rot[i]);
            for (var k = 0; k < all.length; k++) A.fadeIn(all[k], t, 7);
            A.anim(g.property("Position"), t, 12, [cx, cy + 80], [cx, cy]);
            pos.push([cx, cy, rot[i], g]);
        }
        // "constantly changing": subtitle line 1 + AMENDED stamps on the empty bottom of three cards (they move/rotate with their card)
        var tch = r(sp.tChange);
        var st1 = A.text(c, "SUB_1", "Rewritten every year", 36, C.sec, 150, 314, { font: A.MED, track: 0 }); appleIn(st1, tch - 0.1, 7); appleOut(st1, tc - 0.12, 3);
        var hit = [0, 2, 4];
        for (var s2 = 0; s2 < hit.length; s2++) {
            var p = pos[hit[s2]], ts = tch + 0.1 + s2 * 0.32, sy = p[1] + CH / 2 - 62;
            var box = A.rrect(c, "STAMP_" + (s2 + 1), 210, 64, 10, null, p[0], sy, { stroke: C.neg, sw: 4 });
            var stx = A.text(c, "STAMP_" + (s2 + 1) + "_t", "AMENDED", 30, C.neg, p[0], sy + 11, { font: A.BOLD, just: "C", track: 60 });
            var sg = group(c, "STAMP_" + (s2 + 1) + "_grp", p[0], sy, [box, stx]); sg.property("Rotation").setValue(-8);
            sg.parent = p[3];
            box.property("Opacity").setValue(0); stx.property("Opacity").setValue(0);
            A.anim(box.property("Opacity"), ts, 3, 0, 90); A.anim(stx.property("Opacity"), ts, 3, 0, 90);
            A.anim(sg.property("Scale"), ts, 5, [140, 140], [100, 100]);
        }
        // "more complex, not less": subtitle line 2 replaces line 1 (same spot), red-pen underline under "not less"
        var st2 = A.text(c, "SUB_2", "More complex, not less.", 36, C.neg, 150, 314, { font: A.BOLD, track: 0 }); appleIn(st2, tc, 7);
        var wpre = measure(c, "More complex, ", 36, A.BOLD, 0), wnl = measure(c, "not less.", 36, A.BOLD, 0);
        A.pen(c, "PEN_notless", "under", 150 + wpre + wnl / 2, 334, wnl + 14, 0, r(sp.tNotLess) + 0.05, { sw: 10 });
        if (sp.pip) addPip(c, sp);
    });

    // ================================================================ S3  "misleading advice": a real-looking short-video feed, three bad tax tips, red-pen X
    if (want("HOOK_03_ADVICE")) safe("HOOK_03_ADVICE", function () {
        var sp = S.HOOK_03_ADVICE, T0 = sp.t0, c = A.comp(sp.id, sp.dur), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        A.stageBg(c);
        var SW = 440, SH = 900, PX = 700, PY = 540, PW = SW + 28, PH = SH + 28;
        // ---- the feed (precomp, 3 videos stacked; the strip scrolls up = swipe)
        var F = sub("TT_FEED", SW, SH, c.duration, C.ink);
        var V = [["@taxhack.king", ["Buy a G-Wagon.", "Write it off.", "Pay $0 in taxes."], "the IRS hates this one #taxhacks #ceo", ["1.2M", "8,421", "31K"], A.hex("#1C3A3B"), A.hex("#5E7F7A")],
                 ["@richby30", ["Start an LLC", "= no more", "income tax"], "do this before april #llc #money", ["860K", "5,102", "12K"], A.hex("#3B2A20"), A.hex("#8A6A55")],
                 ["@ceo.mindset", ["Post your vacation", "online = it's a", "business expense"], "write off EVERYTHING #writeoff", ["2.4M", "12.9K", "88K"], A.hex("#1F3328"), A.hex("#5F8270")]];
        var strip = nul(F, "STRIP", SW / 2, SH / 2), Ls = [];
        function heart(cn, name, x, y, s) {   // parametric heart, filled white
            var l = A.shape(cn, name), g = A.group(l, "heart"), pts = [];
            for (var k = 0; k < 36; k++) { var a = k / 36 * 2 * Math.PI; pts.push([16 * Math.pow(Math.sin(a), 3) * s, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s]); }
            A.path(g, pts, true); A.fill(g, C.white); l.property("Position").setValue([x, y]); return l;
        }
        for (var v = 0; v < 3; v++) {
            var oy = v * SH, a = V[v];
            var bg = A.rrect(F, "V" + (v + 1) + "_bg", SW, SH, 0, a[4], SW / 2, SH / 2 + oy);
            var head = A.circle(F, "V" + (v + 1) + "_head", 150, a[5], SW / 2 - 10, 430 + oy), body = A.rrect(F, "V" + (v + 1) + "_body", 330, 300, 150, a[5], SW / 2 - 10, 690 + oy);
            // on-screen text (classic white boxes, black text)
            var lay = [bg, head, body];
            for (var li = 0; li < a[1].length; li++) {
                var w = measure(F, a[1][li], 27, A.BOLD, -10) + 30, yy = 170 + li * 52 + oy;
                lay.push(A.rrect(F, "V" + (v + 1) + "_box" + li, w, 48, 10, C.white, SW / 2, yy));
                lay.push(A.text(F, "V" + (v + 1) + "_txt" + li, a[1][li], 27, C.black, SW / 2, yy + 11, { font: A.BOLD, just: "C", track: -10 }));
            }
            // right rail: avatar, like, comment, share
            var rx = SW - 42;
            lay.push(A.circle(F, "V" + (v + 1) + "_avatar", 58, a[5], rx, 470 + oy, { stroke: C.white, sw: 3 }));
            lay.push(A.circle(F, "V" + (v + 1) + "_follow", 22, A.hex("#FE2C55"), rx, 500 + oy));
            lay.push(heart(F, "V" + (v + 1) + "_heart", rx, 568 + oy, 1.6));
            lay.push(A.text(F, "V" + (v + 1) + "_likes", a[3][0], 17, C.white, rx, 614 + oy, { font: A.SEMI, just: "C", track: 0 }));
            var bub = A.circle(F, "V" + (v + 1) + "_comment", 46, C.white, rx, 664 + oy); lay.push(bub);
            lay.push(A.text(F, "V" + (v + 1) + "_comments", a[3][1], 17, C.white, rx, 712 + oy, { font: A.SEMI, just: "C", track: 0 }));
            var sh = A.shape(F, "V" + (v + 1) + "_share"), sg = A.group(sh, "arrow"); A.path(sg, [[-18, 14], [-6, -4], [6, -4], [6, -16], [22, 2], [6, 20], [6, 8], [-4, 8]], true); A.fill(sg, C.white);
            sh.property("Position").setValue([rx, 760 + oy]); lay.push(sh);
            lay.push(A.text(F, "V" + (v + 1) + "_shares", a[3][2], 17, C.white, rx, 806 + oy, { font: A.SEMI, just: "C", track: 0 }));
            // bottom: handle, caption, sound
            lay.push(A.text(F, "V" + (v + 1) + "_handle", a[0], 22, C.white, 22, 790 + oy, { font: A.BOLD, track: 0 }));
            lay.push(A.text(F, "V" + (v + 1) + "_caption", a[2], 16, C.white, 22, 822 + oy, { font: A.REG, track: 0 }));
            lay.push(A.text(F, "V" + (v + 1) + "_sound", "original sound - " + a[0].substr(1), 15, C.white, 22, 852 + oy, { font: A.REG, track: 0 }));
            for (var z = 0; z < lay.length; z++) lay[z].parent = strip;
        }
        // fixed UI on top: tabs + playback bar
        var tab1 = A.text(F, "TAB_following", "Following", 20, A.hex("#C9C9C9"), SW / 2 - 70, 58, { font: A.MED, just: "C", track: 0 });
        var tab2 = A.text(F, "TAB_foryou", "For You", 22, C.white, SW / 2 + 70, 58, { font: A.BOLD, just: "C", track: 0 });
        var tabl = A.rrect(F, "TAB_line", 40, 4, 2, C.white, SW / 2 + 70, 72);
        var prog = A.rrect(F, "PROGRESS", SW, 4, 0, C.white, 0, SH - 2, { anchor: "L", opa: 70 }); A.anim(prog.property("Scale"), 0, Math.round(c.duration * 60 / A.SPEED), [0, 100], [100, 100], "lin");
        // swipe up to video 2 and 3
        var sp0 = strip.property("Position");
        sp0.setValueAtTime(0, [SW / 2, SH / 2]);
        A.anim(sp0, r(sp.tNet) - 0.1, 7, [SW / 2, SH / 2], [SW / 2, SH / 2 - SH], "io");
        A.anim(sp0, r(sp.tTik) - 0.1, 7, [SW / 2, SH / 2 - SH], [SW / 2, SH / 2 - 2 * SH], "io");
        // ---- the phone in the main comp
        var bodyL = A.rrect(c, "PHONE", PW, PH, 64, C.ink, PX, PY);
        var feedL = c.layers.add(F); feedL.name = "FEED"; feedL.property("Position").setValue([PX, PY]); roundMask(feedL, SW, SH, 50);
        var island = A.rrect(c, "ISLAND", 110, 30, 15, C.black, PX, PY - SH / 2 + 26);
        var ph = group(c, "PHONE_grp", PX, PY, [bodyL, feedL, island]);
        for (var pz = 0; pz < 3; pz++) A.fadeIn([bodyL, feedL, island][pz], 0.02, 7);
        A.anim(ph.property("Position"), 0.02, 12, [PX, PY + 90], [PX, PY]);
        // red-pen X over the phone on "misguided business owners"
        var tx = r(sp.tMisg);
        A.pen(c, "PEN_x1", "line", PX - 190, PY - 280, PX + 190, PY + 300, tx, { sw: 12, n: 6, color: C.neg });
        A.pen(c, "PEN_x2", "line", PX + 190, PY - 280, PX - 190, PY + 300, tx + 0.25, { sw: 12, n: 6, color: C.neg });
        // right column
        kicker(c, "Online tax advice", 1100, 330, r(sp.tMis) - 0.3);
        var big = A.text(c, "MISLEADING", "Misleading", 96, C.neg, 1096, 440, { font: A.XB, track: -30 }); appleIn(big, r(sp.tMis), 8);
        var who = [["TikTok influencers", sp.tTik], ["Misguided owners", sp.tMisg]];
        for (var w2 = 0; w2 < who.length; w2++) {
            var y = 580 + w2 * 100, t2 = r(who[w2][1]);
            var xm = A.text(c, "WHO_" + (w2 + 1) + "_x", "\u00d7", 56, C.neg, 1106, y + 4, { font: A.BOLD, track: 0 });
            var wt = A.text(c, "WHO_" + (w2 + 1), who[w2][0], 46, C.ink, 1166, y, { font: A.SEMI, track: -10 });
            A.popIn(xm, t2, 6, 60); A.fadeIn(wt, t2, 7); A.slideUp(wt, t2, 9, 16);
        }
    });

    // ================================================================ S4  who's talking: CPA licence card with the live host as the photo, seal, team, clients, savings
    if (want("HOOK_04_NAMETAG")) safe("HOOK_04_NAMETAG", function () {
        var sp = S.HOOK_04_NAMETAG, T0 = sp.t0, c = A.comp(sp.id, sp.dur), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        A.stageBg(c);
        kicker(c, "Who's talking", 150, 150, 0.02);
        // licence card
        var KX = 560, KY = 440, KW = 820, KH = 440;
        var kc = card(c, "LIC_card", KW, KH, KX, KY, C.card, C.ink);
        var band = A.rrect(c, "LIC_band", KW - 40, 56, 12, C.ink, KX, KY - KH / 2 + 50);
        var bt = A.text(c, "LIC_band_t", "CERTIFIED PUBLIC ACCOUNTANT", 24, C.white, KX, KY - KH / 2 + 59, { font: A.MED, just: "C", track: 120 });
        var PWd = 250, PHt = 300, phx = KX - KW / 2 + 40 + PWd / 2, phy = KY + 40;
        var photo = c.layers.add(hostComp("LIC_photo_host", sp.t0, sp.dur, PWd, PHt, 44, 116, 238)); photo.name = "LIC_photo"; photo.property("Position").setValue([phx, phy]);
        roundMask(photo, PWd, PHt, 16);
        var pfr = A.rrect(c, "LIC_photo_frame", PWd, PHt, 16, null, phx, phy, { stroke: C.ink, sw: 3 });
        var fx = phx + PWd / 2 + 40;
        var f1 = A.text(c, "LIC_f_name", "NAME", 20, C.sec, fx, KY - 92, { font: A.MED, track: 120 });
        var nm = A.text(c, "LIC_name", "Mark Edler", 60, C.ink, fx, KY - 34, { font: A.XB, track: -20 });
        var f2 = A.text(c, "LIC_f_title", "CREDENTIAL", 20, C.sec, fx, KY + 26, { font: A.MED, track: 120 });
        var tt = A.text(c, "LIC_title", "CPA", 44, C.ink, fx, KY + 76, { font: A.BOLD, track: 0 });
        var f3 = A.text(c, "LIC_f_team", "TEAM", 20, C.sec, fx, KY + 126, { font: A.MED, track: 120 });
        var tm = A.text(c, "LIC_team", "CPAs + tax attorneys", 30, C.ink, fx, KY + 168, { font: A.SEMI, track: -10 });
        var all = [kc, band, bt, photo, pfr, f1, f2, f3], g = group(c, "LIC_grp", KX, KY, all.concat([nm, tt, tm]));
        for (var i = 0; i < all.length; i++) A.fadeIn(all[i], 0.02, 7);
        A.anim(g.property("Position"), 0.02, 12, [KX, KY + 80], [KX, KY]);
        appleIn(nm, r(sp.tName), 8);
        appleIn(tt, r(sp.tCPA), 7);
        appleIn(tm, r(sp.tTeam), 8);
        // seal stamp on "I'm a CPA"
        var sx = KX + KW / 2 - 95, sy = KY + 70, ts = r(sp.tCPA) + 0.35;
        var s1 = A.circle(c, "SEAL_ring", 150, null, sx, sy, { stroke: C.neg, sw: 5 }), s2 = A.circle(c, "SEAL_ring2", 122, null, sx, sy, { stroke: C.neg, sw: 2 });
        var s3 = A.text(c, "SEAL_t", "CPA", 40, C.neg, sx, sy + 14, { font: A.XB, just: "C", track: 40 });
        var sg = group(c, "SEAL_grp", sx, sy, [s1, s2, s3]); sg.property("Rotation").setValue(-12);
        for (var j = 0; j < 3; j++) { [s1, s2, s3][j].property("Opacity").setValue(0); A.anim([s1, s2, s3][j].property("Opacity"), ts, 3, 0, 85); }
        A.anim(sg.property("Scale"), ts, 5, [160, 160], [100, 100]);
        // team row: 3 CPAs then 2 tax attorneys
        function person(cn, name, x, y, col) {
            var hd = A.circle(cn, name + "_head", 40, col, x, y - 20), bd = A.rrect(cn, name + "_body", 64, 40, 20, col, x, y + 24);
            return [hd, bd];
        }
        var team = [["CPA", sp.tTeam], ["CPA", sp.tTeam], ["CPA", sp.tTeam], ["TAX ATTY", sp.tAtty], ["TAX ATTY", sp.tAtty]];
        for (var p = 0; p < team.length; p++) {
            var tx = 200 + p * 152, ty = 790, tp = r(team[p][1]) + (p % 3) * 0.12, col = p < 3 ? C.accDeep : C.ink;
            var ring = A.circle(c, "TEAM_" + (p + 1) + "_ring", 110, C.mint, tx, ty), pp = person(c, "TEAM_" + (p + 1), tx, ty + 6, col);
            var lb = A.text(c, "TEAM_" + (p + 1) + "_l", team[p][0], 20, C.sec, tx, ty + 86, { font: A.SEMI, just: "C", track: 60 });
            var L = [ring, lb].concat(pp); for (var k = 0; k < L.length; k++) { A.fadeIn(L[k], tp, 6); A.slideUp(L[k], tp, 9, 24); }
        }
        // clients: a grid of people filling in, row by row ("hundreds of clients")
        var GX = 1100, GY = 330, cols = 14, rows = 8, step = 52, th = r(sp.tHundreds);
        var hl = A.text(c, "CLIENTS_label", "Hundreds of clients", 44, C.ink, GX - 10, 260, { font: A.BOLD, track: -10 }); appleIn(hl, th - 0.1, 8);
        for (var rw = 0; rw < rows; rw++) {
            var rl = A.shape(c, "CLIENTS_row" + (rw + 1));
            for (var cl = 0; cl < cols; cl++) {
                var gp = A.group(rl, "p" + cl), e = gp.property("Contents").addProperty("ADBE Vector Shape - Ellipse"); e.property("Size").setValue([16, 16]); e.property("Position").setValue([cl * step, -10]);
                var bb = gp.property("Contents").addProperty("ADBE Vector Shape - Rect"); bb.property("Size").setValue([26, 16]); bb.property("Roundness").setValue(8); bb.property("Position").setValue([cl * step, 10]);
                A.fill(gp, (rw * cols + cl) % 9 === 4 ? C.acc : C.accDeep);
            }
            rl.property("Position").setValue([GX + 20, GY + rw * step]);
            rl.property("Opacity").setValue(0); A.anim(rl.property("Opacity"), th + rw * 0.09, 6, 0, 100); A.anim(rl.property("Position"), th + rw * 0.09, 8, [GX + 20, GY + rw * step + 18], [GX + 20, GY + rw * step]);
        }
        // savings meter ("save millions of dollars in taxes")
        var tmn = r(sp.tMillions), MY = 830;
        var ml = A.text(c, "SAVED_label", "Taxes saved for clients", 30, C.sec, GX - 10, MY - 40, { font: A.MED, track: 0 });
        var track = A.rrect(c, "SAVED_track", 720, 30, 15, C.slot, GX - 10, MY, { anchor: "L" }), fill = A.rrect(c, "SAVED_fill", 720, 30, 15, C.accDeep, GX - 10, MY, { anchor: "L" });
        var mv = A.text(c, "SAVED_value", "$ millions", 54, C.accDeep, GX - 10, MY + 80, { font: A.XB, track: -20 });
        A.fadeIn(ml, tmn - 0.1, 6); A.fadeIn(track, tmn - 0.1, 6); A.fadeIn(fill, tmn, 4); A.anim(fill.property("Scale"), tmn, 18, [0, 100], [100, 100], "io");
        appleIn(mv, tmn + 0.2, 8);
        A.pen(c, "PEN_millions", "under", GX - 10 + measure(c, "$ millions", 54, A.XB, -20) / 2, MY + 100, measure(c, "$ millions", 54, A.XB, -20) + 20, 0, tmn + 0.8);
    });

    // ================================================================ S5  roadmap: the 9 ways. Cards stay sharp, only the WAY NAMES are blurred
    // (user 2026-10-19: "blur the ways, not the whole card"); the way being talked about unblurs and its card turns amber.
    // roadmapGrid() is reused for the body: one roadmap beat per "Strategy number N" with focus = N - 1.
    var WAYS = ["Entity design", "Flow of funds", "Tax elections", "Tax credits", "Asset purchases", "Capital gains planning",
                "Trusts & estate planning", "Business objective planning", "Everyday write-offs"];
    var RM = { cw: 340, ch: 168, g: 24, x0: 150, y0: 330, blur: 16 };
    function roadmapGrid(c, tIn, stepT, focus, tFocus) {
        for (var i = 0; i < 9; i++) {
            var cx = RM.x0 + RM.cw / 2 + (i % 3) * (RM.cw + RM.g), cy = RM.y0 + RM.ch / 2 + Math.floor(i / 3) * (RM.ch + RM.g), t = tIn + i * stepT;
            var pc = card(c, "WAY_" + (i + 1) + "_card", RM.cw, RM.ch, cx, cy);
            var num = A.text(c, "WAY_" + (i + 1) + "_num", "0" + (i + 1), 30, C.neg, cx - RM.cw / 2 + 26, cy - RM.ch / 2 + 52, { font: A.BOLD, track: 0 });
            var nm = A.text(c, "WAY_" + (i + 1) + "_name", WAYS[i].length > 16 ? WAYS[i].replace(/ (\S+)$/, "\r$1") : WAYS[i], 28, C.ink,
                            cx - RM.cw / 2 + 26, cy - RM.ch / 2 + 104, { font: A.SEMI, track: -10, leading: 36 });
            var bl = nm.property("Effects").addProperty("ADBE Gaussian Blur 2"); bl.property("ADBE Gaussian Blur 2-0001").setValue(RM.blur);
            var L = [pc, num, nm], g = group(c, "WAY_" + (i + 1) + "_grp", cx, cy, L);
            for (var k = 0; k < L.length; k++) A.fadeIn(L[k], t, 7);
            A.anim(g.property("Position"), t, 10, [cx, cy + 36], [cx, cy]);
            if (i === focus) {
                A.anim(bl.property("ADBE Gaussian Blur 2-0001"), tFocus, 9, RM.blur, 0, "io");
                var fc = pc.property("Contents").property("box").property("Contents").property("ADBE Vector Graphic - Fill").property("Color");
                fc.setValueAtTime(A.snap(tFocus), C.card); A.anim(fc, tFocus, 9, C.card, C.acc, "io");
                A.pen(c, "PEN_way" + (i + 1), "circle", cx, cy, RM.cw + 70, RM.ch + 70, tFocus + 0.35);
            }
        }
    }
    if (want("HOOK_05_ROADMAP")) safe("HOOK_05_ROADMAP", function () {
        var sp = S.HOOK_05_ROADMAP, T0 = sp.t0, c = A.comp(sp.id, sp.dur), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        A.stageBg(c);
        kicker(c, "The roadmap", 150, 150, 0.02);
        var ttl = A.text(c, "TITLE", "9 strategies we use with our clients", 62, C.ink, 146, 236, { track: -30 }); appleIn(ttl, r(sp.tNine) - 0.2, 8);
        var tStart = r(sp.tNine), step = Math.max(0.14, (r(sp.tClients) + 0.4 - tStart) / 9);
        roadmapGrid(c, tStart, step, 0, r(sp.tJump));
        // "without cheap, aggressive hacks that you read about online": amber sticky note, struck out in red pen (no shadow)
        var NX = 1500, NY = 560;
        var note = A.rrect(c, "NOTE", 360, 300, 8, C.acc, NX, NY), nt = A.text(c, "NOTE_text", "Cheap,\raggressive\rtax hacks", 44, C.ink, NX - 140, NY - 56, { font: A.BOLD, track: -10, leading: 54 });
        var src = A.text(c, "NOTE_src", "as seen online", 24, C.sec, NX - 140, NY + 118, { font: A.MED, track: 0 });
        var ng = group(c, "NOTE_grp", NX, NY, [note, nt, src]); ng.property("Rotation").setValue(3);
        var tn = r(sp.tCheap) - 0.1; A.fadeIn(note, tn, 7); A.fadeIn(nt, tn, 7); A.fadeIn(src, r(sp.tOnline), 6);
        A.anim(ng.property("Position"), tn, 12, [NX, NY + 70], [NX, NY]);
        A.pen(c, "PEN_x1", "strike", NX, NY - 20, 380, 0, r(sp.tHacks) + 0.15, { sw: 9, color: C.neg });
        A.pen(c, "PEN_x2", "strike", NX, NY + 10, 380, 0, r(sp.tHacks) + 0.4, { sw: 9, color: C.neg });
    });

    A.save();
    return OUT.join(" | ") + (A.LOG.length ? " | LOG " + A.LOG.slice(0, 6).join("; ") : "");
})();
