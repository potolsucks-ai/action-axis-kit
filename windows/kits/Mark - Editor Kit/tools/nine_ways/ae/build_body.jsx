// build_body.jsx -- 9 Ways body graphics (after the hook). Medium effort (user 2026-10-19): data-driven templates, same look as the approved hook:
// warm-white paper stage, IBM Plex Mono only, deep teal ink, lamp amber accent (C.acc), red pen marks (first theme; lemon green dropped 2026-10-19), no shadows,
// minimal Apple-style text reveals (appleIn), live facecam PiP on full scenes > 7 s, roadmap beat (way N unblurs) at every "Strategy number N".
// Spec: data/body_spec.json (py/body_spec.py, edit seconds). Comps rebuild in place (same names -> Dynamic Link updates). Optional BODY_ONLY = [...].
$.evalFile(new File("F:/Adobe PR X Claude/9 ways/_pipeline/ae/lib.jsx"));
(function () {
    var A = CF, C = CF.C, OUT = [], LEAD = 0.03, ROOT = "F:/Adobe PR X Claude/9 ways/";
    var ONLY = (typeof BODY_ONLY !== "undefined" && BODY_ONLY) ? BODY_ONLY : null;
    function want(n) { if (!ONLY) return true; for (var i = 0; i < ONLY.length; i++) if (ONLY[i] === n) return true; return false; }
    function rd(p) { var fl = new File(p); fl.encoding = "UTF-8"; fl.open("r"); var j = eval("(" + fl.read() + ")"); fl.close(); return j; }
    var SPEC = rd(ROOT + "_pipeline/data/body_spec.json");
    function safe(n, fn) { try { fn(); OUT.push(n + " ok"); } catch (e) { var m = "?", ln = "?"; try { m = e.message; } catch (e1) {} try { ln = e.line; } catch (e2) {} OUT.push(n + " ERR " + m + " line " + ln); } }
    function measure(c, str, size, font, track) { var l = A.text(c, "_m", str, size, C.ink, 0, 0, { font: font, track: track }); var w = A.width(l); l.remove(); return w; }
    function nul(c, name, x, y) { var n = c.layers.addNull(c.duration); n.name = name; n.property("Anchor Point").setValue([50, 50]); n.property("Position").setValue([x, y]); return n; }
    function group(c, name, x, y, layers) { var g = nul(c, name, x, y); for (var i = 0; i < layers.length; i++) layers[i].parent = g; return g; }
    function footage(clip) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FootageItem && it.name === clip + ".mp4") return it; }
        var ft = app.project.importFile(new ImportOptions(new File(ROOT + "Footage/" + clip + ".mp4"))); ft.parentFolder = A.folder("FOOTAGE"); return ft;
    }
    function sub(name, w, h, dur, bg) { var keep = A.FOLDER; A.FOLDER = "PARTS"; var p = A.comp(name, dur, bg || C.black); A.FOLDER = keep; p.width = w; p.height = h; return p; }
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
        m.property("ADBE Mask Shape").setValue(s);
    }
    var PIP = { w: 440, h: 540, x: 1640, y: 560, s: 70, px: 185, py: 347 };
    function addPip(c, sp) {
        var L = c.layers.add(hostComp("PIP_" + sp.id, sp.t0, c.duration, PIP.w, PIP.h, PIP.s, PIP.px, PIP.py)); L.name = "FACECAM"; L.property("Position").setValue([PIP.x, PIP.y]);
        roundMask(L, PIP.w, PIP.h, 34);
        var ring = A.rrect(c, "PIP_ring", PIP.w, PIP.h, 34, null, PIP.x, PIP.y, { stroke: C.card, sw: 6 });
        var lay = [L, ring]; for (var i = 0; i < lay.length; i++) { A.fadeIn(lay[i], 0.0, 6); A.anim(lay[i].property("Scale"), 0.0, 8, [92, 92], [100, 100]); }
    }
    function appleIn(l, t, n) {
        n = n || 8; var p = l.property("Position"), v = p.value;
        l.property("Opacity").setValue(0); A.anim(l.property("Opacity"), Math.max(0, t), n, 0, 100);
        A.anim(p, Math.max(0, t), n + 2, [v[0], v[1] + 14], v);
        var b = l.property("Effects").addProperty("ADBE Gaussian Blur 2"); A.anim(b.property("ADBE Gaussian Blur 2-0001"), Math.max(0, t), n, 8, 0);
    }
    function boxIn(layers, g, t, x, y) { for (var i = 0; i < layers.length; i++) A.fadeIn(layers[i], Math.max(0, t), 7); A.anim(g.property("Position"), Math.max(0, t), 10, [x, y + 36], [x, y]); }
    function kicker(c, str, x, y, t) {
        var d = A.circle(c, "K_dot", 20, C.accDeep, x + 10, y - 13), k = A.text(c, "KICKER", str, 38, C.sec, x + 30, y, { font: A.SEMI, track: -15 });
        A.fadeIn(d, t, 5); A.fadeIn(k, t, 6); A.slideUp(k, t, 8, 14);
    }
    function card(c, name, w, h, x, y, fill, stroke, sw) { return A.rrect(c, name, w, h, 22, fill || C.card, x, y, { stroke: stroke || C.slot, sw: sw || 2 }); }
    function checkIcon(c, name, x, y, d) {   // lime disc + ink check
        var o = A.circle(c, name, d, C.acc, x, y), l = A.shape(c, name + "_tick"), g = A.group(l, "tick");
        A.path(g, [[-d * 0.22, 0], [-d * 0.05, d * 0.17], [d * 0.24, -d * 0.16]], false); A.stroke(g, C.ink, Math.max(3, d * 0.09));
        l.property("Position").setValue([x, y]); return [o, l];
    }
    function xIcon(c, name, x, y, d) {   // red ring + x (negatives only)
        var o = A.circle(c, name, d, null, x, y, { stroke: C.neg, sw: 3 }), l = A.shape(c, name + "_x"), g = A.group(l, "x"), r = d * 0.2;
        A.path(g, [[-r, -r], [r, r]], false); A.stroke(g, C.neg, 4);   // finish group 1 before adding group 2 (adding a sibling invalidates g)
        var g2 = A.group(l, "x2"); A.path(g2, [[r, -r], [-r, r]], false); A.stroke(g2, C.neg, 4);
        l.property("Position").setValue([x, y]); return [o, l];
    }
    function pill(c, name, str, x, y, t, col, tcol) {
        var w = measure(c, str, 30, A.SEMI, 0) + 56, p = A.rrect(c, name, w, 64, 32, col || C.acc, x, y, { anchor: "L" });
        var tx = A.text(c, name + "_t", str, 30, tcol || C.ink, x + w / 2, y + 11, { font: A.SEMI, just: "C", track: 0 });
        A.popIn(p, Math.max(0, t), 7, 80); A.popIn(tx, Math.max(0, t), 7, 80); return w;
    }
    function COLOR(k) { return k === "lime" ? C.acc : (k === "neg" ? C.neg : (k === "slot" ? C.slot : C.deep)); }
    // ---------------------------------------------------------------- roadmap (same look as the hook: sharp cards, only the way names blurred)
    var WAYS = ["Entity design", "Flow of funds", "Tax elections", "Tax credits", "Asset purchases", "Capital gains planning",
                "Trusts & estate planning", "Business objective planning", "Everyday write-offs"];
    var RM = { cw: 340, ch: 168, g: 24, x0: 150, y0: 330, blur: 16 };
    function roadmapGrid(c, tIn, stepT, focus, tFocus, allSharp) {
        for (var i = 0; i < 9; i++) {
            var cx = RM.x0 + RM.cw / 2 + (i % 3) * (RM.cw + RM.g), cy = RM.y0 + RM.ch / 2 + Math.floor(i / 3) * (RM.ch + RM.g), t = tIn + i * stepT;
            var pc = card(c, "WAY_" + (i + 1) + "_card", RM.cw, RM.ch, cx, cy);
            var num = A.text(c, "WAY_" + (i + 1) + "_num", "0" + (i + 1), 30, C.deep, cx - RM.cw / 2 + 26, cy - RM.ch / 2 + 52, { font: A.BOLD, track: 0 });
            var nm = A.text(c, "WAY_" + (i + 1) + "_name", WAYS[i].length > 16 ? WAYS[i].replace(/ (\S+)$/, "\r$1") : WAYS[i], 28, C.ink,
                            cx - RM.cw / 2 + 26, cy - RM.ch / 2 + 104, { font: A.SEMI, track: -10, leading: 36 });
            var L = [pc, num, nm], g = group(c, "WAY_" + (i + 1) + "_grp", cx, cy, L); boxIn(L, g, t, cx, cy);
            // cumulative (user 2026-10-19): ways already covered stay sharp, the current one unblurs, the ones still to come stay blurred
            if (!allSharp && i >= focus) { var bl = nm.property("Effects").addProperty("ADBE Gaussian Blur 2"); bl.property("ADBE Gaussian Blur 2-0001").setValue(RM.blur); }
            if (i === focus) {
                A.anim(bl.property("ADBE Gaussian Blur 2-0001"), tFocus, 9, RM.blur, 0, "io");
                var fc = pc.property("Contents").property("box").property("Contents").property("ADBE Vector Graphic - Fill").property("Color");
                fc.setValueAtTime(A.snap(tFocus), C.card); A.anim(fc, tFocus, 9, C.card, C.acc, "io");
                A.pen(c, "PEN_way" + (i + 1), "circle", cx, cy, RM.cw + 70, RM.ch + 70, tFocus + 0.35);
            }
        }
    }
    // ---------------------------------------------------------------- templates (sp = spec scene, c = comp, r(t) = comp time of an edit time)
    var TPL = {};
    TPL.roadmap = function (sp, c, r) {
        A.stageBg(c); var n = sp.focus;
        kicker(c, "Strategy 0" + n, 150, 150, 0.02);
        var ttl = A.text(c, "TITLE", WAYS[n - 1], 62, C.ink, 146, 236, { track: -30 }); appleIn(ttl, 0.15, 8);
        roadmapGrid(c, 0.05, 0.03, n - 1, 0.45);
        if (sp.data && sp.data.pill) pill(c, "PILL", sp.data.pill[0], 1270, 520, r(sp.data.pill[1]));
    };
    TPL.outro = function (sp, c, r) {
        A.stageBg(c); kicker(c, "That's all 9", 150, 150, 0.02);
        var ttl = A.text(c, "TITLE", "9 legal ways to pay less tax", 62, C.ink, 146, 236, { track: -30 }); appleIn(ttl, 0.15, 8);
        roadmapGrid(c, 0.05, 0.05, -1, 0, true);
        if (sp.data && sp.data.pill) pill(c, "PILL", sp.data.pill[0], 1270, 520, r(sp.data.pill[1]));
    };
    function head(sp, c, W) {
        A.stageBg(c); kicker(c, sp.data.kicker, 150, 150, 0.02);
        var maxW = sp.pip ? 1200 : 1600, sz = 60, w = measure(c, sp.data.title, sz, A.BOLD, -30);
        if (w > maxW) sz = Math.floor(sz * maxW / w);   // long titles shrink to fit the content area (never under the PiP)
        var ttl = A.text(c, "TITLE", sp.data.title, sz, C.ink, 146, 236, { track: -30 }); appleIn(ttl, 0.12, 8);
    }
    TPL.compare = function (sp, c, r) {
        var d = sp.data, W = sp.pip ? 1210 : 1620; head(sp, c, W);
        var nmax = Math.max(d.left.rows.length, d.right.rows.length), cw = (W - 40) / 2, ch = 190 + nmax * 92, cy = 330 + ch / 2 + 40, sides = [d.left, d.right];
        for (var s = 0; s < 2; s++) {
            var S = sides[s], cx = 150 + cw / 2 + s * (cw + 40), t = r(S.t), good = S.mark === "check";
            var cd = card(c, "CARD_" + (s + 1), cw, ch, cx, cy, C.card, good ? C.acc : C.slot, good ? 5 : 2);
            var hd = A.text(c, "CARD_" + (s + 1) + "_head", S.head, 40, C.ink, cx - cw / 2 + 36, cy - ch / 2 + 74, { font: A.BOLD, track: -10 });
            var L = [cd, hd], g = group(c, "CARD_" + (s + 1) + "_grp", cx, cy, L); boxIn(L, g, t, cx, cy);
            var last = t;
            for (var k = 0; k < S.rows.length; k++) {
                var ry = cy - ch / 2 + 160 + k * 92, tr = Math.max(t + 0.15 * k, r(S.rows[k][1]));
                var dot = A.circle(c, "CARD_" + (s + 1) + "_dot" + k, 14, good ? C.accDeep : C.sec, cx - cw / 2 + 46, ry - 10);
                var tx = A.text(c, "CARD_" + (s + 1) + "_row" + k, S.rows[k][0], 30, C.ink, cx - cw / 2 + 72, ry, { font: A.MED, track: -10 });
                A.fadeIn(dot, tr, 6); appleIn(tx, tr, 8); last = Math.max(last, tr);
            }
            if (S.mark) { var ic = good ? checkIcon(c, "CARD_" + (s + 1) + "_mark", cx + cw / 2 - 56, cy - ch / 2 + 60, 64) : xIcon(c, "CARD_" + (s + 1) + "_mark", cx + cw / 2 - 56, cy - ch / 2 + 60, 64);
                for (var q = 0; q < ic.length; q++) A.popIn(ic[q], last + 0.3, 7, 60); }
        }
    };
    TPL.bars = function (sp, c, r) {
        var d = sp.data, W = sp.pip ? 1130 : 1500; head(sp, c, W);
        var y0 = 420, step = 150;
        for (var i = 0; i < d.rows.length; i++) {
            var R = d.rows[i], y = y0 + i * step, t = r(R[4]);
            var lb = A.text(c, "BAR_" + (i + 1) + "_label", R[0], 30, C.sec, 150, y, { font: A.MED, track: -10 }); appleIn(lb, t - 0.1, 7);
            var tr = A.rrect(c, "BAR_" + (i + 1) + "_track", W, 46, 23, C.stageLo, 150, y + 50, { anchor: "L" }); A.fadeIn(tr, t - 0.1, 6);
            var fw = Math.max(46, W * R[2]), fb = A.rrect(c, "BAR_" + (i + 1) + "_fill", fw, 46, 23, COLOR(R[3]), 150, y + 50, { anchor: "L" });
            fb.property("Scale").setValue([0, 100]); A.anim(fb.property("Scale"), t, 16, [0, 100], [100, 100], "io");
            var inside = fw > W * 0.7, vcol = inside ? (R[3] === "lime" || R[3] === "slot" ? C.ink : C.white) : C.ink;   // long bars: value inside the bar end
            var vt = A.text(c, "BAR_" + (i + 1) + "_value", R[1], 40, vcol, inside ? 150 + fw - 28 : 150 + fw + 24, y + 64, { font: A.BOLD, track: -10, just: inside ? "R" : "L" }); appleIn(vt, t + 0.45, 7);
        }
        if (d.note) pill(c, "NOTE", d.note[0], 150, y0 + d.rows.length * step + 30, r(d.note[1]));
    };
    TPL.flow = function (sp, c, r) {
        var d = sp.data; head(sp, c);
        var NW = 330, NH = 140, pos = {};
        for (var e = 0; e < d.edges.length; e++) {   // edges first (under the boxes)
            var E = d.edges[e], a = null, b = null;
            for (var q = 0; q < d.nodes.length; q++) { if (d.nodes[q][0] === E[0]) a = d.nodes[q]; if (d.nodes[q][0] === E[1]) b = d.nodes[q]; }
            var ax = a[3], ay = a[4], bx = b[3], by = b[4], len = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay)), ux = (bx - ax) / len, uy = (by - ay) / len;
            var pad = Math.abs(ux) > Math.abs(uy) ? NW / 2 + 16 : NH / 2 + 16, sx = ax + ux * pad, sy = ay + uy * pad, ex = bx - ux * pad, ey = by - uy * pad;
            var col = E[4] ? COLOR(E[4]) : C.slot, l = A.shape(c, "EDGE_" + (e + 1)), g = A.group(l, "line");
            A.path(g, [[sx, sy], [ex, ey]], false); A.stroke(g, E[4] ? C.deep : C.slot, 5); l.property("Position").setValue([0, 0]);
            var tr = g.property("Contents").addProperty("ADBE Vector Filter - Trim"); A.anim(tr.property("End"), r(E[3]), 12, 0, 100, "io");
            var hd = A.shape(c, "EDGE_" + (e + 1) + "_head"), hg = A.group(hd, "head"), hx = -ux * 22, hy = -uy * 22, px = -uy * 13, py = ux * 13;
            A.path(hg, [[ex + hx + px, ey + hy + py], [ex, ey], [ex + hx - px, ey + hy - py]], false); A.stroke(hg, E[4] ? C.deep : C.slot, 5); hd.property("Position").setValue([0, 0]);
            A.fadeIn(hd, r(E[3]) + A.f(12) - 0.1, 4);
            if (E[2]) {
                var lw = measure(c, E[2], 26, A.SEMI, 0) + 44, mx = (sx + ex) / 2, my = (sy + ey) / 2, vis = len - 2 * pad;
                if (Math.abs(ux) > Math.abs(uy)) { if (vis < lw + 60) my -= 52; }   // short horizontal edge: label above the line
                else mx += lw / 2 + 26;   // vertical / diagonal edge: label to the right of the line
                var lp = A.rrect(c, "EDGE_" + (e + 1) + "_pill", lw, 54, 27, col, mx, my), lt = A.text(c, "EDGE_" + (e + 1) + "_t", E[2], 26, C.ink, mx, my + 9, { font: A.SEMI, just: "C", track: 0 });
                A.popIn(lp, r(E[3]) + 0.35, 7, 80); A.popIn(lt, r(E[3]) + 0.35, 7, 80);
            }
        }
        for (var i = 0; i < d.nodes.length; i++) {
            var Nd = d.nodes[i], x = Nd[3], y = Nd[4], t = r(Nd[5]);
            var bx2 = card(c, "NODE_" + Nd[0], NW, NH, x, y, C.card, C.ink, 3);
            var ti = A.text(c, "NODE_" + Nd[0] + "_t", Nd[1], 34, C.ink, x, y + (Nd[2] ? -6 : 12), { font: A.BOLD, just: "C", track: -10 });
            var L = [bx2, ti];
            if (Nd[2]) L.push(A.text(c, "NODE_" + Nd[0] + "_s", Nd[2], 22, C.sec, x, y + 34, { font: A.REG, just: "C", track: 0 }));
            var g2 = group(c, "NODE_" + Nd[0] + "_grp", x, y, L); boxIn(L, g2, t, x, y);
        }
        if (d.stamp) {
            var neg = d.stamp[2] !== "lime", sw = measure(c, d.stamp[0], 30, A.BOLD, 20) + 60, sx2 = 150 + (measure(c, d.stamp[0], 30, A.BOLD, 20) + 60) / 2, sy2 = 1000, ts = r(d.stamp[1]);
            var sb = A.rrect(c, "STAMP", sw, 70, 12, neg ? null : C.acc, sx2, sy2, neg ? { stroke: C.neg, sw: 4 } : {});
            var st = A.text(c, "STAMP_t", d.stamp[0], 30, neg ? C.neg : C.ink, sx2, sy2 + 11, { font: A.BOLD, just: "C", track: 20 });
            var sg = group(c, "STAMP_grp", sx2, sy2, [sb, st]); sg.property("Rotation").setValue(-3);
            sb.property("Opacity").setValue(0); st.property("Opacity").setValue(0); A.anim(sb.property("Opacity"), ts, 4, 0, 100); A.anim(st.property("Opacity"), ts, 4, 0, 100);
            A.anim(sg.property("Scale"), ts, 6, [130, 130], [100, 100]);
        }
    };
    TPL.checklist = function (sp, c, r) {
        var d = sp.data; head(sp, c);
        var y0 = 400, step = d.rows.length > 4 ? 96 : 112;
        for (var i = 0; i < d.rows.length; i++) {
            var R = d.rows[i], y = y0 + i * step, t = r(R[1]);
            var ic = R[2] === "x" ? xIcon(c, "ROW_" + (i + 1) + "_icon", 182, y - 12, 56) : checkIcon(c, "ROW_" + (i + 1) + "_icon", 182, y - 12, 56);
            for (var q = 0; q < ic.length; q++) A.popIn(ic[q], t, 7, 60);
            var tx = A.text(c, "ROW_" + (i + 1), R[0], 38, C.ink, 236, y, { font: A.MED, track: -10 }); appleIn(tx, t + 0.05, 8);
        }
        if (d.pill) pill(c, "PILL", d.pill[0], 150, y0 + d.rows.length * step + 20, r(d.pill[1]));
    };
    TPL.timeline = function (sp, c, r) {
        var d = sp.data; head(sp, c);
        var x0 = 190, x1 = sp.pip ? 1300 : 1700, ay = 640, n = d.ticks.length, dx = (x1 - x0) / (n - 1), ta = r(d.ticks[0][1]) - 0.3;
        var ax = A.shape(c, "AXIS"), ag = A.group(ax, "axis"); A.path(ag, [[x0, ay], [x1, ay]], false); A.stroke(ag, C.ink, 4); ax.property("Position").setValue([0, 0]);
        var tr = ag.property("Contents").addProperty("ADBE Vector Filter - Trim"); A.anim(tr.property("End"), ta, 14, 0, 100, "io");
        for (var i = 0; i < n; i++) {
            var x = x0 + i * dx, t = Math.max(ta + 0.1 * i, r(d.ticks[i][1]));
            var tk = A.circle(c, "TICK_" + (i + 1), 22, C.card, x, ay, { stroke: C.ink, sw: 4 }); A.popIn(tk, t, 6, 50);
            var lb = A.text(c, "TICK_" + (i + 1) + "_l", d.ticks[i][0], 30, C.sec, x, ay + 62, { font: A.SEMI, just: "C", track: 0 }); appleIn(lb, t, 7);
        }
        for (var m = 0; m < d.marks.length; m++) {
            var M = d.marks[m], mx = x0 + M[0] * dx, tm = r(M[2]), up = (m % 2 === 0);
            var dot = A.circle(c, "MARK_" + (m + 1), 34, C.acc, mx, ay); A.popIn(dot, tm, 7, 40);
            var stem = A.rrect(c, "MARK_" + (m + 1) + "_stem", 3, 90, 0, C.ink, mx, up ? ay - 62 : ay + 140); A.fadeIn(stem, tm, 6);
            var w = measure(c, M[1], 30, A.SEMI, 0) + 50, py2 = up ? ay - 140 : ay + 210, px2 = Math.min(Math.max(mx - w / 2, 150), x1 - w + 40);
            pill(c, "MARK_" + (m + 1) + "_pill", M[1], px2, py2, tm + 0.15, m === d.marks.length - 1 ? C.acc : C.card);
        }
    };
    TPL.overlay = function (sp, c, r) {   // corner card over the host (V3), transparent comp
        var d = sp.data, x = 110, n = d.lines.length, H = 120 + n * 74, y = 1000 - H, W = 660;
        for (var w0 = 0; w0 < n; w0++) W = Math.max(W, measure(c, d.lines[w0][0], 32, A.MED, -10) + 150);
        W = Math.max(W, measure(c, d.kicker.toUpperCase(), 38, A.SEMI, -15) * 0.9 + 100);
        var bg = A.rrect(c, "OV_card", W, H, 26, C.card, x, y + H / 2, { anchor: "L", stroke: C.slot, sw: 2 });
        var t0 = r(d.lines[0][1]) - 0.3;
        var k = A.text(c, "KICKER", d.kicker, 38, C.sec, x + 40, y + 62, { font: A.SEMI, track: -15 });
        var L = [bg, k], g = group(c, "OV_grp", x, y, L); boxIn(L, g, Math.max(0.05, t0), x, y);
        for (var i = 0; i < n; i++) {
            var ty = y + 128 + i * 74, t = r(d.lines[i][1]);
            var ic = checkIcon(c, "OV_" + (i + 1) + "_icon", x + 62, ty - 12, 42); for (var q = 0; q < ic.length; q++) A.popIn(ic[q], t, 7, 60);
            var tx = A.text(c, "OV_" + (i + 1), d.lines[i][0], 32, C.ink, x + 104, ty, { font: A.MED, track: -10 }); appleIn(tx, t + 0.05, 8);
        }
    };
    TPL.caption = function (sp, c, r) {   // key line over the host: plain white text on a soft bottom scrim
        var g = c.layers.addSolid(C.black, "CAPTION_scrim", A.W, A.H, 1, c.duration), m = g.Masks.addProperty("ADBE Mask Atom"), sh = new Shape();
        sh.vertices = [[-200, 840], [A.W + 200, 840], [A.W + 200, A.H + 300], [-200, A.H + 300]]; sh.closed = true;
        m.property("ADBE Mask Shape").setValue(sh); m.property("ADBE Mask Feather").setValue([0, 260]); g.property("Opacity").setValue(0); A.anim(g.property("Opacity"), 0.05, 8, 0, 50);
        var l = A.text(c, "CAPTION", sp.data.text, 56, C.white, 960, 990, { font: A.SEMI, just: "C", track: 0 }); appleIn(l, 0.25, 8);
    };
    TPL.cta = function (sp, c, r) {   // call to action over the host (V3), transparent comp
        var d = sp.data, ta = r(d.t), w = Math.max(measure(c, d.text, 46, A.BOLD, -10), measure(c, d.kicker, 30, A.MED, 0)) + 200, H = 190, x = 960, y = 860;
        var bg = A.rrect(c, "CTA_card", w, H, 30, C.card, x, y, { stroke: C.slot, sw: 2 });
        var k = A.text(c, "CTA_kicker", d.kicker, 30, C.sec, x - w / 2 + 50, y - 26, { font: A.MED, track: 0 });
        var t = A.text(c, "CTA_text", d.text, 46, C.ink, x - w / 2 + 50, y + 44, { font: A.BOLD, track: -10 });
        var g = group(c, "CTA_grp", x, y, [bg, k, t]); boxIn([bg, k, t], g, 0.1, x, y);
        var ax = x + w / 2 - 80, o = A.circle(c, "CTA_arrow_bg", 84, C.acc, ax, y), ar = A.shape(c, "CTA_arrow"), ag = A.group(ar, "arrow");
        A.path(ag, [[0, -20], [0, 20]], false); A.stroke(ag, C.ink, 6);
        var ag2 = A.group(ar, "head"); A.path(ag2, [[-15, 6], [0, 21], [15, 6]], false); A.stroke(ag2, C.ink, 6);
        ar.property("Position").setValue([ax, y]); A.popIn(o, ta, 7, 60); A.popIn(ar, ta, 7, 60);
        ar.property("Position").expression = "var t0 = " + (ta + 0.3) + "; value + [0, time > t0 ? 7 * Math.abs(Math.sin((time - t0) * 4)) : 0]";
        var tw = measure(c, d.text, 46, A.BOLD, -10); A.pen(c, "CTA_pen", "under", x - w / 2 + 50 + tw / 2, y + 68, tw, 0, ta + 0.2);   // "under" x = centre
    };
    // ---------------------------------------------------------------- build every scene
    A.FOLDER = "BODY";
    for (var i = 0; i < SPEC.length; i++) (function (sp) {
        if (!want(sp.id)) return;
        safe(sp.id, function () {
            var overlay = !sp.full, c = A.comp(sp.id, sp.dur, overlay ? C.black : C.stage);
            var r = function (t) { return Math.max(0.05, Math.min(c.duration - 0.4, t - sp.t0 - LEAD)); };
            TPL[sp.type](sp, c, r);
            if (sp.pip) addPip(c, sp);
        });
    })(SPEC[i]);
    A.save();
    return OUT.join(" | ") + (A.LOG.length ? " | LOG " + A.LOG.slice(0, 6).join("; ") : "");
})();
