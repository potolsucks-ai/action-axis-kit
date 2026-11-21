// Phil-style templates. Each takes (g) = one entry of gfx_plan.json; all times in g.params are seconds from comp start.
var LAND = {
    seattle: [[1000, 0], [2140, 0], [2170, 350], [2110, 700], [2160, 1000], [2100, 1300], [2170, 1650], [2130, 2160], [780, 2160], [700, 1900], [760, 1620], [1000, 1560], [1180, 1500], [1240, 1400], [1100, 1300], [1000, 1150], [820, 1020], [800, 880], [980, 800], [1040, 600], [980, 350]],
    east: [[2380, 0], [3840, 0], [3840, 2160], [2400, 2160], [2340, 1800], [2420, 1500], [2360, 1200], [2420, 900], [2350, 600], [2410, 300]],
    mercer: [[2240, 1350], [2300, 1420], [2290, 1700], [2230, 1780], [2190, 1600], [2200, 1430]]
};
function landLayer(c, scale) {
    var l = shape(c, "Land");
    for (var k in LAND) { var g = grp(l, k); pathOf(g, LAND[k], true, true); fill(g, C.graphite, 22); }
    P(l, "ADBE Position").setValue([0, 0]);
    if (scale) { P(l, "ADBE Anchor Point").setValue([W / 2, H / 2]); P(l, "ADBE Position").setValue([W / 2, H / 2]); K(P(l, "ADBE Scale"), 0, [100, 100, 100], c.duration, [scale, scale, 100], "lin"); }
    return l;
}
function mapLabels(c) {
    var a = txt(c, "Puget Sound", FONT_M, 72, C.paper, 170, 1520); P(a, "ADBE Opacity").setValue(75);
    var b = txt(c, "Lake Washington", FONT_M, 72, C.paper, 2300, 900); P(b, "ADBE Rotate Z").setValue(-90); P(b, "ADBE Opacity").setValue(75);
    var e = txt(c, "Eastside", FONT_M, 72, C.fog, 3080, 300); P(e, "ADBE Opacity").setValue(80);
    var s = txt(c, "Seattle", FONT_D, 300, C.graphite, 1100, 1990); P(s, "ADBE Opacity").setValue(35);
}
function typewriter(l, t, nChars) {
    var an = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
    an.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity").setValue(0);
    var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
    K(sel.property("ADBE Text Percent Start"), t, 0, t + Math.max(3, nChars) * F, 100, "lin");
}
function pin(c, x, y, name, t, labelLeft) {
    var ring = shape(c, "pin ring " + name); var g = grp(ring, "r"); ellipsePath(g, 56); stroke(g, C.orange, 8);
    P(ring, "ADBE Position").setValue([x, y]); popIn(ring, t, 3);
    var dot = shape(c, "pin fill " + name); var g2 = grp(dot, "f"); ellipsePath(g2, 56); fill(g2, C.orange);
    P(dot, "ADBE Position").setValue([x, y]); holdAt(P(dot, "ADBE Opacity"), 0, 0); K(P(dot, "ADBE Opacity"), t + 3 * F, 0, t + 6 * F, 100, "out");
    var lab = txt(c, name, FONT_M, 80, C.paper, labelLeft ? x - 56 : x + 56, y + 28, { name: "label " + name });
    if (labelLeft) { var d = lab.property("ADBE Text Properties").property("ADBE Text Document"); var v = d.value; v.justification = ParagraphJustification.RIGHT_JUSTIFY; d.setValue(v); }
    typewriter(lab, t + 2 * F, name.length);
}

