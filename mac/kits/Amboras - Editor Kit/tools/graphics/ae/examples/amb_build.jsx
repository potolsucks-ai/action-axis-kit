// amb_build.jsx - builds the Amboras/Dots animation comps (Phase 4).
// Look: amboras-style. Motion: smooth-motion kit (SM.*), audited with SM.audit.
// Run through amb_run.jsx, which sets BUILD_LIST and the log path.
$.evalFile(new File("~/.claude/skills/smooth-motion/smooth_kit.jsx"));

var ROOT = "/Volumes/1TB /Action Axis/Amboras/AE/";
var FPS = 24000 / 1001, W = 3840, H = 2160;
var C = {
    bg: [243 / 255, 238 / 255, 235 / 255], white: [254 / 255, 1, 253 / 255], border: [214 / 255, 213 / 255, 211 / 255],
    ink: [17 / 255, 17 / 255, 17 / 255], grey: [120 / 255, 120 / 255, 120 / 255], tile: [236 / 255, 233 / 255, 230 / 255],
    amber: [218 / 255, 118 / 255, 14 / 255], amberDk: [134 / 255, 73 / 255, 8 / 255], sage: [174 / 255, 193 / 255, 174 / 255],
    mint: [222 / 255, 250 / 255, 225 / 255], mint2: [238 / 255, 245 / 255, 238 / 255], yellow: [233 / 255, 195 / 255, 6 / 255],
    hl: [240 / 255, 221 / 255, 27 / 255], red: [218 / 255, 0, 0], orange: [234 / 255, 122 / 255, 10 / 255], charcoal: [43 / 255, 43 / 255, 43 / 255]
};
var LOG = [];
function log(s) { LOG.push(s); }

// ---------- project helpers ----------
function folder(name) {
    for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FolderItem && it.name == name) return it; }
    return app.project.items.addFolder(name);
}
function findItem(name) {
    for (var i = 1; i <= app.project.numItems; i++) if (app.project.item(i).name == name) return app.project.item(i);
    return null;
}
function newComp(name, dur, fold) {
    var c = findItem(name);
    // User rule (2026-10-23): never rebuild a comp. Existing comps get targeted edits only (see fix_*.jsx).
    if (c && c instanceof CompItem) throw new Error("comp " + name + " exists - fix it in place, do not rebuild");
    c = app.project.items.addComp(name, W, H, 1, dur, FPS);
    c.parentFolder = folder(fold || "SCENES");
    c.bgColor = C.bg;
    SM.blurComp(c);
    return c;
}
function asset(file) {
    var nm = file.split("/").pop(), it = findItem(nm);
    if (it) return it;
    it = app.project.importFile(new ImportOptions(new File(ROOT + "Assets/" + file)));
    it.parentFolder = folder("ASSETS");
    return it;
}
function fr(c, t) { return Math.round(t * c.frameRate); }   // seconds -> comp frame

