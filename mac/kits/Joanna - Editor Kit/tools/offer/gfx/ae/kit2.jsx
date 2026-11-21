// Kit 2 (rev 5, ref-matched): roadmap step scene, dot matrix, browser window. Loaded by build_spec.jsx after lib_j.jsx.
(function (A) {
    var CX = A.W / 2, CY = A.H / 2;
    function sEase(prop, k1, k2) { A.ease(prop, k1, k2, 0, 60, 75); }           // smooth S-curve (ref)
    function key2(prop, t0, v0, t1, v1) { prop.setValueAtTime(t0, v0); prop.setValueAtTime(t1, v1); sEase(prop, prop.nearestKeyIndex(t0), prop.nearestKeyIndex(t1)); }
    function shape(c, verts, col, nm, parent) {
        var l = c.layers.addShape(); l.name = nm;
        var g = l.property("Contents").addProperty("ADBE Vector Group"), ct = g.property("Contents"), sh = new Shape();
        sh.vertices = verts; sh.closed = true;
        ct.addProperty("ADBE Vector Shape - Group").property("Path").setValue(sh);
        ct.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(col);
        if (parent) { l.parent = parent; l.property("Position").setValue([0, 0]); }
        return { l: l, ct: ct };
    }
    function rough(l, border, scale) { var r = l.Effects.addProperty("ADBE Roughen Edges"); r.property("Border").setValue(border); r.property("Edge Sharpness").setValue(1.2); r.property("Scale").setValue(scale); }

    // shield badge v2: paper face, grey rim, torn blue edge, dark grunge top corners, number. Local geometry 230 x 270.
    A.badge2 = function (c, num, R) {
        var w = 230, h = 270, nl = c.layers.addNull(c.duration); nl.name = "BADGE " + num;
        nl.property("Anchor Point").setValue([0, 0]); nl.parent = R;
        var V = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h * 0.30], [0, h / 2], [-w / 2, h * 0.30]];
        var edge = shape(c, V, A.C.blue, "badge edge " + num, nl); edge.l.property("Position").setValue([9, 9]); rough(edge.l, 3, 25);
        var face = shape(c, V, A.C.paper, "badge face " + num, nl);
        var st = face.ct.addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(A.C.rim); st.property("Stroke Width").setValue(5);
        var nz = face.l.Effects.addProperty("ADBE Noise"); nz.property(1).setValue(3); nz.property(2).setValue(0);
        var g1 = shape(c, [[-w / 2, -h / 2], [-w / 2 + 26, -h / 2], [-w / 2, -h / 2 + 30]], A.C.dark, "grunge L " + num, nl); rough(g1.l, 4, 14); g1.l.property("Opacity").setValue(80);
        var g2 = shape(c, [[w / 2, -h / 2], [w / 2 - 26, -h / 2], [w / 2, -h / 2 + 30]], A.C.dark, "grunge R " + num, nl); rough(g2.l, 4, 14); g2.l.property("Opacity").setValue(80);
        var t = A.text(c, (num < 10 ? "0" : "") + num, { size: 96, color: A.C.dark }); t.parent = nl;
        var r = t.sourceRectAtTime(0, false); t.property("Position").setValue([-r.left - r.width / 2, -62 - r.top - r.height / 2]);
        face.l.moveBefore(edge.l); g1.l.moveBefore(face.l); g2.l.moveBefore(face.l); t.moveBefore(g1.l);
        return { n: nl, top: t, bottom: edge.l };
    };
    // label words inside a badge (local coords), cut on at their times; lines of <= maxc chars
    A.badgeLabel = function (c, b, words, o) {
        o = o || {}; var size = o.size || 17, lead = size * 1.25, maxc = o.maxc || 14, lines = [], cur = [], n = 0, ls = [];
        for (var i = 0; i < words.length; i++) {
            if (cur.length && n + words[i][0].length + 1 > maxc) { lines.push(cur); cur = []; n = 0; }
            cur.push(words[i]); n += words[i][0].length + 1;
        }
        if (cur.length) lines.push(cur);
        var y0 = 6 + Math.max(0, 3 - lines.length) * lead * 0.5;
        for (var li = 0; li < lines.length; li++) {
            var x = -96;
            for (var k = 0; k < lines[li].length; k++) {
                var wd = lines[li][k], col = wd[2] ? (A.C[wd[2]] || A.C.dark) : A.C.dark;
                var l = A.text(c, wd[0], { size: size, color: col, just: "L" }); l.parent = b.n;
                var rr = l.sourceRectAtTime(0, false); l.property("Position").setValue([x - rr.left, y0 + li * lead]); x += rr.width + size * 0.26;
                if (wd[1] !== null && wd[1] !== undefined && wd[1] > 0) A.cutOn(l, wd[1]);
                if (o.off !== undefined) { var op = l.property("Opacity"); op.setValueAtTime(o.off, 100); op.setValueAtTime(o.off + 6 * A.FR, 0); }
                l.moveBefore(b.top); ls.push(l);
            }
        }
        return ls;
    };
    // roadmap step scene (ref): grid 5 x 3 + looping string; prev big badge shrinks home, current grows out to the left.
    // e: {active, prevWords, words, intro, t, titleWords}
    A.roadmap2 = function (c, R, e) {
        var SP = 495, SPY = 380, SB = 105, BIG = 520, BX = 680, BY = 1190, GXI = 1920, GXS = 2520, GYC = 1260;
        var intro = !!e.intro, act = e.active || 0, gx0 = (intro || act === 1) ? GXI : GXS;
        function slot(k, gx) { var i = k - 1, row = Math.floor(i / 5), col = i % 5; if (row === 1) col = 4 - col; return [gx + (col - 2) * SP, GYC + (row - 1) * SPY]; }
        var G = c.layers.addNull(c.duration); G.name = "GRID"; G.property("Anchor Point").setValue([0, 0]); G.parent = R; G.property("Position").setValue([0, 0]);
        // string through the slots (in grid space at gx0), loops out past both edges
        var pts = [], rowY = [GYC - SPY, GYC, GYC + SPY], xs = [gx0 - 2 * SP, gx0 + 2 * SP];
        pts.push([xs[0] - 300, rowY[0]]);
        for (var k = 1; k <= 5; k++) pts.push(slot(k, gx0)); pts.push([xs[1] + 230, rowY[0] + SPY * 0.5]);
        for (k = 6; k <= 10; k++) pts.push(slot(k, gx0)); pts.push([xs[0] - 230, rowY[1] + SPY * 0.5]);
        for (k = 11; k <= 15; k++) pts.push(slot(k, gx0)); pts.push([xs[1] + 280, rowY[2]]);
        var st = A.string(c, pts, intro ? e.t + 0.1 : 0, intro ? e.t + 1.8 : 0.001, { sw: 11, smooth: 0.2 });
        st.parent = G;
        var badges = [];
        for (k = 1; k <= 15; k++) {
            var b = A.badge2(c, k, R); badges.push(b);
            var p = slot(k, gx0), bp = b.n.property("Position"), bs = b.n.property("Scale");
            bs.setValue([SB, SB]);
            if (k !== act && !(k === act - 1 && !intro)) { b.n.parent = G; bp.setValue([p[0] - CX, p[1] - CY]); }
            else bp.setValue([p[0] - CX, p[1] - CY]);
            if (intro) {   // staggered reveal: rise + fade, 3 frames apart (ref intro)
                var t0 = A.snap(e.t + (k - 1) * 3 * A.FR), v = bp.value;
                key2(bp, t0, [v[0], v[1] + 300], t0 + 22 * A.FR, v);
                var ops = b.n.property("Scale"); key2(ops, t0, [SB * 0.6, SB * 0.6], t0 + 20 * A.FR, [SB, SB]);
                var kids = []; for (var q = 1; q <= c.numLayers; q++) if (c.layer(q).parent === b.n) kids.push(c.layer(q));
                for (var q2 = 0; q2 < kids.length; q2++) { var op = kids[q2].property("Opacity"); op.setValueAtTime(0, 0); key2(op, t0, 0, t0 + 10 * A.FR, 100); }
            }
        }
        st.moveToEnd(); c.layer("BG tan").moveToEnd();
        if (intro) return;
        var T = A.snap(e.t || 0.12);
        if (act === 1) { var gp = G.property("Position"); key2(gp, T, [0, 0], T + 24 * A.FR, [GXS - GXI, 0]); }
        if (act > 1 && e.prevWords) {   // previous step: starts big at the left with its label, shrinks home
            var pb = badges[act - 2], pp = pb.n.property("Position"), ps = pb.n.property("Scale"), home = slot(act - 1, GXS);
            pp.setValue([BX - CX, BY - CY]); ps.setValue([BIG, BIG]);
            A.badgeLabel(c, pb, e.prevWords, { off: T });
            key2(pp, T, [BX - CX, BY - CY], T + 20 * A.FR, [home[0] - CX, home[1] - CY]);
            key2(ps, T, [BIG, BIG], T + 20 * A.FR, [SB, SB]);
        }
        if (act) {   // current step grows out of its slot to the big position (slightly after the previous leaves)
            var cb = badges[act - 1], cp = cb.n.property("Position"), cs = cb.n.property("Scale"), from = slot(act, act === 1 ? GXI : GXS);
            var T2 = A.snap(T + (act > 1 ? 5 : 0) * A.FR);
            key2(cp, T2, [from[0] - CX, from[1] - CY], T2 + 24 * A.FR, [BX - CX, BY - CY]);
            key2(cs, T2, [SB, SB], T2 + 24 * A.FR, [BIG, BIG]);
            var kids2 = []; for (var z = 1; z <= c.numLayers; z++) if (c.layer(z).parent === cb.n) kids2.push(c.layer(z));
            for (var z2 = kids2.length - 1; z2 >= 0; z2--) kids2[z2].moveToBeginning();   // keep its own stacking order, above the grid
            if (e.words) A.badgeLabel(c, cb, e.words, {});
        }
    };
    // dot matrix (ref data kit): rows x cols dots reveal in a wave; at thl all but one fade, the one turns blue and grows
    A.dots = function (c, R, e) {
        var L = [], n = e.rows * e.cols, wave = e.wave || 1.0;
        for (var i = 0; i < n; i++) {
            var r = Math.floor(i / e.cols), q = i % e.cols, x = e.x + (q - (e.cols - 1) / 2) * e.gap, y = e.y + (r - (e.rows - 1) / 2) * e.gap;
            var d = A.ellipse(c, e.d, x, y, { fill: A.C.dark, name: "dot " + i }); A.parent(d, R); L.push(d);
            var ti = A.snap(e.t + (r + q) / (e.rows + e.cols - 2) * wave), op = d.property("Opacity");
            op.setValueAtTime(0, 0); key2(op, ti, 0, ti + 8 * A.FR, 100);
            var sc = d.property("Scale"); key2(sc, ti, [40, 40], ti + 12 * A.FR, [100, 100]);
            if (e.thl !== undefined) {
                var th = A.snap(e.thl);
                if (i === e.hl) {
                    var fl = d.property("Contents").property(1).property("Contents").property("ADBE Vector Graphic - Fill").property("Color");
                    fl.setValueAtTime(th, A.C.dark); fl.setValueAtTime(th + 6 * A.FR, A.C.blue);
                    key2(sc, th, [100, 100], th + 16 * A.FR, [e.hlScale || 220, e.hlScale || 220]);
                } else key2(op, th, 100, th + 12 * A.FR, 22);
            }
        }
        return L;
    };
    // person-icon grid (clean data kit): head + rounded body; wave reveal across [t, t+wave]; every Nth icon blue
    A.people = function (c, R, e) {
        var n = e.rows * e.cols, L = [];
        for (var i = 0; i < n; i++) {
            var r = Math.floor(i / e.cols), q = i % e.cols, x = e.x + (q - (e.cols - 1) / 2) * e.gap, y = e.y + (r - (e.rows - 1) / 2) * e.gapY;
            var col = (e.blueEvery && i % e.blueEvery === e.blueOff) ? A.C.blue : A.C.dark;
            var l = c.layers.addShape(); l.name = "person " + i;
            var g1 = l.property("Contents").addProperty("ADBE Vector Group"), c1 = g1.property("Contents");
            c1.addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([e.s * 0.46, e.s * 0.46]);
            c1.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(col);
            g1.property("Transform").property("Position").setValue([0, -e.s * 0.42]);
            var g2 = l.property("Contents").addProperty("ADBE Vector Group"), c2 = g2.property("Contents");
            var rr = c2.addProperty("ADBE Vector Shape - Rect"); rr.property("Size").setValue([e.s * 0.74, e.s * 0.56]); rr.property("Roundness").setValue(e.s * 0.26);
            c2.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(col);
            g2.property("Transform").property("Position").setValue([0, e.s * 0.12]);
            l.property("Position").setValue([x, y]); A.parent(l, R);
            var ti = A.snap(e.t + (q + r * 0.6) / (e.cols + e.rows * 0.6) * e.wave), op = l.property("Opacity");
            op.setValueAtTime(0, 0); key2(op, ti, 0, ti + 8 * A.FR, 100);
            var sc = l.property("Scale"); key2(sc, ti, [50, 50], ti + 14 * A.FR, [100, 100]);
            L.push(l);
        }
        return L;
    };
    // browser window card: white page, top bar with 3 dots + url; content goes in separate elements
    A.browser = function (c, R, e) {
        var card = A.rect(c, e.w, e.h, e.x, e.y, { fill: A.C.card, r: 36, name: "browser" });
        var bar = A.rect(c, e.w, 110, e.x, e.y - e.h / 2 + 55, { fill: A.C.ghost, r: 36, name: "browser bar" });
        var barSq = A.rect(c, e.w, 50, e.x, e.y - e.h / 2 + 85, { fill: A.C.ghost, r: 0, name: "browser bar sq" });
        var parts = [bar, barSq];
        for (var i = 0; i < 3; i++) parts.push(A.ellipse(c, 30, e.x - e.w / 2 + 70 + i * 52, e.y - e.h / 2 + 55, { fill: A.C.rim, name: "dot" }));
        var url = A.text(c, e.url || "youragency.com", { size: 44, color: A.C.dark, font: A.F.bold }); var ur = url.sourceRectAtTime(0, false);
        var pill = A.rect(c, ur.width + 120, 66, e.x, e.y - e.h / 2 + 55, { fill: A.C.card, r: 33, name: "url pill" });
        url.property("Position").setValue([e.x - ur.left - ur.width / 2, e.y - e.h / 2 + 55 - ur.top - ur.height / 2]);
        parts.push(pill, url);
        for (var k = 0; k < parts.length; k++) parts[k].parent = card;
        A.parent(card, R); url.moveToBeginning();
        if (e.t !== undefined && e.t > 0) A.reveal(card, e.t, { dy: 80 });
        return card;
    };
    // speed dial (turbo mode): track arc + blue fill arc bound to the needle angle, ticks, GO / TURBO labels.
    // e: x, y (pivot), r, sw, keys [[t, deg]] (0 = up, -90 = GO end, +90 = TURBO end), blueAt, pulse [[t, "GO"|"TURBO"]]
    A.gauge = function (c, R, e) {
        var x = e.x, y = e.y, r = e.r, sw = e.sw || 60, K = 0.5523 * r, L = [];
        function arc(col, nm) {
            var l = c.layers.addShape(); l.name = nm;
            var g = l.property("Contents").addProperty("ADBE Vector Group"), ct = g.property("Contents"), sh = new Shape();
            sh.vertices = [[-r, 0], [0, -r], [r, 0]]; sh.inTangents = [[0, 0], [-K, 0], [0, -K]]; sh.outTangents = [[0, -K], [K, 0], [0, 0]]; sh.closed = false;
            ct.addProperty("ADBE Vector Shape - Group").property("Path").setValue(sh);
            var st = ct.addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(col); st.property("Stroke Width").setValue(sw); st.property("Line Cap").setValue(2);
            l.property("Anchor Point").setValue([0, 0]); l.property("Position").setValue([x, y]); L.push(l); return l;
        }
        arc(A.hex("#E9DFD5"), "gauge track");
        var fill = arc(A.C.blue, "gauge fill");
        var tr = fill.property("Contents").addProperty("ADBE Vector Filter - Trim");
        tr.property("End").expression = 'linear(thisComp.layer("gauge needle").transform.rotation, -90, 90, 0, 100)';
        for (var i = 0; i <= 10; i++) {   // ticks inside the arc, every 5th long
            var a = -90 + i * 18, big = (i % 5 === 0), rr = r - sw / 2 - (big ? 70 : 56), rad = a * Math.PI / 180;
            var tk = A.rect(c, big ? 14 : 10, big ? 64 : 40, x + rr * Math.sin(rad), y - rr * Math.cos(rad), { fill: A.C.dark, r: 6, name: "tick " + i });
            tk.property("Rotation").setValue(a); tk.property("Opacity").setValue(big ? 55 : 30); L.push(tk);
        }
        var nd = shape(c, [[-20, 0], [-5, -(r - 120)], [5, -(r - 120)], [20, 0]], A.C.dark, "gauge needle");
        nd.l.property("Anchor Point").setValue([0, 0]); nd.l.property("Position").setValue([x, y]);
        var rot = nd.l.property("Rotation"), ks = e.keys || [[0, -80]];
        for (var k = 0; k < ks.length; k++) rot.setValueAtTime(A.snap(ks[k][0]), ks[k][1]);
        for (var k2 = 1; k2 < ks.length; k2++) sEase(rot, k2, k2 + 1);
        rot.expression = "value + (wiggle(3, 1.2) - value)";   // idle engine tremble, never a dead-still needle
        L.push(nd.l);
        var hub = A.ellipse(c, 120, x, y, { fill: A.C.dark, name: "gauge hub" }), dot = A.ellipse(c, 40, x, y, { fill: A.C.card, name: "gauge hub dot" });
        L.push(hub); L.push(dot);
        var lab = {};
        function label(str, lx, col, nm) { var t = A.text(c, str, { size: 84, color: col, name: nm }); t.property("Position").setValue([lx, y + 150]); L.push(t); return t; }
        lab.GO = label("GO", x - r, A.C.dark, "label GO");
        lab.TURBO = label("TURBO", x + r, A.C.dark, "label TURBO");
        if (e.blueAt !== undefined) {   // TURBO label turns blue as the needle arrives
            var tb = label("TURBO", x + r, A.C.blue, "label TURBO blue"), tbo = tb.property("Opacity"), tt = A.snap(e.blueAt);
            tbo.setValueAtTime(0, 0); key2(tbo, tt, 0, tt + 10 * A.FR, 100); lab.TURBOB = tb;
        }
        var pl = e.pulse || [];
        for (var p = 0; p < pl.length; p++) {
            var tgs = pl[p][1] === "TURBO" ? [lab.TURBO, lab.TURBOB] : [lab.GO], t0 = A.snap(pl[p][0]);
            for (var q = 0; q < tgs.length; q++) if (tgs[q]) {
                var sc = tgs[q].property("Scale"); sc.setValueAtTime(t0, [100, 100]); sc.setValueAtTime(t0 + 8 * A.FR, [122, 122]); sc.setValueAtTime(t0 + 22 * A.FR, [100, 100]);
                var n0 = sc.nearestKeyIndex(t0); sEase(sc, n0, n0 + 1); sEase(sc, n0 + 1, n0 + 2);
            }
        }
        for (var z = 0; z < L.length; z++) A.parent(L[z], R);
        // stacking: track < fill < ticks < needle < hub < labels
        return L;
    };
})(J);
