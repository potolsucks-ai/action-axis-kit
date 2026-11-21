// Richard scene templates v2 (needs richard_lib.jsx).
// Ref layout (Phil video): section tag + title top-left, one practical element, left aligned, one red accent per idea.
// v2 motion (editor: "animations stay flat the first seconds"): the WHOLE visual cascades in during the first ~0.5 s as a
// dimmed skeleton, each item lights up on its spoken word (lift + accent), the previous item steps back. Titles mask-rise.
// Scene settles 101.5 % -> 100 % in the first second, then drifts. No shadows, pops, bounce, per-letter or tracking animation.
var M = 96, TITLE_Y = 214;
var CAS = 4 * F;            // cascade step between items
var T0 = 0.06;              // first item entry
function stage(c, bgHex, grid) { bg(c, bgHex, grid); }
function header(c, tagTxt, titleTxt, onLight) {
    if (tagTxt) {
        var d = shape(c, "tag dot"); var g = grp(d, "dot"); ellipsePath(g, 12); fill(g, C.red); P(d, "ADBE Position").setValue([81, 96]);
        stateFx(d, { te: -10 * F, dist: 0, ed: 14 });
        var l = txt(c, tagTxt, FBS, 22, onLight ? "8C5A12" : C.amber, 98, 104, { caps: true, track: 150, name: "section tag" }); maskRise(l, -10 * F, 18);
    }
    if (titleTxt) { var tl = txt(c, titleTxt, FD, 76, onLight ? C.ink : C.paper, M - 4, TITLE_Y, { name: "title" }); maskRise(tl, -6 * F, 24); }
}
function finishScene(c, line) {
    var n = c.layers.addNull(c.duration); n.name = "drift"; P(n, "ADBE Anchor Point").setValue([50, 50]); P(n, "ADBE Position").setValue([W / 2, H / 2]);
    P(n, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;var s=101.5-1.5*pe(time/(36*fd))+0.8*time/thisComp.duration;[s,s]';
    // expression-driven absolute positions (runner dots) stay unparented - their expression is in comp space
    for (var i = 1; i <= c.numLayers; i++) { var l = c.layer(i); if (l != n && l.name != "BG" && l.parent == null && l.name.indexOf("runner") != 0) l.parent = n; }
    n.moveToEnd();
    c.layer(c.numLayers).property("ADBE Marker").setValueAtTime(0, new MarkerValue("VO: " + line));
    return c;
}
function nextT(items, i) { return i + 1 < items.length ? items[i + 1].t : null; }
function strokeOf(l) { return VG(l, "box").property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Color"); }
function iconStroke(l) { return VG(l, "strokes").property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Color"); }
function iconDraw(l, t) { // re-time the icon's trim draw to t
    var tr = VG(l, "strokes").property("ADBE Vector Filter - Trim").property("ADBE Vector Trim End");
    while (tr.numKeys > 0) tr.removeKey(1);
    tr.expression = PE + 'var fd=thisComp.frameDuration;100*pe((time-(' + t + '))/(18*fd))';
}

// ---------- 1. chapter opener ----------
function T_opener(name, dur, o) {
    var c = mkComp(name, dur, C.ink); stage(c, C.ink, true);
    var num = txt(c, o.num, FD, 230, C.red, M - 8, 540, { name: "chapter number" }); maskRise(num, -8 * F, 26);
    var r = num.sourceRectAtTime(0, false);
    var of_ = txt(c, "/ 0" + o.of + "  TALKING POINTS", FBS, 24, C.amber, M + r.width + 28, 540 - 22, { caps: true, track: 150, name: "of" }); maskRise(of_, 2 * F, 18);
    var tt = Math.min(o.tTitle || 0.3, 0.45);
    var t1 = txt(c, o.title, FD, 110, C.paper, M - 6, 700, { name: "title" }); maskRise(t1, tt, 26);
    if (o.sub) { var s1 = txt(c, o.sub, FBM, 30, C.mute, M, 770, { name: "sub" }); maskRise(s1, tt + 8 * F, 20); }
    for (var i = 0; i < o.of; i++) {
        var past = i < o.num - 1, cur = i == o.num - 1;
        var d = box(c, "progress " + (i + 1), M + i * 74, 852, 58, 8, 4, cur ? C.red : (past ? C.paper : C.line), past ? 55 : 100);
        stateFx(d, { te: 6 * F + i * 2 * F, dist: 0, ed: 16 });
        if (cur) { K(P(d, "ADBE Scale"), 14 * F, [0, 100], 34 * F, [100, 100], "out"); }
    }
    return finishScene(c, o.line);
}

// ---------- 2. icon tiles ----------
function T_tiles(name, dur, o) {
    var bgc = o.bg || C.ink, card = bgc == C.navy ? C.ink : C.navy;
    var c = mkComp(name, dur, bgc); stage(c, bgc, bgc == C.ink); header(c, o.tag, o.title);
    var n = o.items.length, gap = 32, w = Math.min(430, Math.floor((W - 2 * M - (n - 1) * gap) / n)), h = o.h || 380;
    var x0 = Math.round((W - (n * w + (n - 1) * gap)) / 2), y = o.y || 370;
    for (var i = 0; i < n; i++) {
        var it = o.items[i], x = x0 + i * (w + gap), te = T0 + i * CAS, ta = it.t, tn = nextT(o.items, i);
        var hot = it.hot ? C.red : C.amber;
        var b = box(c, "tile " + (i + 1), x, y, w, h, 20, card, 100, C.line, 100);
        stateFx(b, { te: te, ta: ta, tn: tn, skel: 0.75, dim: 0.85, dist: 34, ed: 28, blur: 8 }); colorFx(strokeOf(b), ta, tn, C.line, hot);
        var ic = icon(c, it.icon, x + w / 2, y + 148, 124, C.mute, ta); iconDraw(ic, ta - 2 * F); colorFx(iconStroke(ic), ta, tn, C.mute, hot);
        stateFx(ic, { te: te, ta: ta, tn: tn, skel: 0.55, dim: 0.8, dist: 34, ed: 28, lift: 10 });
        var lb = txt(c, it.label, FD, it.label.length > 16 ? 36 : 44, C.paper, x + w / 2, y + 282, { center: true, name: "label " + (i + 1) });
        maskRise(lb, te + 3 * F, 22, { ta: ta, tn: tn, skel: 0.35, dim: 0.75 });
        if (it.sub) { var sb = txt(c, it.sub, FBS, 20, C.mute, x + w / 2, y + 326, { center: true, caps: true, track: 120, name: "sub " + (i + 1) }); maskRise(sb, te + 5 * F, 18, { ta: ta, tn: tn, skel: 0.3, dim: 0.8 }); }
        // active underline grows on the word
        var ul = box(c, "active bar " + (i + 1), x + 40, y + h - 26, w - 80, 4, 2, hot, 100);
        P(ul, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;var A=pe((time-(' + ta + '))/(14*fd));[100*A,100]';
        P(ul, "ADBE Opacity").expression = PE + 'var fd=thisComp.frameDuration;var D=' + (tn == null ? '0' : 'pe((time-(' + tn + '))/(14*fd))') + ';value*(1-0.7*D)';
    }
    if (o.foot) { var ft = txt(c, o.foot.text, FD, 56, C.paper, W / 2, y + h + 132, { center: true, name: "foot" }); maskRise(ft, o.foot.t, 24); if (o.foot.bar) hiBar(c, ft, o.foot.t + 8 * F); }
    return finishScene(c, o.line);
}

// ---------- 3. VS split ----------
function T_vs(name, dur, o) {
    var bgc = o.bg || C.navy;
    var c = mkComp(name, dur, bgc); stage(c, bgc, bgc == C.ink); header(c, o.tag, o.title);
    var w = 780, h = 520, y = 320, xs = [M + 20, W - M - 20 - w], sides = [o.left, o.right];
    for (var i = 0; i < 2; i++) {
        var s = sides[i], x = xs[i], te = T0 + i * 2 * CAS, ta = s.t, hot = s.hot ? C.red : C.amber;
        var b = box(c, "card " + (i ? "right" : "left"), x, y, w, h, 22, bgc == C.ink ? C.inkcard : C.ink, 100, C.line, 100);
        stateFx(b, { te: te, ta: ta, skel: 0.8, dist: 36, ed: 28, blur: 8 }); colorFx(strokeOf(b), ta, null, C.line, hot);
        if (s.icon) { var ic = icon(c, s.icon, x + w / 2, y + 160, 136, C.mute, ta); iconDraw(ic, ta - 2 * F); colorFx(iconStroke(ic), ta, null, C.mute, hot); stateFx(ic, { te: te, ta: ta, skel: 0.5, dist: 36, ed: 28, lift: 12 }); }
        if (s.kicker) { var k = txt(c, s.kicker, FBS, 22, C.amber, x + w / 2, y + 66, { center: true, caps: true, track: 150, name: "kicker " + i }); maskRise(k, te + 3 * F, 18); }
        var tt = txt(c, s.title, FD, s.title.length > 18 ? 52 : 64, C.paper, x + w / 2, y + 330, { center: true, name: "vs title " + i }); maskRise(tt, te + 4 * F, 24, { ta: ta, skel: 0.35 });
        if (s.sub) { var sb = txt(c, s.sub, FBM, 26, C.mute, x + w / 2, y + 388, { center: true, name: "vs sub " + i }); maskRise(sb, te + 6 * F, 18, { ta: ta, skel: 0.3 }); }
        if (s.verdict) { var vd = txt(c, s.verdict.text, FD, 42, s.verdict.red ? C.red : C.paper, x + w / 2, y + 466, { center: true, name: "verdict " + i }); maskRise(vd, s.verdict.t, 22); }
    }
    var dv = box(c, "divider", W / 2 - 1, y + 40, 2, h - 80, 0, C.line, 100); K(P(dv, "ADBE Scale"), 2 * F, [100, 0], 26 * F, [100, 100], "out");
    var vc = shape(c, "vs pill"); var g = grp(vc, "p"); ellipsePath(g, 66); fill(g, bgc == C.ink ? C.inkcard : C.ink); stroke(VG(vc, "p"), C.line, 1.5); P(vc, "ADBE Position").setValue([W / 2, y + h / 2]);
    var vt = txt(c, "VS", FBS, 22, C.amber, W / 2, y + h / 2 + 8, { center: true, track: 100, name: "vs" });
    stateFx(vc, { te: 10 * F, dist: 0, ed: 18 }); stateFx(vt, { te: 12 * F, dist: 0, ed: 18 });
    return finishScene(c, o.line);
}

// ---------- 4. rows (list / checklist) ----------
function T_list(name, dur, o) {
    var bgc = o.bg || C.ink;
    var c = mkComp(name, dur, bgc); stage(c, bgc, bgc == C.ink); header(c, o.tag, o.title);
    var n = o.rows.length, rh = o.rh || (n > 4 ? 104 : 122), gap = 18, w = o.w || 1320, x = M + 4;
    var y0 = o.y || Math.max(296, Math.round(330 + (5 - n) * 34));
    for (var i = 0; i < n; i++) {
        var r = o.rows[i], y = y0 + i * (rh + gap), te = T0 + i * CAS, ta = r.t, tn = nextT(o.rows, i), hot = r.hot ? C.red : C.amber;
        var b = box(c, "row " + (i + 1), x, y, w, rh, 16, bgc == C.navy ? C.ink : C.inkcard, 100, C.line, 100);
        stateFx(b, { te: te, ta: ta, tn: tn, skel: 0.7, dim: 0.85, dist: 30, ed: 26, blur: 6 }); colorFx(strokeOf(b), ta, tn, C.line, hot);
        // accent edge on the left grows on the word
        var ed_ = box(c, "row edge " + (i + 1), x, y + 18, 5, rh - 36, 2, hot, 100);
        P(ed_, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;var A=pe((time-(' + ta + '))/(12*fd));var D=' + (tn == null ? '0' : 'pe((time-(' + tn + '))/(14*fd))') + ';[100,100*A*(1-0.6*D)]';
        var chip = r.num || (o.numbered ? ((i + 1) < 10 ? "0" + (i + 1) : "" + (i + 1)) : null), tx = x + 40;
        if (chip) { var cn = txt(c, chip, FD, 42, C.mute, x + 38, y + rh / 2 + 15, { name: "num " + (i + 1) }); stateFx(cn, { te: te + 2 * F, ta: ta, tn: tn, skel: 0.45, dim: 0.75, dist: 30, ed: 26 }); var fc = cn.property("ADBE Effect Parade").addProperty("ADBE Fill"); colorFx(fc.property("ADBE Fill-0002"), ta, tn, C.mute, hot); tx = x + 116; }
        if (r.icon) { var ic = icon(c, r.icon, x + 66, y + rh / 2, 56, C.mute, ta); iconDraw(ic, ta - 2 * F); colorFx(iconStroke(ic), ta, tn, C.mute, hot); stateFx(ic, { te: te + 2 * F, ta: ta, tn: tn, skel: 0.5, dim: 0.75, dist: 30, ed: 26 }); tx = x + 124; }
        var lt = txt(c, r.text, FD, rh > 110 ? 48 : 42, C.paper, tx, y + rh / 2 + 17, { name: "row text " + (i + 1) });
        maskRise(lt, te + 3 * F, 22, { ta: ta, tn: tn, skel: 0.32, dim: 0.7 });
        if (r.right) { var tr_ = r.tRight != null ? r.tRight : ta; var rt = txt(c, r.right, FBS, 22, r.hot ? C.red : C.amber, x + w - 40, y + rh / 2 + 8, { right: true, caps: true, track: 120, name: "row right " + (i + 1) }); maskRise(rt, tr_, 18); }
    }
    return finishScene(c, o.line);
}

// ---------- 5. document / UI card ----------
function T_doc(name, dur, o) {
    var bgc = o.bg || C.ink;
    var c = mkComp(name, dur, bgc); stage(c, bgc, bgc == C.ink); header(c, o.tag, o.title);
    var w = o.w || 1000, n = o.rows.length, rh = 92, hh = 128, h = hh + n * rh + 36, x = o.x != null ? o.x : Math.round((W - w) / 2), y = o.y || 318;
    var card = box(c, "doc card", x, y, w, h, 24, C.paper, 100); stateFx(card, { te: -4 * F, dist: 40, ed: 28, blur: 10 });
    var hd = txt(c, o.doc, FD, 48, C.ink, x + 52, y + 76, { name: "doc title" }); maskRise(hd, 2 * F, 22);
    if (o.docSub) { var hs = txt(c, o.docSub, FBS, 20, "6B6F78", x + w - 52, y + 70, { right: true, caps: true, track: 140, name: "doc sub" }); maskRise(hs, 4 * F, 18); }
    var ln = box(c, "doc rule", x + 52, y + hh - 12, w - 104, 2, 0, "D6D1C4", 100); K(P(ln, "ADBE Scale"), 4 * F, [0, 100], 26 * F, [100, 100], "out");
    for (var i = 0; i < n; i++) {
        var r = o.rows[i], ry = y + hh + i * rh + 52, te = T0 + 4 * F + i * CAS, ta = r.tv != null ? r.tv : r.t, tn = i + 1 < n ? (o.rows[i + 1].tv != null ? o.rows[i + 1].tv : o.rows[i + 1].t) : null;
        // soft highlight band behind the active row
        var band = box(c, "row band " + (i + 1), x + 24, ry - 52, w - 48, rh - 6, 12, "E8E2D3", 100);
        P(band, "ADBE Opacity").expression = PE + 'var fd=thisComp.frameDuration;var A=pe((time-(' + ta + '))/(12*fd));var D=' + (tn == null ? '0' : 'pe((time-(' + tn + '))/(14*fd))') + ';100*A*(1-D)';
        var k = txt(c, r.k, FBM, 28, "5A5F69", x + 52, ry, { name: "doc key " + (i + 1) }); maskRise(k, te, 18);
        if (r.pill) {
            var pv = txt(c, r.v, FBS, 26, C.paper, x + w - 52 - 28, ry - 1, { right: true, caps: true, track: 100, name: "doc val " + (i + 1) });
            var rr = pv.sourceRectAtTime(0, false), pp = P(pv, "ADBE Position").value;
            var pill = box(c, "pill " + (i + 1), pp[0] + rr.left - 28, pp[1] + rr.top - 15, rr.width + 56, rr.height + 30, 999, C.red, 100);
            pill.moveAfter(pv); P(pill, "ADBE Anchor Point").setValue([rr.width + 56, (rr.height + 30) / 2]); P(pill, "ADBE Position").setValue([pp[0] + rr.left - 28 + rr.width + 56, pp[1] + rr.top - 15 + (rr.height + 30) / 2]);
            P(pill, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;var A=pe((time-(' + ta + '))/(12*fd));[100*A,100]';
            maskRise(pv, ta + 5 * F, 16);
        } else {
            var v = txt(c, r.v, FD, 36, r.red ? C.red : C.ink, x + w - 52, ry + 2, { right: true, name: "doc val " + (i + 1) }); maskRise(v, ta, 20);
        }
        if (i < n - 1) { var sep = box(c, "doc sep " + (i + 1), x + 52, ry + 30, w - 104, 1, 0, "E2DDD0", 100); stateFx(sep, { te: te, dist: 0, ed: 16 }); }
    }
    return finishScene(c, o.line);
}

// ---------- 6. timeline ----------
function T_timeline(name, dur, o) {
    var bgc = o.bg || C.ink;
    var c = mkComp(name, dur, bgc); stage(c, bgc, bgc == C.ink); header(c, o.tag, o.title);
    var x0 = o.x0 || 200, x1 = o.x1 || 1720, y = o.y || 660;
    var tr = box(c, "track", x0, y - 4, x1 - x0, 8, 4, C.line, 100); K(P(tr, "ADBE Scale"), 0, [0, 100], 26 * F, [100, 100], "out");
    for (var i = 0; i < o.fills.length; i++) {
        var f = o.fills[i], fx = x0 + (x1 - x0) * f.from, fw = (x1 - x0) * (f.to - f.from);
        var fl = box(c, "fill " + (i + 1), fx, y - 6, fw, 12, 6, f.color || C.red, 100);
        P(fl, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;[100*pe((time-(' + f.t0 + '))/((' + f.t1 + ')-(' + f.t0 + ')+6*fd)),100]';
        if (f.label) { var lb = txt(c, f.label, FD, 44, C.paper, fx + fw / 2, y - 46, { center: true, name: "fill label " + (i + 1) }); maskRise(lb, T0 + 6 * F + i * CAS, 22, { ta: f.t0, skel: 0.3 }); }
        if (f.sub) { var sb = txt(c, f.sub, FBS, 20, C.amber, fx + fw / 2, y - 104, { center: true, caps: true, track: 140, name: "fill sub " + (i + 1) }); maskRise(sb, f.t0 + 6 * F, 18); }
    }
    for (var j = 0; j < o.ticks.length; j++) {
        var tk = o.ticks[j], tx = x0 + (x1 - x0) * tk.at, te = 4 * F + j * CAS, ta = tk.t || 0, hot = tk.hot ? C.red : C.amber;
        var d = shape(c, "tick " + (j + 1)); var g = grp(d, "d"); ellipsePath(g, 24); fill(g, C.paper); stroke(VG(d, "d"), C.line, 3); P(d, "ADBE Position").setValue([tx, y]);
        stateFx(d, { te: te, ta: ta, skel: 0.6, dist: 0, ed: 18 }); colorFx(VG(d, "d").property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Color"), ta, null, C.line, hot);
        var tl = txt(c, tk.label, FBS, 24, tk.hot ? C.red : C.paper, tx, y + 66, { center: true, caps: true, track: 120, name: "tick label " + (j + 1) }); maskRise(tl, te + 2 * F, 18, { ta: ta, skel: 0.35 });
    }
    if (o.counter) {
        var cn = txt(c, "0", FD, 200, C.red, W - M - 10, 470, { right: true, name: "counter" });
        cn.property("ADBE Text Properties").property("ADBE Text Document").expression = PE + 'var fd=thisComp.frameDuration;var v=Math.round(' + o.counter.to + '*pe((time-(' + o.counter.t0 + '))/((' + o.counter.t1 + ')-(' + o.counter.t0 + ')+4*fd)));"' + (o.counter.pre || "") + '"+v+"' + (o.counter.suf || "") + '"';
        stateFx(cn, { te: -6 * F, dist: 20, ed: 24, blur: 8 });
        if (o.counter.sub) { var cs = txt(c, o.counter.sub, FBS, 24, C.amber, W - M - 14, 522, { right: true, caps: true, track: 150, name: "counter sub" }); maskRise(cs, 2 * F, 18); }
    }
    return finishScene(c, o.line);
}

// ---------- 7. value bars ----------
function T_bars(name, dur, o) {
    var bgc = o.bg || C.ink;
    var c = mkComp(name, dur, bgc); stage(c, bgc, bgc == C.ink); header(c, o.tag, o.title);
    var x0 = o.x0 || 520, x1 = 1760, max = o.max, rh = o.rh || 76, gap = 42, y0 = o.y || 320;
    var defFill = bgc == C.navy ? C.ink : C.navy, ghost = bgc == C.navy ? "22325080" : C.inkcard;
    var px = function (v) { return (x1 - x0) * v / max; };
    for (var i = 0; i < o.rows.length; i++) {
        var r = o.rows[i], y = y0 + i * (rh + gap), te = T0 + i * CAS, tn = i + 1 < o.rows.length ? o.rows[i + 1].t : null;
        var lb = txt(c, r.label, FD, rh > 100 ? 52 : 42, C.paper, M + 4, y + rh / 2 + (rh > 100 ? 18 : 15), { name: "bar label " + (i + 1) });
        maskRise(lb, te, 20, { ta: r.t, tn: tn, skel: 0.35, dim: 0.75 });
        // ghost track so the row exists from the first second
        var gt = box(c, "ghost " + (i + 1), x0, y, x1 - x0, rh, 12, bgc == C.navy ? C.ink : C.inkcard, bgc == C.navy ? 45 : 100, C.line, 100);
        stateFx(gt, { te: te, dist: 24, ed: 24 }); K(P(gt, "ADBE Scale"), te, [0, 100], te + 24 * F, [100, 100], "out");
        var off = 0;
        for (var s = 0; s < r.parts.length; s++) {
            var p = r.parts[s], w = px(p.v);
            var b = box(c, "bar " + (i + 1) + "." + (s + 1), x0 + off, y, w - (s < r.parts.length - 1 ? 4 : 0), rh, 12, p.color || defFill, 100, p.color ? null : C.line, 100);
            P(b, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;[100*pe((time-(' + p.t + '))/(24*fd)),100]';
            var fs = rh > 100 ? 46 : 36;
            var vt = txt(c, p.text, FD, fs, p.dark ? C.ink : C.paper, x0 + off + 26, y + rh / 2 + fs * 0.36, { name: "bar val " + (i + 1) + "." + (s + 1) }); maskRise(vt, p.t + 10 * F, 18);
            off += w;
        }
    }
    if (o.line_) {
        var lx = x0 + px(o.line_.v);
        var ml = box(c, "marker", lx - 1.5, y0 - 34, 3, o.rows.length * (rh + gap) + 20, 0, C.amber, 100);
        P(ml, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;[100,100*pe((time-(' + o.line_.t + '))/(18*fd))]';
        var mt = txt(c, o.line_.label, FBS, 22, C.amber, lx, y0 - 54, { center: true, caps: true, track: 140, name: "marker label" }); maskRise(mt, o.line_.t + 4 * F, 18);
    }
    if (o.foot) { var ft = txt(c, o.foot.text, FD, 60, C.paper, M - 4, o.footY || 980, { name: "foot" }); maskRise(ft, o.foot.t, 24); if (o.foot.bar) hiBar(c, ft, o.foot.t + 8 * F); }
    return finishScene(c, o.line);
}

// ---------- 8. overlays ----------
function overlayExit(layers) {
    for (var j = 0; j < layers.length; j++) { var op = P(layers[j], "ADBE Opacity"); op.expression = op.expression + ';var e=thisComp.duration-10*thisComp.frameDuration;time>e?value*(1-Math.min(1,(time-e)/(10*thisComp.frameDuration))):value'; }
}
function T_lower(name, dur, o) {
    var c = mkComp(name, dur, C.ink);
    var l1 = txt(c, o.l1, FD, 40, C.paper, 172, 942, { name: "cta line 1" }), l2 = txt(c, o.l2, FBS, 19, C.amber, 174, 977, { caps: true, track: 140, name: "cta line 2" });
    var w = Math.max(l1.sourceRectAtTime(0, false).width, l2.sourceRectAtTime(0, false).width) + 152;
    var pill = box(c, "cta pill", 66, 884, w, 120, 60, C.ink, 94, C.line, 100); pill.moveToEnd();
    P(pill, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;[100*(0.2+0.8*pe(time/(22*fd))),100]';
    P(pill, "ADBE Opacity").expression = PE + 'var fd=thisComp.frameDuration;value*pe(time/(8*fd))';
    var dot = shape(c, "cta circle"); var g = grp(dot, "c"); ellipsePath(g, 74); fill(g, C.red); P(dot, "ADBE Position").setValue([126, 944]);
    var ar = shape(c, "cta arrow"); var g2 = grp(ar, "a"); pathOf(g2, [[0, -16], [0, 16]], false); pathOf(VG(ar, "a"), [[-12, 4], [0, 16], [12, 4]], false); stroke(VG(ar, "a"), C.paper, 5); P(ar, "ADBE Position").setValue([126, 944]);
    stateFx(dot, { te: 3 * F, dist: 0, ed: 16 }); stateFx(ar, { te: 6 * F, dist: 14, ed: 20 });
    // arrow nudges down twice to point at the description (slow, no bounce)
    P(ar, "ADBE Position").expression = P(ar, "ADBE Position").expression + ';var q=Math.max(0,time-1.0);value+[0,(q<2.4?5*Math.sin(q*Math.PI/1.2):0)]';
    maskRise(l1, 7 * F, 22); maskRise(l2, 12 * F, 18);
    overlayExit([pill, dot, ar, l1, l2]);
    c.layer(c.numLayers).property("ADBE Marker").setValueAtTime(0, new MarkerValue("VO: " + o.line));
    return c;
}
// lower title (opening line): kicker + one Oswald line in a dark pill with a red edge, bottom-left; readable on frame 1
function T_lowtitle(name, dur, o) {
    var c = mkComp(name, dur, C.ink);
    var k = txt(c, o.kicker, FBS, 20, C.amber, 120, 912, { caps: true, track: 150, name: "low kicker" });
    var l1 = txt(c, o.l1, FD, 50, C.paper, 118, 968, { name: "low line" });
    var w = Math.max(k.sourceRectAtTime(0, false).width, l1.sourceRectAtTime(0, false).width) + 92;
    var pill = box(c, "low pill", 66, 866, w, 136, 22, C.ink, 92, C.line, 100); pill.moveToEnd();
    P(pill, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;[100*(0.25+0.75*pe((time+8*fd)/(22*fd))),100]';
    P(pill, "ADBE Opacity").expression = PE + 'var fd=thisComp.frameDuration;value*pe((time+8*fd)/(10*fd))';
    var edge = box(c, "low edge", 66, 890, 5, 88, 2, C.red, 100);
    P(edge, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;[100,100*pe((time-2*fd)/(16*fd))]';
    maskRise(k, -4 * F, 18); maskRise(l1, 0, 22);
    if (o.hot) { // key word underlined when he says it
        var ul = box(c, "low underline", 118, 984, l1.sourceRectAtTime(0, false).width, 4, 2, C.red, 100);
        P(ul, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;[100*pe((time-(' + o.hot + '))/(16*fd)),100]';
    }
    c.layer(c.numLayers).property("ADBE Marker").setValueAtTime(0, new MarkerValue("VO: " + o.line));
    return c;
}
// pop-out chips along the bottom (opening line): each chip scales 70 -> 100 % + rises, smooth settle, no overshoot
function T_chips(name, dur, o) {
    var c = mkComp(name, dur, C.ink);
    c.motionBlur = true; c.shutterAngle = 270; c.shutterPhase = -90; c.motionBlurSamplesPerFrame = 16; c.motionBlurAdaptiveSampleLimit = 128;
    var gap = 22, ch = 92, pad = 26, icd = 56, ws = [], ls = [];
    for (var i = 0; i < o.items.length; i++) {
        var l = txt(c, o.items[i].label, FD, 34, C.paper, 0, 0, { name: "chip text " + (i + 1) }); ls.push(l);
        ws.push(pad + icd + 16 + l.sourceRectAtTime(0, false).width + pad + 6);
    }
    var tot = 0; for (var i = 0; i < ws.length; i++) tot += ws[i]; tot += gap * (ws.length - 1);
    var x = Math.round((W - tot) / 2), y = o.y || 948;
    if (o.kicker) { var k = txt(c, o.kicker, FBS, 20, C.amber, x + 6, y - ch / 2 - 22, { caps: true, track: 150, name: "chips kicker" }); maskRise(k, -6 * F, 18); }
    for (var i = 0; i < o.items.length; i++) {
        var it = o.items[i], t = it.t, w = ws[i], cx = x + w / 2;
        var b = box(c, "chip " + (i + 1), x, y - ch / 2, w, ch, ch / 2, C.ink, 92, C.line, 100);
        var dot = shape(c, "chip dot " + (i + 1)); var g = grp(dot, "c"); ellipsePath(g, icd); fill(g, it.hot === false ? C.navy : C.red); P(dot, "ADBE Position").setValue([x + pad + icd / 2, y]);
        var ic = icon(c, it.icon, x + pad + icd / 2, y, 32, C.paper, t + 3 * F); iconDraw(ic, t + 3 * F);
        var l = ls[i]; P(l, "ADBE Position").setValue([x + pad + icd + 16, y + 12]);
        // group under a null at the chip centre so the whole chip scales from its centre
        var n = c.layers.addNull(dur); n.name = "chip ctrl " + (i + 1); P(n, "ADBE Position").setValue([cx, y]);
        b.parent = n; dot.parent = n; ic.parent = n; l.parent = n;
        // stack: pill at the bottom, then dot, icon, text on top (text was created first and sat under the pill)
        dot.moveBefore(b); ic.moveBefore(dot); l.moveBefore(ic);
        // ae-smooth-animation "snappy" entrance: real Bezier keys, out 15 % / in 92 % influence = fast lead-in, long soft settle
        var DUR = (o.dur || 12) * F;
        var sc = P(n, "ADBE Scale"), ps = P(n, "ADBE Position");
        sc.setValueAtTime(t, [60, 60]); sc.setValueAtTime(t + DUR, [100, 100]);
        ps.setValueAtTime(t, [cx, y + 30]); ps.setValueAtTime(t + DUR, [cx, y]);
        var props = [sc, ps];
        // 15 % out spiked on frame 1 (qc crease) -> 35 % out keeps it fast but ramps over 2-3 frames; 90 % in = long settle
        for (var q = 0; q < props.length; q++) { SMOOTH.setEase(props[q], 1, null, o.outInf || 35); SMOOTH.setEase(props[q], 2, o.inInf || 90, null); }
        var ops = [b, dot, ic, l];
        for (var j = 0; j < ops.length; j++) {
            var op = P(ops[j], "ADBE Opacity"); op.setValueAtTime(t, 0); op.setValueAtTime(t + 5 * F, 100);
            SMOOTH.setEase(op, 1, null, 20); SMOOTH.setEase(op, 2, 70, null);
            ops[j].motionBlur = true;
        }
        x += w + gap;
    }
    c.layer(c.numLayers).property("ADBE Marker").setValueAtTime(0, new MarkerValue("VO: " + o.line));
    return c;
}
// two branches -> one outcome (B05b "whether you show up or not -> judgment -> court order to collect")
// o: {tag,title, left:{kicker,icon,t}, right:{...}, tLines, tResult, tOrder, tLets, tSued, tSuedEnd}
function polyExpr(pts, prog) { // position along a polyline by arc length, prog = expression for 0..1
    var s = 'var P=' + pts.toSource() + ';var L=[0];for(var i=1;i<P.length;i++){L.push(L[i-1]+length(P[i-1],P[i]));}var d=(' + prog + ')*L[L.length-1];var k=1;while(k<P.length-1&&L[k]<d)k++;var f=(d-L[k-1])/Math.max(0.001,L[k]-L[k-1]);';
    return s + 'add(P[k-1],mul(sub(P[k],P[k-1]),Math.min(1,Math.max(0,f))))';
}
function dashes(l, gname, d, gap) {
    var ds = VG(l, gname).property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Dashes");
    ds.addProperty("ADBE Vector Stroke Dash 1").setValue(d);
    VG(l, gname).property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Dashes").addProperty("ADBE Vector Stroke Gap 1").setValue(gap);
    VG(l, gname).property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Dashes").addProperty("ADBE Vector Stroke Offset");
}
function T_flow(name, dur, o) {
    var c = mkComp(name, dur, C.navy); stage(c, C.navy, false); header(c, o.tag, o.title);
    var cw = 560, chh = 150, cy = 296, xs = [262, W - 262 - cw], sides = [o.left, o.right];
    var mx = W / 2, my0 = 500, ry = 566;
    for (var i = 0; i < 2; i++) {
        var s = sides[i], x = xs[i], te = T0 + i * 2 * CAS, ta = s.t, hot = i ? C.red : C.amber;
        var b = box(c, "branch " + i, x, cy, cw, chh, 20, C.ink, 100, C.line, 100);
        stateFx(b, { te: te, ta: ta, skel: 0.7, dist: 30, ed: 26, blur: 8 }); colorFx(strokeOf(b), ta, null, C.line, hot);
        var ic = icon(c, s.icon, x + 84, cy + chh / 2, 70, C.mute, ta); iconDraw(ic, ta - 2 * F); colorFx(iconStroke(ic), ta, null, C.mute, hot);
        stateFx(ic, { te: te, ta: ta, skel: 0.5, dist: 30, ed: 26, lift: 8 });
        var k = txt(c, s.kicker, FD, 50, C.paper, x + 150, cy + chh / 2 + 18, { name: "branch text " + i }); maskRise(k, te + 3 * F, 22, { ta: ta, skel: 0.35 });
        // connector: card bottom -> down -> across to the middle -> down into the result card
        var bx = x + cw / 2, pts = [[bx, cy + chh], [bx, my0], [mx, my0], [mx, ry]];
        var ln = shape(c, "connector " + i); P(ln, "ADBE Position").setValue([0, 0]); var g = grp(ln, "line"); pathOf(g, pts, false); stroke(VG(ln, "line"), hot, 3);
        dashes(ln, "line", 14, 12, true);
        var tr = VG(ln, "line").addProperty("ADBE Vector Filter - Trim");
        tr.property("ADBE Vector Trim End").expression = PE + 'var fd=thisComp.frameDuration;100*pe((time-(' + o.tLines + '))/(26*fd))';
        // slow dash flow toward the result once drawn (continuous motion)
        VG(ln, "line").property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Dashes").property("ADBE Vector Stroke Offset").expression = '-40*Math.max(0,time-(' + o.tLines + '))';
        var dot = shape(c, "runner " + i); var gd = grp(dot, "d"); ellipsePath(gd, 16); fill(gd, C.red);
        P(dot, "ADBE Position").expression = PE + 'var fd=thisComp.frameDuration;' + polyExpr(pts, 'pe((time-(' + o.tLines + '))/(26*fd))');
        P(dot, "ADBE Opacity").expression = 'var a=time-(' + o.tLines + ');a<0?0:(a<0.9?100:Math.max(0,100-(a-0.9)*400))';
    }
    // merge node
    var node = shape(c, "merge node"); var gn = grp(node, "n"); ellipsePath(gn, 22); fill(gn, C.red); P(node, "ADBE Position").setValue([mx, my0]);
    P(node, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;var k=pe((time-(' + o.tLines + ')-20*fd)/(10*fd));[100*k,100*k]';
    // result card
    var rw = 780, rh = 150, rx = mx - rw / 2;
    var rc = box(c, "result card", rx, ry, rw, rh, 22, C.ink, 100, C.red, 100); stateFx(rc, { te: o.tResult - 4 * F, dist: 34, ed: 26, blur: 10 });
    var edge = box(c, "result edge", rx, ry + 24, 6, rh - 48, 3, C.red, 100); P(edge, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;[100,100*pe((time-(' + o.tResult + '))/(14*fd))]';
    var ric = icon(c, "court", rx + 92, ry + rh / 2, 78, C.red, o.tResult); iconDraw(ric, o.tResult); stateFx(ric, { te: o.tResult - 4 * F, dist: 34, ed: 26 });
    var rk = txt(c, "Likely outcome", FBS, 20, C.amber, rx + 170, ry + 56, { caps: true, track: 150, name: "result kicker" }); maskRise(rk, o.tResult - 2 * F, 18);
    var rt = txt(c, "Judgment", FD, 66, C.paper, rx + 168, ry + 118, { name: "result title" }); maskRise(rt, o.tResult, 24);
    // court order strip (paper) under the result
    var py = ry + rh + 22, ph = 160;
    var pc = box(c, "order card", rx, py, rw, ph, 20, C.paper, 100); stateFx(pc, { te: o.tOrder - 6 * F, dist: 30, ed: 26, blur: 8 });
    var dic = icon(c, "doc", rx + 70, py + 62, 54, C.ink, o.tOrder); iconDraw(dic, o.tOrder - 2 * F); stateFx(dic, { te: o.tOrder - 6 * F, dist: 30, ed: 26 });
    var pt = txt(c, "Court order", FD, 46, C.ink, rx + 118, py + 78, { name: "order title" }); maskRise(pt, o.tOrder, 22);
    var pl = txt(c, "Lets the creditor collect", FBM, 26, "5A5F69", rx + 120, py + 124, { name: "order line" }); maskRise(pl, o.tLets, 18);
    var ps = txt(c, "What they sued for", FD, 34, C.red, rx + rw - 40, py + 78, { right: true, name: "order sued" }); maskRise(ps, o.tSued, 20);
    var track = box(c, "collect track", rx + rw - 300, py + 106, 260, 10, 5, "DED8C9", 100); stateFx(track, { te: o.tLets, dist: 0, ed: 14 });
    var fillb = box(c, "collect fill", rx + rw - 300, py + 106, 260, 10, 5, C.red, 100);
    P(fillb, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;[100*pe((time-(' + o.tSued + '))/((' + o.tSuedEnd + ')-(' + o.tSued + ')+10*fd)),100]';
    return finishScene(c, o.line);
}
function T_cred(name, dur, o) {
    var c = mkComp(name, dur, C.ink);
    var l1 = txt(c, o.l1, FD, 46, C.paper, 102, 134, { name: "cred line 1" }), l2 = txt(c, o.l2, FBS, 20, C.amber, 104, 175, { caps: true, track: 150, name: "cred line 2" });
    var w = Math.max(l1.sourceRectAtTime(0, false).width, l2.sourceRectAtTime(0, false).width) + 80;
    var card = box(c, "cred card", 62, 72, w, 134, 18, C.ink, 92, C.line, 100); card.moveToEnd();
    P(card, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;[100*(0.15+0.85*pe(time/(22*fd))),100]';
    P(card, "ADBE Opacity").expression = PE + 'var fd=thisComp.frameDuration;value*pe(time/(8*fd))';
    var bar = box(c, "cred accent", 62, 94, 5, 90, 2, C.red, 100); P(bar, "ADBE Scale").expression = PE + 'var fd=thisComp.frameDuration;[100,100*pe((time-4*fd)/(16*fd))]';
    maskRise(l1, 5 * F, 22); maskRise(l2, Math.max(o.t2 || 0, 10 * F), 18);
    overlayExit([card, bar, l1, l2]);
    c.layer(c.numLayers).property("ADBE Marker").setValueAtTime(0, new MarkerValue("VO: " + o.line));
    return c;
}

function snap(c, times, dir) {
    var d = new Folder(dir); if (!d.exists) d.create();
    for (var i = 0; i < times.length; i++) { try { c.saveFrameToPng(Math.min(times[i], c.duration - F), new File(dir + "/" + c.name + "_" + Math.round(times[i] * 100) + ".png")); } catch (e) { log("snap fail " + c.name + " " + e); } }
}
