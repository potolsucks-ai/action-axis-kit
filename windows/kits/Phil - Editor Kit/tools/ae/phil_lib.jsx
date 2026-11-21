// Phil-style graphics library for After Effects (ExtendScript, ES3). 3840x2160 @ 29.97.
// Palette and fonts are ONLY the brand board: Ink, Plat Paper, Survey Orange, Graphite, Puget Fog; Archivo Narrow Bold + IBM Plex Mono.
var W = 3840, H = 2160, FPS = 30000 / 1001, F = 1 / FPS;
var C = { ink: "121416", paper: "EEEAE0", orange: "E4572E", graphite: "55595D", fog: "BFC4C6" };
var FONT_D = "ArchivoNarrow-Bold", FONT_M = "IBMPlexMono-Regular";
var PIP = { cx: 3104, cy: 1676, w: 1152, h: 648, r: 32 };
var LOG = [];

function rgb(hex) { return [parseInt(hex.substr(0, 2), 16) / 255, parseInt(hex.substr(2, 2), 16) / 255, parseInt(hex.substr(4, 2), 16) / 255]; }
function darker(hex, f) { var c = rgb(hex); return [c[0] * f, c[1] * f, c[2] * f]; }
function bgHex(bg) { return bg == "ink" ? C.ink : (bg == "fog" ? C.fog : C.paper); }
function fgHex(bg) { return bg == "ink" ? C.paper : C.ink; }
function subHex(bg) { return bg == "ink" ? C.fog : C.graphite; }
function tp(l) { return l.property("ADBE Transform Group"); }
function P(l, n) { return tp(l).property(n); }

