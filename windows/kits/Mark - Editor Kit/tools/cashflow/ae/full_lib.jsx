// full_lib.jsx -- FULL-SCREEN scene templates (cream stage, big type) for build_body.jsx. Loaded inside its closure scope via FULL_INSTALL(env).
// User note 2026-10-16: "70% full screen animation, 30% card". Scenes longer than PIP_MIN seconds get a rounded facecam PiP on the right
// (the host, re-cut from the edit's own keep list so it stays frame-synced with the A-roll on V1; audio off).
var FULL_INSTALL = function (E) {
    var A = E.A, C = E.C, f = E.f, measure = E.measure, fit = E.fit, nl = E.nl, lines = E.lines, col = E.col, LEAD = E.LEAD;
    var ROOT = "F:/Adobe PR X Claude/If you dont know cash flow/";
    var kf = new File(ROOT + "_pipeline/data/keep.json"); kf.encoding = "UTF-8"; kf.open("r"); var KEEP = eval("(" + kf.read() + ")"); kf.close();
    var FPS = KEEP.fps;
    var PIP = { w: 440, h: 540, x: 1640, y: 560, s: 70, px: 185, py: 347 };   // face (1010,330) of the source lands at (220,200) of the PiP

    function footage(clip) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FootageItem && it.name === clip + ".mp4") return it; }
        var io = new ImportOptions(new File(ROOT + "footage/" + clip + ".mp4")), ft = app.project.importFile(io);
        ft.parentFolder = A.folder("FOOTAGE"); return ft;
    }
    // facecam precomp: the edit's A-roll pieces between T0 and T0+dur, scaled into a 440x540 portrait window
    function pipComp(sp) {
        var keepF = A.FOLDER; A.FOLDER = "PARTS";
        var p = A.comp("PIP_" + sp.id, sp.dur, C.black); A.FOLDER = keepF;
        p.width = PIP.w; p.height = PIP.h;
        var t0 = (sp.t0now !== undefined) ? sp.t0now : sp.t0, t1 = t0 + sp.dur, n = 0;   // re-cut in NOW time (follows the user's ripple trims)
        var AR = A.TIMELINE.aroll;   // [clip, editStart, editEnd, sourceIn] seconds, as placed on V1 (25 fps)
        for (var i = 0; i < AR.length; i++) {
            var o = { clip: AR[i][0] }, a = AR[i][1], b = AR[i][2];
            if (b <= t0 || a >= t1) continue;
            var L = p.layers.add(footage(o.clip)); L.audioEnabled = false;
            L.startTime = (a - t0) - AR[i][3];
            L.inPoint = Math.max(0, a - t0); L.outPoint = Math.min(sp.dur, b - t0);
            L.property("Scale").setValue([PIP.s, PIP.s]); L.property("Position").setValue([PIP.px, PIP.py]);
            n++;
        }
        return p;
    }
    function roundMask(layer, w, h, r) {
        var m = layer.Masks.addProperty("ADBE Mask Atom"); m.maskMode = MaskMode.ADD;
        var k = 0.5523 * r, s = new Shape();
        s.vertices = [[r, 0], [w - r, 0], [w, r], [w, h - r], [w - r, h], [r, h], [0, h - r], [0, r]];
        s.inTangents = [[-k, 0], [0, 0], [0, -k], [0, 0], [k, 0], [0, 0], [0, k], [0, 0]];
        s.outTangents = [[0, 0], [k, 0], [0, 0], [0, k], [0, 0], [-k, 0], [0, 0], [0, -k]]; s.closed = true;
        m.property("ADBE Mask Shape").setValue(s);
    }
    function addPip(c, sp) {
        var sh = A.softShadow(c, "PIP_shadow", PIP.w, PIP.h, PIP.x, PIP.y + 16, 40, 26);
        var L = c.layers.add(pipComp(sp)); L.name = "FACECAM"; L.property("Position").setValue([PIP.x, PIP.y]);
        roundMask(L, PIP.w, PIP.h, 34);
        var ring = A.rrect(c, "PIP_ring", PIP.w, PIP.h, 34, null, PIP.x, PIP.y, { stroke: C.card, sw: 6 });
        var lay = [sh, L, ring];
        for (var i = 0; i < lay.length; i++) { A.fadeIn(lay[i], 0.0, 6); A.anim(lay[i].property("Scale"), 0.0, 8, [92, 92], [100, 100]); }
        return lay;
    }

    // ---------------------------------------------------------------- Stage: vertical stack of big items, left-aligned, centred vertically
    function Stage(sp, folder) {
        var c = A.comp(sp.id, sp.dur), T0 = sp.t0;
        A.stageBg(c);
        this.c = c; this.T0 = T0; this.sp = sp; this.pip = !!sp.pip;
        this.L = this.pip ? 150 : 230; this.W = this.pip ? 1140 : 1460; this.items = []; this.h = 0;
        this.r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
    }
    Stage.prototype.add = function (h, fn) { this.items.push({ y: this.h, fn: fn }); this.h += h; };
    Stage.prototype.build = function () {
        var c = this.c, top = Math.round(540 - this.h / 2), kids = [];
        var ctrl = A.ctrl(c, "CTRL_pushin", this.L + this.W / 2, 540, 100, 103);
        for (var i = 0; i < this.items.length; i++) { var r = this.items[i].fn(top + this.items[i].y); for (var j = 0; j < r.length; j++) kids.push(r[j]); }
        A.parent(kids, ctrl);
        if (this.pip) addPip(c, this.sp);
        return c;
    };
    function kicker(K, str, t) {
        K.add(84, function (y) {
            var d = A.circle(K.c, "K_dot", 20, C.accDeep, K.L + 10, y + 26), k = A.text(K.c, "KICKER", str, 38, C.sec, K.L + 38, y + 39, { font: A.SEMI, track: -15 });
            A.fadeIn(d, K.r(t), 5); A.fadeIn(k, K.r(t), 6); A.slideUp(k, K.r(t), 7, 14); return [d, k];
        });
    }
    function title(K, str, t, size) {
        size = fit(K.c, str, size || 104, A.BOLD, -40, K.W); var n = lines(str);
        K.add(size * 1.1 * n + 22, function (y) {
            var l = A.text(K.c, "TITLE", nl(str), size, C.ink, K.L - 4, y + size * 0.9, { track: -40, leading: size * 1.1 });
            A.fadeIn(l, K.r(t), 6); A.slideUp(l, K.r(t), 8, 26); return [l];
        });
    }
    function sub(K, str, t, size) {
        size = fit(K.c, str, size || 48, A.MED, -20, K.W); var n = lines(str);
        K.add(size * 1.3 * n + 26, function (y) {
            var l = A.text(K.c, "SUB", nl(str), size, C.sec, K.L, y + size, { font: A.MED, track: -20, leading: size * 1.3 });
            A.fadeIn(l, K.r(t), 6); A.slideUp(l, K.r(t), 8, 18); return [l];
        });
    }
    function pill(K, str, t, color, txtColor, tOut) {
        K.add(124, function (y) {
            var w = measure(K.c, str, 42, A.SEMI, -15) + 84, p = A.rrect(K.c, "PILL", w, 86, 43, color || C.acc, K.L + w / 2, y + 52);
            var tt = A.text(K.c, "PILL_text", str, 42, txtColor || C.ink, K.L + w / 2, y + 67, { font: A.SEMI, just: "C", track: -15 });
            A.popIn(p, K.r(t), 7, 80); A.popIn(tt, K.r(t), 7, 80);
            if (tOut) { A.fadeOut(p, K.r(tOut), 5); A.fadeOut(tt, K.r(tOut), 5); }
            return [p, tt];
        });
    }
    function rule(K, t, strong) {
        K.add(34, function (y) { var d = A.rrect(K.c, "RULE", K.LW || K.W, strong ? 4 : 3, 0, strong ? C.ink : C.slot, K.L + (K.LW || K.W) / 2, y + 16); A.fadeIn(d, K.r(t), 6); return [d]; });
    }
    function pc(n) { return n === "neg" ? C.neg : (n === "deep" ? C.deep : C.acc); }

    var T = {};
    T.metric = function (sp) {
        var K = new Stage(sp); kicker(K, sp.kicker || "The number to watch", sp.t0);
        title(K, sp.title, sp.tTitle || sp.t0, 112);
        if (sp.sub) sub(K, sp.sub, sp.tSub);
        if (sp.pill) { K.h += 10; pill(K, sp.pill, sp.tPill, pc(sp.pillColor), sp.pillColor ? C.white : C.ink); }
        return K.build();
    };
    T.stat = function (sp) {
        var K = new Stage(sp); if (sp.kicker) kicker(K, sp.kicker, sp.t0);
        var S = fit(K.c, sp.big, 300, A.XB, -50, K.W);
        K.add(S * 0.98, function (y) {
            var l = A.text(K.c, "BIG", sp.big, S, col(sp.color), K.L - 10, y + S * 0.8, { font: A.XB, track: -50 });
            A.popIn(l, K.r(sp.tBig || sp.t0), 8, 72); return [l];
        });
        if (sp.sub) sub(K, sp.sub, sp.tSub || sp.tBig || sp.t0, 54);
        if (sp.pill) { K.h += 6; pill(K, sp.pill, sp.tPill, pc(sp.pillColor), sp.pillColor === "neg" ? C.white : C.ink); }
        return K.build();
    };
    T.list = function (sp) {
        var K = new Stage(sp); if (sp.kicker) kicker(K, sp.kicker, sp.t0);
        if (sp.title) { title(K, sp.title, sp.tTitle || sp.t0, 84); K.h += 6; }
        var S = 56;
        for (var i = 0; i < sp.items.length; i++) S = Math.min(S, fit(K.c, sp.items[i][0], 56, A.SEMI, -25, K.W - 110));
        for (var j = 0; j < sp.items.length; j++) (function (it, n) {
            var nlns = lines(it[0]);
            K.add(S * 1.2 * nlns + 44, function (y) {
                var num = A.circle(K.c, "NUM_" + n, 68, n === sp.items.length && sp.lastNeg ? C.neg : C.acc, K.L + 34, y + 34);
                var nt = A.text(K.c, "NUM_" + n + "_t", String(n), 34, n === sp.items.length && sp.lastNeg ? C.white : C.ink, K.L + 34, y + 46, { font: A.BOLD, just: "C", track: 0 });
                var tx = A.text(K.c, "ITEM_" + n, nl(it[0]), S, C.ink, K.L + 104, y + 34 + S * 0.36, { font: A.SEMI, track: -25, leading: S * 1.2 });
                var t = K.r(it[1]); A.popIn(num, t - f(2), 6, 0); A.fadeIn(nt, t - f(1), 4); A.fadeIn(tx, t, 6); A.slideUp(tx, t, 8, 20);
                if (n === sp.items.length && sp.lastNeg) {   // brief: red-pen underline under the negative last item
                    var tw = A.width(tx, 0); return [num, nt, tx, A.pen(K.c, "PEN_item", "under", K.L + 104 + tw / 2, y + 34 + S * 0.36 + S * 1.2 * (nlns - 1) + 20, tw + 16, 0, t + 0.6)];
                }
                return [num, nt, tx];
            });
        })(sp.items[j], j + 1);
        return K.build();
    };
    // ledger: label/value rows, a rule, then a result whose value steps on speech; optional notes (pills with in/out)
    T.calc = function (sp) {
        var K = new Stage(sp); K.LW = Math.min(K.W, 1080);
        if (sp.kicker) kicker(K, sp.kicker, sp.t0);
        if (sp.title) { title(K, sp.title, sp.tTitle || sp.t0, 80); }
        var RS = 48;
        for (var i = 0; i < sp.rows.length; i++) RS = Math.min(RS, fit(K.c, sp.rows[i][0] + "      " + sp.rows[i][1], 48, A.SEMI, -20, K.LW));
        for (var r0 = 0; r0 < sp.rows.length; r0++) (function (rw, n) {
            K.add(RS * 1.75, function (y) {
                var a = A.text(K.c, "ROW" + n + "_label", rw[0], RS, C.sec, K.L, y + RS * 1.15, { font: A.MED, track: -20 });
                var v = A.text(K.c, "ROW" + n + "_value", rw[1], RS, col(rw[3]), K.L + K.LW, y + RS * 1.15, { font: A.SEMI, just: "R", track: -20 });
                var t = K.r(rw[2]); A.fadeIn(a, t, 6); A.slideUp(a, t, 8, 16); A.fadeIn(v, t + f(2), 6); A.slideUp(v, t + f(2), 8, 16);
                return [a, v];
            });
        })(sp.rows[r0], r0 + 1);
        var R = sp.result, st = R.steps;
        rule(K, st[0][1], true);
        K.add(140, function (y) {
            var yN = y + 92, out = [], VS = 66;
            var lb = A.text(K.c, "RESULT_label", R.label, 58, C.ink, K.L, yN, { font: A.BOLD, track: -30 }); out.push(lb);
            var ws = []; for (var j = 0; j < st.length; j++) ws.push(measure(K.c, st[j][0], VS, A.XB, -35) + 60);
            var p = A.rrect(K.c, "RESULT_pill", ws[0], 100, 50, pc(st[0][2]), K.L + K.LW + 30, yN - 23);
            var rc = p.property("Contents").property("box").property("Contents");
            var psz = rc.property("ADBE Vector Shape - Rect").property("Size"), ppos = rc.property("ADBE Vector Shape - Rect").property("Position");
            var pcol = rc.property("ADBE Vector Graphic - Fill").property("Color");
            ppos.setValue([-ws[0] / 2, 0]); out.push(p);
            var v = A.text(K.c, "RESULT_value", st[0][0], VS, st[0][2] === "neg" ? C.white : C.ink, K.L + K.LW, yN, { font: A.XB, just: "R", track: -35 }); out.push(v);
            var t0 = K.r(st[0][1]); A.fadeIn(lb, t0, 6); A.popIn(p, t0, 8, 70); A.popIn(v, t0, 8, 70);
            A.hold(psz, 0, [ws[0], 100]); A.hold(ppos, 0, [-ws[0] / 2, 0]); A.hold(pcol, 0, pc(st[0][2]));
            var ps = p.property("Scale");
            for (var k = 1; k < st.length; k++) {
                var tk = K.r(st[k][1]), neg = st[k][2] === "neg";
                A.setText(v, tk, st[k][0], neg ? C.white : C.ink);
                A.anim(psz, tk, 6, [ws[k - 1], 100], [ws[k], 100]); A.anim(ppos, tk, 6, [-ws[k - 1] / 2, 0], [-ws[k] / 2, 0]);
                A.hold(pcol, tk, pc(st[k][2]));
                ps.setValueAtTime(tk, [100, 100]); ps.setValueAtTime(tk + f(4), [108, 108]); ps.setValueAtTime(tk + f(9), [100, 100]);
            }
            // brief: red-pen underline under the final result
            var wl = ws[st.length - 1] + 30; out.push(A.pen(K.c, "PEN_result", "under", K.L + K.LW + 30 - wl / 2 + 8, yN + 50, wl, 0, K.r(st[st.length - 1][1]) + 0.5));
            return out;
        });
        if (sp.note) { K.h += 8; pill(K, sp.note, sp.tNote, pc(sp.noteColor || "deep"), C.white); }
        if (sp.notes) {   // several pills in the same slot, each with its own in/out
            K.h += 8; var slotY = K.h; K.h += 124;
            for (var q = 0; q < sp.notes.length; q++) (function (nt) {
                K.items.push({ y: slotY, fn: function (y) {
                    var w = measure(K.c, nt[0], 42, A.SEMI, -15) + 84, p = A.rrect(K.c, "NOTE", w, 86, 43, pc(nt[3]), K.L + w / 2, y + 52);
                    var tt = A.text(K.c, "NOTE_text", nt[0], 42, C.white, K.L + w / 2, y + 67, { font: A.SEMI, just: "C", track: -15 });
                    A.popIn(p, K.r(nt[1]), 7, 80); A.popIn(tt, K.r(nt[1]), 7, 80);
                    if (nt[2]) { A.fadeOut(p, K.r(nt[2]), 5); A.fadeOut(tt, K.r(nt[2]), 5); }
                    return [p, tt];
                } });
            })(sp.notes[q]);
        }
        return K.build();
    };
    // hook: profit bars every year vs cash in the bank (full-screen)
    T.bars = function (sp) {
        var c = A.comp(sp.id, sp.dur), T0 = sp.t0, r = function (t) { return Math.max(0.02, t - T0 - LEAD); };
        A.stageBg(c); var ctrl = A.ctrl(c, "CTRL_pushin", 960, 540, 100, 103), kids = [];
        var d = A.circle(c, "K_dot", 20, C.accDeep, 210, 236), k = A.text(c, "KICKER", "Net profit", 42, C.sec, 240, 250, { font: A.SEMI, track: -15 });
        var tag = A.rrect(c, "TAG", 230, 70, 35, C.acc, 560, 236), tagT = A.text(c, "TAG_text", "every year", 36, C.ink, 560, 249, { font: A.SEMI, just: "C", track: -15 });
        A.fadeIn(d, 0.02, 5); A.fadeIn(k, 0.02, 6); kids.push(d, k, tag, tagT);
        var hs = [200, 262, 322, 392, 462], yB = 820, bw = 120, gap = 52, x0 = 210 + bw / 2, tb = [4.40, 4.66, 4.98, 5.22, 5.52];
        A.popIn(tag, r(tb[0]), 7, 80); A.popIn(tagT, r(tb[0]), 7, 80);
        for (var i = 0; i < 5; i++) {
            var bx = x0 + i * (bw + gap);
            var b = A.rrect(c, "BAR_" + (2021 + i), bw, hs[i], 14, i === 4 ? C.accDeep : C.acc, bx, yB, { anchor: "B" });
            A.anim(b.property("Scale"), r(tb[i]), 10, [100, 0], [100, 100]);
            var yl = A.text(c, "YEAR_" + (2021 + i), String(2021 + i), 34, C.sec, bx, yB + 58, { font: A.MED, just: "C", track: -10 });
            A.fadeIn(yl, r(tb[i]), 6); kids.push(b, yl);
        }
        var base = A.rrect(c, "BASE", 5 * bw + 4 * gap + 40, 4, 0, C.ink, 210 + (5 * bw + 4 * gap) / 2, yB + 2); A.fadeIn(base, 0.02, 6); kids.push(base);
        var dv = A.rrect(c, "DIVIDER", 4, 560, 0, C.slot, 1170, 560); A.fadeIn(dv, r(6.15), 6); kids.push(dv);
        var k2 = A.text(c, "K_cash", "Cash in the bank", 58, C.ink, 1260, 470, { font: A.BOLD, track: -30 });
        var v2 = A.text(c, "V_cash", "$0", 300, C.neg, 1250, 760, { font: A.XB, track: -50 });
        A.fadeIn(k2, r(6.15), 6); A.slideUp(k2, r(6.15), 8, 20); A.popIn(v2, r(6.72), 8, 60); kids.push(k2, v2);
        A.parent(kids, ctrl);
        return c;
    };
    T._pip = addPip;
    return T;
};
