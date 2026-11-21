// build_banger.jsx -- the "banger" hook for 0:00 - 0:29:08 (user 2026-10-16: "improve the animations till 00:00:29:08, make the hook a banger,
// don't start with an animation scene, start with the host"). 25 fps. Rebuilds in place (same names -> Dynamic Link updates):
//   HOOK_01_THESIS  host scene: punch-in zooms on "cash flow" / "business", pop captions, zoom-through out
//   HOOK_02_PROFIT  bars count up + total profit climbs to $1.1M, then rolls to "Cash in the bank $0", red flash + shake
//   HOOK_03_NAMETAG host scene: camera reframes right, name bar, CPA badge, crowd of owners that turns red and confused
//   HOOK_05_TITLE   giant 5, "cash crisis mode" slams on red, the stage flips dark red on "crisis" + shake
//   HOOK_05B_ASSUME host scene 26.32-29.32: slow push + pop captions (new comp, placed on V2 by ppro/place_banger.jsx)
// The host inside these comps is re-cut from the A-roll as placed on V1 (data/timeline25.json), audio off -> lip-sync with V1 audio.
$.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/lib.jsx"));
(function () {
    var A = CF, C = CF.C, f = CF.f, OUT = [], LEAD = 0.03, ROOT = "F:/Adobe PR X Claude/If you dont know cash flow/";
    var ONLY = (typeof BANGER_ONLY !== "undefined" && BANGER_ONLY) ? BANGER_ONLY : null;
    A.FOLDER = "HOOK";
    var FACE = [1010, 360];   // host's face in the source frame: zooms are centred on it
    var EXTRA = { HOOK_05B_ASSUME: [26.32, 29.32, 26.32] };
    function want(n) { if (!ONLY) return true; for (var i = 0; i < ONLY.length; i++) if (ONLY[i] === n) return true; return false; }
    function P(n) { return A.PLACED[n] || EXTRA[n]; }
    function safe(n, fn) { try { fn(); OUT.push(n + " ok"); } catch (e) { var m = "?", ln = "?"; try { m = e.message; } catch (e1) {} try { ln = e.line; } catch (e2) {} OUT.push(n + " ERR " + m + " line " + ln); } }
    function rel(T0, arr) { var r = []; for (var i = 0; i < arr.length; i++) r.push(Math.max(0, arr[i] - T0 - LEAD)); return r; }
    function measure(c, str, size, font, track) { var l = A.text(c, "_m", str, size, C.ink, 0, 0, { font: font, track: track }); var w = A.width(l); l.remove(); return w; }
    function nul(c, name, x, y) { var n = c.layers.addNull(c.duration); n.name = name; n.property("Anchor Point").setValue([50, 50]); n.property("Position").setValue([x, y]); return n; }
    function key(prop, t, v) { prop.setValueAtTime(A.snap(Math.max(0, t)), v); return prop.nearestKeyIndex(A.snap(Math.max(0, t))); }
    function fillOf(l) { return l.property("Contents").property("box").property("Contents").property("ADBE Vector Graphic - Fill").property("Color"); }
    function shadowFx(l, opa, soft) {
        var e = l.property("Effects").addProperty("ADBE Drop Shadow");
        e.property("Opacity").setValue(255 * (opa || 0.6)); e.property("Distance").setValue(0); e.property("Softness").setValue(soft || 24);
    }
    function footage(clip) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FootageItem && it.name === clip + ".mp4") return it; }
        var ft = app.project.importFile(new ImportOptions(new File(ROOT + "footage/" + clip + ".mp4"))); ft.parentFolder = A.folder("FOOTAGE"); return ft;
    }
    // full-frame host precomp re-cut from the placed A-roll between T0 and T0+dur
    function hostComp(id, T0, dur) {
        A.FOLDER = "PARTS"; var p = A.comp("HOST_" + id, dur, C.black); A.FOLDER = "HOOK";
        var AR = A.TIMELINE.aroll, t1 = T0 + dur;
        for (var i = 0; i < AR.length; i++) {
            var a = AR[i][1], b = AR[i][2]; if (b <= T0 || a >= t1) continue;
            var L = p.layers.add(footage(AR[i][0])); L.audioEnabled = false;
            L.startTime = (a - T0) - AR[i][3]; L.inPoint = Math.max(0, a - T0); L.outPoint = Math.min(dur, b - T0);
        }
        return p;
    }
    function addHost(c, id, T0) {
        var L = c.layers.add(hostComp(id, T0, c.duration)); L.name = "HOST";
        L.property("Anchor Point").setValue(FACE); L.property("Position").setValue(FACE);
        return L;
    }
    // pop captions: chunks [[text, [word times], [accentStart, accentEnd] | null]], each chunk shows until the next chunk starts
    function captions(c, T0, chunks, y, size) {
        size = size || 88; var out = [];
        for (var i = 0; i < chunks.length; i++) {
            var ch = chunks[i], tIn = Math.max(0, ch[1][0] - T0 - LEAD - 0.04), tOut = (i + 1 < chunks.length) ? chunks[i + 1][1][0] - T0 - LEAD - 0.04 : c.duration;
            var l = A.text(c, "CAP_" + (i + 1), ch[0], size, C.white, 960, y, { font: A.SEMI, just: "C", track: -20 });
            var st = l.property("Source Text"), dd = st.value;   // thick dark outline: readable on the light shirt / desk
            // clean minimal subtitle (user: no strokes): white SemiBold, soft shadow only
            shadowFx(l, 0.55, 18);
            A.words(l, rel(T0, ch[1]), 3, { dy: 10, scale: 100 });
            if (ch[2] && !A.STATIC) {
                var an = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"); an.name = "ACCENT";
                an.property("ADBE Text Animator Properties").addProperty("ADBE Text Fill Color").setValue(C.acc);
                var rs = an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
                rs.property("ADBE Text Range Advanced").property("ADBE Text Range Units").setValue(2);
                rs.property("ADBE Text Range Advanced").property("ADBE Text Range Type2").setValue(3);
                rs.property("ADBE Text Index Start").setValue(ch[2][0]); rs.property("ADBE Text Index End").setValue(ch[2][1]);
            }
            l.inPoint = A.snap(tIn); l.outPoint = A.snap(Math.min(c.duration, tOut));
            if (!A.STATIC) { var sc = l.property("Scale"); key(sc, tIn, [92, 92]); var k2 = key(sc, tIn + 0.2, [100, 100]); A.ease(sc, k2 - 1, k2, 20, 85); }
            out.push(l);
        }
        return out;
    }
    // zoom keys on the host: list of [t, scale, mode] ; mode "cut" = hold jump (an editor's zoom cut), "ease" = smooth punch (0.22 s)
    function zooms(L, T0, list) {
        if (A.STATIC) return;
        var s = L.property("Scale");
        for (var i = 0; i < list.length; i++) {
            var t = Math.max(0, list[i][0] - T0), v = [list[i][1], list[i][1]];
            if (list[i][2] === "cut") { var k = key(s, t, v); s.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); if (k > 1) s.setInterpolationTypeAtKey(k - 1, s.keyInInterpolationType(k - 1), KeyframeInterpolationType.HOLD); }
            else if (list[i][2] === "punch") { var pv = s.valueAtTime(A.snap(t), false); key(s, t, pv); var k2 = key(s, t + 0.22, v); A.ease(s, k2 - 1, k2, 35, 85); }
            else { var k3 = key(s, t, v); if (k3 > 1) A.ease(s, k3 - 1, k3, 40, 60); }
        }
    }

    // ================================================================ H1  host scene: zoom punches + pop captions, zoom-through to the chart
    if (want("HOOK_01_THESIS")) safe("HOOK_01_THESIS", function () {
        var T0 = P("HOOK_01_THESIS")[0], c = A.comp("HOOK_01_THESIS", P("HOOK_01_THESIS")[1] - T0, C.black);
        var zoom = nul(c, "ZOOM", 960, 540);
        var H = addHost(c, "HOOK_01_THESIS", P("HOOK_01_THESIS")[2]); H.parent = zoom;
        zooms(H, T0, [[0, 100, "cut"], [0.90, 106, "ease"], [0.95, 118, "punch"], [1.62, 104, "cut"], [2.86, 109, "ease"], [2.90, 126, "punch"]]);
        A.shake(H, A.snap(2.92 - T0), 14, 6);
        captions(c, T0, [["If you don't understand", [0.06, 0.161, 0.382, 0.543]], ["cash flow,", [0.946, 1.248]],
                         ["you simply don't understand", [1.67, 1.811, 2.214, 2.455]], ["business.", [2.918]]], 975, 58);
        A.zoomOut(zoom, c, 4);
    });

    // ================================================================ H2  profit climbs to $1.1M ... then cash in the bank rolls to $0
    if (want("HOOK_02_PROFIT")) safe("HOOK_02_PROFIT", function () {
        var T0 = P("HOOK_02_PROFIT")[0], c = A.comp("HOOK_02_PROFIT", P("HOOK_02_PROFIT")[1] - T0), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        A.stageBg(c);
        var shakeN = nul(c, "SHAKE", 960, 540), pushN = nul(c, "PUSH", 960, 540); pushN.parent = shakeN;
        if (!A.STATIC) { var sc = pushN.property("Scale"); key(sc, 0, [128, 128]); var k2 = key(sc, 0.32, [100, 100]); A.ease(sc, 1, k2, 20, 85); key(sc, c.duration, [105, 105]); }
        var kids = [];
        var d = A.circle(c, "K_dot", 20, C.accDeep, 210, 236), k = A.text(c, "KICKER", "Net profit", 44, C.sec, 240, 251, { font: A.SEMI, track: -15 });
        A.fadeIn(d, 0.02, 5); A.fadeIn(k, 0.02, 6); A.slideUp(k, 0.02, 7, 16);
        var tagX = 240 + A.width(k) + 40 + 118;   // after the (wider, mono caps) kicker
        var tag = A.rrect(c, "TAG", 236, 72, 36, C.acc, tagX, 236), tagT = A.text(c, "TAG_text", "every year", 37, C.ink, tagX, 249, { font: A.SEMI, just: "C", track: -15 });
        kids.push(d, k, tag, tagT);
        var vals = [82, 140, 205, 290, 400], hs = [190, 255, 318, 390, 470], yB = 830, bw = 120, gap = 52, x0 = 210 + bw / 2, tb = [4.40, 4.66, 4.98, 5.22, 5.52];
        A.popIn(tag, r(tb[0]), 8, 70); A.popIn(tagT, r(tb[0]), 8, 70);
        var tDrain = r(6.15);
        for (var i = 0; i < 5; i++) {
            var bx = x0 + i * (bw + gap), col = i === 4 ? C.accDeep : C.acc;
            var b = A.rrect(c, "BAR_" + (2021 + i), bw, hs[i], 14, col, bx, yB, { anchor: "B" });
            A.anim(b.property("Scale"), r(tb[i]), 10, [100, 0], [100, 100]);
            var bs = b.property("Scale"); bs.setValueAtTime(A.snap(tDrain + 0.9 + i * 0.05), [100, 100]); bs.setValueAtTime(A.snap(tDrain + 1.3 + i * 0.05), [100, 22]);
            A.ease(bs, bs.numKeys - 1, bs.numKeys, 45, 80);
            A.anim(fillOf(b), tDrain + i * 0.04, 10, col, C.slot, "io");
            var v = A.text(c, "VAL_" + (2021 + i), "+$" + vals[i] + "K", 34, C.ink, bx, yB - hs[i] - 22, { font: A.BOLD, just: "C", track: -20 });
            A.counter(v, r(tb[i]), r(tb[i]) + 0.55, 0, vals[i], "+$", "K", 0); A.fadeIn(v, r(tb[i]), 6); A.anim(v.property("Opacity"), tDrain, 8, 100, 0, "io");
            var yl = A.text(c, "YEAR_" + (2021 + i), String(2021 + i), 34, C.sec, bx, yB + 58, { font: A.MED, just: "C", track: -10 });
            A.fadeIn(yl, r(tb[i]), 6); kids.push(b, v, yl);
        }
        var base = A.rrect(c, "BASE", 5 * bw + 4 * gap + 40, 4, 0, C.ink, 210 + (5 * bw + 4 * gap) / 2, yB + 2); A.fadeIn(base, 0.02, 6); kids.push(base);
        var dv = A.rrect(c, "DIVIDER", 4, 600, 0, C.slot, 1170, 560); A.fadeIn(dv, r(4.40), 6); kids.push(dv);
        // right panel: one number that climbs with the bars, then becomes the bank balance and rolls to zero
        var l1 = A.text(c, "LABEL_profit", "Total profit", 60, C.ink, 1260, 430, { font: A.BOLD, track: -30 });
        var l2 = A.text(c, "LABEL_cash", "Cash in the bank", 60, C.ink, 1260, 430, { font: A.BOLD, track: -30 });
        A.fadeIn(l1, r(4.40), 6); A.slideUp(l1, r(4.40), 8, 22); A.anim(l1.property("Opacity"), tDrain - 0.05, 5, 100, 0, "io");
        l2.property("Opacity").setValue(0); A.anim(l2.property("Opacity"), tDrain, 6, 0, 100); A.slideUp(l2, tDrain, 8, 22);
        kids.push(l1, l2);
        var g = A.glow(c, "GLOW_red", 520, 230, C.neg, 1480, 620, 90, 0); kids.push(g);
        var num = A.text(c, "NUMBER", "$0", 104, C.accDeep, 1255, 650, { font: A.XB, track: -45 }); num.property("Anchor Point").setValue([0, -36]);
        var tUp0 = r(4.40), tUp1 = r(5.85), tD0 = r(6.42), tD1 = tD0 + 0.85;
        num.property("Source Text").expression =
            "var v = time < " + A.snap(tD0).toFixed(3) + " ? ease(time, " + A.snap(tUp0).toFixed(3) + ", " + A.snap(tUp1).toFixed(3) + ", 0, 1117000) : ease(time, " + A.snap(tD0).toFixed(3) + ", " + A.snap(tD1).toFixed(3) + ", 1117000, 0);\n" +
            "\"$\" + Math.round(v).toFixed(0).replace(/\\B(?=(\\d{3})+(?!\\d))/g, \",\");";
        A.setText(num, tDrain, "$0", C.neg);
        A.fadeIn(num, tUp0, 6); kids.push(num);
        var w0 = A.width(num, tD1 + 0.3); kids.push(A.pen(c, "PEN_zero", "under", 1255 + w0 / 2, 712, w0 + 30, 0, tD1 + 0.3));   // brief: red-pen underline on $0
        if (!A.STATIC) { var ns = num.property("Scale"); key(ns, tD1, [100, 100]); var nk = key(ns, tD1 + 0.22, [250, 250]); A.ease(ns, nk - 1, nk, 30, 70); var nk2 = key(ns, tD1 + 0.5, [232, 232]); A.ease(ns, nk2 - 1, nk2, 40, 80); }
        if (!A.STATIC) { A.anim(g.property("Opacity"), tD1, 6, 0, 60); }
        // red flash + screen shake on $0
        if (!A.STATIC) { var fl = c.layers.addSolid(C.neg, "FLASH", A.W, A.H, 1, c.duration); fl.property("Opacity").setValue(0); }
        if (!A.STATIC) { A.hold(fl.property("Opacity"), 0, 0); key(fl.property("Opacity"), tD1, 0); key(fl.property("Opacity"), tD1 + 0.06, 22); key(fl.property("Opacity"), tD1 + 0.4, 0); }
        A.shake(shakeN, A.snap(tD1), 18, 7);
        A.parent(kids, pushN);
    });

    // ================================================================ H3  host reframes right; name bar, CPA badge, crowd of owners -> confused
    if (want("HOOK_03_NAMETAG")) safe("HOOK_03_NAMETAG", function () {
        var T0 = P("HOOK_03_NAMETAG")[0], c = A.comp("HOOK_03_NAMETAG", P("HOOK_03_NAMETAG")[1] - T0, C.black), r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        var H = addHost(c, "HOOK_03_NAMETAG", P("HOOK_03_NAMETAG")[2]), pos = H.property("Position"), sc = H.property("Scale"), tBack = c.duration - 0.5;
        if (!A.STATIC) { var ka = key(pos, 0.04, FACE), kb = key(pos, 0.70, [1290, 400]); A.ease(pos, ka, kb, 45, 85); }
        if (!A.STATIC) { key(sc, 0.04, [100, 100]); var s2 = key(sc, 0.70, [128, 128]); A.ease(sc, s2 - 1, s2, 45, 85); key(sc, tBack - 0.02, [131, 131]); }
        if (!A.STATIC) { var kc = key(pos, tBack, [1290, 400]), kd = key(pos, c.duration - 0.04, FACE); A.ease(pos, kc, kd, 55, 70); }
        if (!A.STATIC) { var s3 = key(sc, c.duration - 0.04, [100, 100]); A.ease(sc, s3 - 1, s3, 55, 70); }
        // left vignette for legibility
        var vg = A.softShadow(c, "VIGNETTE_left", 820, 1300, 300, 540, 220, 0); A.anim(vg.property("Opacity"), 0.2, 10, 0, 45); A.anim(vg.property("Opacity"), tBack, 8, 45, 0, "io");
        var fd = A.fader(c, "GFX_CTRL", 330, 540), lay = [];
        var S = 78, nw = measure(c, "Mark Edler", S, A.XB, -40) + 100;
        var bar = A.rrect(c, "NAME_bar", nw, 108, 14, C.acc, 96, 300, { anchor: "L" }); A.anim(bar.property("Scale"), r(9.40), 9, [0, 100], [100, 100]); lay.push(bar);
        var nm = A.text(c, "NAME", "Mark Edler", S, C.ink, 146, 328, { font: A.XB, track: -40 }); A.words(nm, rel(T0, [9.444, 9.725]), 4, { dy: 24, scale: 120 }); lay.push(nm);
        var bw = measure(c, "CPA", 54, A.XB, -20) + 128;
        var badge = A.rrect(c, "CPA_badge", bw, 92, 46, C.deep, 96 + bw / 2, 432); A.popIn(badge, r(10.10), 8, 40); lay.push(badge);
        var ck = A.shape(c, "CPA_check"), cg = A.group(ck, "check"); A.path(cg, [[-14, 0], [-4, 11], [16, -12]], false); A.stroke(cg, C.acc, 8);
        ck.property("Position").setValue([96 + 46, 432]); A.popIn(ck, r(10.22), 8, 0); lay.push(ck);
        var ct = A.text(c, "CPA_text", "CPA", 54, C.white, 96 + 78, 451, { font: A.XB, track: -20 }); A.popIn(ct, r(10.12), 8, 60); lay.push(ct);
        var kk = A.text(c, "CROWD_label", "Hundreds of business owners", 40, C.white, 98, 560, { font: A.BOLD, track: -20 }); shadowFx(kk, 0.6, 14);
        A.fadeIn(kk, r(11.62), 6); A.slideUp(kk, r(11.62), 8, 18); lay.push(kk);
        var tc = r(12.80), qmarks = [3, 8, 12, 17, 21];
        for (var j = 0; j < 24; j++) {
            var cx = 128 + (j % 8) * 62, cy = 640 + Math.floor(j / 8) * 92, tj = r(11.62) + 0.035 * j;
            var hd = A.circle(c, "OWNER_" + (j + 1) + "_head", 26, C.white, cx, cy), bd = A.rrect(c, "OWNER_" + (j + 1) + "_body", 42, 30, 15, C.white, cx, cy + 34);
            A.popIn(hd, tj, 6, 0); A.popIn(bd, tj + 0.03, 6, 0);
            var tr = tc + 0.03 * j; A.anim(fillOf(bd), tr, 6, C.white, C.neg, "io");
            var hf = hd.property("Contents").property("dot").property("Contents").property("ADBE Vector Graphic - Fill").property("Color"); A.anim(hf, tr, 6, C.white, C.neg, "io");
            lay.push(hd, bd);
            for (var q = 0; q < qmarks.length; q++) if (qmarks[q] === j) {
                var qm = A.text(c, "Q_" + (j + 1), "?", 40, C.white, cx, cy - 22, { font: A.XB, just: "C", track: 0 }); A.popIn(qm, r(13.20) + 0.06 * q, 8, 0); lay.push(qm);
            }
        }
        A.link(lay, fd);
        var fv = fd.property("Effects").property("Fade").property(1); fv.setValue(100); A.hold(fv, 0, 100); A.anim(fv, tBack - 0.15, 7, 100, 0, "io");
    });

    // ================================================================ H5  "cash crisis mode": giant 5, red slam, stage flips dark red + shake
    if (want("HOOK_05_TITLE")) safe("HOOK_05_TITLE", function () {
        var T0 = P("HOOK_05_TITLE")[0], c = A.comp("HOOK_05_TITLE", P("HOOK_05_TITLE")[1] - T0);
        A.stageBg(c);
        var tFlip = A.snap(25.54 - T0);
        var dark = c.layers.addSolid(C.ink, "BG_crisis", A.W, A.H, 1, c.duration); dark.property("Opacity").setValue(0);
        A.hold(dark.property("Opacity"), 0, 0); key(dark.property("Opacity"), tFlip, 0); var dk = key(dark.property("Opacity"), tFlip + 0.4, 100); A.ease(dark.property("Opacity"), dk - 1, dk, 50, 78);
        if (!A.STATIC) { var rg = A.glow(c, "GLOW_crisis", 1400, 420, C.neg, 960, 640, 260, 0); A.hold(rg.property("Opacity"), 0, 0); key(rg.property("Opacity"), tFlip, 0); key(rg.property("Opacity"), tFlip + 0.15, 70); key(rg.property("Opacity"), tFlip + 0.6, 40); }
        var shakeN = nul(c, "SHAKE", 960, 540), pushN = nul(c, "PUSH", 960, 540); pushN.parent = shakeN;
        if (!A.STATIC) { var sc = pushN.property("Scale"); key(sc, 0, [100, 100]); key(sc, c.duration, [106, 106]); }
        var k = A.text(c, "KICKER", "Today", 42, C.sec, 960, 196, { font: A.SEMI, just: "C", track: -10 }); A.fadeIn(k, 0.02, 6); A.slideUp(k, 0.02, 8, 16);
        A.setText(k, tFlip, "TODAY", C.negSoft);
        var L1 = A.text(c, "LINE1", "5 reasons companies go into", 88, C.ink, 960, 318, { just: "C" });
        A.words(L1, rel(T0, [23.265, 23.647, 24.391, 24.793, 24.893]), 4, { dy: 40, scale: 84, blur: 12 });
        A.setText(L1, tFlip, "5 reasons companies go into", C.white);
        var S2 = 140, l2 = "cash crisis mode", w2 = measure(c, l2, S2, A.XB, -45), yL2 = 478;
        var bar = A.rrect(c, "HL_red", w2 + 52, Math.round(S2 * 0.9), 6, C.neg, 960 - w2 / 2 - 26, yL2 - S2 * 0.37, { anchor: "L" });
        A.anim(bar.property("Scale"), 24.98 - T0, 9, [0, 100], [100, 100]);
        var L2 = A.text(c, "LINE2", l2, S2, C.white, 960, yL2, { font: A.XB, just: "C", track: -45 });
        A.words(L2, rel(T0, [25.115, 25.557, 25.979]), 4, { dy: 24, scale: 100 });
        var grp = nul(c, "SLAM", 960, 440); bar.parent = grp; L2.parent = grp;
        if (!A.STATIC) { var gs = grp.property("Scale"); key(gs, tFlip, [100, 100]); var g1 = key(gs, tFlip + 0.1, [110, 110]); A.ease(gs, g1 - 1, g1, 30, 70); var g2 = key(gs, tFlip + 0.4, [104, 104]); A.ease(gs, g2 - 1, g2, 40, 80); }
        A.shake(shakeN, tFlip, 22, 8);
        // the 5 reasons as a teaser (user: "at 00:00:25:07 show the 5 reasons, but blurred"): the roadmap cards (HOOK_07_cardN, shown sharp at 0:42),
        // blurred so they can't be read, numbers 1-5 sharp on top
        var tT = A.snap(25.28 - T0), SC = 74, CW = 318 * SC / 100, CH = 470 * SC / 100, gap = 28, x0 = 960 - (5 * CW + 4 * gap) / 2 + CW / 2, yC = 790, tease = [];
        for (var i = 0; i < 5; i++) {
            var src = null; for (var q = 1; q <= app.project.numItems; q++) { var it = app.project.item(q); if (it instanceof CompItem && it.name === "HOOK_07_card" + (i + 1)) src = it; }
            if (!src) { A.LOG.push("missing HOOK_07_card" + (i + 1)); continue; }
            var x = x0 + i * (CW + gap), t = tT + 0.07 * i;
            var cd = c.layers.add(src); cd.name = "TEASE_card" + (i + 1); cd.property("Position").setValue([x, yC]); cd.property("Scale").setValue([SC, SC]);
            var bl = cd.property("Effects").addProperty("ADBE Gaussian Blur 2"); bl.name = "BLUR (lower to reveal)";
            bl.property("ADBE Gaussian Blur 2-0001").setValue(34);
            cd.property("Opacity").setValue(0); A.fadeIn(cd, t, 8); A.slideUp(cd, t, 9, 40);
            var nb = A.circle(c, "TEASE_num" + (i + 1), 64, C.acc, x, yC - CH / 2 - 4), nt = A.text(c, "TEASE_num" + (i + 1) + "_t", String(i + 1), 34, C.ink, x, yC - CH / 2 + 8, { font: A.XB, just: "C", track: 0 });
            A.popIn(nb, t + 0.12, 7, 0); A.fadeIn(nt, t + 0.14, 5);
            tease.push(cd, nb, nt);
        }
        A.parent([k, L1, grp].concat(tease), pushN);
    });

    // ================================================================ H5B  host scene 26.32-29.32: push-in + pop captions
    if (want("HOOK_05B_ASSUME")) safe("HOOK_05B_ASSUME", function () {
        var T0 = P("HOOK_05B_ASSUME")[0], c = A.comp("HOOK_05B_ASSUME", P("HOOK_05B_ASSUME")[1] - T0, C.black);
        var H = addHost(c, "HOOK_05B_ASSUME", P("HOOK_05B_ASSUME")[2]);
        zooms(H, T0, [[T0, 112, "cut"], [T0 + 1.3, 116, "ease"], [27.705, 104, "cut"], [28.0, 108, "punch"], [T0 + c.duration, 112, "ease"]]);
        captions(c, T0, [["For all the factors", [26.32, 26.421, 26.541, 26.662]], ["in this video,", [27.023, 27.103, 27.243]],
                         ["I'm going to assume", [27.705, 27.805, 27.926, 28.006]], ["that if you pull up your", [28.427, 28.688, 28.788, 28.949, 29.11, 29.21]]], 975, 58);
    });

    A.FOLDER = null;
    app.project.save();
    return OUT.join(" | ") + (A.LOG.length ? " | LOG " + A.LOG.join("; ") : "") + " | saved";
})();
