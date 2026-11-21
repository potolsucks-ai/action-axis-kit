// scenes_hook.jsx -- the HOOK (0:00-1:37:10), built from the approved premium mockups (claude.ai canvas "Hook Scene Mockups").
// H01_SystemOrbit, H02_Proof, H03_EverySeat (over the A-roll), H04_Perspectives, H05_Mistake, H06_Leadership, H07_Roadmap (stage).
// Premium layer on top of the V1/V2 identity: editorial serif (Georgia; mockup = Instrument Serif), mono labels (Consolas; mockup =
// Geist Mono), Inter for UI, warm stage #ECE9E4 + dot grid, burgundy #5B0B18. Host scenes start on the A-roll frame; H04->H05 and
// H06->H07 share the facecam (no grow/shrink ping-pong).
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/ui_kit.jsx"));
(function () {
    var L = V2, C = L.C, K = K2, out = [];
    var BUR = L.hex("5b0b18"), INK = L.hex("141414"), MUT = L.hex("6b6560"), MUT2 = L.hex("9a938b"), PAPER = L.hex("f6f4f1"), STAGE = L.hex("ece9e4"), ROSE = L.hex("e7a3ae"), W = [1, 1, 1];
    var SERIF = "Georgia", SERIF_I = "Georgia-Italic", MONO = "Consolas";
    var DOTS = "F:/Adobe PR X Claude/allegory1/V 2/ae/assets/hook_dotgrid.png", BADGE = "F:/Adobe PR X Claude/allegory1/_proofs_png/IMG_5831_upright.png";
    function vg(l) { return l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group"); }
    function fo(l, v) { try { vg(l).property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Opacity").setValue(v); } catch (e) {} return l; }
    function so(l, v) { try { vg(l).property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Opacity").setValue(v); } catch (e) {} return l; }
    function box(c, name, w, h, r, fill, x, y, o) {   // rounded rect with optional fill/stroke opacity
        o = o || {}; var l = L.rrect(c, name, w, h, r, fill, x, y, { parent: o.parent, stroke: o.stroke, sw: o.sw, ref: o.ref, strokeRef: o.strokeRef });
        if (o.fo !== undefined) fo(l, o.fo); if (o.so !== undefined) so(l, o.so); if (o.shadow) L.shadow(l, o.shadow[0], o.shadow[1], o.shadow[2]); return l;
    }
    function ell(c, name, w, h, x, y, o) {
        o = o || {}; var l = L.ellipse(c, name, w, o.fill || null, x, y, { stroke: o.stroke, sw: o.sw, parent: o.parent, ref: o.ref });
        vg(l).property("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([w, h]);
        if (o.fo !== undefined) fo(l, o.fo); if (o.so !== undefined) so(l, o.so); return l;
    }
    function tx(c, name, str, size, col, x, y, o) {
        o = o || {}; var l = L.text(c, name, str, size, col, x, y, { font: o.font || L.F.semi, just: o.just, parent: o.parent, track: o.track === undefined ? -20 : o.track, shadow: o.shadow });
        return l;
    }
    function tw(l, est) { try { var r = l.sourceRectAtTime(0, false); if (r && r.width > 0) return r.width; } catch (e) {} return est; }
    function show(l, t, o) { K.gate([l], t); L.appear(l, t, o || {}); return l; }
    function showAll(a, t, o, st) { for (var i = 0; i < a.length; i++) show(a[i], t + (st || 0) * i, o); }
    function trimIn(l, t0, t1) {
        try { vg(l).addProperty("ADBE Vector Filter - Trim"); } catch (e) {}
        var te = vg(l).property("ADBE Vector Filter - Trim").property("ADBE Vector Trim End"); L.K(te, [[t0, 0], [t1, 100]], "out"); return l;
    }
    function scrim(c, op, D) { var s = c.layers.addSolid([0.03, 0.02, 0.02], "FX_Scrim", 1920, 1080, 1, D); L.opa(s).setValue(op); return s; }
    function stage(c) {   // warm stage + dot grid
        var bg = c.layers.addSolid(STAGE, "CARD_Stage", 1920, 1080, 1, c.duration);
        var d = c.layers.add(L.footage(DOTS)); d.name = "FX_DotGrid"; d.outPoint = c.duration; return [bg, d];
    }
    function person(c, name, x, y, s, col, parent) {   // person glyph (head + body) at size s (px box)
        var k = s / 46; var h = L.ellipse(c, name + "_Head", 18 * k, col, x, y - 7 * k, { parent: parent });
        var b = L.rrect(c, name + "_Body", 30 * k, 14 * k, 7 * k, col, x, y + 12 * k, { parent: parent }); return [h, b];
    }
    function kicker(c, name, str, x, y, t, parent, col) {
        var d = L.ellipse(c, "FX_" + name + "Dot", 8, BUR, x + 4, y - 6, { ref: "Accent", parent: parent });
        var l = tx(c, "TXT_" + name, str, 16, col || MUT, x + 18, y, { font: MONO, track: 160, parent: parent });
        if (t !== undefined) { show(d, t, { from: 0.3 }); show(l, t, { dx: -10 }); } return [d, l];
    }
    // ---- skills (2026-10-15): ae-smooth-editing / ae-overlapping-keyframes / ae-apple-shape-morph
    function cnull(c, name) { var n = L.camNull(c, name, 960, 540); L.tr(n, "ADBE Anchor Point").setValue([960, 540]); return n; }
    function ezK(prop, inf) {   // 0-speed ease on every key, influence inf (71 = Apple house curve 0.71/0.29; 85 = Bart "mid graph")
        for (var k = 1; k <= prop.numKeys; k++) { var v = prop.keyValue(k), d = (v instanceof Array && prop.propertyValueType !== PropertyValueType.TwoD_SPATIAL && prop.propertyValueType !== PropertyValueType.ThreeD_SPATIAL) ? v.length : 1, e = [];
            for (var j = 0; j < d; j++) e.push(new KeyframeEase(0, inf)); try { prop.setTemporalEaseAtKey(k, e, e); } catch (x) {} }
    }
    // camera rig: CAM_Shake (wiggle) <- ZOOM_A (beat zoom-ins) <- ZOOM_B (overlapping counter zooms) <- CAM_Push (slow push = the scene world)
    function rig(c, beats) {   // user 2026-10-15: beat zooms + float removed (looked bad) -> plain world with the slow push only
        return K.world(c);
        var sh = cnull(c, "CAM_Shake"); L.pos(sh).expression = "wiggle(1, 5)"; L.rot(sh).expression = "wiggle(1, 0.2)";
        var za = cnull(c, "ZOOM_A"); za.parent = sh; var zb = cnull(c, "ZOOM_B"); zb.parent = za;
        var V = K.world(c); V.parent = zb;
        var sa = 100, sb = 100, ka = [], kb = [];
        for (var i = 0; i < beats.length; i++) {   // each zoom starts on its spoken beat and overlaps the previous one (no dead stop)
            var t = beats[i];
            if (i % 2 === 0) { ka.push([t, [sa, sa]]); sa += 1.6; ka.push([t + 0.9, [sa, sa]]); }
            else { kb.push([t, [sb, sb]]); sb -= 1.1; kb.push([t + 0.9, [sb, sb]]); }
        }
        if (ka.length) { L.K(L.scl(za), ka, "io"); ezK(L.scl(za), 85); }
        if (kb.length) { L.K(L.scl(zb), kb, "io"); ezK(L.scl(zb), 85); }
        return V;
    }
    var OVERSHOOT = "amp = .06; freq = 3; decay = 6; n = 0;\nif (numKeys > 0) { n = nearestKey(time).index; if (key(n).time > time) n--; }\n" +
        "if (n > 0 && n == numKeys) { t = time - key(n).time; v = velocityAtTime(key(n).time - thisComp.frameDuration / 10); value + v * amp * Math.sin(freq * t * 2 * Math.PI) / Math.exp(decay * t); } else value;";
    function morphIn(l, t, o) {   // Apple element entrance: 6 frames, from below, opacity 0 -> 100, house curve
        o = o || {}; K.gate([l], t); var p = L.pos(l).value, dy = o.dy === undefined ? 26 : o.dy;
        L.K(L.opa(l), [[t - 0.01, 0], [t + 0.12, o.opa === undefined ? 100 : o.opa]], "lin");
        L.K(L.pos(l), [[t, [p[0], p[1] + dy]], [t + 0.24, p]], "io"); ezK(L.pos(l), 71); return l;
    }
    function morphOut(l, t) {   // Apple element exit: 6 frames, up + fade
        var p = L.pos(l).valueAtTime(t, false), v = L.opa(l).valueAtTime(t, false);
        L.K(L.pos(l), [[t, p], [t + 0.24, [p[0], p[1] - 22]]], "io"); L.K(L.opa(l), [[t, v], [t + 0.2, 0]], "lin"); return l;
    }
    var all;

    // ===================================================== H01  0:00-0:04.56  the system (over the A-roll)
    // v2 (user 2026-10-15: the orbit overlapped the host): the centre stays clear. Left: the team as a vertical stack of 5 role
    // pills on a rail (one per word). Right: "the exact system" kicker, then the burgundy Content Team System card. On
    // "manage my content teams" a burgundy line runs down the rail and each role pulses in turn. Side shades only, the face stays lit.
    var sc = K.scene("H01_SystemOrbit", 0, L.mid(55, 56), "H01", true), c = sc.c, T = sc.T, D = sc.d; all = [];
    function sideShade(name, x0, x1, fe) {
        var s = c.layers.addSolid([0.03, 0.02, 0.02], name, 1920, 1080, 1, D), m = s.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), sh = new Shape();
        sh.vertices = [[x0, -60], [x1, -60], [x1, 1140], [x0, 1140]]; sh.closed = true; m.property("ADBE Mask Shape").setValue(sh); m.property("ADBE Mask Feather").setValue([fe, fe]);
        L.K(L.opa(s), [[0.1, 0], [0.7, 58]], "out"); return s;
    }
    sideShade("FX_ShadeLeft", -400, 600, 280); sideShade("FX_ShadeRight", 1340, 2320, 280);
    var RX = 150, RY0 = 330, GAP = 104, RAILX = RX + 32;
    var rail = L.path(c, "FX_Rail", [[RAILX, RY0], [RAILX, RY0 + 4 * GAP]], { stroke: W, sw: 1.5 }); so(rail, 30); L.K(rail.trimEnd, [[T(44) - 0.05, 0], [T(48) + 0.3, 100]], "out");
    var railB = L.path(c, "FX_RailLive", [[RAILX, RY0], [RAILX, RY0 + 4 * GAP]], { stroke: BUR, sw: 3, strokeRef: "Accent" }); L.K(railB.trimEnd, [[T(52), 0], [T(52) + 0.8, 100]], "out");
    var tk = kicker(c, "Team", "THE TEAM", RX, RY0 - 70, T(44) - 0.1, null, L.hex("b8b2ad"));
    var ROLES = ["Strategy", "Script", "Thumbnail", "Edit", "Upload"], RT = [T(44), T(45), T(46), T(47), T(48)];
    for (var i = 0; i < 5; i++) {
        var y = RY0 + i * GAP, n = L.camNull(c, "CHIP_" + ROLES[i], RX, y);
        var lab = tx(c, "TXT_Role" + i, ROLES[i], 28, W, 64, 10, { parent: n }); var lw = tw(lab, K.w(ROLES[i], 28)), tot = 64 + lw + 26;
        var bg = box(c, "CARD_Role" + i, tot, 64, 32, W, tot / 2, 0, { parent: n, fo: 12, stroke: W, sw: 1, so: 26 });
        var ic = L.ellipse(c, "FX_RoleIdx" + i, 40, BUR, 32, 0, { parent: n, ref: "Accent" });
        var it = tx(c, "TXT_RoleIdx" + i, "0" + (i + 1), 15, W, 32, 5, { parent: n, font: MONO, just: "C", track: 0 });
        bg.moveAfter(lab); ic.moveBefore(lab); it.moveBefore(ic);
        showAll([bg, ic, it, lab], RT[i], { dx: -18 }, 0.02); L.K(L.scl(n), [[RT[i], [90, 90]], [RT[i] + 0.35, [100, 100]]], "out");
        K.bump(n, T(52) + 0.12 + i * 0.16, 1.06);
        all.push(bg, ic, it, lab);
    }
    // right: the system
    var hub = L.camNull(c, "HUB", 1650, 560);
    var ek = kicker(c, "Exact", "THE EXACT", -170, -120, T(47), hub, L.hex("b8b2ad"));
    var hb = box(c, "CARD_Hub", 360, 160, 32, BUR, 0, 0, { parent: hub, ref: "Accent", shadow: [24, 70, 55] });
    var hl = box(c, "CARD_HubGlass", 360, 160, 32, W, 0, 0, { parent: hub, fo: 0, stroke: W, sw: 1, so: 24 });
    var h1 = tx(c, "TXT_HubTitle", "Content Team", 40, W, -150, -6, { parent: hub, track: -30 });
    var h2 = tx(c, "TXT_HubTitle2", "System", 40, W, -150, 44, { parent: hub, font: SERIF_I, track: 0 });
    h1.moveBefore(hl); h2.moveBefore(h1);   // order: titles > glass rim > burgundy card
    show(hl, T(52) - 0.06, { from: 0.9 }); L.hold0(hb, T(52) - 0.02); L.K(L.opa(hb), [[T(52) - 0.01, 0], [T(52) + 0.16, 100]], "lin");
    L.K(L.scl(hub), [[T(52), [94, 94]], [T(52) + 0.4, [100, 100]]], "out");
    show(h1, T(54), { dy: 14 }); show(h2, T(55), { dy: 14 }); K.bump(hub, T(55), 1.04);
    out.push(K.done(sc));

    // ===================================================== H02  0:04.56-0:16.32  proof: 7 figures+, 350M+ views, the badge, the three names
    sc = K.scene("H02_Proof", L.mid(55, 56), L.mid(87, 88), "H02", true); c = sc.c; T = sc.T; D = sc.d; all = [];
    scrim(c, 26, D);
    function tile(name, top, t) {
        var n = L.camNull(c, "TILE_" + name, 336, top + 165);
        var bg = box(c, "CARD_" + name, 480, 330, 30, L.hex("100e0e"), 0, 0, { parent: n, fo: 62, stroke: W, sw: 1, so: 14, shadow: [30, 80, 55] });
        show(bg, t, {}); L.K(L.pos(n), [[t, [336, top + 195]], [t + 0.35, [336, top + 165]]], "out"); return { n: n, bg: bg };
    }
    var t1 = tile("Organic", 150, T(61));
    var k1 = kicker(c, "Organic", "DIRECTLY FROM ORGANIC", -204, -112, T(61) + 0.05, t1.n, L.hex("b8b2ad"));
    // user 2026-10-15: "when it says 7 figure we need a counter": $0 -> $1,000,000+ rolls from "multiple" to "figure" (7 figures = $1,000,000+)
    var t7a = T(61), t7b = T(63) + 0.35;
    var n7 = tx(c, "TXT_Seven", "$1,000,000+", 66, W, -204, 22, { parent: t1.n, font: SERIF, track: -10 });
    n7.property("Source Text").expression = "var t0 = " + t7a.toFixed(3) + ", t1 = " + t7b.toFixed(3) + ";\n" +
        "var v = Math.round(easeOut(time, t0, t1, 0, 1000000) / 1000) * 1000; if (time >= t1) v = 1000000;\n" +
        "var s = String(v).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ','); '$' + s + (time >= t1 ? '+' : '')";
    show(n7, t7a, {});
    var fig = tx(c, "TXT_Figures", "7 figures+", 30, ROSE, -204, 68, { parent: t1.n, font: SERIF_I, track: 0 }); show(fig, T(63), { dx: -12 });
    var sp = L.path(c, "FX_Spark", [[-204, 108], [-74, 96], [36, 78], [200, 56]], { stroke: ROSE, sw: 3, inT: [[0, 0], [-40, 4], [-40, 10], [-60, 8]], outT: [[40, -2], [40, -8], [60, -10], [0, 0]], parent: t1.n });
    L.K(sp.trimEnd, [[T(63), 0], [T(66, 1), 100]], "out");
    var spb = L.path(c, "FX_SparkBase", [[-204, 116], [204, 116]], { stroke: W, sw: 1, trim: false, parent: t1.n }); so(spb, 14); show(spb, T(63), {});
    var spd = L.ellipse(c, "FX_SparkDot", 9, W, 200, 56, { parent: t1.n }); show(spd, T(66, 1), { from: 0.2 });
    var gl = tx(c, "TXT_Clients", "Generated for clients", 20, W, -204, 150, { parent: t1.n, font: L.F.reg, track: 0 }); show(gl, T(64), { opa: 70 });
    var t2 = tile("Views", 512, T(71));
    var k2 = kicker(c, "Views", "VIEWS WORKED ON", -204, -112, T(71) + 0.05, t2.n, L.hex("b8b2ad"));
    var DIG = [3, 5, 0], cells = [];
    for (var d = 0; d < 3; d++) {
        var cx = -158 + d * 102, cb = box(c, "CARD_Digit" + d, 92, 132, 16, W, cx, 6, { parent: t2.n, fo: 6, stroke: W, sw: 1, so: 14 });
        var dt = tx(c, "TXT_Digit" + d, "0", 108, W, cx, 44, { parent: t2.n, font: SERIF, just: "C", track: 0 });
        var hl = box(c, "FX_DigitSplit" + d, 92, 1.5, 0, L.hex("000000"), cx, 6, { parent: t2.n, fo: 50 });
        var st = dt.property("Source Text"), t0 = T(72) + 0.05, td = st.value, n2 = 10 + d * 10 + DIG[d];   // ends exactly on DIG[d] (3, 5, 0)
        for (var k = 0; k <= n2; k++) { td.text = String(k % 10); st.setValueAtTime(t0 + k * 0.045, td); }
        showAll([cb, dt, hl], T(72) + d * 0.05, { dy: 14 }); cells.push(cb, dt, hl);
    }
    var mp = tx(c, "TXT_MPlus", "M+", 92, W, 104, 40, { parent: t2.n, font: SERIF_I, track: 0 }); show(mp, T(73), { dx: -16 });
    var ov = tx(c, "TXT_Over", "Over 350 million", 20, W, -204, 150, { parent: t2.n, font: L.F.reg, track: 0 }); show(ov, T(74), { opa: 70 });
    // the badge card (real photo) on "YouTube manager"
    var bd = L.camNull(c, "BADGE", 1568, 412); var tB = T(77);
    var bbg = box(c, "CARD_Badge", 500, 640, 30, W, 0, 0, { parent: bd, shadow: [40, 110, 65] });
    var ph = c.layers.add(L.footage(BADGE)); ph.name = "IMG_Badge"; ph.outPoint = D; ph.parent = bd;
    var sc0 = 52.4, mk = ph.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); var mh = 520 / (sc0 / 100);
    mk.property("ADBE Mask Shape").setValue(L.roundRect(0, 624 - mh / 2, 900, 624 + mh / 2, 20 / (sc0 / 100)));
    L.tr(ph, "ADBE Anchor Point").setValue([450, 624]); L.pos(ph).setValue([0, -46]); L.scl(ph).setValue([sc0, sc0]);
    var bk = tx(c, "TXT_BadgeKicker", "ACQUISITION.COM", 14, MUT, -224, 252, { parent: bd, font: MONO, track: 140 });
    var bt = tx(c, "TXT_BadgeRole", "YouTube manager", 32, INK, -224, 292, { parent: bd, track: -30 });
    var bc = L.ellipse(c, "FX_BadgeCheck", 54, BUR, 196, 270, { parent: bd, ref: "Accent" });
    var bm = L.path(c, "FX_BadgeCheckMark", [[184, 271], [193, 280], [209, 262]], { stroke: W, sw: 3.5, parent: bd });
    showAll([bbg, ph, bk, bt, bc], tB, {}, 0.02); show(bm, tB + 0.2, {}); L.K(bm.trimEnd, [[tB + 0.25, 0], [tB + 0.5, 100]], "out");
    L.K(L.pos(bd), [[tB, [1740, 430]], [tB + 0.45, [1568, 412]]], "out"); L.K(L.rot(bd), [[tB, 6], [tB + 0.45, -2.5]], "out");
    // user 2026-10-15: "when it says the names, show their pictures with their subscriber counts" -> creator chips: photo, name, YouTube
    // subscriber count (editable TXT_Subs*; counts looked up 2026-10-15: Alex 4.6M (Kabo, Oct 10), Leila 1.7M (vidIQ / YouTube), Sharran 214K
    // (channel page)). Photos from ae/assets/people/<name>.jpg; initials until the files exist.
    var NAMES = [["Alex Hormozi", 0, T(80), "4.6M", "alex"], ["Leila Hormozi", 44, T(82), "1.7M", "leila"], ["Sharran Srivatsaa", 88, T(85), "214K", "sharran"]], np = [];
    for (var m = 0; m < 3; m++) {
        var CW = 400, CH = 76, cxl = 1290 + NAMES[m][1], cy = 826 + m * 84;
        var nn = L.camNull(c, "NAME_" + (m + 1), cxl + CW / 2, cy); var parts = [];
        var pb = box(c, "CARD_Name" + m, CW, CH, 38, W, 0, 0, { parent: nn, fo: 97, shadow: [12, 36, 45] }); parts.push(pb);
        var ring = L.ellipse(c, "FX_NameRing" + m, 60, null, -CW / 2 + 42, 0, { parent: nn, stroke: BUR, sw: 3, strokeRef: "Accent" }); parts.push(ring);
        parts = parts.concat(U.photo(c, "Creator" + m, "F:/Adobe PR X Claude/allegory1/V 2/ae/assets/people/" + NAMES[m][4] + ".jpg", -CW / 2 + 42, 0, 52, { parent: nn, letter: NAMES[m][0].charAt(0), fallback: L.hex("2d2d2d") }));
        parts.push(tx(c, "TXT_Name" + m, NAMES[m][0], 24, INK, -CW / 2 + 86, -2, { parent: nn, track: -20 }));
        var yt = L.rrect(c, "FX_YT" + m, 26, 18, 5, L.hex("ff0033"), -CW / 2 + 99, 20, { parent: nn }); parts.push(yt);
        parts.push(L.path(c, "FX_YTPlay" + m, [[-CW / 2 + 95, 15], [-CW / 2 + 104, 20], [-CW / 2 + 95, 25]], { closed: true, fill: W, trim: false, parent: nn }));
        var subs = tx(c, "TXT_Subs" + m, NAMES[m][3] + " subscribers", 16, L.hex("6b6560"), -CW / 2 + 120, 26, { parent: nn, font: L.F.med, track: 0 }); parts.push(subs);
        var tN = NAMES[m][2];
        K.gate(parts, tN); for (var q = 0; q < parts.length; q++) L.appear(parts[q], tN + (q > 2 ? 0.08 : 0), {});
        L.K(L.scl(nn), [[tN, [70, 70]], [tN + 0.35, [100, 100]]], "out"); L.K(L.pos(nn), [[tN, [cxl + CW / 2 + 60, cy]], [tN + 0.35, [cxl + CW / 2, cy]]], "out");
        np = np.concat(parts);
    }
    out.push(K.done(sc));

    // ===================================================== H03  0:16.32-0:27.44  every seat: split-flap title + career steps (over the A-roll)
    sc = K.scene("H03_EverySeat", L.mid(87, 88), L.mid(128, 159), "H03", true); c = sc.c; T = sc.T; D = sc.d; all = [];
    scrim(c, 20, D);
    var cd = L.camNull(c, "CARD_Seat", 396, 540), tC = T(93);
    var cbg = box(c, "CARD_SeatBg", 600, 840, 32, PAPER, 0, 0, { parent: cd, shadow: [40, 110, 65] });
    show(cbg, tC, {}); L.K(L.pos(cd), [[tC, [336, 540]], [tC + 0.4, [396, 540]]], "out"); all.push(cbg);
    var kk = kicker(c, "OtherSide", "THE OTHER SIDE", -264, -358, tC + 0.1, cd);
    var seat = tx(c, "TXT_Seat", "SEAT 01 / 04", 15, MUT, 264, -358, { parent: cd, font: MONO, just: "R", track: 120 }); show(seat, tC + 0.1, {});
    var STEPT = [T(99), T(107), T(111), T(119)], WORDS = ["DESIGNER", "STRATEGIST", "MANAGER", "EVERY ROLE"];
    var sst = seat.property("Source Text"), std = sst.value;
    for (var s2 = 0; s2 < 4; s2++) { std.text = "SEAT 0" + (s2 + 1) + " / 04"; sst.setValueAtTime(STEPT[s2], std); }
    for (var f = 0; f < 10; f++) {   // split-flap tiles
        var fx = -264 + 24 + f * 52, fbg = box(c, "CARD_Flap" + f, 48, 80, 8, L.hex("161414"), fx, -260, { parent: cd });
        var fl = tx(c, "TXT_Flap" + f, " ", 40, W, fx, -246, { parent: cd, font: MONO, just: "C", track: 0 });
        var fs = box(c, "FX_FlapSplit" + f, 48, 2, 0, L.hex("0b0a0a"), fx, -260, { parent: cd });
        showAll([fbg, fl, fs], tC + 0.2 + f * 0.02, { dy: 10 });
        var fst = fl.property("Source Text"), ftd = fst.value;
        for (var wI = 0; wI < 4; wI++) {
            var ch = WORDS[wI].charAt(f) || " ", tf = STEPT[wI] + f * 0.03;
            ftd.text = ch; fst.setValueAtTime(tf + 0.06, ftd);
            L.K(L.scl(fbg), [[tf, [100, 100]], [tf + 0.06, [100, 6]], [tf + 0.13, [100, 100]]], "lin");
            L.K(L.scl(fl), [[tf, [100, 100]], [tf + 0.06, [100, 6]], [tf + 0.13, [100, 100]]], "lin");
        }
        all.push(fbg, fl, fs);
    }
    var sep = box(c, "FX_SeatSep", 528, 1, 0, INK, 0, -190, { parent: cd, fo: 10 }); show(sep, tC + 0.3, {});
    var RY = [-118, -22, 74, 170], STEP = [["Thumbnail designer", "01 \u00B7 FOR YOUTUBE"], ["YouTube strategist", "02"], ["Manager", "03 \u00B7 LEADING VIDEO EDITORS"], ["Every role", "04 \u00B7 THE WHOLE CONTENT TEAM"]];
    var rail = box(c, "FX_Rail", 2, RY[3] - RY[0], 1, INK, -239, (RY[0] + RY[3]) / 2, { parent: cd, fo: 12 }); show(rail, tC + 0.3, {});
    var prog = box(c, "FX_RailDone", 2, RY[3] - RY[0], 1, INK, -239, RY[0], { parent: cd }); L.tr(prog, "ADBE Anchor Point").setValue([0, -(RY[3] - RY[0]) / 2]); L.pos(prog).setValue([-239, RY[0]]);
    L.hold0(prog, STEPT[1] - 0.02); L.appear(prog, STEPT[1], {});
    L.K(L.scl(prog), [[0, [100, 0]], [STEPT[1], [100, 0]], [STEPT[1] + 0.3, [100, 33.3]], [STEPT[2], [100, 33.3]], [STEPT[2] + 0.3, [100, 66.6]], [STEPT[3], [100, 66.6]], [STEPT[3] + 0.3, [100, 100]]], "out");
    var act = box(c, "CARD_StepActive", 556, 88, 20, W, 0, RY[0], { parent: cd, shadow: [10, 34, 25] });
    L.hold0(act, STEPT[0] - 0.02); L.appear(act, STEPT[0], { from: 0.95 });
    var ak = [[STEPT[0], [0, RY[0]]]]; for (var a2 = 1; a2 < 4; a2++) ak.push([STEPT[a2], [0, RY[a2 - 1]]], [STEPT[a2] + 0.32, [0, RY[a2]]]);
    L.K(L.pos(act), ak, "out");
    for (var r = 0; r < 4; r++) {
        var ry = RY[r], ta = STEPT[r], td2 = r < 3 ? STEPT[r + 1] : null;
        var hol = ell(c, "FX_StepHollow" + r, 40, 40, -239, ry, { stroke: INK, sw: 2, so: 30, fill: PAPER });
        hol.parent = cd; L.pos(hol).setValue([-239, ry]);
        var on = L.ellipse(c, "FX_StepOn" + r, 44, BUR, -239, ry, { parent: cd, ref: "Accent" }); var onc = L.ellipse(c, "FX_StepOnDot" + r, 12, W, -239, ry, { parent: cd });
        var dn = L.ellipse(c, "FX_StepDone" + r, 44, INK, -239, ry, { parent: cd });
        var dm = L.path(c, "FX_StepCheck" + r, [[-247, ry], [-242, ry + 5], [-231, ry - 6]], { stroke: W, sw: 2.6, parent: cd, trim: false });
        var tt1 = tx(c, "TXT_Step" + r, STEP[r][0], 30, INK, -195, ry - 2, { parent: cd, track: -25 });
        var tt2 = tx(c, "TXT_StepSub" + r, STEP[r][1], 14, r === 2 ? BUR : MUT, -195, ry + 24, { parent: cd, font: MONO, track: 120 });
        showAll([hol, tt1, tt2], tC + 0.35 + r * 0.06, { opa: 45 });
        L.K(L.opa(tt1), [[ta - 0.01, 45], [ta + 0.1, 100]], "lin"); L.K(L.opa(tt2), [[ta - 0.01, 45], [ta + 0.1, 100]], "lin");
        L.hold0(on, ta - 0.02); L.appear(on, ta, { from: 0.4 }); L.hold0(onc, ta - 0.02); L.appear(onc, ta, { from: 0.2 });
        if (td2) { L.hide(on, td2, 0.1); L.hide(onc, td2, 0.1); L.hold0(dn, td2 - 0.02); L.appear(dn, td2, { from: 0.6 }); L.hold0(dm, td2 - 0.02); L.appear(dm, td2 + 0.05, {}); }
        else { L.hold0(dn, 0); L.hold0(dm, 0); }
        all.push(hol, on, onc, dn, dm, tt1, tt2);
    }
    var fsep = box(c, "FX_FootSep", 528, 1, 0, INK, 0, 300, { parent: cd, fo: 10 });
    var es = tx(c, "TXT_EverySeat", "Every seat", 40, INK, -264, 360, { parent: cd, font: SERIF_I, track: 0 });
    var ec = tx(c, "TXT_InTeam", "in a content team", 20, MUT, -264 + tw(es, 190) + 14, 360, { parent: cd, font: L.F.reg, track: 0 });
    showAll([fsep, es, ec], T(126), { dy: 10 }, 0.06);
    all = all.concat(kk, [seat, sep, rail, prog, act, fsep, es, ec]);
    K.hideAll(all, D - 0.25, 0.18);
    out.push(K.done(sc));

    // ===================================================== H04  0:27.44-0:32.44  every perspective: the host shrinks into the centre of a Venn
    sc = K.scene("H04_Perspectives", L.mid(128, 159), L.mid(176, 200), "H04", true); c = sc.c; T = sc.T; D = sc.d; all = [];
    var st4 = stage(c), V4 = rig(c, [T(162), T(164), T(167), T(175)]);
    var CB = { x: 960, y: 557, w: 300, h: 300, circle: true, zoom: 2.0 }, hs4 = K.host(c, sc.cs, CB, 0.04, 0.56);
    var VC = [["Creative", 800, 470, T(162), [-90, 0], BUR, 7, 30], ["Manager", 1120, 470, T(164), [90, 0], INK, 4.5, 22], ["Business owner", 960, 730, T(167), [0, 90], W, 45, 22]];
    for (var v = 0; v < 3; v++) {
        var vc = ell(c, "FX_Circle" + v, 600, 600, VC[v][1], VC[v][2], { fill: VC[v][5], fo: VC[v][6], stroke: v ? INK : BUR, sw: 2, so: VC[v][7] }); vc.parent = V4; L.pos(vc).setValue([VC[v][1], VC[v][2]]);
        show(vc, VC[v][3], { dx: VC[v][4][0], dy: VC[v][4][1], d: 0.45 }); all.push(vc);
    }
    var LB = [["01", "Creative", 560, 330, null], ["02", "Manager", 1360, 330, "R"], ["03", "Business owner", 960, 940, "C"]];
    for (var lb = 0; lb < 3; lb++) {
        var li = tx(c, "TXT_VennIdx" + lb, LB[lb][0], 15, BUR, LB[lb][2], LB[lb][3], { parent: V4, font: MONO, just: LB[lb][4], track: 140 });
        var ln = tx(c, "TXT_Venn" + lb, LB[lb][1], 66, INK, LB[lb][2], LB[lb][3] + 64, { parent: V4, font: SERIF_I, just: LB[lb][4], track: 0 });
        showAll([li, ln], VC[lb][3] + 0.1, { dy: 12 }, 0.04); all.push(li, ln);
    }
    var kk4 = kicker(c, "SeenFrom", "SEEN FROM", 120, 126, T(174), V4);
    var ti4 = tx(c, "TXT_EveryPerspective", "Every perspective", 56, INK, 120, 196, { parent: V4, track: -35 }); show(ti4, T(175), { dy: 18 });
    var at = L.camNull(c, "ALL_THREE", 960, 735); at.parent = V4; L.pos(at).setValue([960, 735]);
    var atx = tx(c, "TXT_AllThree", "All three", 20, W, 0, 7, { parent: at, just: "C", track: -10 }); var aw = tw(atx, 90) + 40;
    var atb = box(c, "CARD_AllThree", aw, 44, 22, BUR, 0, 0, { parent: at, ref: "Accent", shadow: [8, 24, 40] }); atb.moveAfter(atx);
    showAll([atb, atx], T(175), { from: 0.5 });
    all = all.concat(kk4, [ti4, atb, atx]);
    K.hideAll(all, D - 0.3, 0.2);
    K.top([hs4[0], hs4[1]]);
    out.push(K.done(sc));

    // ===================================================== H05  0:32.44-0:49.24  the common mistake: random hire -> no foundation -> results/churn
    sc = K.scene("H05_Mistake", L.mid(176, 200), L.mid(264, 2650), "H05", true); c = sc.c; T = sc.T; D = sc.d; all = [];
    stage(c); var V5 = rig(c, [T(203), T(223), T(234), T(242), T(253), T(257), T(262)]);
    var FB = { x: 250, y: 860, w: 300, h: 300, circle: true, zoom: 2.0 }, hs5 = K.host(c, sc.cs, FB, -1, -0.5, D - 0.6, D - 0.06);
    L.pos(hs5[0]).setValueAtTime(0, [960, 557]); L.K(L.pos(hs5[0]), [[0.15, [960, 557]], [0.75, [250, 860]]], "io");   // continues from H04's centre circle
    L.pos(hs5[1]).setValue([960, 557]); L.K(L.pos(hs5[1]), [[0.15, [960, 557]], [0.75, [250, 860]], [D - 0.62, [250, 860]]], "io");
    var kk5 = kicker(c, "Mistake", "THE MOST COMMON MISTAKE", 120, 126, T(203), V5);
    var h1 = tx(c, "TXT_Hiring", "Hiring", 60, INK, 120, 200, { parent: V5, track: -35 });
    var h2 = tx(c, "TXT_Without", "without", 70, INK, 120 + tw(h1, 190) + 18, 200, { parent: V5, font: SERIF_I, track: 0 });
    var h3 = tx(c, "TXT_ASystem", "a system", 60, INK, 120 + tw(h1, 190) + 18 + tw(h2, 230) + 18, 200, { parent: V5, track: -35 });
    showAll([h1, h2, h3], T(204), { dy: 18 }, 0.08);
    function panel(name, cx, t, dark) {
        var n = L.camNull(c, "PANEL_" + name, cx, 550); n.parent = V5; L.pos(n).setValue([cx, 550]);
        var bg = box(c, "CARD_" + name, 400, 560, 30, dark ? INK : W, 0, 0, { parent: n, shadow: [24, 70, dark ? 45 : 22] });
        show(bg, t, {}); L.K(L.pos(n), [[t, [cx, 590]], [t + 0.4, [cx, 550]]], "out"); return { n: n, bg: bg };
    }
    // A: hiring
    var pA = panel("Hiring", 720, T(223));
    var lA = tx(c, "TXT_PanelA", "01 \u00B7 HIRING", 15, MUT, -168, -233, { parent: pA.n, font: MONO, track: 140 }); show(lA, T(223) + 0.1, {});
    var jb = box(c, "CARD_JobPost", 336, 196, 20, PAPER, 0, -88, { parent: pA.n }); show(jb, T(223) + 0.15, { dy: 12 });
    var nh = box(c, "CARD_NowHiring", 132, 30, 15, INK, -102, -160, { parent: pA.n }); var nht = tx(c, "TXT_NowHiring", "NOW HIRING", 13, W, -102, -155, { parent: pA.n, font: MONO, just: "C", track: 120 });
    var ve = tx(c, "TXT_VideoEditor", "Video editor", 38, INK, -146, -96, { parent: pA.n, track: -30 });
    var jl1 = box(c, "FX_JobLine1", 240, 10, 5, INK, -46, -52, { parent: pA.n, fo: 10 }), jl2 = box(c, "FX_JobLine2", 190, 10, 5, INK, -71, -28, { parent: pA.n, fo: 10 });
    showAll([nh, nht], T(223) + 0.2, { from: 0.6 }); show(ve, T(225), { dx: -12 }); showAll([jl1, jl2], T(226), {}, 0.06);
    var tkA = L.camNull(c, "TOKEN_RandomHire", -120, 190); tkA.parent = pA.n; L.pos(tkA).setValue([-120, 190]);
    var tb = box(c, "CARD_RandomHire", 96, 96, 26, L.hex("e3dfd9"), 0, 0, { parent: tkA }); var tp = person(c, "FX_RandomHire", 0, 0, 46, MUT2, tkA);
    var qd = L.ellipse(c, "FX_Question", 34, BUR, 40, -40, { parent: tkA, ref: "Accent" }); var qt = tx(c, "TXT_Question", "?", 20, W, 40, -33, { parent: tkA, just: "C", font: L.F.bold, track: 0 });
    showAll([tb, tp[0], tp[1]], T(234), {}); L.K(L.pos(tkA), [[T(234), [-120, 40]], [T(234) + 0.3, [-120, 190]], [T(234) + 0.38, [-120, 180]], [T(234) + 0.46, [-120, 190]]], "out");
    showAll([qd, qt], T(235), { from: 0.3 });
    var rh = tx(c, "TXT_RandomHire", "Random hire", 28, INK, -50, 182, { parent: pA.n, track: -20 }); show(rh, T(235), { dx: -10 });
    var ns = tx(c, "TXT_NoStrategy", "No actual strategy", 18, MUT, -50, 212, { parent: pA.n, font: L.F.reg, track: 0 }); show(ns, T(244), { dx: -10 });
    all = all.concat([pA.bg, lA, jb, nh, nht, ve, jl1, jl2, tb, tp[0], tp[1], qd, qt, rh, ns]);
    // B: no foundation
    var ar1 = L.path(c, "FX_Arrow1", [[925, 550], [949, 550]], { stroke: INK, sw: 2, trim: false, parent: V5 }), ar1h = L.path(c, "FX_Arrow1Head", [[941, 542], [949, 550], [941, 558]], { stroke: INK, sw: 2, trim: false, parent: V5 });
    so(ar1, 40); so(ar1h, 40); showAll([ar1, ar1h], T(242) - 0.1, { dx: -10 });
    var pB = panel("Foundation", 1160, T(242));
    var lB = tx(c, "TXT_PanelB", "02 \u00B7 NO FOUNDATION", 15, MUT, -168, -233, { parent: pB.n, font: MONO, track: 140 }); show(lB, T(242) + 0.1, {});
    var SL = [["Strategy", -126, T(245)], ["Culture", -20, T(249)], ["System", 86, T(253)]];
    all = all.concat([ar1, ar1h, pB.bg, lB]);
    for (var b5 = 0; b5 < 3; b5++) {
        var sy = SL[b5][1], sl = box(c, "FX_Slot" + b5, 336, 88, 20, null, 0, sy, { parent: pB.n, stroke: BUR, sw: 2, so: 40 });
        try { var dsh = vg(sl).property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Dashes"); dsh.addProperty("ADBE Vector Stroke Dash 1").setValue(10); dsh.addProperty("ADBE Vector Stroke Gap 1").setValue(8); } catch (e) {}
        var stx = tx(c, "TXT_Slot" + b5, SL[b5][0], 32, MUT2, -144, sy + 11, { parent: pB.n, track: -25 });
        var xc = ell(c, "FX_SlotX" + b5, 40, 40, 124, sy, { stroke: BUR, sw: 2 }); xc.parent = pB.n; L.pos(xc).setValue([124, sy]);
        var xm = L.path(c, "FX_SlotXMark" + b5, [[116, sy - 8], [132, sy + 8], [124, sy], [132, sy - 8], [116, sy + 8]], { stroke: BUR, sw: 2.4, parent: pB.n });
        showAll([sl, stx], T(242) + 0.2 + b5 * 0.08, {}); show(xc, SL[b5][2], { from: 0.3 }); show(xm, SL[b5][2] + 0.05, {}); L.K(xm.trimEnd, [[SL[b5][2] + 0.05, 0], [SL[b5][2] + 0.3, 100]], "out");
        all.push(sl, stx, xc, xm);
    }
    // C: results + churn
    var ar2 = L.path(c, "FX_Arrow2", [[1365, 550], [1389, 550]], { stroke: INK, sw: 2, trim: false, parent: V5 }), ar2h = L.path(c, "FX_Arrow2Head", [[1381, 542], [1389, 550], [1381, 558]], { stroke: INK, sw: 2, trim: false, parent: V5 });
    so(ar2, 40); so(ar2h, 40); showAll([ar2, ar2h], T(256) - 0.1, { dx: -10 });
    var pC = panel("Results", 1600, T(256), true);
    var lC = tx(c, "TXT_PanelC", "03 \u00B7 RESULTS", 15, W, -168, -233, { parent: pC.n, font: MONO, track: 140 }); show(lC, T(256) + 0.1, { opa: 60 });
    var inc = tx(c, "TXT_Inconsistent", "Inconsistent", 52, W, -168, -160, { parent: pC.n, font: SERIF_I, track: 0 }); show(inc, T(257), { dy: 12 });
    var gb = L.path(c, "FX_ChartBase", [[-168, 16], [168, 16]], { stroke: W, sw: 1, trim: false, parent: pC.n }); so(gb, 15);
    var gm = L.path(c, "FX_ChartMid", [[-168, -34], [168, -34]], { stroke: W, sw: 1, trim: false, parent: pC.n }); so(gm, 7);
    var JX = [4, 40, 72, 104, 140, 172, 204, 236, 268, 300, 332], JY = [110, 52, 120, 34, 98, 60, 132, 44, 112, 76, 128], jp = [];
    for (var j = 0; j < JX.length; j++) jp.push([-168 + JX[j], -134 + JY[j]]);
    var jag = L.path(c, "FX_Jagged", jp, { stroke: ROSE, sw: 3.5, parent: pC.n }); showAll([gb, gm], T(257), {}); show(jag, T(257), {}); L.K(jag.trimEnd, [[T(257), 0], [T(258, 1) + 0.3, 100]], "out");
    var csep = L.path(c, "FX_ChurnSep", [[-168, 150], [168, 150]], { stroke: W, sw: 1, trim: false, parent: pC.n }); so(csep, 12);
    var chn = tx(c, "TXT_Churn", "Churn", 30, W, -168, 202, { parent: pC.n, track: -20 }); var chs = tx(c, "TXT_ChurnSub", "People leave quickly", 18, W, -168, 232, { parent: pC.n, font: L.F.reg, track: 0 });
    showAll([csep, chn], T(261), { dy: 10 }); show(chs, T(262), { opa: 60 });
    var ch3 = [];
    for (var u = 0; u < 3; u++) {
        var tn = L.camNull(c, "TOKEN_Churn" + u, 70 + u * 44, 176 + u * 30); tn.parent = pC.n; L.pos(tn).setValue([70 + u * 44, 176 + u * 30]);
        var tbg = box(c, "CARD_Churn" + u, 50, 50, 14, W, 0, 0, { parent: tn, fo: [90, 55, 25][u] }); var tpp = person(c, "FX_Churn" + u, 0, 0, 24, INK, tn);
        L.rot(tn).setValue([-12, 16, 34][u]); showAll([tbg, tpp[0], tpp[1]], T(261) + u * 0.08, { from: 0.5 });
        var tf2 = T(262) + u * 0.12; L.K(L.pos(tn), [[tf2, [70 + u * 44, 176 + u * 30]], [tf2 + 0.7, [70 + u * 44 + 20, 520]]], "io"); L.K(L.rot(tn), [[tf2, [-12, 16, 34][u]], [tf2 + 0.7, [-12, 16, 34][u] + 60]], "io");
        ch3.push(tbg, tpp[0], tpp[1]);
    }
    all = all.concat(kk5, [h1, h2, h3, ar2, ar2h, pB.bg, pC.bg, lC, inc, gb, gm, jag, csep, chn, chs], ch3);
    K.hideAll(all, D - 0.6, 0.2);
    K.top([hs5[0], hs5[1]]);
    out.push(K.done(sc));

    // ===================================================== H06  0:49.92-1:03.20  leadership, defined (host card right; H07 keeps it)
    var HB = { x: 1630, y: 540, w: 480, h: 700, r: 36, zoom: 1.6 };   // same proportions as the other host cards (user: 372x780 looked squeezed)
    sc = K.scene("H06_Leadership", K.fr(L.w(2654) - 0.1), L.mid(2755, 309), "H06", true); c = sc.c; T = sc.T; D = sc.d; all = [];
    stage(c); var V6 = rig(c, [T(2654), T(2656), T(2664), T(2668), T(2672), T(2735), T(2746)]); var hs6 = K.host(c, sc.cs, HB, 0.04, 0.56);
    var kk6 = kicker(c, "Define", "HOW I DEFINE IT", 120, 126, 0.3, V6);
    var lead = tx(c, "TXT_Leadership", "Leadership", 132, INK, 116, 250, { parent: V6, font: SERIF, track: -20 }); show(lead, T(2654), { dy: 24 });
    function eqCard(name, x, w, fill, kickS, mainS, t, tWith) {
        var n = L.camNull(c, "EQ_" + name, x + w / 2, 383); n.parent = V6; L.pos(n).setValue([x + w / 2, 383]);
        var bg = box(c, "CARD_" + name, w, 126, 26, fill, 0, 0, { parent: n, ref: fill === BUR ? "Accent" : null, shadow: [18, 50, fill === BUR ? 50 : 20] });
        var k = tx(c, "TXT_" + name + "K", kickS, 14, fill === BUR ? W : MUT, -w / 2 + 30, -20, { parent: n, font: MONO, track: 140 }); if (fill === BUR) L.opa(k).setValue(70);
        var m = tx(c, "TXT_" + name, mainS, 40, fill === BUR ? W : INK, -w / 2 + 30, 28, { parent: n, track: -30 });
        showAll([bg, k, m], t, {}, 0.04); L.K(L.scl(n), [[t, [90, 90]], [t + 0.35, [100, 100]]], "out");
        var extra = null;
        if (tWith) { extra = tx(c, "TXT_" + name + "With", "with you", 46, W, -w / 2 + 30 + tw(m, 430) + 12, 28, { parent: n, font: SERIF_I, track: 0 }); show(extra, tWith, { dx: -10 }); }
        return [bg, k, m].concat(extra ? [extra] : []);
    }
    var eA = eqCard("Goal", 120, 420, W, "01 \u00B7 THE GOAL", "Achieve the goal", T(2656));
    var plus = tx(c, "TXT_Plus", "+", 96, INK, 582, 416, { parent: V6, font: SERIF, just: "C", track: 0 }); show(plus, T(2659), { opa: 35, from: 0.5 });
    var eB = eqCard("People", 642, 690, BUR, "02 \u00B7 THE PEOPLE", "They want the next one", T(2668), T(2674));
    var AP = [[140, 900], [740, 830], [1260, 610]], arcI = [[0, 0], [-200, 22], [-180, 90]], arcO = [[200, -4], [200, -30], [0, 0]];
    var arcG = L.path(c, "FX_ArcGhost", AP, { stroke: INK, sw: 2, outT: arcO, inT: arcI, trim: false, parent: V6 }); so(arcG, 16);
    var arc = L.path(c, "FX_Arc", AP, { stroke: BUR, sw: 3, outT: arcO, inT: arcI, strokeRef: "Accent", parent: V6 });
    show(arcG, T(2660) - 0.3, {}); show(arc, T(2660), {});
    var PN = [[240, 897, T(2660)], [740, 830, T(2664)], [1260, 610, T(2672)]];
    L.K(arc.trimEnd, [[T(2660), 8], [T(2664), 8], [T(2664) + 0.4, 50], [T(2672), 50], [T(2672) + 0.4, 92]], "out");
    var nodes = [];
    for (var pn = 0; pn < 3; pn++) {
        var nd = pn < 2 ? ell(c, "FX_Node" + pn, 32 + pn * 8, 32 + pn * 8, PN[pn][0], PN[pn][1], { fill: W, stroke: INK, sw: 3 }) : L.ellipse(c, "FX_Node2", 52, BUR, PN[2][0], PN[2][1], { ref: "Accent" });
        nd.parent = V6; L.pos(nd).setValue([PN[pn][0], PN[pn][1]]); show(nd, PN[pn][2] - 0.15, { from: 0.3 });
        var nl = tx(c, "TXT_Project" + pn, "PROJECT 0" + (pn + 1), 14, pn === 2 ? BUR : MUT, PN[pn][0] - 44, PN[pn][1] + 50, { parent: V6, font: MONO, track: 140 }); show(nl, PN[pn][2], {});
        nodes.push(nd, nl);
    }
    // the same team hops node to node (ghosts stay behind)
    var team = L.camNull(c, "TEAM_Hop", PN[0][0], PN[0][1] - 62); team.parent = V6; L.pos(team).setValue([PN[0][0], PN[0][1] - 62]);
    var tms = [];
    for (var tm = 0; tm < 3; tm++) { var tbx = box(c, "CARD_Team" + tm, 48, 48, 14, BUR, -54 + tm * 54, 0, { parent: team, ref: "Accent", shadow: [6, 18, 40] }); var tpx = person(c, "FX_Team" + tm, -54 + tm * 54, 0, 24, W, team); showAll([tbx, tpx[0], tpx[1]], PN[0][2], { from: 0.4 }); tms.push(tbx, tpx[0], tpx[1]); }
    L.K(L.pos(team), [[PN[1][2], [PN[0][0], PN[0][1] - 62]], [PN[1][2] + 0.25, [(PN[0][0] + PN[1][0]) / 2, PN[1][1] - 160]], [PN[1][2] + 0.5, [PN[1][0], PN[1][1] - 62]],
                      [PN[2][2], [PN[1][0], PN[1][1] - 62]], [PN[2][2] + 0.25, [(PN[1][0] + PN[2][0]) / 2, PN[2][1] - 170]], [PN[2][2] + 0.5, [PN[2][0], PN[2][1] - 70]]], "io");
    for (var gh = 0; gh < 2; gh++) {
        var g3 = []; for (var gq = 0; gq < 3; gq++) g3.push(box(c, "FX_Ghost" + gh + gq, 26 + gh * 4, 26 + gh * 4, 8, INK, PN[gh][0] - 30 + gq * 30, PN[gh][1] - 58, { parent: V6, fo: [22, 40][gh] }));
        showAll(g3, PN[gh + 1][2] + 0.1, {}); tms = tms.concat(g3);
    }
    var same = tx(c, "TXT_SameTeam", "Same team", 18, BUR, PN[2][0] - 60, PN[2][1] - 118, { parent: V6, track: -10 }); show(same, PN[2][2] + 0.5, { dy: 8 });
    var up = L.path(c, "FX_ArcUp", [[1300, 586], [1322, 564], [1300, 564], [1322, 564], [1322, 586]], { stroke: BUR, sw: 3, strokeRef: "Accent", parent: V6 }); show(up, PN[2][2] + 0.4, {}); L.K(up.trimEnd, [[PN[2][2] + 0.4, 0], [PN[2][2] + 0.7, 100]], "out");
    var RC = [["Performance", T(2735), false], ["Team culture", T(2741), false], ["Morale", T(2746), false], ["More fun for everyone", T(2753), true]], rx = 120, rcs = [];
    for (var rc = 0; rc < 4; rc++) {
        var rn = L.camNull(c, "RESULT_" + rc, 0, 0); rn.parent = V6;
        var rt = tx(c, "TXT_Result" + rc, RC[rc][0], 22, RC[rc][2] ? W : INK, 0, 8, { parent: rn, track: -10 }); var rw = tw(rt, K.w(RC[rc][0], 22));
        var pw2 = (RC[rc][2] ? 40 : 66) + rw; L.pos(rn).setValue([rx + pw2 / 2, 1000]); L.pos(rt).setValue([-pw2 / 2 + (RC[rc][2] ? 20 : 46), 8]);
        var rb = box(c, "CARD_Result" + rc, pw2, 50, 25, RC[rc][2] ? INK : W, 0, 0, { parent: rn, stroke: RC[rc][2] ? null : INK, sw: 1, so: 8 }); rb.moveAfter(rt);
        var parts = [rb, rt];
        if (!RC[rc][2]) { var ua = L.path(c, "FX_ResultUp" + rc, [[-pw2 / 2 + 28, 7], [-pw2 / 2 + 28, -7], [-pw2 / 2 + 22, -1], [-pw2 / 2 + 28, -7], [-pw2 / 2 + 34, -1]], { stroke: BUR, sw: 2.4, trim: false, parent: rn }); parts.push(ua); }
        showAll(parts, RC[rc][1], { from: 0.6 }); rcs = rcs.concat(parts); rx += pw2 + 12;
    }
    all = all.concat(kk6, [lead, plus, arcG, arc, same, up], eA, eB, nodes, tms, rcs);
    K.hideAll(all, D - 0.4, 0.2);
    K.top([hs6[0], hs6[1]]);
    out.push(K.done(sc));

    // ===================================================== H07  1:03.20-1:36.60  the roadmap window (host card continues from H06, grows back at the end)
    sc = K.scene("H07_Roadmap", L.mid(2755, 309), L.mid(525, 526), "H07", true); c = sc.c; T = sc.T; D = sc.d; all = [];   // ends on a straight cut into S08
    stage(c); var V7 = rig(c, [T(317), T(329), T(333), T(344), T(395), T(402), T(414), T(429), T(448), T(503)]); var hs7 = K.host(c, sc.cs, HB, -1, -0.5, D - 0.6, D - 0.06);
    // --- 1:03.20-1:12.20 (user request): "the exact system I put in place for my clients to turn their content into an actual system ... the people side"
    var tOut = T(395) - 0.15, pre = [];
    var pk7 = kicker(c, "IntroKicker", "IN THIS VIDEO", 130, 186, T(310), V7); pre = pre.concat(pk7);
    var ptt = tx(c, "TXT_ExactSystem", "The exact system", 72, INK, 126, 270, { parent: V7, font: SERIF_I, track: 0 }); show(ptt, T(317), { dy: 18 }); pre.push(ptt);
    var fmc = L.camNull(c, "FOR_CLIENTS", 0, 0); fmc.parent = V7;
    var fct = tx(c, "TXT_ForClients", "For my clients", 22, W, 0, 8, { parent: fmc, track: -10 }); var fcw = tw(fct, 150) + 44;
    L.pos(fmc).setValue([130 + fcw / 2, 330]); L.pos(fct).setValue([-fcw / 2 + 22, 8]);
    var fcb = box(c, "CARD_ForClients", fcw, 46, 23, INK, 0, 0, { parent: fmc }); fcb.moveAfter(fct); showAll([fcb, fct], T(324), { from: 0.6 }); pre.push(fcb, fct);
    var chl = tx(c, "TXT_ContentLabel", "CONTENT", 15, MUT, 170, 430, { parent: V7, font: MONO, track: 160 }); show(chl, T(329), {}); L.hide(chl, T(333), 0.15);
    var CH = [[230, 520, -10], [420, 500, 8], [610, 545, -5], [300, 655, 12], [520, 680, -14], [660, 760, 6], [240, 800, 4], [440, 840, -8]];
    var GX = [840, 960, 1080, 1200], GY = [620, 740], tSys = T(333), tiles = [];
    for (var ct = 0; ct < 8; ct++) {
        var tn7 = L.camNull(c, "CONTENT_" + (ct + 1), CH[ct][0], CH[ct][1]); tn7.parent = V7; L.pos(tn7).setValue([CH[ct][0], CH[ct][1]]);
        var tbg7 = box(c, "CARD_Content" + ct, 150, 96, 16, W, 0, 0, { parent: tn7, shadow: [6, 22, 22] });
        var tpl = L.ellipse(c, "FX_ContentPlay" + ct, 34, BUR, -40, -8, { parent: tn7, ref: "Accent" });
        var ttr = L.path(c, "FX_ContentTri" + ct, [[-45, -15], [-33, -8], [-45, -1]], { closed: true, fill: W, trim: false, parent: tn7 });
        var tbr = box(c, "FX_ContentBar" + ct, 60, 8, 4, INK, 26, -8, { parent: tn7, fo: 14 }), tbr2 = box(c, "FX_ContentBar2" + ct, 104, 8, 4, INK, 0, 22, { parent: tn7, fo: 9 });
        var tpp = [tbg7, tpl, ttr, tbr, tbr2]; showAll(tpp, T(329) + ct * 0.06, { from: 0.5 });
        L.rot(tn7).setValue(CH[ct][2]);   // tilt AFTER parenting the children (AE compensates otherwise)
        var g7 = [GX[ct % 4], GY[Math.floor(ct / 4)]], tf7 = tSys + ct * 0.05;
        L.K(L.pos(tn7), [[tf7, [CH[ct][0], CH[ct][1]]], [tf7 + 0.5, g7]], "out"); L.K(L.rot(tn7), [[tf7, CH[ct][2]], [tf7 + 0.5, 0]], "out"); L.K(L.scl(tn7), [[tf7, [100, 100]], [tf7 + 0.5, [72, 72]]], "out");
        if (ct % 4 < 2) for (var dq = 0; dq < tpp.length; dq++) L.K(L.opa(tpp[dq]), [[T(344) - 0.01, 100], [T(344) + 0.25, 35]], "lin");   // process half dims on "people side"
        tiles = tiles.concat(tpp);
    }
    pre = pre.concat(tiles);
    var arr7 = L.path(c, "FX_ToSystem", [[700, 680], [752, 680]], { stroke: INK, sw: 2.5, trim: false, parent: V7 }), arr7h = L.path(c, "FX_ToSystemHead", [[742, 670], [752, 680], [742, 690]], { stroke: INK, sw: 2.5, trim: false, parent: V7 });
    so(arr7, 45); so(arr7h, 45); showAll([arr7, arr7h], T(331), { dx: -12 }); pre.push(arr7, arr7h);
    var brd = box(c, "CARD_SystemBoard", 540, 400, 28, W, 1020, 680, { parent: V7, stroke: INK, sw: 1, so: 8, shadow: [16, 50, 20] });
    var brt = tx(c, "TXT_SystemBoard", "System", 44, INK, 772, 548, { parent: V7, font: SERIF_I, track: 0 });
    show(brd, T(331), { from: 0.9 }); show(brt, T(333), { dy: 10 }); pre.push(brd, brt);
    for (var lz = 1; lz <= c.numLayers; lz++) if (c.layer(lz).name === "FX_DotGrid") { brd.moveBefore(c.layer(lz)); break; }   // board just above the stage, under the tiles
    var spl = box(c, "FX_SystemSplit", 2, 300, 1, INK, 1020, 690, { parent: V7, fo: 12 }); show(spl, T(336), {}); L.K(L.scl(spl), [[T(336), [100, 0]], [T(336) + 0.3, [100, 100]]], "out"); pre.push(spl);
    var SP = [["Process", 900, false], ["People", 1140, true]];
    for (var sp7 = 0; sp7 < 2; sp7++) {
        var sn = L.camNull(c, "SIDE_" + SP[sp7][0], SP[sp7][1], 930); sn.parent = V7; L.pos(sn).setValue([SP[sp7][1], 930]);
        var st7 = tx(c, "TXT_Side" + sp7, SP[sp7][0], 26, SP[sp7][2] ? W : MUT, 0, 9, { parent: sn, just: "C", track: -10 }); var sw7 = tw(st7, 100) + 52;
        var sb7 = box(c, "CARD_Side" + sp7, sw7, 54, 27, SP[sp7][2] ? BUR : W, 0, 0, { parent: sn, ref: SP[sp7][2] ? "Accent" : null, stroke: SP[sp7][2] ? null : INK, sw: 1, so: 12 }); sb7.moveAfter(st7);
        showAll([sb7, st7], T(341) + sp7 * 0.1, { from: 0.6 });
        if (SP[sp7][2]) K.bump(sn, T(344), 1.15); else { L.K(L.opa(sb7), [[T(344) - 0.01, 100], [T(344) + 0.25, 45]], "lin"); L.K(L.opa(st7), [[T(344) - 0.01, 100], [T(344) + 0.25, 45]], "lin"); }
        pre.push(sb7, st7);
    }
    for (var po = 0; po < pre.length; po++) L.hide(pre[po], tOut, 0.12);
    var wn = L.camNull(c, "WINDOW", 720, 540); wn.parent = V7; L.pos(wn).setValue([720, 540]); var tW = T(395);
    var wbg = box(c, "CARD_Window", 1220, 860, 30, W, 0, 0, { parent: wn, shadow: [30, 90, 30] });
    var wbar = box(c, "CARD_WindowBar", 1218, 64, 0, L.hex("faf9f7"), 0, -398, { parent: wn });
    var wsep = box(c, "FX_WindowBarLine", 1220, 1, 0, INK, 0, -366, { parent: wn, fo: 8 });
    var wd = []; for (var w3 = 0; w3 < 3; w3++) wd.push(L.ellipse(c, "FX_WinDot" + w3, 13, L.hex("ddd8d2"), -584 + w3 * 21, -398, { parent: wn }));
    var wt1 = tx(c, "TXT_WinTitle", "THE SYSTEM", 15, MUT, -510, -393, { parent: wn, font: MONO, track: 120 });
    var wt2 = tx(c, "TXT_WinTitle2", "THE SYSTEM / THE PEOPLE SIDE", 15, MUT, -510, -393, { parent: wn, font: MONO, track: 120 });
    var colL = box(c, "FX_NavLine", 1, 796, 0, INK, -50, 32, { parent: wn, fo: 8 });
    var colR = box(c, "CARD_Preview", 659, 795, 0, PAPER, 280, 33, { parent: wn });
    showAll([wbg, wbar, wsep, wd[0], wd[1], wd[2], wt1, colL, colR], tW, {}, 0.01); L.K(L.scl(wn), [[tW, [92, 92]], [tW + 0.45, [100, 100]]], "out"); L.K(L.pos(wn), [[tW, [720, 580]], [tW + 0.45, [720, 540]]], "out");
    L.hold0(wt1, D); show(wt2, tW + 0.1, { dx: -8 });   // the window now opens after "the people side"
    var itv = tx(c, "TXT_InThisVideo", "In this video", 44, INK, -572, -300, { parent: wn, track: -35 }); show(itv, tW + 0.2, { dy: 12 });
    var NAV = [["01", "Diagnose your team", "Where you're at right now", T(402), T(404)], ["02", "Clear ownership", "Who to talk to", T(414), T(424)], ["03", "Weekly meeting system", "Structure and scorecards", T(429), T(436)],
               ["04", "Underperformance", "Or when someone new joins", T(448), T(452)], ["05", "Head of media dashboard", "Everything in one place", T(503), T(508)]];
    var NY = [-218, -128, -38, 52, 142];
    var hi = box(c, "FX_NavHighlight", 508, 86, 18, L.hex("f3f1ee"), -330, NY[0], { parent: wn }); L.hold0(hi, NAV[0][3] - 0.02); L.appear(hi, NAV[0][3], {});
    var hk = []; for (var h7 = 0; h7 < 4; h7++) { if (h7) hk.push([NAV[h7][3], [-330, NY[h7 - 1]]]); hk.push([NAV[h7][3] + (h7 ? 0.3 : 0), [-330, NY[h7]]]); }
    L.K(L.pos(hi), hk, "out"); L.hide(hi, NAV[4][3], 0.1);
    var dest = box(c, "CARD_NavDest", 508, 86, 18, BUR, -330, NY[4], { parent: wn, ref: "Accent", shadow: [12, 36, 45] }); L.hold0(dest, NAV[4][3] - 0.02); L.appear(dest, NAV[4][3], { from: 0.92 });
    var navs = [hi, dest];
    for (var nv = 0; nv < 5; nv++) {
        var y7 = NY[nv], last = nv === 4;
        var ix = tx(c, "TXT_NavIdx" + nv, NAV[nv][0], 16, last ? W : MUT2, -562, y7 + 6, { parent: wn, font: MONO, track: 0 });
        var it7 = tx(c, "TXT_Nav" + nv, NAV[nv][1], 28, last ? W : INK, -518, y7 - 2, { parent: wn, track: -20 });
        var sb7 = tx(c, "TXT_NavSub" + nv, NAV[nv][2], 18, last ? W : MUT, -518, y7 + 26, { parent: wn, font: L.F.reg, track: 0 });
        showAll([ix, it7], NAV[nv][3], { dx: -16 }, 0.03); show(sb7, NAV[nv][4], { opa: last ? 75 : 100, dx: -10 });
        navs.push(ix, it7, sb7);
    }
    K.bump(dest, NAV[4][3] + 0.05, 1.04);
    // ---- right panel (user 2026-10-15: "points on the left but nothing on the right"): ONE container morphs per item (ae-apple-shape-morph)
    var MS = [[T(402), [280, -70], [560, 320], 28], [T(414), [280, -90], [560, 250], 32], [T(429), [280, -40], [600, 360], 26], [T(448), [280, -80], [560, 270], 30], [T(503), [280, 90], [608, 132], 18]];
    var mc = L.rrect(c, "CARD_Morph", 560, 320, 28, W, 280, -70, { parent: wn }); L.shadow(mc, 10, 40, 16);
    var mrect = vg(mc).property("ADBE Vector Shape - Rect"), msz = mrect.property("ADBE Vector Rect Size"), mrd = mrect.property("ADBE Vector Rect Roundness");
    L.hold0(mc, MS[0][0] - 0.02); L.appear(mc, MS[0][0], { from: 0.85 });
    var kp0 = [], ks0 = [], kr0 = [];
    for (var ms = 0; ms < MS.length; ms++) {
        if (ms > 0) { kp0.push([MS[ms][0], MS[ms - 1][1]]); ks0.push([MS[ms][0], MS[ms - 1][2]]); kr0.push([MS[ms][0], MS[ms - 1][3]]); }
        var tm7 = MS[ms][0] + (ms ? 0.32 : 0); kp0.push([tm7, MS[ms][1]]); ks0.push([tm7, MS[ms][2]]); kr0.push([tm7, MS[ms][3]]);
    }
    L.K(L.pos(mc), kp0, "io"); L.K(msz, ks0, "io"); L.K(mrd, kr0, "io"); ezK(L.pos(mc), 71); ezK(msz, 71); ezK(mrd, 71);
    msz.expression = OVERSHOOT;   // small settle after the last morph
    var mx = []; function M(l) { mx.push(l); return l; }
    function stateIO(arr, tin, tout) { for (var q = 0; q < arr.length; q++) { morphIn(arr[q], tin + 0.12 + q * 0.05, {}); if (tout) morphOut(arr[q], tout + q * 0.02); } }
    // 01 diagnose where you're at right now with your team
    var s1 = [M(tx(c, "TXT_M1Kicker", "01 \u00B7 WHERE YOU\u2019RE AT", 14, BUR, 20, -194, { parent: wn, font: MONO, track: 140 }))];
    var QD7 = [[170, -120, 0], [390, -120, 0], [170, -12, 0], [390, -12, 1]];
    for (var qd = 0; qd < 4; qd++) s1.push(M(box(c, "CARD_M1Quad" + qd, 206, 96, 16, QD7[qd][2] ? BUR : L.hex("f3f1ee"), QD7[qd][0], QD7[qd][1], { parent: wn, ref: QD7[qd][2] ? "Accent" : null })));
    s1.push(M(tx(c, "TXT_M1Angry", "Angry", 22, W, 390, 24, { parent: wn, just: "C", track: -20 })));
    stateIO(s1, MS[0][0], MS[1][0]);
    var tmB = []; for (var tb3 = 0; tb3 < 3; tb3++) { var tbx3 = box(c, "CARD_M1Team" + tb3, 30, 30, 9, INK, 250 + tb3 * 34, -66, { parent: wn }); tmB.push(M(tbx3)); }
    for (var tb4 = 0; tb4 < 3; tb4++) { morphIn(tmB[tb4], T(409) + tb4 * 0.05, { dy: 0 }); L.K(L.pos(tmB[tb4]), [[T(410), [250 + tb4 * 34, -66]], [T(410) + 0.45, [356 + tb4 * 34, -36]]], "io"); ezK(L.pos(tmB[tb4]), 71); morphOut(tmB[tb4], MS[1][0]); }
    // 02 clear ownership: when a video underperforms you know exactly who to talk to
    var vcd = M(box(c, "CARD_M2Video", 160, 104, 16, L.hex("f3f1ee"), 110, -100, { parent: wn }));
    var vpl = M(L.ellipse(c, "FX_M2Play", 40, BUR, 110, -100, { parent: wn, ref: "Accent" }));
    var vtr = M(L.path(c, "FX_M2Tri", [[104, -110], [120, -100], [104, -90]], { closed: true, fill: W, trim: false, parent: wn }));
    var s2 = [M(tx(c, "TXT_M2Kicker", "02 \u00B7 WHO TO TALK TO", 14, BUR, 20, -184, { parent: wn, font: MONO, track: 140 })), vcd, vpl, vtr];
    stateIO(s2, MS[1][0], MS[2][0]);
    var und = [M(box(c, "CARD_M2Under", 150, 34, 17, INK, 110, -18, { parent: wn })), M(tx(c, "TXT_M2Under", "Underperforms", 15, W, 110, -13, { parent: wn, just: "C", track: 0 }))];
    stateIO(und, T(420) - 0.12, MS[2][0]);
    var a2l = M(L.path(c, "FX_M2Arrow", [[206, -100], [318, -100]], { stroke: INK, sw: 2.5, parent: wn })), a2h = M(L.path(c, "FX_M2ArrowHead", [[308, -110], [318, -100], [308, -90]], { stroke: INK, sw: 2.5, trim: false, parent: wn }));
    K.gate([a2l, a2h], T(424)); L.appear(a2l, T(424), {}); L.K(a2l.trimEnd, [[T(424), 0], [T(424) + 0.3, 100]], "out"); L.appear(a2h, T(424) + 0.25, {}); morphOut(a2l, MS[2][0]); morphOut(a2h, MS[2][0]);
    var own = [M(box(c, "CARD_M2Owner", 76, 76, 22, BUR, 404, -100, { parent: wn, ref: "Accent" }))]; var opp = person(c, "FX_M2Owner", 404, -100, 34, W, wn); own.push(M(opp[0]), M(opp[1]));
    own.push(M(tx(c, "TXT_M2Who", "Who to talk to", 20, INK, 404, -30, { parent: wn, just: "C", track: -10 })));
    stateIO(own, T(424) + 0.15, MS[2][0]);
    // 03 weekly meeting system, the exact meeting structure and scorecards
    var s3 = [M(tx(c, "TXT_M3Kicker", "03 \u00B7 WEEKLY MEETINGS", 14, BUR, 20, -194, { parent: wn, font: MONO, track: 140 }))];
    var DY = ["MON", "TUE", "WED", "THU", "FRI"];
    for (var dy3 = 0; dy3 < 5; dy3++) {
        var dx3 = 72 + dy3 * 104; s3.push(M(box(c, "CARD_M3Day" + dy3, 94, 118, 14, dy3 ? L.hex("f3f1ee") : BUR, dx3, -96, { parent: wn, ref: dy3 ? null : "Accent" })));
        s3.push(M(tx(c, "TXT_M3Day" + dy3, DY[dy3], 12, dy3 ? MUT : W, dx3, -137, { parent: wn, font: MONO, just: "C", track: 100 })));
    }
    stateIO(s3, MS[2][0], MS[3][0]);
    var mb3 = []; for (var mb = 0; mb < 3; mb++) mb3.push(M(box(c, "CARD_M3Meet" + mb, 74, 20, 6, W, 72, -108 + mb * 26, { parent: wn })));
    stateIO(mb3, T(430, 1) - 0.05, MS[3][0]);   // re-cut: "system," (431) removed -> after "meeting"
    var sc3 = [M(tx(c, "TXT_M3Score", "SCORECARDS", 13, MUT2, 20, 12, { parent: wn, font: MONO, track: 140 }))];
    var SCW = [0.8, 0.55, 0.7];
    for (var sb = 0; sb < 3; sb++) { sc3.push(M(box(c, "FX_M3Track" + sb, 400, 10, 5, INK, 240, 38 + sb * 26, { parent: wn, fo: 8 }))); }
    stateIO(sc3, T(438) - 0.12, MS[3][0]);
    for (var sf = 0; sf < 3; sf++) { var fl3 = M(K.bar(c, "FX_M3Fill" + sf, 400, 40, 38 + sf * 26, sf === 1 ? INK : BUR, wn, 10)); K.gate([fl3], T(438) + sf * 0.08); L.appear(fl3, T(438) + sf * 0.08, {}); L.K(L.scl(fl3), [[T(438) + sf * 0.08, [0, 100]], [T(438) + sf * 0.08 + 0.5, [SCW[sf] * 100, 100]]], "out"); morphOut(fl3, MS[3][0]); }
    var st3 = [M(tx(c, "TXT_M3Structure", "Meeting structure", 18, INK, 20, -16, { parent: wn, track: -10 }))]; stateIO(st3, T(435) - 0.12, MS[3][0]);
    // 04 when your team is underperforming, or when someone new joins your team
    var s4 = [M(tx(c, "TXT_M4Kicker", "04 \u00B7 WHEN THINGS CHANGE", 14, BUR, 20, -194, { parent: wn, font: MONO, track: 140 }))];
    s4.push(M(L.path(c, "FX_M4Base", [[40, -40], [250, -40]], { stroke: INK, sw: 1.5, trim: false, parent: wn })));
    stateIO(s4, MS[3][0], MS[4][0]); so(s4[1], 18);
    var dn = M(L.path(c, "FX_M4Down", [[44, -150], [100, -132], [150, -110], [196, -96], [246, -60]], { stroke: BUR, sw: 4, strokeRef: "Accent", parent: wn }));
    K.gate([dn], T(447)); L.appear(dn, T(447), {}); L.K(dn.trimEnd, [[T(447), 0], [T(448, 1) + 0.2, 100]], "out"); morphOut(dn, MS[4][0]);
    var dd = [M(tx(c, "TXT_M4Under", "Underperforming", 20, INK, 40, -8, { parent: wn, track: -10 }))]; stateIO(dd, T(448), MS[4][0]);
    var nj = [M(box(c, "CARD_M4New", 76, 76, 22, L.hex("f3f1ee"), 420, -110, { parent: wn }))]; var njp = person(c, "FX_M4New", 420, -110, 34, INK, wn); nj.push(M(njp[0]), M(njp[1]));
    nj.push(M(L.ellipse(c, "FX_M4Plus", 30, BUR, 452, -142, { parent: wn, ref: "Accent" })), M(tx(c, "TXT_M4Plus", "+", 22, W, 452, -134, { parent: wn, just: "C", font: L.F.bold, track: 0 })));
    nj.push(M(tx(c, "TXT_M4NewJoins", "Someone new joins", 20, INK, 420, -40, { parent: wn, just: "C", track: -10 })));
    stateIO(nj, T(451), MS[4][0]);
    // preview of the destination (item 05)
    var tP = T(503) + 0.25;
    var pk = tx(c, "TXT_PrevKicker", "05 \u00B7 WHERE WE END UP", 15, BUR, -16, -330, { parent: wn, font: MONO, track: 140 }); show(pk, tP, {});
    var pt1 = tx(c, "TXT_PrevTitle1", "Everything we do,", 58, INK, -16, -258, { parent: wn, font: SERIF_I, track: 0 }), pt2 = tx(c, "TXT_PrevTitle2", "in one place", 58, INK, -16, -200, { parent: wn, font: SERIF_I, track: 0 });
    showAll([pt1, pt2], T(505), { dy: 14 }, 0.1);
    var tq = box(c, "CARD_TabQ", 116, 38, 19, INK, 42, -136, { parent: wn }), tqt = tx(c, "TXT_TabQ", "Quarters", 17, W, 42, -130, { parent: wn, just: "C", track: -10 });
    var tt = box(c, "CARD_TabT", 96, 38, 19, W, 152, -136, { parent: wn, stroke: INK, sw: 1, so: 10 }), ttt = tx(c, "TXT_TabT", "Teams", 17, MUT, 152, -130, { parent: wn, just: "C", track: -10 });
    showAll([tq, tqt, tt, ttt], T(508), { from: 0.6 }, 0.03);
    var kp = [], KW = [0.78, 0.62, 0.40];
    for (var kq = 0; kq < 3; kq++) {
        var kx = 84 + kq * 206 - 84, kb = box(c, "CARD_KPI" + kq, 194, 84, 18, W, kx + 2, -48, { parent: wn });
        var kl = box(c, "FX_KPILabel" + kq, [70, 60, 80][kq], 10, 5, INK, kx - 97 + 18 + [35, 30, 40][kq], -66, { parent: wn, fo: 14 });
        var kt = box(c, "FX_KPITrack" + kq, 158, 8, 4, INK, kx + 2, -30, { parent: wn, fo: 8 });
        var kf = K.bar(c, "FX_KPIFill" + kq, 158, kx - 77, -30, kq === 2 ? INK : BUR, wn, 8);
        showAll([kb, kl, kt, kf], T(509) + kq * 0.08, { dy: 10 }); L.K(L.scl(kf), [[T(509) + kq * 0.08, [0, 100]], [T(509) + kq * 0.08 + 0.5, [KW[kq] * 100, 100]]], "out");
        kp.push(kb, kl, kt, kf);
    }
    var fbx = box(c, "CARD_Founders", 608, 132, 18, W, 280, 90, { parent: wn }); L.hold0(fbx, D);   // replaced by CARD_Morph landing here
    var fsk = tx(c, "TXT_FoundersSee", "FOUNDERS SEE", 13, MUT2, -6, 62, { parent: wn, font: MONO, track: 140 });
    show(fsk, T(514), { dy: 10 });
    var fts = [];
    for (var ft = 0; ft < 4; ft++) {
        var fx2 = 20 + ft * 62, on2 = ft === 2;
        var fb = box(c, "CARD_Founder" + ft, 52, 52, 15, on2 ? BUR : STAGE, fx2, 108, { parent: wn, ref: on2 ? "Accent" : null }); var fp = person(c, "FX_Founder" + ft, fx2, 108, 24, on2 ? W : INK, wn);
        showAll([fb, fp[0], fp[1]], T(519) + ft * 0.06 + (on2 ? 0.25 : 0), { from: 0.5 }); fts.push(fb, fp[0], fp[1]);
    }
    var hm = L.camNull(c, "HEAD_OF_MEDIA", 1630, 935); hm.parent = V7; L.pos(hm).setValue([1630, 935]);   // below the card (the host layer sits on top)
    var hmt = tx(c, "TXT_HeadOfMedia", "Head of media", 20, W, 0, 7, { parent: hm, track: -10 }); var hmw = tw(hmt, 140) + 64; L.pos(hmt).setValue([-hmw / 2 + 42, 7]);
    var hmb = box(c, "CARD_HeadOfMedia", hmw, 48, 24, INK, 0, 0, { parent: hm, shadow: [8, 26, 50] }); var hmd = L.ellipse(c, "FX_HeadOfMediaDot", 10, ROSE, -hmw / 2 + 24, 0, { parent: hm });
    hmb.moveAfter(hmt); showAll([hmb, hmd, hmt], T(508), { from: 0.6 });
    all = all.concat([wbg, wbar, wsep, wt1, wt2, colL, colR, itv, pk, pt1, pt2, tq, tqt, tt, ttt, mc, fsk, hmb, hmd, hmt], wd, navs, kp, fts);
    all = all.concat(mx);
    K.hideAll(all, D - 0.6, 0.2);
    K.top([hs7[0], hs7[1]]);
    out.push(K.done(sc));
    return out.join(" || ");
})();