// ---------- layer helpers ----------
function solid(c, col, name) { var l = c.layers.addSolid(col, name || "BG", W, H, 1); return l; }
function rect(c, name, w, h, r, fill, stroke, sw, x, y) {
    var l = c.layers.addShape(); l.name = name;
    var g = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"), v = g.property("ADBE Vectors Group");
    var rc = v.addProperty("ADBE Vector Shape - Rect");
    rc.property("ADBE Vector Rect Size").setValue([w, h]); rc.property("ADBE Vector Rect Roundness").setValue(r || 0);
    if (stroke) { var st = v.addProperty("ADBE Vector Graphic - Stroke"); st.property("ADBE Vector Stroke Color").setValue(stroke); st.property("ADBE Vector Stroke Width").setValue(sw || 2); }
    if (fill) { var fl = v.addProperty("ADBE Vector Graphic - Fill"); fl.property("ADBE Vector Fill Color").setValue(fill); }
    l.transform.anchorPoint.setValue([0, 0]); l.transform.position.setValue([x, y]);
    return l;
}
// rect whose anchor is its LEFT edge (for wipes)
function rectLeft(c, name, w, h, fill, x, y) {
    var l = rect(c, name, w, h, 0, fill, null, 0, x, y);
    var g = l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property(1);
    g.property("ADBE Vector Rect Position").setValue([w / 2, 0]);
    return l;
}
function ellipse(c, name, d, fill, stroke, sw, x, y) {
    var l = c.layers.addShape(); l.name = name;
    var v = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    v.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([d, d]);
    if (stroke) { var st = v.addProperty("ADBE Vector Graphic - Stroke"); st.property("ADBE Vector Stroke Color").setValue(stroke); st.property("ADBE Vector Stroke Width").setValue(sw || 4); }
    if (fill) v.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(fill);
    l.transform.anchorPoint.setValue([0, 0]); l.transform.position.setValue([x, y]);
    return l;
}
function path(c, name, pts, closed, stroke, sw, fill) {
    var l = c.layers.addShape(); l.name = name;
    var v = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    var sh = new Shape(); sh.vertices = pts; sh.closed = !!closed;
    v.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(sh);
    if (stroke) { var st = v.addProperty("ADBE Vector Graphic - Stroke"); st.property("ADBE Vector Stroke Color").setValue(stroke); st.property("ADBE Vector Stroke Width").setValue(sw || 4); st.property("ADBE Vector Stroke Line Cap").setValue(2); st.property("ADBE Vector Stroke Line Join").setValue(2); }
    if (fill) v.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(fill);
    l.transform.anchorPoint.setValue([0, 0]); l.transform.position.setValue([0, 0]);
    return l;
}
function trim(l) { return l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Filter - Trim"); }
function txt(c, s, size, font, col, x, y, just, track) {
    var l = c.layers.addText(s), sp = l.property("Source Text"), td = sp.value;
    try { td.resetCharStyle(); } catch (e) {}
    td.fontSize = size; td.font = font || "Inter-Bold"; td.fillColor = col || C.ink; td.applyFill = true; td.applyStroke = false;
    td.tracking = (track === undefined) ? -25 : track;
    td.justification = just || ParagraphJustification.CENTER_JUSTIFY;
    sp.setValue(td);
    l.transform.position.setValue([x, y]);
    return l;
}
function width(l) { return l.sourceRectAtTime(0, false).width; }
function img(c, file, cx, cy, w, h, radius, name) {
    // footage scaled to cover a w x h box, rounded alpha matte
    var it = asset(file), L = c.layers.add(it); L.name = name || file;
    var s = Math.max(w / it.width, h / it.height) * 100;
    L.transform.scale.setValue([s, s]); L.transform.position.setValue([cx, cy]);
    var m = rect(c, (name || file) + " matte", w, h, radius || 0, [1, 1, 1], null, 0, cx, cy);
    m.moveBefore(L);
    L.setTrackMatte(m, TrackMatteType.ALPHA);
    return { layer: L, matte: m };
}
function parentTo(child, par) { child.parent = par; }
function fadeOut(L, f, n) { SM.keys(SM.op(L), [[f, 100], [f + (n || 10), 0]]); }

// count-up text: lands at frame fEnd (house curve), starts fEnd-n
function countUp(L, fEnd, n, to, prefix, suffix) {
    L.property("Source Text").expression = SM.EXPR +
        "var t0=(" + (fEnd - n) + ")*thisComp.frameDuration, t1=(" + fEnd + ")*thisComp.frameDuration;" +
        "var v=Math.round(" + to + "*pe((time-t0)/(t1-t0)));" +
        "var s=v.toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',');'" + (prefix || "") + "'+s+'" + (suffix || "") + "';";
}
// red rounded callout box: draws on in nDraw frames from left-middle both ways, holds, fades in 8 f
function redBox(c, x, y, w, h, f0, fOut) {
    var pad = 22, L = x - pad, T = y - pad, R = x + w + pad, B = y + h + pad, M = (T + B) / 2;
    var l = path(c, "red box", [[R, M], [R, B], [L, B], [L, M], [L, T], [R, T]], true, C.red, 10, null);
    var tr = trim(l);
    SM.keys(tr.property("ADBE Vector Trim Start"), [[f0, 50], [f0 + 6, 0]]);
    SM.keys(tr.property("ADBE Vector Trim End"), [[f0, 50], [f0 + 6, 100]]);
    SM.keys(SM.op(l), [[fOut, 100], [fOut + 8, 0]]);
    return l;
}
// prompt highlighter: square yellow box behind a phrase, wiping at reading pace
function highlighter(c, x, y, w, h, f0, nWipe) {
    var l = rectLeft(c, "highlight", w + 12, h + 10, C.hl, x - 6, y + h / 2);
    l.blendingMode = BlendingMode.MULTIPLY;
    SM.keys(l.transform.scale, [[f0, [2, 100]], [f0 + Math.max(6, nWipe), [100, 100]]]);
    SM.keys(SM.op(l), [[f0, 0], [f0 + 2, 100]]);
    return l;
}
function finish(c) {
    SM.textOnTop(c);
    return SM.audit(c);
}

// ================= SCENES =================
var B = {};

B.S01_DotsThreat = function () {
    var t0 = 1.58, c = newComp("S01_DotsThreat", 10.10 - t0), f = function (t) { return fr(c, t - t0); };
    solid(c, C.bg);
    // storefront card (rises on "threat")
    var card = rect(c, "storefront", 1500, 980, 26, C.white, C.border, 3, 1920, 900);
    var bar = rect(c, "storefront bar", 1500, 130, 0, C.tile, null, 0, 1920, 900 - 490 + 65);
    var tiles = [];
    for (var r = 0; r < 2; r++) for (var k = 0; k < 3; k++) tiles.push(rect(c, "store tile", 400, 300, 16, C.tile, null, 0, 1920 - 460 + k * 460, 760 + r * 360));
    var label = txt(c, "e-commerce", 92, "Inter-Bold", C.ink, 1920, 900 - 490 + 98);
    var grp = [card, bar].concat(tiles);
    for (var i = 0; i < grp.length; i++) SM.fadeIn(grp[i], f(7.34));
    SM.fadeIn(label, f(8.04));   // awning label waits for "e-commerce"
    // three dots + shadows
    var cols = [C.charcoal, C.sage, C.amber], xs = [1560, 1920, 2280];
    for (var d = 0; d < 3; d++) {
        var sh = path(c, "shadow " + (d + 1), [[xs[d] - 80, 1795], [xs[d] + 80, 1795], [xs[d] - 120 - d * 140, 1795 - 900], [xs[d] - 330 - d * 140, 1795 - 900]], true, null, 0, [0, 0, 0]);
        sh.transform.anchorPoint.setValue([xs[d], 1795]); sh.transform.position.setValue([xs[d], 1795]);
        SM.op(sh).setValue(18);
        var fb = sh.Effects.addProperty("ADBE Box Blur2"); fb.property(1).setValue(30);
        SM.keys(sh.transform.scale, [[f(6.88), [100, 6]], [f(6.88) + 38, [100, 100]]]);
        SM.fadeOnly(sh, f(6.88));
        SM.keys(SM.op(sh), [[f(6.88), 0], [f(6.88) + 10, 18]]);
        var dot = ellipse(c, "dot " + (d + 1), 190, cols[d], null, 0, xs[d], 1700);
        SM.settleIn(dot, 4 + d * 6);
        var eyes = [];
        for (var e = 0; e < 2; e++) { var ey = ellipse(c, "eye", 22, [1, 1, 1], null, 0, xs[d] - 30 + e * 60, 1680); ey.parent = dot; eyes.push(ey); SM.fadeOnly(ey, f(5.25) + d * 3); }
    }
    SM.drift(c);
    return finish(c);
};

B.S02_DotJourney = function () {
    var t0 = 12.68, c = newComp("S02_DotJourney", 18.66 - t0), f = function (t) { return fr(c, t - t0); };
    solid(c, C.bg);
    var line = path(c, "journey path", [[520, 1080], [3320, 1080]], false, C.ink, 8, null);
    var tr = trim(line); SM.keys(tr.property("ADBE Vector Trim End"), [[4, 0], [4 + 30, 100]]);
    var st = [["Search", 900, 13.82], ["Compare", 1640, 14.70], ["Buy", 2380, 15.84], ["Delivery", 3120, 17.14]];
    for (var i = 0; i < st.length; i++) {
        var x = st[i][1], ff = f(st[i][2]);
        var ring = ellipse(c, "station " + st[i][0], 230, C.white, C.border, 5, x, 1080); ring.transform.scale.setValue([135,135]);
        // icons
        var ic;
        if (i == 0) { ic = ellipse(c, "icon", 54, null, C.ink, 8, x - 8, 1072); var h = path(c, "icon handle", [[x + 12, 1092], [x + 36, 1116]], false, C.ink, 8); h.parent = ring; }
        if (i == 1) { ic = rect(c, "icon", 18, 64, 3, C.ink, null, 0, x - 20, 1084); var b2 = rect(c, "icon bar", 18, 40, 3, C.ink, null, 0, x + 20, 1096); b2.parent = ring; }
        if (i == 2) { ic = rect(c, "icon", 66, 54, 8, null, C.ink, 8, x, 1094); var hd = path(c, "icon handle", [[x - 16, 1067], [x - 16, 1052], [x + 16, 1052], [x + 16, 1067]], false, C.ink, 8); hd.parent = ring; }
        if (i == 3) { ic = rect(c, "icon", 70, 60, 6, null, C.ink, 8, x, 1084); var lid = path(c, "icon lid", [[x - 35, 1068], [x + 35, 1068]], false, C.ink, 6); lid.parent = ring; }
        ic.parent = ring;
        for (var q = 1; q <= c.numLayers; q++) { var Lq = c.layer(q); if (Lq.parent === ring) SM.fadeOnly(Lq, ff); }
        SM.settleIn(ring, ff);
        var lb = txt(c, st[i][0], 96, "Inter-Bold", C.ink, x, 1400);
        SM.fadeIn(lb, ff);
    }
    var dot = ellipse(c, "agent dot", 90, C.amber, null, 0, 520, 1080);
    var p = dot.transform.position, ks = [[4, [520, 1080]]];
    for (var j = 0; j < st.length; j++) { var fs = f(st[j][2]); ks.push([fs - 1, ks[ks.length - 1][1]]); ks.push([fs + 11, [st[j][1], 1080 - 230]]); }
    // dedupe frames
    var clean = []; for (var k = 0; k < ks.length; k++) if (!clean.length || ks[k][0] > clean[clean.length - 1][0]) clean.push(ks[k]);
    SM.keys(p, clean);
    SM.settleIn(dot, 4);
    SM.drift(c);
    return finish(c);
};

B.S03_AgentLog = function () {
    var t0 = 18.66, c = newComp("S03_AgentLog", 36.94 - t0), f = function (t) { return fr(c, t - t0); };
    var X0 = 2600, Y0 = 300, Wd = 1120, Ht = 1520, fo = f(36.40);
    var card = rect(c, "log card", Wd, Ht, 34, C.white, C.border, 3, X0 + Wd / 2, Y0 + Ht / 2);
    var hd = txt(c, "dot · activity", 72, "Inter-Bold", C.ink, X0 + 150, Y0 + 130, ParagraphJustification.LEFT_JUSTIFY);
    var hdot = ellipse(c, "header dot", 40, C.amber, null, 0, X0 + 95, Y0 + 106);
    var all = [card, hd, hdot];
    for (var i = 0; i < all.length; i++) { SM.fadeIn(all[i], 4); fadeOut(all[i], fo, 12); }
    var rows = [["Online store", 26.42], ["Web browser", 27.50], ["Gmail", 28.01], ["Slack", 28.60], ["Communication", 31.23], ["Admin", 32.33], ["Create stores", 34.12], ["A/B tests", 35.17]];
    for (var r = 0; r < rows.length; r++) {
        var y = Y0 + 300 + r * 150, ff = f(rows[r][1]);
        var t = txt(c, rows[r][0], 64, "Inter-Medium", C.ink, X0 + 95, y + 22, ParagraphJustification.LEFT_JUSTIFY);
        SM.fadeIn(t, ff); fadeOut(t, fo, 12);
        var ck = ellipse(c, "check", 64, C.ink, null, 0, X0 + Wd - 110, y);
        var mk = path(c, "check mark", [[X0 + Wd - 128, y + 2], [X0 + Wd - 114, y + 16], [X0 + Wd - 90, y - 12]], false, [1, 1, 1], 7); mk.parent = ck;
        SM.settleIn(ck, ff + 8); fadeOut(ck, fo, 12);
        var ln = rect(c, "row rule", Wd - 190, 2, 0, C.border, null, 0, X0 + Wd / 2, y + 75);
        SM.fadeOnly(ln, ff); fadeOut(ln, fo, 12);
    }
    SM.drift(c);
    return finish(c);
};

B.S04_AgenticCommerce = function () {
    var t0 = 39.00, c = newComp("TXT_S04_AgenticCommerce", 42.98 - t0, "TXT"), f = function (t) { return fr(c, t - t0); };
    solid(c, C.bg);
    var size = 240, Y = 1160;
    var eL = txt(c, "e-", size, "Inter-Bold", C.ink, 0, Y, ParagraphJustification.LEFT_JUSTIFY);
    var cmL = txt(c, "commerce", size, "Inter-Bold", C.ink, 0, Y, ParagraphJustification.LEFT_JUSTIFY);
    var agL = txt(c, "agentic", size, "Inter-Bold", C.amber, 0, Y, ParagraphJustification.LEFT_JUSTIFY);
    var we = width(eL), wc = width(cmL), wa = width(agL), sp = size * 0.26;
    var x1 = W / 2 - (we + wc) / 2, xf = W / 2 - (wa + sp + wc) / 2;
    eL.transform.position.setValue([x1 - eL.sourceRectAtTime(0, false).left, Y]);
    var cStart = [x1 + we - cmL.sourceRectAtTime(0, false).left, Y], cEnd = [xf + wa + sp - cmL.sourceRectAtTime(0, false).left, Y];
    cmL.transform.position.setValue(cStart);
    agL.transform.position.setValue([xf - agL.sourceRectAtTime(0, false).left, Y]);
    var fe = f(39.72), fa = f(41.55);
    // word drop: from 56 px above, 6 f, locked to the word
    SM.keys(eL.transform.position, [[fe, [x1 - eL.sourceRectAtTime(0, false).left, Y - 56]], [fe + 6, [x1 - eL.sourceRectAtTime(0, false).left, Y]], [fa, [x1 - eL.sourceRectAtTime(0, false).left, Y]], [fa + 12, [x1 - eL.sourceRectAtTime(0, false).left, Y + 160]]]);
    SM.keys(SM.op(eL), [[fe, 0], [fe + 3, 100], [fa, 100], [fa + 12, 0]]);
    SM.keys(cmL.transform.position, [[fe + 6, [cStart[0], Y - 56]], [fe + 12, cStart], [fa, cStart], [fa + 12, cEnd]]);
    SM.keys(SM.op(cmL), [[fe + 6, 0], [fe + 9, 100]]);
    var ap = agL.transform.position.value;
    SM.keys(agL.transform.position, [[fa + 2, [ap[0], Y - 56]], [fa + 8, ap]]);
    SM.keys(SM.op(agL), [[fa + 2, 0], [fa + 5, 100]]);
    var ul = path(c, "underline", [[xf, Y + 70], [xf + wa + sp + wc, Y + 70]], false, C.amber, 12);
    var tr = trim(ul); SM.keys(tr.property("ADBE Vector Trim End"), [[f(42.0), 0], [f(42.0) + 18, 100]]);
    SM.drift(c);
    return finish(c);
};

B.S05_TwoSides = function () {
    var t0 = 47.38, c = newComp("S05_TwoSides", 54.46 - t0), f = function (t) { return fr(c, t - t0); };
    solid(c, C.bg);
    var pw = 1700, ph = 1460, cy = 1180;
    var L = img(c, "dot_shopping.png", 120 + pw / 2, cy, pw, ph, 28, "customer screen");
    var R = img(c, "chief_editor.png", 2020 + pw / 2, cy, pw, ph, 28, "operator screen");
    // matte slides in from its outer edge (position move, no scale-from-zero)
    var fl = f(48.11), frr = f(51.08);
    SM.keys(L.matte.transform.position, [[fl, [120 + pw / 2 - pw, cy]], [fl + 17, [120 + pw / 2, cy]]]);
    SM.keys(R.matte.transform.position, [[frr, [2020 + pw / 2 + pw, cy]], [frr + 17, [2020 + pw / 2, cy]]]);
    var bL = rect(c, "customer frame", pw, ph, 28, null, C.border, 3, 120 + pw / 2, cy); SM.fadeOnly(bL, fl + 10);
    var bR = rect(c, "operator frame", pw, ph, 28, null, C.border, 3, 2020 + pw / 2, cy); SM.fadeOnly(bR, frr + 10);
    var tagL = rect(c, "tag customer", 480, 110, 55, C.white, C.border, 3, 120 + 240, 290); var tl = txt(c, "Customer", 60, "Inter-Bold", C.ink, 120 + 240, 312); tl.parent = tagL;
    var tagR = rect(c, "tag operator", 980, 110, 55, C.white, C.border, 3, 2020 + 490, 290); var tr2 = txt(c, "Brand owner & operator", 60, "Inter-Bold", C.ink, 2020 + 490, 312); tr2.parent = tagR;
    SM.fadeIn(tagL, fl + 6); SM.fadeOnly(tl, fl + 6); SM.fadeIn(tagR, frr + 6); SM.fadeOnly(tr2, frr + 6);
    var div = path(c, "divider", [[1920, 260], [1920, 1920]], false, C.ink, 5);
    var tr = trim(div); SM.keys(tr.property("ADBE Vector Trim End"), [[f(50.64), 0], [f(50.64) + 18, 100]]);
    SM.drift(c);
    return finish(c);
};

B.S06_RidgeToChief = function () {
    var t0 = 56.35, c = newComp("S06_RidgeToChief", 63.56 - t0), f = function (t) { return fr(c, t - t0); };
    solid(c, C.bg);
    var cw = 1520, ch = 1010, cy = 1060;
    var fR = f(56.55), fC = f(58.46);
    var rFrame = rect(c, "ridge card", cw + 16, ch + 16, 30, C.white, C.border, 3, 1010, cy);
    var r = img(c, "ridge_home.png", 1010, cy, cw, ch, 24, "ridge home");
    var cFrame = rect(c, "chief card", cw + 16, ch + 16, 30, C.white, C.border, 3, 2830, cy);
    var k = img(c, "chief_launch.png", 2830, cy, cw, ch, 24, "chief clone");
    SM.fadeIn(rFrame, fR); SM.fadeIn(r.layer, fR); SM.fadeIn(r.matte, fR);
    SM.fadeIn(cFrame, fC); SM.fadeIn(k.layer, fC); SM.fadeIn(k.matte, fC);
    var p1 = rect(c, "pill ridge", 360, 112, 56, C.sage, null, 0, 1010, 430); var t1 = txt(c, "Ridge", 64, "Inter-Bold", C.ink, 1010, 453); t1.parent = p1;
    var p2 = rect(c, "pill chief", 700, 112, 56, C.sage, null, 0, 2830, 430); var t2 = txt(c, "Chief: our clone", 64, "Inter-Bold", C.ink, 2830, 453); t2.parent = p2;
    SM.fadeIn(p1, f(56.92)); SM.fadeOnly(t1, f(56.92)); SM.fadeIn(p2, fC + 6); SM.fadeOnly(t2, fC + 6);
    var beam = path(c, "copy beam", [[1790, cy], [2050, cy]], false, C.ink, 8);
    var dash = beam.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Dashes");
    try { dash.addProperty("ADBE Vector Stroke Dash 1").setValue(26); dash.addProperty("ADBE Vector Stroke Gap 1").setValue(22); } catch (e) {}
    var tr = trim(beam); SM.keys(tr.property("ADBE Vector Trim End"), [[fC, 0], [fC + 14, 100]]);
    var rev = txt(c, "Hundreds of millions / year", 104, "Inter-Bold", C.amber, 1010, 1760);
    var gr = rev.Effects.addProperty("ADBE Ramp"); gr.property("ADBE Ramp-0001").setValue([1010, 1660]); gr.property("ADBE Ramp-0002").setValue(C.amber.concat([1]));
    gr.property("ADBE Ramp-0003").setValue([1010, 1790]); gr.property("ADBE Ramp-0004").setValue(C.amberDk.concat([1]));
    SM.fadeIn(rev, f(60.58));
    SM.drift(c);
    return finish(c);
};

B.S07_LaterABTease = function () {
    var t0 = 63.56, c = newComp("S07_LaterABTease", 69.06 - t0), f = function (t) { return fr(c, t - t0); };
    var bg = solid(c, C.mint2, "BG mint");
    var gl = bg.Effects.addProperty("ADBE Ramp"); gl.property("ADBE Ramp-0005").setValue(2);
    gl.property("ADBE Ramp-0001").setValue([1920, 1080]); gl.property("ADBE Ramp-0002").setValue(C.mint2.concat([1]));
    gl.property("ADBE Ramp-0003").setValue([3840, 2160]); gl.property("ADBE Ramp-0004").setValue(C.mint.concat([1]));
    var rim = rect(c, "card rim", 3356, 1896, 30, C.white, null, 0, 1920, 1080);
    var ds = rim.Effects.addProperty("ADBE Drop Shadow"); ds.property("ADBE Drop Shadow-0002").setValue(115); ds.property("ADBE Drop Shadow-0004").setValue(26); ds.property("ADBE Drop Shadow-0005").setValue(70);
    var im = img(c, "ab_drafts.png", 1920, 1080, 3340, 1880, 24, "ab drafts");
    var mo = im.layer.Effects.addProperty("ADBE Mosaic");
    SM.keys(mo.property("ADBE Mosaic-0001"), [[f(65.80), 40], [f(65.80) + 18, 90]]);
    SM.keys(mo.property("ADBE Mosaic-0002"), [[f(65.80), 22], [f(65.80) + 18, 50]]);
    SM.fadeIn(rim, 4); SM.fadeIn(im.layer, 4); SM.fadeIn(im.matte, 4);
    var pill = rect(c, "pill later", 1882, 294, 26, C.sage, null, 0, 1920, 1827);
    var pt = txt(c, "LATER IN THE VIDEO", 128, "Inter-Bold", C.ink, 1920, 1874, ParagraphJustification.CENTER_JUSTIFY, -20); pt.parent = pill;
    SM.fadeIn(pill, f(64.92)); SM.fadeOnly(pt, f(64.92));
    SM.drift(c);
    return finish(c);
};

B.S08_Credential = function () {
    var t0 = 69.06, c = newComp("S08_Credential", 73.44 - t0), f = function (t) { return fr(c, t - t0); };
    var X = 2700, fo = f(73.0);
    var nm = txt(c, "Isa", 150, "Inter-Bold", C.ink, X + 40, 1100, ParagraphJustification.LEFT_JUSTIFY);
    var w = width(nm) + 80;
    var box = rectLeft(c, "name box", w, 180, C.yellow, X, 1048);
    box.moveAfter(nm);
    SM.keys(box.transform.scale, [[2, [2, 100]], [2 + 6, [100, 100]]]);
    SM.fadeOnly(nm, 2);
    var num = txt(c, "$0/mo", 130, "Inter-Bold", C.amber, X, 1400, ParagraphJustification.LEFT_JUSTIFY);
    countUp(num, f(71.12), 42, 200000, "$", "/mo");
    SM.fadeIn(num, f(71.12) - 42);
    var cap = txt(c, "scaled a DTC brand", 72, "Inter-Medium", C.ink, X + 6, 1530, ParagraphJustification.LEFT_JUSTIFY);
    SM.fadeIn(cap, f(69.88));
    var all = [nm, box, num, cap]; for (var i = 0; i < all.length; i++) fadeOut(all[i], fo, 10);
    return finish(c);
};

B.S09_StoresGrid = function () {
    var t0 = 73.44, c = newComp("S09_StoresGrid", 84.10 - t0), f = function (t) { return fr(c, t - t0); };
    solid(c, C.bg);
    var g = c.layers.addShape(); g.name = "store tiles";
    var grp = g.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"), v = grp.property("ADBE Vectors Group");
    var rc = v.addProperty("ADBE Vector Shape - Rect"); rc.property("ADBE Vector Rect Size").setValue([92, 92]); rc.property("ADBE Vector Rect Roundness").setValue(16);
    var st = v.addProperty("ADBE Vector Graphic - Stroke"); st.property("ADBE Vector Stroke Color").setValue(C.border); st.property("ADBE Vector Stroke Width").setValue(2);
    v.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(C.white);
    var r1 = g.property("ADBE Root Vectors Group").addProperty("ADBE Vector Filter - Repeater"); r1.property("ADBE Vector Repeater Copies").setValue(30);
    r1.property("ADBE Vector Repeater Transform").property("ADBE Vector Repeater Position").setValue([128, 0]);
    var r2 = g.property("ADBE Root Vectors Group").addProperty("ADBE Vector Filter - Repeater"); r2.property("ADBE Vector Repeater Copies").setValue(17);
    r2.property("ADBE Vector Repeater Transform").property("ADBE Vector Repeater Position").setValue([0, 128]);
    g.transform.anchorPoint.setValue([0, 0]); g.transform.position.setValue([64 + 46, 56 + 46]);
    var mk = g.Masks.addProperty("ADBE Mask Atom"); var ms = new Shape();
    var R0 = 60, cx = 1920 - 110, cy = 1080 - 102; ms.vertices = [[cx, cy - R0], [cx + R0, cy], [cx, cy + R0], [cx - R0, cy]];
    ms.inTangents = [[-R0 * 0.55, 0], [0, -R0 * 0.55], [R0 * 0.55, 0], [0, R0 * 0.55]]; ms.outTangents = [[R0 * 0.55, 0], [0, R0 * 0.55], [-R0 * 0.55, 0], [0, -R0 * 0.55]]; ms.closed = true;
    mk.property("ADBE Mask Shape").setValue(ms); mk.property("ADBE Mask Feather").setValue([160, 160]);
    SM.keys(mk.property("ADBE Mask Offset"), [[4, 0], [4 + 72, 2500]]);
    var card = rect(c, "number card", 1900, 820, 40, C.white, C.border, 3, 1920, 1000);
    SM.fadeIn(card, 4);
    var num = txt(c, "0", 330, "Inter-Bold", C.amber, 1920, 1080);
    var gr = num.Effects.addProperty("ADBE Ramp"); gr.property("ADBE Ramp-0001").setValue([1920, 830]); gr.property("ADBE Ramp-0002").setValue(C.amber.concat([1]));
    gr.property("ADBE Ramp-0003").setValue([1920, 1090]); gr.property("ADBE Ramp-0004").setValue(C.amberDk.concat([1]));
    countUp(num, f(77.08), 44, 60000, "", "");
    SM.fadeIn(num, f(77.08) - 44);
    var cap = txt(c, "stores on Amboras", 100, "Inter-Medium", C.ink, 1920, 1270);
    SM.fadeIn(cap, f(78.20));
    var pill = rect(c, "pill fastest", 1700, 150, 75, C.ink, null, 0, 1920, 1620);
    var pt = txt(c, "Fastest-growing AI-native platform", 80, "Inter-Bold", [1, 1, 1], 1920, 1648); pt.parent = pill;
    SM.fadeIn(pill, f(80.53)); SM.fadeOnly(pt, f(80.53));
    SM.drift(c);
    return finish(c);
};

B.CARD_MissingMetaAds = function () {
    var c = newComp("CARD_MissingMetaAds", 72 / FPS, "CARDS");
    solid(c, C.bg);
    var a = txt(c, "MISSING: Chief Meta ad research", 150, "Inter-Bold", C.ink, 1920, 1040);
    var b = txt(c, "placeholder – no footage supplied", 70, "Inter-Medium", C.grey, 1920, 1200);
    SM.fadeOnly(a, 0); SM.fadeOnly(b, 0);
    return finish(c);
};

B.S11_AgenticStatement = function () {
    var t0 = 989.92, c = newComp("S11_AgenticStatement", 1000.88 - t0), f = function (t) { return fr(c, t - t0); };
    solid(c, C.bg);
    function line(plain, hi, y, fIn, fHi) {
        var a = txt(c, plain, 124, "Inter-Bold", C.ink, 0, y, ParagraphJustification.LEFT_JUSTIFY);
        var b = txt(c, hi, 124, "Inter-Bold", C.ink, 0, y, ParagraphJustification.LEFT_JUSTIFY);
        var wa = width(a), wb = width(b), sp = 124 * 0.26, x0 = W / 2 - (wa + sp + wb) / 2;
        a.transform.position.setValue([x0 - a.sourceRectAtTime(0, false).left, y]);
        var bx = x0 + wa + sp;
        b.transform.position.setValue([bx - b.sourceRectAtTime(0, false).left, y]);
        var box = rectLeft(c, "orange box", wb + 40, 150, C.orange, bx - 20, y - 44);
        box.moveAfter(b);
        SM.fadeIn(a, fIn); SM.fadeIn(b, fIn);
        SM.keys(box.transform.scale, [[fHi, [2, 100]], [fHi + 8, [100, 100]]]);
        SM.keys(SM.op(box), [[fHi, 0], [fHi + 2, 100]]);
    }
    line("The customer can delegate", "the comparison", 860, f(990.10), f(990.70));
    line("The brand owner can use AI to", "research the market", 1320, f(992.42), f(993.84));
    SM.drift(c);
    return finish(c);
};

B.S12_YourJobLoop = function () {
    var t0 = 1009.38, c = newComp("S12_YourJobLoop", 1014.68 - t0), f = function (t) { return fr(c, t - t0); };
    var CX = 3330, CY = 1060, R = 330, fo = f(1014.30);
    var back = ellipse(c, "ring backing", 2 * R + 330, [1, 1, 1], null, 0, CX, CY); SM.op(back).setValue(88);
    SM.keys(SM.op(back), [[f(1009.56), 0], [f(1009.56) + 10, 88], [fo, 88], [fo + 10, 0]]);
    var ring = ellipse(c, "ring", 2 * R, null, C.ink, 7, CX, CY);
    var tr = trim(ring); SM.keys(tr.property("ADBE Vector Trim End"), [[f(1009.56), 0], [f(1009.56) + 24, 100]]);
    fadeOut(ring, fo, 10);
    var nodes = [["Inform", -90, 1010.06], ["Steer", 30, 1011.64], ["Review", 150, 1013.44]];
    var piv = c.layers.addNull(); piv.name = "orbit pivot"; piv.transform.position.setValue([CX, CY]);
    for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i][1] * Math.PI / 180, x = CX + R * Math.cos(a), y = CY + R * Math.sin(a), ff = f(nodes[i][2]);
        var n = ellipse(c, "node " + nodes[i][0], 80, C.white, C.ink, 7, x, y); SM.settleIn(n, ff); fadeOut(n, fo, 10);
        var ly = (i == 0) ? y - 90 : y + 120;
        var t = txt(c, nodes[i][0], 70, "Inter-Bold", C.ink, x, ly); SM.fadeIn(t, ff); fadeOut(t, fo, 10);
    }
    var dot = ellipse(c, "orbit dot", 54, C.amber, null, 0, CX + R, CY); dot.parent = piv;
    SM.keys(piv.transform.rotation, [[f(1010.06), -90], [f(1011.64), -90], [f(1011.64) + 14, 30], [f(1013.44), 30], [f(1013.44) + 14, 150]]);
    SM.settleIn(dot, f(1010.06)); fadeOut(dot, fo, 10);
    piv.motionBlur = true;
    return finish(c);
};

