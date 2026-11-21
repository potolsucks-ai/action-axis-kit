// build_body.jsx -- clean minimal body animations (after the hook) from data/body_spec.json (made by py/body_spec.py).
// One comp per cue, named by its id (BODY_xx_...). All times in the spec are EDIT seconds; comps start at t0.
// Templates: chapter (full-screen) · metric / stat / list / calc (left card over the A-roll) · line (key-line pill) · recap (full-screen) · end (CTA pill).
// Re-runnable; optional global BODY_ONLY = ["BODY_03_...", ...].
$.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/lib.jsx"));
(function () {
    var A = CF, C = CF.C, f = CF.f, OUT = [], LEAD = 0.03;
    var sf = new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/data/body_spec.json"); sf.encoding = "UTF-8"; sf.open("r");
    var SPEC = eval("(" + sf.read() + ")"); sf.close();
    var ONLY = (typeof BODY_ONLY !== "undefined" && BODY_ONLY) ? BODY_ONLY : null;
    A.FOLDER = "BODY";
    function want(n) { if (!ONLY) return true; for (var i = 0; i < ONLY.length; i++) if (ONLY[i] === n) return true; return false; }
    function measure(c, str, size, font, track) { var l = A.text(c, "_m", str, size, C.ink, 0, 0, { font: font, track: track }); var w = A.width(l); l.remove(); return w; }
    function col(n) { return n === "neg" ? C.neg : (n === "acc" ? C.accDeep : (n === "deep" ? C.deep : C.ink)); }
    function nl(s) { return String(s).split("\n").join("\r"); }
    function lines(s) { return String(s).split("\n").length; }
    function fit(c, str, size, font, track, maxW) {   // shrink the font until the widest line fits maxW
        var L = String(str).split("\n"), w = 0;
        for (var i = 0; i < L.length; i++) w = Math.max(w, measure(c, L[i], size, font, track));
        return w > maxW ? Math.floor(size * maxW / w) : size;
    }

    // ---------------------------------------------------------------- left card over the A-roll (x 70..600), content laid out top-down
    function Card(sp) {
        var c = A.comp(sp.id, sp.dur, C.black), T0 = sp.t0;
        this.c = c; this.T0 = T0; this.W = 530; this.cx = 335; this.L = 115; this.R = 555; this.items = []; this.h = 64;
        this.r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
    }
    Card.prototype.add = function (h, fn) { this.items.push({ y: this.h, fn: fn }); this.h += h; };
    Card.prototype.build = function () {
        var c = this.c, H = this.h + 52, top = Math.round(540 - H / 2) - 20, cy = top + H / 2, lay = [];
        var fd = A.fader(c, "CARD_CTRL", this.cx, cy);
        lay.push(A.softShadow(c, "shadow", this.W, H, this.cx, cy + 14, 40, 22));
        lay.push(A.rrect(c, "CARD", this.W, H, 28, C.card, this.cx, cy));
        for (var i = 0; i < this.items.length; i++) { var r = this.items[i].fn(top + this.items[i].y); for (var j = 0; j < r.length; j++) lay.push(r[j]); }
        A.link(lay, fd); A.life(c, fd, 0.02);
        return c;
    };
    function kicker(K, str, t) {   // small grey kicker with an accent dot
        K.add(52, function (y) {
            var d = A.circle(K.c, "K_dot", 14, C.accDeep, K.L + 7, y + 22 - 9), k = A.text(K.c, "KICKER", str, 26, C.sec, K.L + 26, y + 22, { font: A.SEMI, track: -10 });
            if (t !== undefined) { A.fadeIn(d, K.r(t), 5); A.fadeIn(k, K.r(t), 6); }
            return [d, k];
        });
    }
    function title(K, str, t, size) {
        size = fit(K.c, str, size || 46, A.BOLD, -35, K.W - 90); var n = lines(str);
        K.add(size * 1.18 * n + 10, function (y) {
            var l = A.text(K.c, "TITLE", nl(str), size, C.ink, K.L, y + size * 0.95, { leading: size * 1.18 });
            A.fadeIn(l, K.r(t), 6); A.slideUp(l, K.r(t), 7, 16); return [l];
        });
    }
    function sub(K, str, t, size) {
        size = fit(K.c, str, size || 28, A.MED, -15, K.W - 96); var n = lines(str);
        K.add(size * 1.3 * n + 14, function (y) {
            var l = A.text(K.c, "SUB", nl(str), size, C.sec, K.L, y + size * 1.0, { font: A.MED, track: -15, leading: size * 1.3 });
            A.fadeIn(l, K.r(t), 6); A.slideUp(l, K.r(t), 7, 12); return [l];
        });
    }
    function pill(K, str, t, color, txtColor) {   // rounded tag
        K.add(80, function (y) {
            var w = measure(K.c, str, 28, A.SEMI, -10) + 56, p = A.rrect(K.c, "PILL", w, 56, 28, color || C.acc, K.L + w / 2, y + 34);
            var tt = A.text(K.c, "PILL_text", str, 28, txtColor || C.ink, K.L + w / 2, y + 44, { font: A.SEMI, just: "C", track: -10 });
            A.popIn(p, K.r(t), 6, 80); A.popIn(tt, K.r(t), 6, 80); return [p, tt];
        });
    }
    function rule(K, t, strong) {
        K.add(26, function (y) { var d = A.rrect(K.c, "RULE", K.W - 90, strong ? 3 : 2, 0, strong ? C.ink : C.slot, K.cx, y + 12); if (t !== undefined) A.fadeIn(d, K.r(t), 6); return [d]; });
    }

    var T = {};
    // ---------------------------------------------------------------- chapter card (full-screen), G2 + mini tracker
    T.chapter = function (sp) {
        var c = A.comp(sp.id, sp.dur), T0 = sp.t0;
        A.stageBg(c); var ctrl = A.ctrl(c, "CTRL_pushin", 960, 540, 100, 103), kids = [];
        // tracker: 5 nodes, done = ink, active = accent
        var tl = A.rrect(c, "TRACK_line", 800, 3, 0, C.line, 960, 120); kids.push(tl);
        for (var i = 1; i <= 5; i++) {
            var nd = A.circle(c, "TRACK_" + i, 30, i < sp.n ? C.ink : (i === sp.n ? C.acc : C.stage), 560 + (i - 1) * 200, 120, { stroke: C.line, sw: 3 }); kids.push(nd);
            if (i === sp.n) { var s = nd.property("Scale"); s.setValueAtTime(f(6), [100, 100]); s.setValueAtTime(f(11), [135, 135]); s.setValueAtTime(f(18), [100, 100]); A.ease(s, 1, 2, A.EIN, A.EOUT); }
        }
        var fd = A.fader(c, "CARD_CTRL", 960, 465), lay = [];
        lay.push(A.softShadow(c, "shadow", 900, 470, 960, 480, 50, 16));
        lay.push(A.rrect(c, "CARD", 900, 470, 48, C.card, 960, 465));
        lay.push(A.circle(c, "DISC", 250, C.acc, 960, 465, { fillOpa: 38 }));
        lay.push(A.icon(c, sp.icon, 960, 465, 175));
        var bd = A.rrect(c, "BORDER", 900, 470, 48, null, 960, 465, { stroke: C.acc, sw: 18, trim: true }); lay.push(bd);
        A.anim(bd.trim.property("End"), f(5), 9, 0, 100);
        lay.push(A.text(c, "TITLE", sp.title, 76, C.ink, 512, 805));
        lay.push(A.text(c, "SUB", "Reason " + sp.n + " of 5", 40, C.sec, 512, 868, { font: A.SEMI, track: -10 }));
        A.link(lay, fd);
        var fv = fd.property("Effects").property("Fade").property(1); A.anim(fv, f(2), 5, 0, 100);
        var sc = fd.property("Scale"); A.anim(sc, f(2), 6, [70, 70], [100, 100]);
        kids.push(fd); A.parent(kids, ctrl);
        return c;
    };
    // ---------------------------------------------------------------- metric: "The number to watch" + name + explanation + optional target pill
    T.metric = function (sp) {
        var K = new Card(sp); kicker(K, sp.kicker || "The number to watch", sp.t0);
        title(K, sp.title, sp.tTitle || sp.t0, sp.size);
        if (sp.sub) sub(K, sp.sub, sp.tSub);
        if (sp.pill) { K.h += 6; pill(K, sp.pill, sp.tPill, sp.pillColor === "neg" ? C.neg : (sp.pillColor === "deep" ? C.deep : C.acc), sp.pillColor ? C.white : C.ink); }
        return K.build();
    };
    // ---------------------------------------------------------------- stat: big number
    T.stat = function (sp) {
        var K = new Card(sp); if (sp.kicker) kicker(K, sp.kicker, sp.t0);
        var S = fit(K.c, sp.big, sp.size || 120, A.XB, -45, K.W - 86);
        K.add(S * 1.02, function (y) {
            var l = A.text(K.c, "BIG", sp.big, S, col(sp.color), K.L - 4, y + S * 0.86, { font: A.XB, track: -45 });
            A.popIn(l, K.r(sp.tBig || sp.t0), 7, 70); return [l];
        });
        if (sp.sub) sub(K, sp.sub, sp.tSub || sp.tBig || sp.t0, 32);
        if (sp.pill) { K.h += 4; pill(K, sp.pill, sp.tPill, sp.pillColor === "neg" ? C.neg : C.acc, sp.pillColor === "neg" ? C.white : C.ink); }
        return K.build();
    };
    // ---------------------------------------------------------------- list: bullets on speech
    T.list = function (sp) {
        var K = new Card(sp); if (sp.kicker) kicker(K, sp.kicker, sp.t0);
        if (sp.title) title(K, sp.title, sp.tTitle || sp.t0, 40);
        K.h += 4;
        for (var i = 0; i < sp.items.length; i++) (function (it, n) {
            var nlines = lines(it[0]);
            K.add(34 * 1.25 * nlines + 30, function (y) {
                var num = A.circle(K.c, "NUM_" + n, 38, n === sp.items.length && sp.lastNeg ? C.neg : C.acc, K.L + 19, y + 19);
                var nt = A.text(K.c, "NUM_" + n + "_t", String(n), 22, C.ink, K.L + 19, y + 27, { font: A.BOLD, just: "C", track: 0 });
                var tx = A.text(K.c, "ITEM_" + n, nl(it[0]), 33, C.ink, K.L + 56, y + 31, { font: A.SEMI, track: -20, leading: 34 * 1.25 });
                var t = K.r(it[1]); A.popIn(num, t - f(2), 5, 0); A.fadeIn(nt, t - f(2), 4); A.fadeIn(tx, t, 6); A.slideUp(tx, t, 7, 14);
                return [num, nt, tx];
            });
        })(sp.items[i], i + 1);
        return K.build();
    };
    // ---------------------------------------------------------------- calc: label/value rows, rule, result whose value steps on speech
    T.calc = function (sp) {
        var K = new Card(sp); if (sp.kicker) kicker(K, sp.kicker, sp.t0);
        if (sp.title) { title(K, sp.title, sp.tTitle || sp.t0, 40); rule(K, sp.tTitle || sp.t0, true); }
        for (var i = 0; i < sp.rows.length; i++) (function (rw, n) {
            K.add(62, function (y) {
                var rs = fit(K.c, rw[0] + "    " + rw[1], 30, A.SEMI, -15, K.W - 90);
                var a = A.text(K.c, "ROW" + n + "_label", rw[0], rs, C.sec, K.L, y + 40, { font: A.MED, track: -15 });
                var v = A.text(K.c, "ROW" + n + "_value", rw[1], rs, col(rw[3]), K.R, y + 40, { font: A.SEMI, just: "R", track: -15 });
                var t = K.r(rw[2]); A.fadeIn(a, t, 6); A.slideUp(a, t, 7, 12); A.fadeIn(v, t + f(2), 6); A.slideUp(v, t + f(2), 7, 12);
                return [a, v];
            });
        })(sp.rows[i], i + 1);
        var R = sp.result, st = R.steps;
        rule(K, K.r(st[0][1]) + K.T0 + LEAD);
        K.add(90, function (y) {
            var yN = y + 58, out = [];
            var lb = A.text(K.c, "RESULT_label", R.label, 34, C.ink, K.L, yN, { font: A.BOLD }); out.push(lb);
            var ws = []; for (var j = 0; j < st.length; j++) ws.push(measure(K.c, st[j][0], 38, A.XB, -30) + 36);
            var p = A.rrect(K.c, "RESULT_pill", ws[0], 62, 31, C.acc, K.R + 18, yN - 13);
            var rc = p.property("Contents").property("box").property("Contents");
            var psz = rc.property("ADBE Vector Shape - Rect").property("Size"), ppos = rc.property("ADBE Vector Shape - Rect").property("Position");
            var pcol = rc.property("ADBE Vector Graphic - Fill").property("Color");
            ppos.setValue([-ws[0] / 2, 0]); out.push(p);
            var v = A.text(K.c, "RESULT_value", st[0][0], 38, st[0][2] === "neg" ? C.white : C.ink, K.R, yN, { font: A.XB, just: "R", track: -30 }); out.push(v);
            var t0 = K.r(st[0][1]); A.fadeIn(lb, t0, 6); A.popIn(p, t0, 7, 70); A.popIn(v, t0, 7, 70);
            A.hold(psz, 0, [ws[0], 62]); A.hold(ppos, 0, [-ws[0] / 2, 0]); A.hold(pcol, 0, st[0][2] === "neg" ? C.neg : C.acc);
            var ps = p.property("Scale");
            for (var k = 1; k < st.length; k++) {
                var tk = K.r(st[k][1]), neg = st[k][2] === "neg";
                A.setText(v, tk, st[k][0], neg ? C.white : C.ink);
                A.anim(psz, tk, 6, [ws[k - 1], 62], [ws[k], 62]); A.anim(ppos, tk, 6, [-ws[k - 1] / 2, 0], [-ws[k] / 2, 0]);
                A.hold(pcol, tk, neg ? C.neg : C.acc);
                ps.setValueAtTime(tk, [100, 100]); ps.setValueAtTime(tk + f(4), [108, 108]); ps.setValueAtTime(tk + f(9), [100, 100]);
            }
            return out;
        });
        if (sp.note) { K.h += 4; pill(K, sp.note, sp.tNote, sp.noteColor === "neg" ? C.neg : C.deep, C.white); }
        return K.build();
    };
    // ---------------------------------------------------------------- line: key sentence, word by word, dark pill bottom-centre (lines sequential)
    T.line = function (sp) {
        var c = A.comp(sp.id, sp.dur, C.black), T0 = sp.t0, S = 56, y = 985;
        for (var i = 0; i < sp.lines.length; i++) {
            var L = sp.lines[i], txt = L[0], wt = L[1], tIn = Math.max(0, wt[0] - T0 - LEAD - f(2)), tOut = (i + 1 < sp.lines.length) ? sp.lines[i + 1][1][0] - T0 - LEAD - f(3) : 0;
            var w = measure(c, txt, S) + 64;
            var bg = A.rrect(c, "BACK_" + (i + 1), w, 84, 20, C.deep, 960, y - 19, { fillOpa: 90 });
            var tx = A.text(c, "LINE_" + (i + 1), txt, S, C.white, 960, y, { just: "C", track: -30 });
            var rt = []; for (var j = 0; j < wt.length; j++) rt.push(Math.max(0, wt[j] - T0 - LEAD));
            A.words(tx, rt, 3, { dy: 6, scale: 92 });
            if (L[2] !== undefined && L[2] !== null) {   // accent word range [startIndex, endIndex) (word indices)
                var an = tx.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"); an.name = "ACCENT_words";
                an.property("ADBE Text Animator Properties").addProperty("ADBE Text Fill Color").setValue(C.acc);
                var rs = an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
                rs.property("ADBE Text Range Advanced").property("ADBE Text Range Units").setValue(2);
                rs.property("ADBE Text Range Advanced").property("ADBE Text Range Type2").setValue(3);
                rs.property("ADBE Text Index Start").setValue(L[2][0]); rs.property("ADBE Text Index End").setValue(L[2][1]);
            }
            A.popIn(bg, tIn, 5, 96);
            if (i > 0) { bg.inPoint = tIn; tx.inPoint = tIn; }
            if (tOut > 0) { A.fadeOut(bg, tOut, 2); A.fadeOut(tx, tOut, 2); bg.outPoint = tOut + f(3); tx.outPoint = tOut + f(3); }
            else { A.fadeOut(bg, c.duration - f(6), 6); A.fadeOut(tx, c.duration - f(6), 6); }
        }
        return c;
    };
    // ---------------------------------------------------------------- recap: the 5 reason cards again (reuses HOOK_07_cardN)
    T.recap = function (sp) {
        var c = A.comp(sp.id, sp.dur), T0 = sp.t0;
        A.stageBg(c); var ctrl = A.ctrl(c, "CTRL_pushin", 960, 540, 100, 103), kids = [];
        var t = A.text(c, "TITLE", nl(sp.title), 64, C.ink, 960, 200, { just: "C", leading: 76 });
        var rt = []; for (var j = 0; j < sp.titleWords.length; j++) rt.push(Math.max(0, sp.titleWords[j] - T0 - LEAD));
        A.words(t, rt, 4); kids.push(t);
        var CW = 318, gap = 30, x0 = 960 - (5 * CW + 4 * gap) / 2 + CW / 2;
        for (var i = 0; i < 5; i++) {
            var src = null; for (var k = 1; k <= app.project.numItems; k++) { var it = app.project.item(k); if (it instanceof CompItem && it.name === "HOOK_07_card" + (i + 1)) src = it; }
            if (!src) continue;
            var L = c.layers.add(src); L.name = "CARD_" + (i + 1); L.property("Position").setValue([x0 + i * (CW + gap), 660]);
            var tt = 0.10 + f(4 * i); A.fadeIn(L, tt, 6); A.anim(L.property("Scale"), tt, 8, [88, 88], [100, 100]); A.slideUp(L, tt, 8, 34); kids.push(L);
        }
        A.parent(kids, ctrl);
        return c;
    };
    // ---------------------------------------------------------------- end: CTA pill (G5) bottom-centre
    T.end = function (sp) {
        var c = A.comp(sp.id, sp.dur, C.black), T0 = sp.t0, y = 995, W = 860, H = 115, x0 = 960 - W / 2;
        var fd = A.fader(c, "CTA_CTRL", 960, y), lay = [];
        var p = A.rrect(c, "PILL", W, H, 57.5, C.deep, x0, y, { anchor: "L", fillOpa: 90 }); lay.push(p);
        var psz = p.property("Contents").property("box").property("Contents").property("ADBE Vector Shape - Rect").property("Size");
        var ppos = p.property("Contents").property("box").property("Contents").property("ADBE Vector Shape - Rect").property("Position");
        A.anim(psz, 0.02, 8, [120, H], [W, H]); A.anim(ppos, 0.02, 8, [60, 0], [W / 2, 0]);
        var dot = A.circle(c, "DOT", 12, C.acc, x0 + 40, y); A.hold(dot.property("Opacity"), 0, 100); A.anim(dot.property("Opacity"), f(4), 4, 100, 0); lay.push(dot);
        var l1 = A.text(c, "LINE1", sp.l1, 42, C.white, 930, y - 6, { just: "C", track: -20 }); lay.push(l1);
        var w1 = []; var nw = sp.l1.split(" ").length; for (var i = 0; i < nw; i++) w1.push(0.02 + f(2 * i));
        A.words(l1, w1, 3, { dy: 0, scale: 92 });
        var l2 = A.text(c, "LINE2", sp.l2, 28, C.white, 930, y + 36, { font: A.REG, just: "C", track: -10 }); lay.push(l2);
        var w2 = []; nw = sp.l2.split(" ").length; for (var j = 0; j < nw; j++) w2.push(0.02 + f(2 * j + 1));
        A.words(l2, w2, 3, { dy: 0, scale: 92 });
        var ar = A.circle(c, "ARROW_circle", 88, C.acc, 960 + W / 2 + 4, y); lay.push(ar);
        var ag = A.shape(c, "ARROW"); var g = A.group(ag, "arrow"); A.path(g, [[-18, 0], [18, 0]], false); A.stroke(g, C.ink, 6);
        var g2 = A.group(ag, "head"); A.path(g2, [[4, -15], [19, 0], [4, 15]], false); A.stroke(g2, C.ink, 6);
        ag.property("Position").setValue([960 + W / 2 + 4, y]); lay.push(ag);
        var s1 = ar.property("Scale"), s2 = ag.property("Scale");
        var keys = [[f(6), 0], [f(10), 108], [f(12), 100]];
        for (var k = 0; k < keys.length; k++) { s1.setValueAtTime(keys[k][0], [keys[k][1], keys[k][1]]); s2.setValueAtTime(keys[k][0], [keys[k][1], keys[k][1]]); }
        A.link(lay, fd);
        var fv = fd.property("Effects").property("Fade").property(1); fv.setValue(100);
        A.anim(fv, c.duration - f(6), 6, 100, 0, "io"); A.anim(fd.property("Scale"), c.duration - f(6), 6, [100, 100], [95, 95], "io");
        return c;
    };

    // full-screen templates (sp.full) + the two full-screen hook scenes (data/hook_full_spec.json)
    $.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/full_lib.jsx"));
    var FT = FULL_INSTALL({ A: A, C: C, f: f, measure: measure, fit: fit, nl: nl, lines: lines, col: col, LEAD: LEAD });
    $.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/viz_lib.jsx"));
    var VZ = VIZ_INSTALL({ A: A, C: C, f: f, measure: measure, LEAD: LEAD, FT: FT });
    $.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/viz2_lib.jsx"));
    var VZ2 = VIZ2_INSTALL({ A: A, C: C, f: f, measure: measure, LEAD: LEAD, FT: FT }); for (var vk in VZ2) VZ[vk] = VZ2[vk];
    var hf = new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/data/hook_full_spec.json");
    if (hf.exists) { hf.encoding = "UTF-8"; hf.open("r"); var HS = eval("(" + hf.read() + ")"); hf.close(); for (var h = 0; h < HS.length; h++) { HS[h].hook = true; SPEC.push(HS[h]); } }
    for (var i = 0; i < SPEC.length; i++) {
        var sp = SPEC[i]; if (!want(sp.id)) continue;
        A.FOLDER = sp.hook ? "HOOK" : "BODY";
        try { (VZ[sp.type] ? VZ : (sp.full ? FT : T))[sp.type](sp); OUT.push(sp.id + (VZ[sp.type] ? " viz" : "") + (sp.full ? (sp.pip ? " full+pip" : " full") : "") + " ok"); } catch (e) { var em = "?", el = "?"; try { em = e.message; el = e.line; } catch (e2) {} OUT.push(sp.id + " ERR " + em + " line " + el); }
    }
    A.FOLDER = null;
    app.project.save();
    return OUT.join(" | ") + (A.LOG.length ? " | LOG " + A.LOG.join("; ") : "") + " | saved";
})();