// T1 hook map + counter (with PiP shrink)
function T_map_hook(g) {
    var p = g.params, c = mkComp(g.name, g.dur); solidBG(c, "ink"); landLayer(c); mapLabels(c);
    var cnt = txt(c, "0", FONT_D, 300, C.orange, 200, 520, { name: "counter" });
    cnt.property("ADBE Text Properties").property("ADBE Text Document").expression =
        'var T=' + p.counter_t + ',N=' + p.counter_to + ';var n=time<T?0:Math.min(N,Math.floor((time-T)/(2*thisComp.frameDuration))+1);""+n';
    for (var i = 0; i < p.lines.length; i++) { var l = txt(c, p.lines[i].text, FONT_M, 96, C.paper, 206, 700 + i * 118, { name: "line" + i }); typewriter(l, p.lines[i].t, p.lines[i].text.length); }
    for (var j = 0; j < p.pins.length; j++) { var q = p.pins[j]; pin(c, q.x, q.y, q.name, q.t, q.x > 3000); }
    pipHole(c, p.shrink_t); motionBlurAll(c); return c;
}
// T2 kinetic headline stack (+ optional pill on the punchline)
function T_headline(g) {
    var p = g.params, c = mkComp(g.name, g.dur); solidBG(c, p.bg); var fg = fgHex(p.bg); var size = 200, y0 = 760;
    var prev = [];
    for (var i = 0; i < p.words.length; i++) {
        var w = p.words[i], y = y0 + i * 260;
        var l = txt(c, w.text, FONT_D, size, w.pill ? C.paper : fg, 260, y, { name: "head" + i });
        reveal(l, w.t);
        if (w.pill) pillBehind(c, l, C.orange, w.t, size, 46, 26); else hiBar(c, l, w.t, size);
        for (var k = 0; k < prev.length; k++) { var o = P(prev[k], "ADBE Opacity"); K(o, w.t, 100, w.t + 4 * F, 30, "out"); }
        if (!w.pill) prev.push(l);
    }
    if (p.icon) icon(c, p.icon, 2600, 900, 520, fg, p.words[0].t, 10);
    if (p.pip) pipHole(c, null); motionBlurAll(c); return c;
}
// T6 card carousel
function T_carousel(g) {
    var p = g.params, c = mkComp(g.name, g.dur); solidBG(c, "ink"); var n = p.cards.length;
    var per = Math.max(0.36, (g.dur - p.first_t - 0.15) / n);
    var dots = [];
    for (var d = 0; d < n; d++) { var dl = shape(c, "dot" + d); var dg = grp(dl, "d"); ellipsePath(dg, 18); var f = fill(dg, C.graphite); P(dl, "ADBE Position").setValue([W / 2 - (n - 1) * 24 + d * 48, 150]); dots.push(f); }
    var CX = 1560, CY = 900, CW = 2200, CH = 1240;
    for (var i = 0; i < n; i++) {
        var ti = p.first_t + i * per, to = ti + per;
        var nul = c.layers.addNull(c.duration); nul.name = "CARD" + i; P(nul, "ADBE Position").setValue([CX + W, CY]);
        var card = shape(c, "card" + i); var cg = grp(card, "c"); rectPath(cg, CW, CH, 32); fill(cg, C.paper);
        var badge = shape(c, "badge" + i); var bg = grp(badge, "b"); rectPath(bg, 190, 190, 22); fill(bg, C.orange); P(badge, "ADBE Position").setValue([-CW / 2 + 240, -CH / 2 + 240]);
        var num = txt(c, (i < 9 ? "0" : "") + (i + 1), FONT_D, 110, C.ink, -CW / 2 + 240, -CH / 2 + 280, { center: true, name: "num" + i });
        var mm = shape(c, "minimap" + i); var mg = grp(mm, "m"); rectPath(mg, 760, 560, 20); fill(mg, C.ink);
        var mg2 = grp(mm, "land"); pathOf(mg2, [[-300, -210], [-90, -230], [-60, 0], [-100, 210], [-300, 220]], true, true); fill(mg2, C.graphite, 50);
        var mg3 = grp(mm, "land2"); pathOf(mg3, [[90, -220], [300, -210], [300, 220], [80, 220], [120, 0]], true, true); fill(mg3, C.graphite, 50);
        var mg4 = grp(mm, "pin"); ellipsePath(mg4, 34); fill(mg4, C.orange);
        mg4.property ? 0 : 0; mm.property("ADBE Root Vectors Group").property("pin").property("ADBE Vector Transform Group").property("ADBE Vector Position").setValue([-150 + (i % 4) * 60, -120 + (i % 3) * 90]);
        P(mm, "ADBE Position").setValue([CW / 2 - 520, -CH / 2 + 400]);
        var lab = txt(c, p.label, FONT_M, 52, C.graphite, -CW / 2 + 140, CH / 2 - 330, { name: "lab" + i });
        var tit = txt(c, p.cards[i], FONT_D, 180, C.ink, -CW / 2 + 140, CH / 2 - 130, { name: "title" + i });
        var parts = [card, badge, num, mm, lab, tit];
        var local = [[0, 0], [-CW / 2 + 240, -CH / 2 + 240], [-CW / 2 + 240, -CH / 2 + 280], [CW / 2 - 520, -CH / 2 + 400], [-CW / 2 + 140, CH / 2 - 330], [-CW / 2 + 140, CH / 2 - 130]];
        for (var k = 0; k < parts.length; k++) { parts[k].parent = nul; P(parts[k], "ADBE Position").setValue(local[k]); }
        var pos = P(nul, "ADBE Position");
        K(pos, ti, [CX + W, CY], ti + 5 * F, [CX, CY], "out");
        if (i < n - 1) K(pos, to - 4 * F, [CX, CY], to + F, [CX - W, CY], "in");
        holdAt(dots[i].property("ADBE Vector Fill Color"), Math.max(F, ti), rgb(C.orange));
        holdAt(dots[i].property("ADBE Vector Fill Color"), 0, rgb(C.graphite));
    }
    if (p.pip) pipHole(c, null); motionBlurAll(c); return c;
}
// T12 icon tiles
function T_tiles(g) {
    var p = g.params, c = mkComp(g.name, g.dur); solidBG(c, p.bg); var fg = fgHex(p.bg); var n = c;
    if (p.tag) sectionTag(c, p.tag, p.bg, 0);
    if (p.title) phrase(c, p.title, 260, 560, FONT_D, 160, fg, p.title_t, "title");
    var tileHex = p.bg == "paper" ? C.fog : (p.bg == "fog" ? C.paper : C.graphite);
    var gap = 60, nT = p.tiles.length, S = Math.min(p.pip ? 640 : 880, Math.floor((3320 - (nT - 1) * gap) / nT)), SH = Math.round(S * 0.85);
    for (var i = 0; i < nT; i++) {
        var t = p.tiles[i], x = 260 + S / 2 + i * (S + gap), y = p.pip ? 1000 : 1180;
        var nl = c.layers.addNull(c.duration); nl.name = "TILE" + i; P(nl, "ADBE Position").setValue([x, y]);
        var tl = shape(c, "tile" + i); var tg = grp(tl, "t"); rectPath(tg, S, SH, 28); fill(tg, tileHex); if (t.hot) stroke(tg, C.orange, 12);
        var tds = tl.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow"); tds.property(2).setValue(22 * 2.55); tds.property(4).setValue(10); tds.property(5).setValue(50);
        var ic = icon(c, t.icon, 0, -SH * 0.12, S * 0.42, t.hot ? C.orange : (p.bg == "ink" ? C.paper : C.ink), t.t + 2 * F, 8);
        var lb = txt(c, t.label, FONT_D, Math.round(S * 0.13), p.bg == "ink" ? C.paper : C.ink, 0, SH * 0.36, { center: true, name: "tl" + i });
        tl.parent = nl; ic.parent = nl; lb.parent = nl; P(tl, "ADBE Position").setValue([0, 0]); P(ic, "ADBE Position").setValue([0, -SH * 0.12]); P(lb, "ADBE Position").setValue([0, SH * 0.36]);
        popIn(nl, t.t, 4);
        holdAt(P(tl, "ADBE Opacity"), 0, 0); holdAt(P(tl, "ADBE Opacity"), Math.max(F, t.t), 100);
        holdAt(P(lb, "ADBE Opacity"), 0, 0); holdAt(P(lb, "ADBE Opacity"), Math.max(F, t.t), 100);
    }
    if (p.pip) pipHole(c, null); else { var cn = ctrl(c); parentAll(c, cn, { "Grid": 1 }); whipOut(c, cn, -1); }
    motionBlurAll(c); return c;
}
// T9 statement card
function T_statement(g) {
    var p = g.params, c = mkComp(g.name, g.dur); solidBG(c, p.bg); var fg = fgHex(p.bg);
    sectionTag(c, p.tag, p.bg, 0);
    phrase(c, p.lead, 260, 880, FONT_D, 120, subHex(p.bg), p.lead_t, "lead");
    var key = phrase(c, p.key, 260, 1150, FONT_D, 260, fg, p.key_t, "key", 3);
    for (var k = 0; k < key.length; k++) hiBar(c, key[k], p.key_t + k * 3 * F, 260);
    phrase(c, p.line2, 260, 1340, FONT_D, 130, fg, p.line2_t, "l2");
    if (p.icon) icon(c, p.icon, 2980, 1000, 560, fg, p.key_t, 12);
    var cn = ctrl(c); parentAll(c, cn, { "Grid": 1 }); whipOut(c, cn, -1); motionBlurAll(c); return c;
}
// T11 VS split
function T_vs(g) {
    var p = g.params, c = mkComp(g.name, g.dur); solidBG(c, p.bg); var fg = fgHex(p.bg), sub = subHex(p.bg);
    sectionTag(c, p.tag, p.bg, 0);
    var dv = shape(c, "divider"); var dg = grp(dv, "d"); pathOf(dg, [[1920, 420], [1920, 1760]], false, false); stroke(dg, sub, 4); var tr = trim(dg);
    P(dv, "ADBE Position").setValue([0, 0]); K(tr.property("ADBE Vector Trim End"), 2 * F, 0, 8 * F, 100, "out");
    var vs = txt(c, "vs", FONT_M, 70, sub, 1920, 1120, { center: true, name: "vs" }); K(P(vs, "ADBE Opacity"), 6 * F, 0, 10 * F, 100, "out");
    var sides = [["left", 960], ["right", 2880]];
    for (var s = 0; s < 2; s++) {
        var d = p[sides[s][0]], x = sides[s][1];
        icon(c, d.icon, x, 800, 380, fg, d.t, 10);
        var ws = d.title.split(" "), tl = txt(c, d.title, FONT_D, 160, fg, x, 1210, { center: true, name: "title_" + sides[s][0] }); reveal(tl, d.t);
        var sl = txt(c, d.sub, FONT_M, 80, sub, x, 1330, { center: true, name: "sub_" + sides[s][0] }); typewriter(sl, d.t + 4 * F, d.sub.length);
        if (p.winner == sides[s][0]) {
            var o = shape(c, "winner"); var og = grp(o, "o"); rectPath(og, 1600, 1260, 30); stroke(og, C.orange, 10); P(o, "ADBE Position").setValue([x, 1060]); popIn(o, p.winner_t, 3);
        }
    }
    var cn = ctrl(c); parentAll(c, cn, { "Grid": 1 }); slideIn(c, cn); whipOut(c, cn, -1); motionBlurAll(c); return c;
}
// T13 checklist
function T_checklist(g) {
    var p = g.params, c = mkComp(g.name, g.dur); solidBG(c, p.bg); var fg = fgHex(p.bg);
    sectionTag(c, p.tag, p.bg, 0);
    phrase(c, p.title, 260, 560, FONT_D, 170, fg, F, "title", 2);
    for (var i = 0; i < p.rows.length; i++) {
        var r = p.rows[i], y = 940 + i * 300;
        var dot = shape(c, "check" + i); var g1 = grp(dot, "c"); ellipsePath(g1, 160); fill(g1, C.orange);
        P(dot, "ADBE Position").setValue([350, y - 44]); popIn(dot, r.t, 3);
        var ck = shape(c, "tick" + i); var g2 = grp(ck, "k"); pathOf(g2, [[-42, 0], [-10, 34], [48, -42]], false, false); stroke(g2, C.ink, 18); var tr = trim(g2);
        P(ck, "ADBE Position").setValue([350, y - 44]); K(tr.property("ADBE Vector Trim End"), r.t + 3 * F, 0, r.t + 6 * F, 100, "out");
        phrase(c, r.text, 520, y, FONT_D, 128, fg, r.t + 4 * F, "row" + i, 2);
    }
    var cn = ctrl(c); parentAll(c, cn, { "Grid": 1 }); whipOut(c, cn, -1); motionBlurAll(c); return c;
}
// T14 chips
function T_chips(g) {
    var p = g.params, c = mkComp(g.name, g.dur); solidBG(c, p.bg); var fg = fgHex(p.bg);
    sectionTag(c, p.tag, p.bg, 0);
    phrase(c, p.title, 260, 560, FONT_D, 160, fg, p.title_t, "title");
    var chipHex = p.bg == "ink" ? C.graphite : C.paper, chipTxt = p.bg == "ink" ? C.paper : C.ink;
    for (var i = 0; i < p.chips.length; i++) {
        var ch = p.chips[i], row = Math.floor(i / 2), col = i % 2, y = 1000 + row * 300;
        var tl = txt(c, ch.text, FONT_D, 110, ch.hot ? C.paper : chipTxt, 340, y, { name: "chip" + i });
        if (col == 1) P(tl, "ADBE Position").expression = 'var p=thisComp.layer("chip' + (i - 1) + '");var r=p.sourceRectAtTime(time,false);[p.transform.position[0]+r.left+r.width+150, value[1]]';
        var pl = pillBehind(c, tl, ch.hot ? C.orange : chipHex, null, 110, 70, 40);
        popIn(tl, ch.t, 4); popIn(pl, ch.t, 4);
        P(pl, "ADBE Anchor Point").setValue([0, 0]);
    }
    var cn = ctrl(c); parentAll(c, cn, { "Grid": 1 }); whipOut(c, cn, -1); motionBlurAll(c); return c;
}
// T15 dark map for a chapter
function T_map_ch(g) {
    var p = g.params, c = mkComp(g.name, g.dur); solidBG(c, "ink"); landLayer(c, 103); mapLabels(c);
    phrase(c, p.title, 200, 330, FONT_D, 150, C.paper, p.title_t, "title");
    phrase(c, p.sub, 204, 470, FONT_D, 100, C.orange, p.sub_t, "sub", 2);
    if (p.boundary) {
        var b = shape(c, "boundary"); var bg = grp(b, "b"); pathOf(bg, [[1000, 520], [2150, 520]], false, false); stroke(bg, C.orange, 6);
        dashes(b, "b", 26, 18, false); trim(VG(b, "b")); P(b, "ADBE Position").setValue([0, 0]);
        K(TRIM(b, "b").property("ADBE Vector Trim End"), p.boundary_t, 0, p.boundary_t + 12 * F, 100, "out");
        var bl = txt(c, p.boundary, FONT_M, 64, C.orange, 1020, 610, { name: "boundary label" }); typewriter(bl, p.boundary_t + 4 * F, p.boundary.length);
    }
    if (p.pin) pin(c, p.pin.x, p.pin.y, p.pin.name, p.pin.t, p.pin.x > 3000);
    if (p.routes) for (var i = 0; i < p.routes.length; i++) {
        var r = p.routes[i]; var rl = shape(c, "route" + i); var rg = grp(rl, "r");
        pathOf(rg, [[p.pin.x, p.pin.y], [(p.pin.x + r.x) / 2, Math.min(p.pin.y, r.y) + 120], [r.x, r.y]], false, true);
        stroke(rg, C.orange, 8); dashes(rl, "r", 2, 22, true); trim(VG(rl, "r")); P(rl, "ADBE Position").setValue([0, 0]);
        K(TRIM(rl, "r").property("ADBE Vector Trim End"), r.t, 0, r.t + 14 * F, 100, "out");
        var lb = txt(c, r.to, FONT_M, 80, C.paper, r.x + (r.x > p.pin.x ? 30 : -30), r.y + 90, { name: "route label " + i });
        if (r.x < p.pin.x) { var d = lb.property("ADBE Text Properties").property("ADBE Text Document"); var v = d.value; v.justification = ParagraphJustification.RIGHT_JUSTIFY; d.setValue(v); }
        typewriter(lb, r.t + 10 * F, r.to.length);
    }
    var cn = ctrl(c); parentAll(c, cn, { "Grid": 1 }); whipOut(c, cn, -1); motionBlurAll(c); return c;
}
// T10 corner card (overlay, top-right)
function T_corner(g) {
    var p = g.params, c = mkComp(g.name, g.dur); var bg = p.bg, fg = fgHex(bg), sub = subHex(bg);
    var CW = 1160, CH = 220 + p.rows.length * 150, X0 = W - 150 - CW, Y0 = 300;
    var nl = c.layers.addNull(c.duration); nl.name = "CARD"; P(nl, "ADBE Position").setValue([X0 + CW / 2, Y0 + CH / 2]);
    var card = shape(c, "card"); var cg = grp(card, "c"); rectPath(cg, CW, CH, 24); fill(cg, bgHex(bg));
    var ds = card.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow"); ds.property(2).setValue(30 * 2.55); ds.property(4).setValue(14); ds.property(5).setValue(60);
    card.parent = nl; P(card, "ADBE Position").setValue([0, 0]);
    var lab = txt(c, p.label, FONT_M, 48, sub, -CW / 2 + 64, -CH / 2 + 96, { name: "label" }); lab.parent = nl; P(lab, "ADBE Position").setValue([-CW / 2 + 64, -CH / 2 + 96]);
    for (var i = 0; i < p.rows.length; i++) {
        var r = p.rows[i]; var y = -CH / 2 + 250 + i * 150;
        var tl = txt(c, r.text, FONT_D, 84, fg, -CW / 2 + 64, y, { name: "row" + i }); tl.parent = nl; P(tl, "ADBE Position").setValue([-CW / 2 + 64, y]);
        reveal(tl, r.t); if (r.hot) { var hb = hiBar(c, tl, r.t, 84); hb.parent = nl; }
    }
    popIn(nl, 0, 2); holdAt(P(card, "ADBE Opacity"), 0, 100);
    var e = c.duration; K(P(nl, "ADBE Position"), e - 5 * F, [X0 + CW / 2, Y0 + CH / 2], e, [X0 + CW / 2 + 1600, Y0 + CH / 2], "in");
    motionBlurAll(c); return c;
}
// T8 chapter pill (overlay, top-left) - measured from reference frame 09: square 168 px @4K, top-left at (152,168)
function T_pill(g) {
    var p = g.params, c = mkComp(g.name, g.dur); var SQ = 168, CY = 252, X = 236;
    var sq = shape(c, "square"); var sg = grp(sq, "s"); rectPath(sg, SQ, SQ, 20); fill(sg, C.orange); P(sq, "ADBE Position").setValue([X, CY]);
    K(P(sq, "ADBE Scale"), 0, [0, 0, 100], 4 * F, [100, 100, 100], "out");
    var num = txt(c, p.num, FONT_M, 84, C.ink, X, CY + 30, { center: true, name: "num" }); holdAt(P(num, "ADBE Opacity"), 0, 0); K(P(num, "ADBE Opacity"), 3 * F, 0, 5 * F, 100, "out");
    var name = txt(c, p.name, FONT_M, 92, C.paper, X + SQ / 2 + 22 + 60, CY + 32, { name: "name" });
    var pl = pillBehind(c, name, C.ink, null, 92, 60, 40);
    VG(pl, "pill").property("ADBE Vector Shape - Rect").property("ADBE Vector Rect Size").expression = 'var r=thisComp.layer("name").sourceRectAtTime(time,false);[r.width+120,' + SQ + ']';
    P(pl, "ADBE Position").expression = 'var L=thisComp.layer("name");var r=L.sourceRectAtTime(time,false);[L.transform.position[0]+r.left-60,' + (CY - SQ / 2) + ']';
    K(P(pl, "ADBE Scale"), 4 * F, [0, 100, 100], 8 * F, [100, 100, 100], "out");
    typewriter(name, 6 * F, 6);
    var mm = shape(c, "minimap"); var mg = grp(mm, "m"); rectPath(mg, SQ, SQ, 20); fill(mg, C.ink);
    var g2 = grp(mm, "land"); pathOf(g2, [[-64, -64], [-16, -64], [-8, 0], [-20, 64], [-64, 64]], true, true); fill(g2, C.graphite, 70);
    var g3 = grp(mm, "land2"); pathOf(g3, [[18, -64], [64, -64], [64, 64], [14, 64], [24, 0]], true, true); fill(g3, C.graphite, 70);
    var g4 = grp(mm, "pin"); ellipsePath(g4, 22); fill(g4, C.orange);
    mm.property("ADBE Root Vectors Group").property("pin").property("ADBE Vector Transform Group").property("ADBE Vector Position").setValue([2, -10]);
    P(mm, "ADBE Position").expression = 'var L=thisComp.layer("name");var r=L.sourceRectAtTime(time,false);[L.transform.position[0]+r.left+r.width+60+22+' + (SQ / 2) + ',' + CY + ']';
    popIn(mm, 12 * F, 3);
    var e = c.duration; var ls = [sq, num, name, pl, mm];
    for (var i = 0; i < ls.length; i++) { var o = P(ls[i], "ADBE Opacity"); o.setValueAtTime(e - 6 * F, 100); o.setValueAtTime(e, 0); }
    motionBlurAll(c); return c;
}
// T19 CTA lower third (overlay, bottom-centre)
function T_cta(g) {
    var p = g.params, c = mkComp(g.name, g.dur); var Y = 1890, X0 = 1920 - 900;
    var bar = shape(c, "bar"); var bg = grp(bar, "b"); rectPath(bg, 1800, 200, 100); fill(bg, C.ink);
    RECT(bar, "b").property("ADBE Vector Rect Position").setValue([900, 0]); P(bar, "ADBE Position").setValue([X0, Y]);
    K(P(bar, "ADBE Scale"), 2 * F, [8, 100, 100], 6 * F, [100, 100, 100], "out"); holdAt(P(bar, "ADBE Opacity"), 0, 0); holdAt(P(bar, "ADBE Opacity"), 2 * F, 100);
    var cir = shape(c, "circle"); var cg = grp(cir, "c"); ellipsePath(cg, 150); fill(cg, C.orange); P(cir, "ADBE Position").setValue([X0 + 100, Y]); popIn(cir, 0, 4);
    var ar = shape(c, "arrow"); var ag = grp(ar, "a"); pathOf(ag, [[0, -38], [0, 34]], false, false); pathOf(ag, [[-30, 8], [0, 38], [30, 8]], false, false); stroke(ag, C.paper, 11);
    P(ar, "ADBE Position").setValue([X0 + 100, Y]); popIn(ar, F, 4);
    phrase(c, p.line1, X0 + 220, Y - 14, FONT_M, 70, C.paper, p.line1_t, "l1", 3);
    phrase(c, p.line2, X0 + 222, Y + 64, FONT_M, 56, C.orange, p.line2_t, "l2", 3);
    var e = c.duration; for (var i = 1; i <= c.numLayers; i++) { var o = P(c.layer(i), "ADBE Opacity"); o.setValueAtTime(e - 6 * F, o.valueAtTime(e - 6 * F, false)); o.setValueAtTime(e, 0); }
    motionBlurAll(c); return c;
}
// T20 end screen
function T_endscreen(g) {
    var p = g.params, c = mkComp(g.name, g.dur); solidBG(c, "paper"); sectionTag(c, "UP NEXT", "paper", 2 * F);
    phrase(c, p.title, 260, 420, FONT_D, 150, C.ink, 4 * F, "title", 2);
    for (var i = 0; i < 2; i++) {
        var x = 260 + 750 + i * 1820; var cd = shape(c, "video card" + i); var cg = grp(cd, "c"); rectPath(cg, 1500, 844, 28); fill(cg, C.paper); P(cd, "ADBE Position").setValue([x, 1040]);
        var cds = cd.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow"); cds.property(2).setValue(25 * 2.55); cds.property(4).setValue(12); cds.property(5).setValue(70);
        var pl = shape(c, "play" + i); var pg = grp(pl, "p"); rectPath(pg, 420, 250, 12); pathOf(pg, [[-50, -70], [70, 0], [-50, 70]], true, false); stroke(pg, i == 0 ? C.ink : C.graphite, 14); P(pl, "ADBE Position").setValue([x, 1040]);
        popIn(cd, (8 + 3 * i) * F, 4); popIn(pl, (8 + 3 * i) * F, 4);
    }
    var t = txt(c, p.pill, FONT_D, 100, C.paper, 330, 1730, { name: "pill text" }); pillBehind(c, t, C.orange, 14 * F, 100, 70, 36); reveal(t, 14 * F);
    var cn = ctrl(c); parentAll(c, cn, { "Grid": 1 }); slideIn(c, cn); motionBlurAll(c); return c;
}
// T7 diagonal brand wipe: white band leads, orange band covers, hold, exits revealing A-roll
function T_wipe(g) {
    var c = mkComp(g.name, g.dur); var a = 40 * Math.PI / 180, dx = Math.cos(a), dy = -Math.sin(a);
    function band(name, hex, keys) {
        var l = shape(c, name); var gg = grp(l, "b"); rectPath(gg, 5000, 14000, 0); fill(gg, hex); P(l, "ADBE Rotate Z").setValue(-40);
        var pos = P(l, "ADBE Position");
        for (var i = 0; i < keys.length; i++) pos.setValueAtTime(keys[i][0] * F, [W / 2 + keys[i][1] * dx, H / 2 + keys[i][1] * dy]);
        for (var j = 1; j <= pos.numKeys; j++) pos.setInterpolationTypeAtKey(j, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR);
        return l;
    }
    band("white band", C.paper, [[0, -4600], [9, 0], [12, 900], [17, 5200]]);
    band("orange band", C.orange, [[0, -5300], [10, -379], [12, 379], [17, 4700]]);
    motionBlurAll(c); return c;
}
var BUILD = { map_hook: T_map_hook, headline: T_headline, carousel: T_carousel, tiles: T_tiles, statement: T_statement, vs: T_vs,
    checklist: T_checklist, chips: T_chips, map_ch: T_map_ch, corner: T_corner, pill: T_pill, cta: T_cta, endscreen: T_endscreen, wipe: T_wipe };