B.S13_TwoPromptRecap = function () {
    var t0 = 1014.68, c = newComp("S13_TwoPromptRecap", 1026.64 - t0), f = function (t) { return fr(c, t - t0); };
    solid(c, C.bg);
    var two = txt(c, "2", 760, "Inter-Bold", C.amber, 1040, 1260);
    var gr = two.Effects.addProperty("ADBE Ramp"); gr.property("ADBE Ramp-0001").setValue([1040, 720]); gr.property("ADBE Ramp-0002").setValue(C.amber.concat([1]));
    gr.property("ADBE Ramp-0003").setValue([1040, 1270]); gr.property("ADBE Ramp-0004").setValue(C.amberDk.concat([1]));
    var pr = txt(c, "prompts", 150, "Inter-Medium", C.ink, 1040, 1500);
    SM.fadeIn(two, f(1021.18) - 2); SM.fadeIn(pr, f(1021.44));
    var th = [["chief_grid.png", 450, f(1014.90)], ["checkout_onepage.png", 1060, f(1023.20)], ["ab_drafts.png", 1670, f(1023.20) + 6]];
    for (var i = 0; i < th.length; i++) {
        var fr0 = rect(c, "thumb frame " + i, 1006, 574, 22, C.white, C.border, 3, 2700, th[i][1]);
        var m = img(c, th[i][0], 2700, th[i][1], 990, 558, 18, "thumb " + i);
        SM.fadeIn(fr0, th[i][2]); SM.fadeIn(m.layer, th[i][2]); SM.fadeIn(m.matte, th[i][2]);
    }
    var ready = txt(c, "Ready to launch: not launched yet", 64, "Inter-Medium", C.grey, 2700, 2080);
    SM.fadeIn(ready, f(1025.44));
    SM.drift(c);
    return finish(c);
};

// ---------- callouts (transparent overlays, timeline-locked) ----------
function fxComp(name, tStart, tEnd) { var c = newComp(name, tEnd - tStart, "FX"); return c; }
B.FX = function (spec) {
    // spec: {name, t0, t1, items:[{type:'box'|'hl', x,y,w,h, t, tEndWipe}]}
    var c = fxComp(spec.name, spec.t0, spec.t1), f = function (t) { return fr(c, t - spec.t0); };
    for (var i = 0; i < spec.items.length; i++) {
        var it = spec.items[i];
        if (it.type == "box") redBox(c, it.x, it.y, it.w, it.h, f(it.t), fr(c, spec.t1 - spec.t0) - 9);
        else highlighter(c, it.x, it.y, it.w, it.h, f(it.t), Math.round((it.tw || 1.0) * c.frameRate));
    }
    return finish(c);
};