// ---------- keyframing ----------
function easeArr(prop, inf) {
    var n = 1;
    if (!prop.isSpatial) { var v = prop.value; n = (v instanceof Array) ? v.length : 1; }
    var a = []; for (var i = 0; i < n; i++) a.push(new KeyframeEase(0, inf)); return a;
}
// mode: "out" (entrance: fast start, soft land), "in" (exit: slow start, fast end), "lin", "hold"
function K(prop, t0, v0, t1, v1, mode) {
    prop.setValueAtTime(Math.max(0, t0), v0); prop.setValueAtTime(Math.max(0, t1), v1);
    var i0 = prop.nearestKeyIndex(Math.max(0, t0)), i1 = prop.nearestKeyIndex(Math.max(0, t1));
    if (mode == "lin") {
        prop.setInterpolationTypeAtKey(i0, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR);
        prop.setInterpolationTypeAtKey(i1, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR);
    } else {
        prop.setInterpolationTypeAtKey(i0, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
        prop.setInterpolationTypeAtKey(i1, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
        var outInf = mode == "out" ? 15 : 85, inInf = mode == "out" ? 85 : 15;
        prop.setTemporalEaseAtKey(i0, easeArr(prop, 33.3), easeArr(prop, outInf));
        prop.setTemporalEaseAtKey(i1, easeArr(prop, inInf), easeArr(prop, 33.3));
    }
}
function holdAt(prop, t, v) { prop.setValueAtTime(Math.max(0, t), v); var i = prop.nearestKeyIndex(Math.max(0, t)); prop.setInterpolationTypeAtKey(i, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); }
// word reveal: hidden -> ghost 25% 2 f before -> 100% over 3 f from the spoken frame
function reveal(l, t) {
    var o = P(l, "ADBE Opacity");
    holdAt(o, 0, 0); holdAt(o, Math.max(F, t - 2 * F), 25); K(o, t, 25, t + 3 * F, 100, "out");
}
function popIn(l, t, n) { // scale 90->100 + fade, n frames, no overshoot
    n = n || 4; var s = P(l, "ADBE Scale"), o = P(l, "ADBE Opacity");
    if (t > 0) holdAt(o, 0, 0);
    K(s, t, [90, 90, 100], t + n * F, [100, 100, 100], "out"); K(o, t, 0, t + n * F, 100, "out");
}
function fadeOut(l, t, n) { var o = P(l, "ADBE Opacity"); K(o, t, o.valueAtTime(t, false), t + n * F, 0, "in"); }

// ---------- builders ----------
var FOLDER = null;
function folder() {
    if (FOLDER) return FOLDER;
    for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FolderItem && it.name == "Phil Graphics") FOLDER = it; }
    if (!FOLDER) FOLDER = app.project.items.addFolder("Phil Graphics");
    return FOLDER;
}
function mkComp(name, dur) {
    var c = null;
    for (var i = app.project.numItems; i >= 1; i--) { var it = app.project.item(i); if (it instanceof CompItem && it.name == name) c = it; }
    if (c) { while (c.numLayers > 0) c.layer(1).remove(); c.duration = Math.max(dur, 2 * F); }
    else c = app.project.items.addComp(name, W, H, 1, Math.max(dur, 2 * F), FPS);
    c.parentFolder = folder(); c.motionBlur = true; c.shutterAngle = 180; c.bgColor = rgb(C.ink);
    try { c.motionBlurSamplesPerFrame = 64; c.motionBlurAdaptiveSampleLimit = 256; } catch (e) { }
    return c;
}
function shape(c, name) { var l = c.layers.addShape(); l.name = name; return l; }
function grp(l, name) { var g = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"); g.name = name; return g.property("ADBE Vectors Group"); }
function rectPath(g, w, h, r) { var p = g.addProperty("ADBE Vector Shape - Rect"); p.property("ADBE Vector Rect Size").setValue([w, h]); p.property("ADBE Vector Rect Roundness").setValue(r || 0); return p; }
function ellipsePath(g, d) { var p = g.addProperty("ADBE Vector Shape - Ellipse"); p.property("ADBE Vector Ellipse Size").setValue([d, d]); return p; }
function fill(g, hex, op) { var f = g.addProperty("ADBE Vector Graphic - Fill"); f.property("ADBE Vector Fill Color").setValue(rgb(hex)); if (op != null) f.property("ADBE Vector Fill Opacity").setValue(op); return f; }
function stroke(g, hex, w, op) {
    var s = g.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Color").setValue(rgb(hex));
    s.property("ADBE Vector Stroke Width").setValue(w); s.property("ADBE Vector Stroke Line Cap").setValue(1); s.property("ADBE Vector Stroke Line Join").setValue(1);
    if (op != null) s.property("ADBE Vector Stroke Opacity").setValue(op); return s;
}
function pathOf(g, pts, closed, smooth) {
    var p = g.addProperty("ADBE Vector Shape - Group"); var sh = new Shape();
    sh.vertices = pts; sh.closed = !!closed;
    if (smooth) { // Catmull-Rom tangents
        var n = pts.length, ins = [], outs = [];
        for (var i = 0; i < n; i++) {
            var a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
            if (!closed && i == 0) a = pts[0]; if (!closed && i == n - 1) b = pts[n - 1];
            var tx = (b[0] - a[0]) / 6, ty = (b[1] - a[1]) / 6; ins.push([-tx, -ty]); outs.push([tx, ty]);
        }
        sh.inTangents = ins; sh.outTangents = outs;
    }
    p.property("ADBE Vector Shape").setValue(sh); return p;
}
function trim(g) { return g.addProperty("ADBE Vector Filter - Trim"); }
// re-fetch helpers (adding a property invalidates earlier references to its siblings)
function VG(l, gname) { return l.property("ADBE Root Vectors Group").property(gname).property("ADBE Vectors Group"); }
function RECT(l, gname) { return VG(l, gname).property("ADBE Vector Shape - Rect"); }
function STROKE(l, gname) { return VG(l, gname).property("ADBE Vector Graphic - Stroke"); }
function TRIM(l, gname) { return VG(l, gname).property("ADBE Vector Filter - Trim"); }
function dashes(l, gname, d, gap, roundCap) {
    STROKE(l, gname).property("ADBE Vector Stroke Dashes").addProperty("ADBE Vector Stroke Dash 1").setValue(d);
    STROKE(l, gname).property("ADBE Vector Stroke Dashes").addProperty("ADBE Vector Stroke Gap 1").setValue(gap);
    if (roundCap) STROKE(l, gname).property("ADBE Vector Stroke Line Cap").setValue(2);
}

function solidBG(c, bg, dur) {
    var hex = bgHex(bg); var l = c.layers.addSolid(rgb(hex), "BG " + bg, W, H, 1, c.duration);
    var fx = l.property("ADBE Effect Parade").addProperty("ADBE Ramp");      // soft radial vignette
    fx.property(1).setValue([W / 2, H / 2]); fx.property(2).setValue(rgb(hex));
    fx.property(3).setValue([0, 0]); fx.property(4).setValue(darker(hex, bg == "ink" ? 0.8 : 0.9)); fx.property(5).setValue(2);
    if (bg == "ink") gridOverlay(c);
    return l;
}
function gridOverlay(c) { // faint ~80 px square grid on ink
    var l = shape(c, "Grid"); var g = grp(l, "cell"); rectPath(g, 80, 80, 0); stroke(g, C.paper, 2, 4);
    var r1 = g.addProperty("ADBE Vector Filter - Repeater"); r1.property("ADBE Vector Repeater Copies").setValue(50);
    r1.property("ADBE Vector Repeater Transform").property("ADBE Vector Repeater Position").setValue([80, 0]);
    var r2 = g.addProperty("ADBE Vector Filter - Repeater"); r2.property("ADBE Vector Repeater Copies").setValue(29);
    r2.property("ADBE Vector Repeater Transform").property("ADBE Vector Repeater Position").setValue([0, 80]);
    P(l, "ADBE Position").setValue([0, 0]); return l;
}
function txt(c, s, font, size, hex, x, y, opt) {
    opt = opt || {};
    if (opt.caps) s = s.toUpperCase();
    var l = c.layers.addText(s); var p = l.property("ADBE Text Properties").property("ADBE Text Document"); var d = p.value;
    d.resetCharStyle(); d.resetParagraphStyle(); d.fontSize = size; d.applyFill = true; d.fillColor = rgb(hex); d.applyStroke = false;
    d.font = font; d.tracking = opt.track != null ? opt.track : (font == FONT_D ? -15 : 0);
    d.justification = opt.center ? ParagraphJustification.CENTER_JUSTIFY : ParagraphJustification.LEFT_JUSTIFY;
    p.setValue(d); P(l, "ADBE Position").setValue([x, y]); if (opt.name) l.name = opt.name;
    return l;
}
// words laid out by expression from the previous word's measured width (self-corrects when the real font is installed)
function wordLine(c, words, x, y, font, size, hex, times, id) {
    var ls = [];
    for (var k = 0; k < words.length; k++) {
        var l = txt(c, words[k], font, size, hex, x, y, { name: id + "_" + k });
        if (k > 0) P(l, "ADBE Position").expression = 'var p=thisComp.layer("' + id + '_' + (k - 1) + '");var r=p.sourceRectAtTime(time,false);[p.transform.position[0]+r.left+r.width+' + Math.round(size * 0.24) + ', value[1]]';
        if (times) reveal(l, times[k]);
        ls.push(l);
    }
    return ls;
}
function phrase(c, s, x, y, font, size, hex, t, id, stagger) { // reveal word by word from t
    var ws = s.split(" "), ts = []; for (var k = 0; k < ws.length; k++) ts.push(t + k * (stagger || 3) * F);
    return wordLine(c, ws, x, y, font, size, hex, ts, id);
}
// orange bar under the lower half of a word layer, drawn L->R
function hiBar(c, wl, t, size) {
    var bh = size < 150 ? 0.5 : 0.42;   // thicker under small text so it never reads as a strikethrough
    var l = shape(c, "bar_" + wl.name); var g = grp(l, "bar"); rectPath(g, 100, size * bh, size * bh / 2); fill(g, C.orange); var r = RECT(l, "bar");
    r.property("ADBE Vector Rect Size").expression = 'var r=thisComp.layer("' + wl.name + '").sourceRectAtTime(time,false);[r.width+' + Math.round(size * 0.3) + ',' + Math.round(size * bh) + ']';
    r.property("ADBE Vector Rect Position").expression = 's=thisProperty.propertyGroup(1).size;[s[0]/2,0]';
    P(l, "ADBE Position").expression = 'var L=thisComp.layer("' + wl.name + '");var r=L.sourceRectAtTime(time,false);[L.transform.position[0]+r.left-' + Math.round(size * 0.15) + ',L.transform.position[1]+r.top+r.height*' + (size < 150 ? 0.8 : 0.72) + ']';
    P(l, "ADBE Opacity").expression = 'thisComp.layer("' + wl.name + '").transform.opacity>=99?100:0';
    K(P(l, "ADBE Scale"), t + 2 * F, [0, 100, 100], t + 8 * F, [100, 100, 100], "out");
    l.moveAfter(wl); return l;
}
// rounded pill behind a text layer (grows from the left)
function pillBehind(c, wl, hex, t, size, padX, padY) {
    var l = shape(c, "pill_" + wl.name); var g = grp(l, "pill"); rectPath(g, 100, 100, 999); fill(g, hex); var r = RECT(l, "pill");
    r.property("ADBE Vector Rect Size").expression = 'var r=thisComp.layer("' + wl.name + '").sourceRectAtTime(time,false);[r.width+' + (2 * padX) + ',r.height+' + (2 * padY) + ']';
    r.property("ADBE Vector Rect Position").expression = 's=thisProperty.propertyGroup(1).size;[s[0]/2,s[1]/2]';
    P(l, "ADBE Position").expression = 'var L=thisComp.layer("' + wl.name + '");var r=L.sourceRectAtTime(time,false);[L.transform.position[0]+r.left-' + padX + ',L.transform.position[1]+r.top-' + padY + ']';
    if (t != null) { holdAt(P(l, "ADBE Opacity"), 0, 0); holdAt(P(l, "ADBE Opacity"), Math.max(F, t), 100); K(P(l, "ADBE Scale"), t, [0, 100, 100], t + 6 * F, [100, 100, 100], "out"); }
    l.moveAfter(wl); return l;
}
function sectionTag(c, label, bg, t) {
    var d = shape(c, "tag dot"); var g = grp(d, "dot"); ellipsePath(g, 30); fill(g, C.orange); P(d, "ADBE Position").setValue([150, 202]);
    var l = txt(c, label, FONT_M, 60, subHex(bg), 186, 223, { track: 150, caps: true, name: "section tag" });
    var o1 = P(d, "ADBE Opacity"), o2 = P(l, "ADBE Opacity"); K(o1, t, 0, t + 4 * F, 100, "out"); K(o2, t, 0, t + 4 * F, 100, "out");
}
// ---------- monoline icons (unit box 0..1, drawn with Trim Paths) ----------
function circ(cx, cy, r, n) { var a = []; n = n || 24; for (var i = 0; i < n; i++) { var t = i / n * 2 * Math.PI; a.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } return a; }
var ICONS = {
    house: [[[.1, .5], [.5, .12], [.9, .5]], [[.2, .42], [.2, .9], [.8, .9], [.8, .42]], [[.42, .9], [.42, .66], [.58, .66], [.58, .9]]],
    building: [[[.28, .1], [.72, .1], [.72, .92], [.28, .92], [.28, .1]], [[.4, .26], [.6, .26]], [[.4, .43], [.6, .43]], [[.4, .6], [.6, .6]], [[.1, .92], [.9, .92]]],
    gate: [[[.12, .26], [.5, .1], [.88, .26]], [[.15, .25], [.15, .9]], [[.33, .18], [.33, .9]], [[.5, .12], [.5, .9]], [[.67, .18], [.67, .9]], [[.85, .25], [.85, .9]]],
    mountain: [[[.05, .85], [.38, .3], [.55, .55], [.68, .4], [.95, .85], [.05, .85]], [[.29, .45], [.38, .52], [.46, .45]]],
    waves: [[[.08, .38], [.22, .3], [.36, .38], [.5, .46], [.64, .38], [.78, .3], [.92, .38]], [[.08, .58], [.22, .5], [.36, .58], [.5, .66], [.64, .58], [.78, .5], [.92, .58]], [[.08, .78], [.22, .7], [.36, .78], [.5, .86], [.64, .78], [.78, .7], [.92, .78]]],
    bridge: [[[.05, .6], [.95, .6]], [[.15, .6], [.3, .36], [.5, .29], [.7, .36], [.85, .6]], [[.3, .36], [.3, .86]], [[.7, .36], [.7, .86]], [[.05, .86], [.95, .86]]],
    cap: [[[.1, .4], [.5, .22], [.9, .4], [.5, .58], [.1, .4]], [[.28, .48], [.28, .68], [.5, .78], [.72, .68], [.72, .48]], [[.9, .4], [.9, .66]]],
    dollar: [[[.15, .5], [.45, .2], [.88, .2], [.88, .62], [.58, .92], [.15, .5]], circ(.7, .38, .06, 12).concat([[.76, .38]])],
    coffee: [[[.2, .35], [.25, .85], [.65, .85], [.7, .35], [.2, .35]], [[.7, .45], [.85, .45], [.85, .65], [.68, .72]], [[.38, .26], [.42, .14]], [[.52, .26], [.56, .14]]],
    sun: [circ(.5, .5, .18).concat([[.68, .5]]), [[.5, .08], [.5, .2]], [[.5, .8], [.5, .92]], [[.08, .5], [.2, .5]], [[.8, .5], [.92, .5]], [[.2, .2], [.29, .29]], [[.71, .71], [.8, .8]], [[.8, .2], [.71, .29]], [[.29, .71], [.2, .8]]],
    tree: [circ(.5, .38, .28).concat([[.78, .38]]), [[.5, .66], [.5, .92]]],
    person: [circ(.5, .26, .13).concat([[.63, .26]]), [[.24, .9], [.24, .64], [.5, .47], [.76, .64], [.76, .9]]],
    people: [circ(.35, .3, .11).concat([[.46, .3]]), [[.14, .88], [.14, .64], [.35, .5], [.56, .64], [.56, .88]], circ(.68, .36, .1).concat([[.78, .36]]), [[.62, .88], [.62, .66], [.68, .56], [.88, .66], [.88, .88]]],
    bike: [circ(.25, .66, .17).concat([[.42, .66]]), circ(.75, .66, .17).concat([[.92, .66]]), [[.25, .66], [.45, .4], [.62, .66], [.25, .66]], [[.45, .4], [.7, .4], [.75, .66]], [[.4, .32], [.5, .32]]],
    car: [[[.08, .66], [.08, .5], [.25, .47], [.36, .32], [.67, .32], [.8, .47], [.92, .5], [.92, .66], [.08, .66]], circ(.27, .68, .08, 12).concat([[.35, .68]]), circ(.73, .68, .08, 12).concat([[.81, .68]])],
    tennis: [circ(.4, .36, .25).concat([[.65, .36]]), [[.57, .55], [.85, .9]], circ(.8, .22, .07, 12).concat([[.87, .22]])],
    check: [[[.15, .52], [.4, .76], [.88, .22]]]
};
function icon(c, name, cx, cy, size, hex, t, nFrames) {
    var l = shape(c, "icon " + name); var g = grp(l, "strokes"); var lines = ICONS[name] || ICONS.house;
    for (var i = 0; i < lines.length; i++) {
        var pts = []; for (var j = 0; j < lines[i].length; j++) pts.push([(lines[i][j][0] - .5) * size, (lines[i][j][1] - .5) * size]);
        var closed = (lines[i].length > 3 && lines[i][0][0] == lines[i][lines[i].length - 1][0] && lines[i][0][1] == lines[i][lines[i].length - 1][1]);
        pathOf(g, pts, false, false);
    }
    stroke(g, hex, Math.max(6, size * 0.022)); var tr = trim(g);
    P(l, "ADBE Position").setValue([cx, cy]);
    K(tr.property("ADBE Vector Trim End"), t, 0, t + (nFrames || 10) * F, 100, "out");
    return l;
}
// ---------- PiP cut-out (hook cards): rounded hole + soft shadow; Premiere shows the PiP track through it ----------
function pipHole(c, shrinkT) {
    var sh = shape(c, "PiP shadow"); var g = grp(sh, "r"); rectPath(g, PIP.w, PIP.h, PIP.r); fill(g, C.ink); var rp = RECT(sh, "r");
    var ds = sh.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
    ds.property(2).setValue(40 * 2.55); ds.property(3).setValue(180); ds.property(4).setValue(18); ds.property(5).setValue(90); ds.property(6).setValue(1);
    var ho = shape(c, "PiP hole"); var g2 = grp(ho, "r"); rectPath(g2, PIP.w, PIP.h, PIP.r); fill(g2, C.paper); var rp2 = RECT(ho, "r");
    ho.blendingMode = BlendingMode.SILHOUETE_ALPHA;
    var layers = [[sh, rp], [ho, rp2]];
    for (var i = 0; i < 2; i++) {
        var L = layers[i][0], R = layers[i][1];
        if (shrinkT != null) { // matches Premiere: linear 100% -> 30% and centre -> PiP centre over 10 frames
            K(R.property("ADBE Vector Rect Size"), shrinkT, [W, H], shrinkT + 10 * F, [PIP.w, PIP.h], "lin");
            K(R.property("ADBE Vector Rect Roundness"), shrinkT, 0, shrinkT + 10 * F, PIP.r, "lin");
            K(P(L, "ADBE Position"), shrinkT, [W / 2, H / 2], shrinkT + 10 * F, [PIP.cx, PIP.cy], "lin");
            if (shrinkT > 0) { holdAt(R.property("ADBE Vector Rect Size"), 0, [W, H]); }
        } else { P(L, "ADBE Position").setValue([PIP.cx, PIP.cy]); }
    }
    ho.moveToBeginning(); sh.moveAfter(ho);
}
// ---------- control null for whole-card moves ----------
function ctrl(c) { var n = c.layers.addNull(c.duration); n.name = "CTRL"; P(n, "ADBE Position").setValue([0, 0]); P(n, "ADBE Anchor Point").setValue([0, 0]); return n; }
function parentAll(c, n, except) {
    for (var i = 1; i <= c.numLayers; i++) { var l = c.layer(i); if (l != n && l.parent == null && !(except && except[l.name])) l.parent = n; }
}
function whipOut(c, n, dir) { var e = c.duration; K(P(n, "ADBE Position"), e - 5 * F, [0, 0], e, [dir * 4200, 0], "in"); }
function slideIn(c, n) { K(P(n, "ADBE Position"), 0, [W, 0], 6 * F, [0, 0], "out"); }
function motionBlurAll(c) { for (var i = 1; i <= c.numLayers; i++) { try { c.layer(i).motionBlur = true; } catch (e) { } } }
function fontCheck(c) { var miss = 0; for (var i = 1; i <= c.numLayers; i++) { var l = c.layer(i); if (l instanceof TextLayer) { var d = l.property("ADBE Text Properties").property("ADBE Text Document").value; if (d.font != FONT_D && d.font != FONT_M) miss++; } } return miss; }
