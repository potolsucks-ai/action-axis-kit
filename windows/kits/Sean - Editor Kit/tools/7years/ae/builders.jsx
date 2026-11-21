// Graphic templates for "7 Years of Brutal Trading". Requires lib.jsx (L.*). Each builder takes one cue from data/gfx_spec.json:
//   { name, type, start, dur, ...params }  - all times inside a cue are seconds RELATIVE to the comp start (= edit time of the cue).
// Full-screen scenes ("full") cover the A-roll and end on a cut; overlays sit over the A-roll and fade out in 5 frames.
var B = B || {};
(function (B, A) {
    var C = A.C;
    function JSON_pts(p) { var o = []; for (var i = 0; i < p.length; i++) o.push("[" + p[i][0] + "," + p[i][1] + "]"); return "[" + o.join(",") + "]"; }
    // 9-node lesson tracker (G1 step tracker, dark theme): done nodes Forest, active node Simply Green, rest outlined
    B.tracker = function (c, active, y, t, parent) {
        var x0 = 960 - 4 * 92, out = [];
        var ln = A.line(c, "TRACK_line", [[x0, y], [x0 + 8 * 92, y]], C.off, 3, null, 0, { sopa: 25 }); out.push(ln);
        for (var i = 1; i <= 9; i++) {
            var x = x0 + (i - 1) * 92, done = i < active, act = i === active;
            var nd = A.circle(c, "TRACK_node" + i, act ? 40 : 30, done ? C.forest : (act ? C.green : C.black), x, y, { stroke: done ? C.green : C.off, sw: done ? 2 : 3, sopa: act ? 0 : (done ? 60 : 40) });
            if (act) { A.anim(nd.property("Scale"), t + A.f(4), 8, [0, 0], [100, 100]); }
            out.push(nd);
        }
        if (parent) A.parent(out, parent);
        return out;
    };
    // ---------- G2 chapter card: "LESSON 0N" + title, words on speech, inside a Charcoal card with a green border that draws on
    B.chapter = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c);
        var card = A.rrect(c, "CARD", 1480, 460, 36, C.chr, 960, 600, { stroke: C.green, sw: 5, trim: true });
        A.anim(card.trimP.property("End"), A.f(3), 12, 0, 100);
        A.anim(card.property("Scale"), 0, 7, [80, 80], [100, 100]); A.fadeIn(card, 0, 4);
        var tr = B.tracker(c, q.n, 170, 0, P);
        var sz = q.size || 84, lead = sz * 1.12, nl = String(q.title).split("\n").length;
        var k = A.kicker(c, "KICKER", "Lesson " + (q.n < 10 ? "0" : "") + q.n, 960, 470, { size: 32 }); A.slideUp(k, A.f(2), 7, 16);
        // title block centred in the card below the kicker (first baseline = block centre - half the extra lines + cap height/2)
        var t = A.text(c, "TITLE", q.title, sz, C.off, 960, 640 - (nl - 1) * lead / 2 + sz * 0.36, { leading: lead, track: -25 });
        A.words(t, q.times, 3);
        var rg = A.ring(c, "LIVE_ring", 960 - 4 * 92 + (q.n - 1) * 92, 170, 40, C.green, A.f(16), 1.6);
        A.float(card, A.f(18), 4, 3.6, 0); A.float(k, A.f(18), 4, 3.6, 0); A.float(t, A.f(18), 4, 3.6, 0);
        A.parent([card, k, t, rg], P);
        return c;
    };
    // ---------- G4 caption: key sentence word-by-word, bottom centre. User rule: clean plain white text - no shadow, no stroke,
    // no box, no colour highlight (brand Off White #F3F4EF is the white).
    B.caption = function (q) {
        var c = A.comp(q.name, q.dur, "CAPTIONS");
        var t = A.text(c, "CAPTION", q.text, q.size || 56, C.off, 960, q.y || 935, { font: A.BODY_B, track: -10 });
        A.words(t, q.times, 2, { dy: 6, scale: 96 });
        A.exit(c, t);
        return c;
    };
    // ---------- G6 stat card on the A-roll (left third, clear of the host): kicker, green counter, sub line
    B.stat = function (q) {
        var c = A.comp(q.name, q.dur, "OVERLAYS"), x = q.x || 360, y = q.y || 470;
        var N = c.layers.addNull(c.duration); N.name = "CARD_ctrl"; N.property("Anchor Point").setValue([50, 50]); N.property("Position").setValue([x, y]);
        var sh = A.softShadow(c, "SHADOW", 520, 300, x, y + 14, 40, 50);
        var card = A.rrect(c, "CARD", 540, 310, 28, C.chr, x, y, { stroke: C.forest, sw: 3 });
        var k = A.kicker(c, "KICKER", q.kicker, x, y - 92, { size: 24 });
        var big = q.pre + String(q.b).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + q.post, nsz = 96;
        var n = A.text(c, "NUMBER", big, nsz, C.green, x, y + 30, { font: A.DISP });
        var nw = A.rect(n).width;
        if (nw > 470) { nsz = Math.floor(96 * 470 / nw); var nd = n.property("Source Text").value; nd.fontSize = nsz; n.property("Source Text").setValue(nd); }
        A.counter(n, q.tNum, q.tNum + A.f(q.countF || 16), q.a, q.b, q.pre, q.post);
        var s = A.text(c, "SUB", q.sub, 30, C.off, x, y + 92, { font: A.BODY_S, track: 0 });
        A.parent([sh, card, k, n, s], N);
        A.anim(N.property("Scale"), 0, 7, [88, 88], [100, 100]);
        var L5 = [sh, card, k, n, s]; for (var i = 0; i < L5.length; i++) A.fadeIn(L5[i], i < 2 ? 0 : A.f(2), 5);
        if (q.tSub !== undefined) { s.property("Opacity").setValueAtTime(0, 0); A.fadeIn(s, q.tSub, 5); }
        A.exit(c, N, 5); for (var j = 0; j < L5.length; j++) A.anim(L5[j].property("Opacity"), c.duration - A.f(10), 5, 100, 0, "io");
        return c;
    };
    // ---------- G5 CTA pill (bottom centre, glass Charcoal, green arrow circle)
    B.cta = function (q) {
        var c = A.comp(q.name, q.dur, "OVERLAYS"), y = 930;
        var N = c.layers.addNull(c.duration); N.name = "PILL_ctrl"; N.property("Anchor Point").setValue([50, 50]); N.property("Position").setValue([960, y]);
        var sh = A.softShadow(c, "SHADOW", 880, 116, 960, y + 10, 30, 45);
        var pill = A.rrect(c, "PILL", 900, 120, 60, C.chr, 960, y, { stroke: C.forest, sw: 2, fillOpa: 92 });
        A.anim(pill.rectSize, 0, 9, [140, 120], [900, 120]);
        var dot = A.circle(c, "DOT", 16, C.green, 960 - 400, y, {});
        A.anim(dot.property("Position"), 0, 9, [960 - 52, y], [960 - 400, y]);
        var l1 = A.text(c, "LINE1", q.l1, 38, C.off, 960 - 370, y - 6, { font: A.DISP, just: "L", track: 10, caps: true });
        var l2 = A.text(c, "LINE2", q.l2, 26, C.off, 960 - 370, y + 34, { font: A.BODY_M, just: "L", track: 0 });
        l2.property("Opacity").setValue(70);
        A.slideX(l1, A.f(5), 8, -30); A.slideX(l2, A.f(8), 8, -30); l2.property("Opacity").setValueAtTime(A.f(13), 70);
        var ar = A.circle(c, "ARROW_circle", 92, C.green, 960 + 430, y, {});
        var ag = A.shape(c, "ARROW"); ag.property("Position").setValue([960 + 430, y]);
        var g = A.group(ag, "arrow"); A.path(g, [[0, -20], [0, 18]], false); A.stroke(g, C.black, 7);
        var g2 = A.group(ag, "head"); A.path(g2, [[-14, 5], [0, 19], [14, 5]], false); A.stroke(g2, C.black, 7);
        A.anim(ar.property("Scale"), A.f(10), 4, [0, 0], [108, 108]); A.anim(ar.property("Scale"), A.f(14), 3, [108, 108], [100, 100]);
        A.anim(ag.property("Scale"), A.f(11), 5, [0, 0], [100, 100]);
        A.parent([sh, pill, dot, l1, l2, ar, ag], N);
        var all = [sh, pill, dot, l1, ar, ag]; A.fadeIn(sh, 0, 5); A.fadeIn(pill, 0, 4); A.fadeIn(dot, 0, 3);
        for (var i = 0; i < all.length; i++) A.anim(all[i].property("Opacity"), c.duration - A.f(12), 6, all[i].property("Opacity").valueAtTime(c.duration - A.f(12), false), 0, "io");
        A.anim(l2.property("Opacity"), c.duration - A.f(12), 6, 70, 0, "io");
        A.anim(N.property("Scale"), c.duration - A.f(12), 6, [100, 100], [96, 96], "io");
        return c;
    };
    // ---------- full-screen list: title + items (dot / check / cross) appearing on the spoken word
    B.list = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        if (q.kicker) { var k = A.kicker(c, "KICKER", q.kicker, 960, 205); A.slideUp(k, 0, 7, 14); ls.push(k); }
        var t = A.text(c, "TITLE", q.title, q.tsize || 74, C.off, 960, 300, { track: -25 });
        var anyT = false; for (var z = 0; z < (q.titleTimes || []).length; z++) if (q.titleTimes[z] > 0) anyT = true;
        if (anyT) A.words(t, q.titleTimes, 3); else A.slideUp(t, 0, 8, 16); ls.push(t);
        var n = q.items.length, pitch = q.pitch || 118, y0 = 540 - (n - 1) * pitch / 2 + 60, x0 = q.x0 || 600;
        for (var i = 0; i < n; i++) {
            var it = q.items[i], y = y0 + i * pitch, mk;
            var row = A.rrect(c, "ROW" + (i + 1), 860, 92, 22, C.chr, x0 - 60, y, { anchor: "L", stroke: it.mark === "check" ? C.green : C.forest, sw: it.mark === "check" ? 3 : 2 });
            // empty placeholder rows build in from the first frame (no empty stage), then light up on their word
            // long lead-in before the first item: placeholder rows arrive one by one across it (never a static wait)
            var lead0 = q.items[0].t, stg = lead0 > 1.5 ? (lead0 - 0.3) / n : A.f(4);
            var rp = row.property("Position").value, tg = A.f(4) + i * stg;
            A.anim(row.property("Position"), tg, 10, [rp[0] - 40, rp[1]], rp);
            if (it.t > tg + A.f(12)) { A.anim(row.property("Opacity"), tg, 10, 0, 55); A.anim(row.property("Opacity"), it.t, 8, 55, 100); A.breathe(row, it.t, 0.35); }
            else A.anim(row.property("Opacity"), tg, 10, 0, 100);
            var tx = A.text(c, "ITEM" + (i + 1), it.text, 42, it.mark === "cross" ? C.off : C.off, x0 + 50, y + 15, { font: A.BODY_B, just: "L", track: -10 });
            A.slideX(tx, it.t + A.f(1), 8, -40);
            if (it.mark === "check") mk = A.check(c, "MARK" + (i + 1), x0, y, C.green, it.t + A.f(3), 44);
            else if (it.mark === "cross") { mk = A.cross(c, "MARK" + (i + 1), x0, y, C.off, it.t + A.f(3), 40); tx.property("Opacity").setValueAtTime(it.t + A.f(9), 100); tx.property("Opacity").setValueAtTime(it.t + A.f(14), 55); }
            else { mk = A.circle(c, "MARK" + (i + 1), 22, C.green, x0, y, {}); A.popIn(mk, it.t + A.f(2), 5, 0); }
            A.float(row, tg, 3, 3.4, i * 0.9); A.float(tx, tg, 3, 3.4, i * 0.9); A.float(mk, tg, 3, 3.4, i * 0.9);
            if (it.mark === "check") ls.push(A.ring(c, "MARK_ring" + (i + 1), x0, y, 50, C.green, it.t + A.f(10), 1.2, true));
            ls.push(row, tx, mk);
        }
        A.parent(ls, P);
        return c;
    };
    // ---------- full-screen versus: two cards, the loser gets crossed and dims, the winner gets a green border + check
    B.versus = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        if (q.title) { var t = A.text(c, "TITLE", q.title, 64, C.off, 960, 220, { track: -25 }); A.words(t, q.titleTimes, 3); ls.push(t); }
        var side = [q.left, q.right];
        for (var i = 0; i < 2; i++) {
            var s = side[i], x = i ? 1290 : 630, y = 600, win = !!s.win;
            var card = A.rrect(c, "CARD_" + (i ? "R" : "L"), 560, 470, 34, win ? C.forest : C.chr, x, y, { stroke: win ? C.green : C.off, sw: win ? 4 : 2, sopa: win ? 100 : 20 });
            A.popIn(card, s.t, 7, 90);
            var k = A.kicker(c, "KICK_" + i, s.kick, x, y - 150, { size: 26, color: win ? C.green : C.off }); A.fadeIn(k, s.t + A.f(3), 5);
            if (!win) k.property("Opacity").setValueAtTime(s.t + A.f(8), 100);
            var h = A.text(c, "HEAD_" + i, s.title, s.size || 64, C.off, x, y + 10, { leading: (s.size || 64) * 1.1, track: -25 });
            A.slideUp(h, s.t + A.f(3), 8, 20);
            var sub = A.text(c, "SUB_" + i, s.sub || "", 30, C.off, x, y + 150, { font: A.BODY_M, track: 0 }); sub.property("Opacity").setValue(0);
            A.anim(sub.property("Opacity"), s.t + A.f(6), 6, 0, 70);
            A.float(card, s.t, 5, 4.0, i * 1.7); A.float(k, s.t, 5, 4.0, i * 1.7); A.float(h, s.t, 5, 4.0, i * 1.7); A.float(sub, s.t, 5, 4.0, i * 1.7);
            ls.push(card, k, h, sub);
            if (s.markT !== undefined) {
                var m = win ? A.check(c, "CHECK", x + 230, y - 185, C.green, s.markT, 70) : A.cross(c, "CROSS", x + 230, y - 185, C.off, s.markT, 56);
                ls.push(m);
                if (!win) { A.anim(card.property("Opacity"), s.markT + A.f(4), 8, 100, 55, "io"); A.anim(h.property("Opacity"), s.markT + A.f(4), 8, 100, 50, "io"); }
                else ls.push(A.ring(c, "CHECK_ring", x + 230, y - 185, 70, C.green, s.markT + A.f(12), 1.8));
            }
        }
        var vs = A.text(c, "VS", q.vs || "vs", 34, C.green, 960, 612, { font: A.BODY_B, track: 60, caps: true }); A.fadeIn(vs, q.right.t, 5); ls.push(vs);
        A.parent(ls, P);
        return c;
    };
    // ---------- 98% grid: 10x10 dots, 98 dim off-white, 2 Simply Green; big number + label on the left
    B.dots = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        var num = A.text(c, "NUMBER", "98%", 210, C.off, 560, 560, { font: A.DISP, track: -40 });
        // with a lead-in the number counts up from the first frame and lands on 98 exactly when "98" is said
        var lead = q.tNum > 0.8, cn0 = lead ? A.f(4) : q.tNum, cn1 = lead ? q.tNum : q.tNum + A.f(18);
        A.counter(num, cn0, cn1, 0, 98, "", "%", 0, lead); A.popIn(num, cn0, 8, 92); ls.push(num);
        var lab = A.text(c, "LABEL", q.label, 44, C.off, 560, 660, { font: A.BODY_S, track: -5 }); lab.property("Opacity").setValue(0);
        A.anim(lab.property("Opacity"), q.tLabel, 6, 0, 75); ls.push(lab);
        var g0x = 1080, g0y = 330, pitch = 46;
        var grid = A.shape(c, "GRID_98"); grid.property("Position").setValue([0, 0]);
        var gg = A.group(grid, "dots");
        for (var r = 0; r < 10; r++) for (var cc = 0; cc < 10; cc++) {
            if (r === 9 && cc >= 8) continue;
            var e = gg.property("Contents").addProperty("ADBE Vector Shape - Ellipse"); e.property("Size").setValue([26, 26]); e.property("Position").setValue([g0x + cc * pitch, g0y + r * pitch]);
        }
        A.fill(gg, C.off, 28); ls.push(grid);
        // grid sweeps in left -> right over the lead-in (rectangular mask), so the scene is never static
        var gm = grid.Masks.addProperty("ADBE Mask Atom"), m0 = new Shape(), m1 = new Shape(), gx1 = g0x + 9 * pitch + 30;
        m0.vertices = [[g0x - 30, g0y - 30], [g0x - 29, g0y - 30], [g0x - 29, g0y + 9 * pitch + 30], [g0x - 30, g0y + 9 * pitch + 30]]; m0.closed = true;
        m1.vertices = [[g0x - 30, g0y - 30], [gx1, g0y - 30], [gx1, g0y + 9 * pitch + 30], [g0x - 30, g0y + 9 * pitch + 30]]; m1.closed = true;
        var gmp = gm.property("ADBE Mask Shape"), gt0 = A.f(4), gt1 = Math.max(gt0 + A.f(20), lead ? q.tNum : q.tGrid + A.f(20));
        gmp.setValueAtTime(gt0, m0); gmp.setValueAtTime(gt1, m1); A.ease(gmp, 1, 2, 50, 70);
        var two = A.shape(c, "GRID_2"); two.property("Position").setValue([0, 0]);
        var g2 = A.group(two, "dots");
        for (var j = 8; j < 10; j++) { var e2 = g2.property("Contents").addProperty("ADBE Vector Shape - Ellipse"); e2.property("Size").setValue([26, 26]); e2.property("Position").setValue([g0x + j * pitch, g0y + 9 * pitch]); }
        A.fill(g2, C.green); A.fadeIn(two, q.tTwo, 6); ls.push(two);
        ls.push(A.ring(c, "TWO_ring", g0x + 8.5 * pitch, g0y + 9 * pitch, 90, C.green, q.tTwo + A.f(10), 1.8));
        A.float(num, cn0, 4, 3.8, 0); A.float(lab, cn0, 4, 3.8, 0);
        A.parent(ls, P);
        return c;
    };
    // ---------- risk : reward rows. each row: label, risk block (Off White) + reward block (Simply Green) scaled to ratio, mark
    B.rr = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        var t = A.text(c, "TITLE", q.title, 64, C.off, 960, 210, { track: -25 }); A.words(t, q.titleTimes, 3); ls.push(t);
        var n = q.rows.length, pitch = 150, y0 = 600 - (n - 1) * pitch / 2, unit = q.unit || 56, xb = 560;
        for (var i = 0; i < n; i++) {
            var r = q.rows[i], y = y0 + i * pitch;
            var lab = A.text(c, "LABEL" + (i + 1), r.label, 58, r.good ? C.green : C.off, xb - 60, y + 20, { font: A.DISP, just: "R", track: -20 });
            A.slideX(lab, r.t, 8, -30); ls.push(lab);
            var risk = A.rrect(c, "RISK" + (i + 1), unit, 64, 8, C.off, xb, y, { anchor: "L", opa: 0 });
            A.anim(risk.property("Opacity"), r.t + A.f(2), 5, 0, 80); ls.push(risk);
            var w = Math.min(900, unit * r.rew);
            var rew = A.rrect(c, "REWARD" + (i + 1), w, 64, 8, r.good ? C.green : C.forest, xb + unit + 8, y, { anchor: "L" });
            A.anim(rew.property("Scale"), r.t + A.f(3), 12, [0, 100], [100, 100]); ls.push(rew);
            if (r.mark === "cross") ls.push(A.cross(c, "MARK" + (i + 1), xb + unit + 8 + w + 60, y, C.off, r.t + A.f(14), 40));
            if (r.mark === "check") { ls.push(A.check(c, "MARK" + (i + 1), xb + unit + 8 + w + 60, y, C.green, r.t + A.f(14), 48));
                ls.push(A.ring(c, "MARK_ring" + (i + 1), xb + unit + 8 + w + 60, y, 56, C.green, r.t + A.f(24), 2.0)); }
            A.float(lab, r.t, 3, 3.6, i * 1.1); A.float(risk, r.t, 3, 3.6, i * 1.1); A.float(rew, r.t, 3, 3.6, i * 1.1);
            if (r.note) { var nt = A.text(c, "NOTE" + (i + 1), r.note, 28, C.off, xb + unit + 8 + w + 110, y + 10, { font: A.BODY_M, just: "L", track: 0 }); nt.property("Opacity").setValue(0); A.anim(nt.property("Opacity"), r.t + A.f(16), 6, 0, 65); ls.push(nt); }
        }
        var lg = A.text(c, "LEGEND", "risk  |  reward", 26, C.off, xb, y0 - 70, { font: A.BODY_M, just: "L", track: 40 }); lg.property("Opacity").setValue(0);
        A.anim(lg.property("Opacity"), q.rows[0].t, 6, 0, 45); ls.push(lg);
        A.parent(ls, P);
        return c;
    };
    // ---------- price chart that climbs, then one tweet and a vertical drop (labelled) - the "nobody knows" scene
    B.chart = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        var x0 = 180, x1 = 1740, yb = 820, pts = [], i;
        var grid = A.shape(c, "GRID"); grid.property("Position").setValue([0, 0]);
        for (i = 0; i < 5; i++) { var gg = A.group(grid, "h" + i); A.path(gg, [[x0, 300 + i * 130], [x1, 300 + i * 130]], false); A.stroke(gg, C.off, 1, { sopa: 12 }); }
        A.fadeIn(grid, 0, 6); ls.push(grid);
        var seed = [0, 18, 6, 34, 22, 48, 40, 66, 52, 78, 70, 96, 88, 112, 104, 126, 118, 140];
        for (i = 0; i < seed.length; i++) pts.push([x0 + i * 56, 700 - seed[i] * 2.2]);
        var up = A.line(c, "PRICE_up", pts, C.green, 6, q.tDraw, q.drawF || 30); ls.push(up);
        var last = pts[pts.length - 1], drop = [[last[0], last[1]], [last[0] + 22, last[1] + 70], [last[0] + 40, last[1] + 300], [last[0] + 70, last[1] + 390], [last[0] + 120, last[1] + 372]];
        var dn = A.line(c, "PRICE_drop", drop, C.off, 6, q.tDrop, 7); ls.push(dn);
        var tw = A.rrect(c, "TWEET", 330, 96, 48, C.chr, last[0] + 260, last[1] - 20, { stroke: C.off, sw: 2, sopa: 40 });
        A.popIn(tw, q.tTweet, 7, 80); ls.push(tw);
        var twt = A.text(c, "TWEET_text", q.tweet || "1 tweet", 36, C.off, last[0] + 260, last[1] - 7, { font: A.BODY_B, track: 0 }); A.popIn(twt, q.tTweet + A.f(1), 7, 80); ls.push(twt);
        var lab = A.text(c, "DROP_label", q.label, 92, C.off, last[0] + 400, last[1] + 330, { font: A.DISP, track: -30 });
        A.counter(lab, q.tLabel, q.tLabel + A.f(16), 0, q.points || 5000, q.pre === undefined ? "-" : q.pre, q.post === undefined ? " pts" : q.post); A.popIn(lab, q.tLabel, 6, 90); ls.push(lab);
        if (q.kicker) { var k = A.kicker(c, "KICKER", q.kicker, 960, 150); A.fadeIn(k, 0, 6); ls.push(k); }
        ls.push(A.ring(c, "DROP_ring", drop[4][0], drop[4][1], 36, C.off, q.tDrop + A.f(16), 1.8));
        // live price tip: a dot riding the end of the climbing line while it draws
        var tip = A.circle(c, "PRICE_tip", 18, C.green, pts[0][0], pts[0][1], {});
        tip.property("Position").expression = "var L = thisComp.layer(\"PRICE_up\"), e = L.content(\"line\").content(\"Trim Paths 1\").end / 100;\n" +
            "var P = " + JSON_pts(pts) + ", f = e * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), u = f - i;\n" +
            "var p = [P[i][0] + (P[i+1][0] - P[i][0]) * u, P[i][1] + (P[i+1][1] - P[i][1]) * u]; time > " + A.snap(q.tDrop).toFixed(3) + " ? [-1500, -1500] : [p[0] - 910, p[1] - 490];";   // parent (CTRL null) space
        A.fadeIn(tip, q.tDraw, 6); ls.push(tip);
        A.float(lab, q.tLabel, 4, 3.6, 0); A.float(tw, q.tTweet, 4, 3.6, 1); A.float(twt, q.tTweet, 4, 3.6, 1);
        A.parent(ls, P);
        return c;
    };
    // ---------- year timeline: one strategy for 12 months (one continuous green bar) vs switching every 3 months (4 resets)
    B.timeline = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        var x0 = 660, w = 1040, i;
        if (q.title) { var t = A.text(c, "TITLE", q.title, 60, C.off, 960, 220, { track: -25 }); A.words(t, q.titleTimes, 3); ls.push(t); }
        var ax = A.shape(c, "MONTHS"); ax.property("Position").setValue([0, 0]);
        for (i = 0; i <= 12; i++) { var g = A.group(ax, "m" + i); A.path(g, [[x0 + w * i / 12, 830], [x0 + w * i / 12, 846]], false); A.stroke(g, C.off, 2, { sopa: 35 }); }
        A.fadeIn(ax, 0, 6); ls.push(ax);
        var ml = A.text(c, "MONTHS_label", "12 months", 26, C.off, x0 + w / 2, 890, { font: A.BODY_M, track: 30 }); ml.property("Opacity").setValue(45); ls.push(ml);
        // row A: switcher (dim), 4 bars that each start over
        var la = A.text(c, "LABEL_A", q.labelA, 32, C.off, x0 - 40, 470 + 12, { font: A.BODY_B, just: "R", track: -5 }); ls.push(la);
        if (q.tA > 0.8) { A.anim(la.property("Opacity"), A.f(3), 10, 0, 45); A.anim(la.property("Opacity"), q.tA, 8, 45, 100); } else A.fadeIn(la, q.tA, 6);
        for (i = 0; i < 4; i++) {
            var b = A.rrect(c, "SWITCH" + (i + 1), w / 4 - 14, 56, 10, C.chr, x0 + i * w / 4, 470, { anchor: "L", stroke: C.off, sw: 2, sopa: 30 });
            A.anim(b.property("Scale"), q.tA + A.f(4 + i * 6), 8, [0, 100], [100, 100]); ls.push(b);
            var lv = A.rrect(c, "SWITCH_progress" + (i + 1), (w / 4 - 14) * 0.35, 56, 10, C.off, x0 + i * w / 4, 470, { anchor: "L", opa: 30 });
            A.anim(lv.property("Scale"), q.tA + A.f(6 + i * 6), 8, [0, 100], [100, 100]); ls.push(lv);
        }
        // row B: one strategy, a bar that keeps compounding (green, taller at the end)
        var lb = A.text(c, "LABEL_B", q.labelB, 32, C.green, x0 - 40, 660 + 12, { font: A.BODY_B, just: "R", track: -5 }); ls.push(lb);
        if (q.tB > 0.8) { A.anim(lb.property("Opacity"), A.f(6), 10, 0, 45); A.anim(lb.property("Opacity"), q.tB, 8, 45, 100); } else A.fadeIn(lb, q.tB, 6);
        var tA0 = A.rrect(c, "TRACK_A", w, 56, 10, C.chr, x0, 470, { anchor: "L", stroke: C.off, sw: 1, sopa: 18 }); A.fadeIn(tA0, A.f(3), 8); ls.push(tA0);
        var tB0 = A.rrect(c, "TRACK_B", w, 56, 10, C.chr, x0, 660, { anchor: "L", stroke: C.off, sw: 1, sopa: 18 }); A.fadeIn(tB0, A.f(6), 8); ls.push(tB0);
        var bgL = c.layer("BG_STAGE"); tA0.moveBefore(bgL); tB0.moveBefore(bgL);   // placeholder tracks sit just above the stage, under the bars
        var bb = A.rrect(c, "ONE_STRATEGY", w, 56, 10, C.green, x0, 660, { anchor: "L" });
        A.anim(bb.property("Scale"), q.tB + A.f(3), 24, [0, 100], [100, 100]); ls.push(bb);
        var ph = A.rrect(c, "PLAYHEAD", 6, 86, 3, C.off, x0, 660, {}); ph.property("Opacity").setValue(0);
        var tp = q.tB + A.f(3 + 48);
        A.anim(ph.property("Opacity"), tp, 8, 0, 85);
        ph.property("Position").expression = "var t0 = " + A.snap(tp).toFixed(3) + ", p = 3.0; var f = time < t0 ? 0 : ((time - t0) % p) / p; [" + x0 + " + " + w + " * ease(f, 0, 1, 0, 1) - 910, 660 - 490];";   // parent (CTRL null) space
        ls.push(ph);
        A.parent(ls, P);
        return c;
    };
    // ---------- equation: "$6,000 on resets  =  $6,000 lost"
    B.equation = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        if (q.kicker) { var k = A.kicker(c, "KICKER", q.kicker, 960, 300); A.fadeIn(k, 0, 6); ls.push(k); }
        var cl = A.rrect(c, "CARD_L", 620, 330, 34, C.chr, 560, 560, { stroke: C.off, sw: 2, sopa: 25 }); A.popIn(cl, q.tL, 7, 90); ls.push(cl);
        var nl = A.text(c, "NUM_L", q.numL, 108, C.off, 560, 565, { font: A.DISP, track: -30 }); A.counter(nl, q.tL, q.tL + A.f(14), 0, q.valL, "$", ""); A.popIn(nl, q.tL, 6, 90); ls.push(nl);
        var sl = A.text(c, "SUB_L", q.subL, 34, C.off, 560, 640, { font: A.BODY_S, track: 0 }); sl.property("Opacity").setValue(0); A.anim(sl.property("Opacity"), q.tL + A.f(5), 6, 0, 70); ls.push(sl);
        var eq = A.text(c, "EQUALS", "=", 120, C.green, 960, 600, { font: A.DISP }); A.popIn(eq, q.tEq, 6, 60); ls.push(eq);
        var cr = A.rrect(c, "CARD_R", 620, 330, 34, C.forest, 1360, 560, { stroke: C.green, sw: 4 }); A.popIn(cr, q.tR, 7, 90); ls.push(cr);
        var nr = A.text(c, "NUM_R", q.numR, 108, C.green, 1360, 565, { font: A.DISP, track: -30 }); A.counter(nr, q.tR, q.tR + A.f(14), 0, q.valR, "$", ""); A.popIn(nr, q.tR, 6, 90); ls.push(nr);
        var sr = A.text(c, "SUB_R", q.subR, 34, C.off, 1360, 640, { font: A.BODY_S, track: 0 }); sr.property("Opacity").setValue(0); A.anim(sr.property("Opacity"), q.tR + A.f(5), 6, 0, 85); ls.push(sr);
        A.parent(ls, P);
        return c;
    };
    // ---------- G13 kinetic statement on the stage (quote / thesis), words on speech, optional green words
    B.statement = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        if (q.kicker) { var k = A.kicker(c, "KICKER", q.kicker, 960, q.ky || 380); A.slideUp(k, 0, 7, 14); ls.push(k); }
        var t = A.text(c, "STATEMENT", q.text, q.size || 80, C.off, 960, q.y || 520, { leading: (q.size || 80) * 1.15, track: -25 });
        if (q.hi && q.hi.length) {
            var an = t.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"); an.name = "HIGHLIGHT";
            an.property("ADBE Text Animator Properties").addProperty("ADBE Text Fill Color").setValue(C.green);
            var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
            try { sel.property("ADBE Text Range Type2").setValue(3); } catch (e) {}
            sel.property("ADBE Text Expressible Amount").expression = "var H = [" + q.hi.join(",") + "]; var on = 0; for (var i = 0; i < H.length; i++) if (textIndex === H[i]) on = 100; on;";
        }
        A.words(t, q.times, 3); ls.push(t);
        if (q.sub) { var s = A.text(c, "SUB", q.sub, 36, C.off, 960, q.subY || 760, { font: A.BODY_M, track: 0 }); s.property("Opacity").setValue(0); A.anim(s.property("Opacity"), q.tSub, 6, 0, 70); ls.push(s); }
        A.parent(ls, P);
        return c;
    };
    // ---------- roadmap: "9 lessons" + tracker nodes lighting up left->right + up to 3 topic chips on speech
    B.roadmap = function (q) {
        var c = A.comp(q.name, q.dur); A.stage(c); var P = A.ctrl(c), ls = [];
        var t = A.text(c, "TITLE", q.title, 92, C.off, 960, 400, { track: -30 }); A.words(t, q.titleTimes, 3); ls.push(t);
        var x0 = 960 - 4 * 120, i;
        var ln = A.line(c, "TRACK_line", [[x0, 540], [x0 + 8 * 120, 540]], C.off, 3, q.tNodes, 16, { sopa: 30 }); ls.push(ln);
        for (i = 0; i < 9; i++) {
            var nd = A.circle(c, "NODE" + (i + 1), 44, C.chr, x0 + i * 120, 540, { stroke: C.green, sw: 3 });
            A.popIn(nd, q.tNodes + A.f(i * 2), 6, 0); ls.push(nd);
            var nn = A.text(c, "NUM" + (i + 1), String(i + 1), 22, C.off, x0 + i * 120, 548, { font: A.BODY_B, track: 0 }); A.fadeIn(nn, q.tNodes + A.f(i * 2 + 2), 4); ls.push(nn);
        }
        for (i = 0; i < q.chips.length; i++) {
            var ch = q.chips[i], cx = 960 + (i - (q.chips.length - 1) / 2) * 560;
            var box = A.rrect(c, "CHIP" + (i + 1), 500, 96, 48, C.forest, cx, 740, { stroke: C.green, sw: 2 }); A.popIn(box, ch.t, 7, 85); ls.push(box);
            var tx = A.text(c, "CHIP_text" + (i + 1), ch.text, 34, C.off, cx, 752, { font: A.BODY_B, track: -5 }); A.popIn(tx, ch.t + A.f(1), 7, 85); ls.push(tx);
            A.float(box, ch.t, 4, 3.4, i * 1.3); A.float(tx, ch.t, 4, 3.4, i * 1.3);
        }
        A.parent(ls, P);
        return c;
    };
    // ---------- G3 name tag (lower left on the A-roll): green bar wipes on, name in black, role line below
    B.nametag = function (q) {
        var c = A.comp(q.name, q.dur, "OVERLAYS"), x = 120, y = 800;
        var bar = A.rrect(c, "BAR", q.w || 420, 84, 8, C.green, x, y, { anchor: "L" }); A.anim(bar.property("Scale"), 0, 7, [0, 100], [100, 100]);
        var nm = A.text(c, "NAME", q.title, 56, C.black, x + 28, y + 20, { font: A.DISP, just: "L", track: -20 }); A.fadeIn(nm, A.f(5), 3);
        var rl = A.text(c, "ROLE", q.sub, 32, C.off, x + 4, y + 92, { font: A.BODY_S, just: "L", track: 0 }); A.slideX(rl, A.f(8), 7, -20);
        A.exit(c, bar); A.exit(c, nm); A.exit(c, rl);
        return c;
    };
    B.build = function (q) {
        var f = B[q.type]; if (!f) { A.LOG.push("no builder " + q.type + " for " + q.name); return null; }
        try { return f(q); } catch (e) { A.LOG.push("FAIL " + q.name + ": " + e.toString() + " line " + e.line); return null; }
    };
})(B, L);
