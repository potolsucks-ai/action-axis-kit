// Richard graphics library (ExtendScript ES3). 1920x1080 @ 29.97.
// Brand: Blazer Navy, Summons Red, Lamp Amber, Paper White, Ink Black. Fonts: Oswald (display), Inter (body).
// Motion = Phil kit v2 rules: pe() rise (20 px @1080 / 30 f) + blur-to-sharp, siblings 3-6 f apart, slow drift, hard-cut exits.
// Never: shadows, glows, vignettes, typewriters, per-letter/tracking anim, pops, bounce, shake, wipes.
var W = 1920, H = 1080, FPS = 30000 / 1001, F = 1 / FPS;
var C = { navy: "1B2A44", red: "C62828", amber: "E0A043", paper: "F4F1EA", ink: "111418", line: "2A3550", mute: "8A93A6", inkcard: "1A1F27" };
var FD = "Oswald-Bold", FB = "Inter-Regular", FBS = "Inter-SemiBold", FBM = "Inter-Medium";
// log file next to this library (or RICHARD_LOG if set before loading)
var LOGF = new File((typeof RICHARD_LOG != "undefined") ? RICHARD_LOG : (new File($.fileName)).parent.fsName + "/ae_log.txt");
function log(s) { LOGF.open("a"); LOGF.writeln(s); LOGF.close(); }

function rgb(hex) { return [parseInt(hex.substr(0, 2), 16) / 255, parseInt(hex.substr(2, 2), 16) / 255, parseInt(hex.substr(4, 2), 16) / 255]; }
function tp(l) { return l.property("ADBE Transform Group"); }
function P(l, n) { return tp(l).property(n); }

// ---------- keyframes ----------
function easeArr(prop, inf) { var n = 1; if (!prop.isSpatial) { var v = prop.value; n = (v instanceof Array) ? v.length : 1; } var a = []; for (var i = 0; i < n; i++) a.push(new KeyframeEase(0, inf)); return a; }
// soft ease in AND out (house rule 6); "out" = entrance feel: quick start, long landing
function K(prop, t0, v0, t1, v1, mode) {
    prop.setValueAtTime(Math.max(0, t0), v0); prop.setValueAtTime(Math.max(0, t1), v1);
    var i0 = prop.nearestKeyIndex(Math.max(0, t0)), i1 = prop.nearestKeyIndex(Math.max(0, t1));
    prop.setInterpolationTypeAtKey(i0, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
    prop.setInterpolationTypeAtKey(i1, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
    var a = mode == "out" ? 40 : 75, b = mode == "out" ? 90 : 75;
    prop.setTemporalEaseAtKey(i0, easeArr(prop, 33), easeArr(prop, a));
    prop.setTemporalEaseAtKey(i1, easeArr(prop, b), easeArr(prop, 33));
}
function holdAt(prop, t, v) { prop.setValueAtTime(Math.max(0, t), v); var i = prop.nearestKeyIndex(Math.max(0, t)); prop.setInterpolationTypeAtKey(i, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); }

var PE = 'function pe(x){if(x<=0)return 0;if(x>=1)return 1;var x1=0.25,y1=0,x2=0.10,y2=1,u=x;for(var i=0;i<12;i++){var bx=3*(1-u)*(1-u)*u*x1+3*(1-u)*u*u*x2+u*u*u-x;var dx=3*(1-u)*(1-u)*x1+6*(1-u)*u*(x2-x1)+3*u*u*(1-x2);if(Math.abs(bx)<1e-7||Math.abs(dx)<1e-7)break;u=Math.min(1,Math.max(0,u-bx/dx));}return 3*(1-u)*(1-u)*u*y1+3*(1-u)*u*u*y2+u*u*u;}';
// the house entrance: rise + fade + blur-to-sharp starting at t (seconds). dist px, dur frames
function rise(l, t, dist, dur, blur) {
    dist = dist == null ? 20 : dist; dur = dur || 30; blur = blur == null ? 10 : blur;
    var f0 = Math.round(t * FPS);
    P(l, "ADBE Position").expression = PE + 'var t0=' + f0 + '*thisComp.frameDuration;var k=pe((time-t0)/(' + dur + '*thisComp.frameDuration));value+[0,' + dist + '*(1-k)];';
    P(l, "ADBE Opacity").expression = PE + 'var t0=' + f0 + '*thisComp.frameDuration;value*pe((time-t0)/(' + Math.round(dur * 0.5) + '*thisComp.frameDuration));';
    if (blur > 0) {
        var fx = l.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
        fx.property("ADBE Gaussian Blur 2-0003").setValue(1); // repeat edge pixels
        fx.property("ADBE Gaussian Blur 2-0001").expression = PE + 'var t0=' + f0 + '*thisComp.frameDuration;' + blur + '*(1-pe((time-t0)/(' + Math.round(dur * 0.5) + '*thisComp.frameDuration)));';
    }
}
// ---------- v2 motion: item states (skeleton -> active on the word -> step back) ----------
// o: te = entry time (cascade, scene start), ta = activation (spoken word), tn = next item's activation (dims this one),
//    skel = opacity share before activation (0..1), dim = opacity share after tn, dist = entry rise px, lift = rise on activation px
function stateFx(l, o) {
    var te = o.te || 0, ta = o.ta == null ? te : o.ta, tn = o.tn, skel = o.skel == null ? 1 : o.skel, dim = o.dim == null ? 1 : o.dim;
    var dist = o.dist == null ? 26 : o.dist, lift = o.lift || 0, ed = o.ed || 26;
    var head = PE + 'var fd=thisComp.frameDuration;var E=pe((time-(' + te + '))/(' + ed + '*fd));var A=pe((time-(' + ta + '))/(12*fd));var D=' + (tn == null ? '0' : 'pe((time-(' + tn + '))/(14*fd))') + ';';
    P(l, "ADBE Position").expression = head + 'value+[0,' + dist + '*(1-E)+' + lift + '*(1-A)]';
    P(l, "ADBE Opacity").expression = head + 'value*E*(' + skel + '+(1-' + skel + ')*A)*(1-(1-' + dim + ')*D)';
    if (o.blur) {
        var fx = l.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2"); fx.property("ADBE Gaussian Blur 2-0003").setValue(1);
        fx.property("ADBE Gaussian Blur 2-0001").expression = head + o.blur + '*(1-pe((time-(' + te + '))/(' + Math.round(ed * 0.6) + '*fd)))+' + (lift ? Math.round(o.blur * 0.5) : 0) + '*(1-A)*(time>=' + te + '+' + ed + '*fd?1:0)';
    }
}
function hexExpr(hex) { var c = rgb(hex); return '[' + c[0].toFixed(4) + ',' + c[1].toFixed(4) + ',' + c[2].toFixed(4) + ',1]'; }
// colour shifts from c0 to c1 on activation, eases back 60 % when the next item activates
function colorFx(prop, ta, tn, c0, c1) {
    prop.expression = PE + 'var fd=thisComp.frameDuration;var A=pe((time-(' + ta + '))/(12*fd));var D=' + (tn == null ? '0' : 'pe((time-(' + tn + '))/(14*fd))') + ';var k=A*(1-0.6*D);' + hexExpr(c0) + '+(' + hexExpr(c1) + '-' + hexExpr(c0) + ')*k';
}
// text slides up from behind an invisible edge (mask in layer space, whole-line animator offset - not per letter)
function maskRise(l, t, dur, extra) {
    dur = dur || 22; extra = extra || {};
    var r = l.sourceRectAtTime(0, false), h = Math.round(r.height * 1.15);
    var m = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); var sh = new Shape();
    var x0 = r.left - 16, x1 = r.left + r.width + 16, y0 = r.top - 14, y1 = r.top + r.height + 16;
    sh.vertices = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; sh.closed = true; m.property("ADBE Mask Shape").setValue(sh); m.property("ADBE Mask Feather").setValue([0, 6]);
    var an = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
    var pr = an.property("ADBE Text Animator Properties").addProperty("ADBE Text Position 3D");
    pr.expression = PE + 'var fd=thisComp.frameDuration;var k=pe((time-(' + t + '))/(' + dur + '*fd));[0,' + h + '*(1-k),0]';
    var op = PE + 'var fd=thisComp.frameDuration;var k=pe((time-(' + t + '))/(' + Math.round(dur * 0.6) + '*fd));';
    if (extra.ta != null) op += 'var A=pe((time-(' + extra.ta + '))/(12*fd));var D=' + (extra.tn == null ? '0' : 'pe((time-(' + extra.tn + '))/(14*fd))') + ';value*k*(' + extra.skel + '+(1-' + extra.skel + ')*A)*(1-(1-' + (extra.dim == null ? 1 : extra.dim) + ')*D)';
    else op += 'value*k';
    P(l, "ADBE Opacity").expression = op;
}
// slow continuous drift so a scene is never static (scale 100 -> 100+amt over the comp)
function drift(l, amt) { P(l, "ADBE Scale").expression = 'var s=100+' + (amt || 2) + '*time/thisComp.duration;[s,s]'; }

// ---------- comps ----------
var FOLDER = null;
function folder() {
    if (FOLDER) return FOLDER;
    for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FolderItem && it.name == "Richard Graphics") FOLDER = it; }
    if (!FOLDER) FOLDER = app.project.items.addFolder("Richard Graphics"); return FOLDER;
}
function mkComp(name, dur, bgHex) {
    var c = null;
    for (var i = app.project.numItems; i >= 1; i--) { var it = app.project.item(i); if (it instanceof CompItem && it.name == name) c = it; }
    if (c) { while (c.numLayers > 0) c.layer(1).remove(); c.duration = dur; }
    else c = app.project.items.addComp(name, W, H, 1, dur, FPS);
    c.parentFolder = folder(); c.motionBlur = true; c.shutterAngle = 180; c.bgColor = rgb(bgHex || C.ink);
    return c;
}
function shape(c, name) { var l = c.layers.addShape(); l.name = name; return l; }
function grp(l, name) { var g = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"); g.name = name; return g.property("ADBE Vectors Group"); }
function VG(l, gname) { return l.property("ADBE Root Vectors Group").property(gname).property("ADBE Vectors Group"); }
function rectPath(g, w, h, r) { var p = g.addProperty("ADBE Vector Shape - Rect"); p.property("ADBE Vector Rect Size").setValue([w, h]); p.property("ADBE Vector Rect Roundness").setValue(r || 0); return p; }
function ellipsePath(g, d) { var p = g.addProperty("ADBE Vector Shape - Ellipse"); p.property("ADBE Vector Ellipse Size").setValue([d, d]); return p; }
function fill(g, hex, op) { var f = g.addProperty("ADBE Vector Graphic - Fill"); f.property("ADBE Vector Fill Color").setValue(rgb(hex)); if (op != null) f.property("ADBE Vector Fill Opacity").setValue(op); return f; }
function stroke(g, hex, w, op) { var s = g.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Color").setValue(rgb(hex)); s.property("ADBE Vector Stroke Width").setValue(w); s.property("ADBE Vector Stroke Line Cap").setValue(2); s.property("ADBE Vector Stroke Line Join").setValue(2); if (op != null) s.property("ADBE Vector Stroke Opacity").setValue(op); return s; }
function pathOf(g, pts, closed) { var p = g.addProperty("ADBE Vector Shape - Group"); var sh = new Shape(); sh.vertices = pts; sh.closed = !!closed; p.property("ADBE Vector Shape").setValue(sh); return p; }

// rounded box. Position = top-left (anchor top-left, so scale grows from the left)
function box(c, name, x, y, w, h, r, fillHex, fillOp, lineHex, lineOp) {
    var l = shape(c, name); var g = grp(l, "box"); rectPath(g, w, h, r);
    if (fillHex) fill(g, fillHex, fillOp); if (lineHex) stroke(g, lineHex, 1.5, lineOp == null ? 100 : lineOp);
    VG(l, "box").property("ADBE Vector Shape - Rect").property("ADBE Vector Rect Position").setValue([w / 2, h / 2]);
    P(l, "ADBE Anchor Point").setValue([0, 0]); P(l, "ADBE Position").setValue([x, y]); return l;
}
function bg(c, hex, grid) {
    var l = c.layers.addSolid(rgb(hex), "BG", W, H, 1, c.duration); l.locked = false;
    if (grid) { // faint 40 px grid, paper strokes ~4 %
        var g = shape(c, "grid"); var gg = grp(g, "cell"); rectPath(gg, 40, 40, 0); stroke(gg, C.paper, 1, 4);
        var r1 = gg.addProperty("ADBE Vector Filter - Repeater"); r1.property("ADBE Vector Repeater Copies").setValue(50); r1.property("ADBE Vector Repeater Transform").property("ADBE Vector Repeater Position").setValue([40, 0]);
        var r2 = VG(g, "cell").addProperty("ADBE Vector Filter - Repeater"); r2.property("ADBE Vector Repeater Copies").setValue(29); r2.property("ADBE Vector Repeater Transform").property("ADBE Vector Repeater Position").setValue([0, 40]);
        P(g, "ADBE Position").setValue([0, 0]); drift(g, 1.5);
    }
    return l;
}
function txt(c, s, font, size, hex, x, y, opt) {
    opt = opt || {}; if (opt.caps) s = s.toUpperCase();
    var l = c.layers.addText(s); var p = l.property("ADBE Text Properties").property("ADBE Text Document"); var d = p.value;
    d.resetCharStyle(); d.resetParagraphStyle(); d.fontSize = size; d.applyFill = true; d.fillColor = rgb(hex); d.applyStroke = false;
    d.font = font; d.tracking = opt.track != null ? opt.track : 0;
    d.justification = opt.center ? ParagraphJustification.CENTER_JUSTIFY : (opt.right ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.LEFT_JUSTIFY);
    p.setValue(d); P(l, "ADBE Position").setValue([x, y]); if (opt.name) l.name = opt.name; return l;
}
// section tag: red dot + amber Inter caps, top-left
function tag(c, label, t, onLight) {
    var d = shape(c, "tag dot"); var g = grp(d, "dot"); ellipsePath(g, 12); fill(g, C.red); P(d, "ADBE Position").setValue([81, 96]);
    var l = txt(c, label, FBS, 22, onLight ? "8C5A12" : C.amber, 98, 104, { caps: true, track: 150, name: "section tag" });
    rise(d, t, 10, 20, 0); rise(l, t, 10, 20, 4); return l;
}
// highlight bar under the lower part of a text layer, grows from the left 2 f after t
function hiBar(c, wl, t, hex) {
    var r = wl.sourceRectAtTime(0, false), pos = P(wl, "ADBE Position").value;
    // behind the lower half of the x-height (ref style), not an underline: baseline is pos[1]
    // clean underline below the baseline (the half-height bar read as a strike-through on 1080p)
    var h = 6, w = Math.round(r.width + 8);
    var l = box(c, "bar " + wl.name, pos[0] + r.left - 4, pos[1] + r.top + r.height + 10, w, h, 3, hex || C.red, 100);
    K(P(l, "ADBE Scale"), t + 2 * F, [0, 100], t + 10 * F, [100, 100], "out"); holdAt(P(l, "ADBE Opacity"), 0, 0); holdAt(P(l, "ADBE Opacity"), t + 2 * F, 100);
    l.moveAfter(wl); return l;
}
// monoline icons in a unit box
function circ(cx, cy, r, n) { var a = []; n = n || 24; for (var i = 0; i <= n; i++) { var t = i / n * 2 * Math.PI; a.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } return a; }
var ICONS = {
    card: [[[.08, .25], [.92, .25], [.92, .78], [.08, .78], [.08, .25]], [[.08, .4], [.92, .4]], [[.18, .64], [.42, .64]]],
    building: [[[.22, .1], [.78, .1], [.78, .92], [.22, .92], [.22, .1]], [[.36, .26], [.46, .26]], [[.54, .26], [.64, .26]], [[.36, .44], [.46, .44]], [[.54, .44], [.64, .44]], [[.36, .62], [.46, .62]], [[.54, .62], [.64, .62]], [[.44, .92], [.44, .78], [.56, .78], [.56, .92]]],
    bank: [[[.08, .34], [.5, .1], [.92, .34], [.08, .34]], [[.2, .42], [.2, .76]], [[.4, .42], [.4, .76]], [[.6, .42], [.6, .76]], [[.8, .42], [.8, .76]], [[.08, .88], [.92, .88]]],
    house: [[[.1, .5], [.5, .14], [.9, .5]], [[.2, .42], [.2, .9], [.8, .9], [.8, .42]], [[.42, .9], [.42, .66], [.58, .66], [.58, .9]]],
    calendar: [[[.1, .2], [.9, .2], [.9, .9], [.1, .9], [.1, .2]], [[.1, .38], [.9, .38]], [[.3, .1], [.3, .28]], [[.7, .1], [.7, .28]], [[.28, .56], [.38, .56]], [[.46, .56], [.56, .56]], [[.64, .56], [.74, .56]], [[.28, .74], [.38, .74]]],
    eraser: [[[.15, .66], [.5, .3], [.85, .64], [.62, .87], [.38, .87], [.15, .66]], [[.33, .48], [.68, .82]], [[.1, .92], [.9, .92]]],
    lock: [[[.2, .45], [.8, .45], [.8, .9], [.2, .9], [.2, .45]], [[.32, .45], [.32, .3], [.4, .16], [.5, .12], [.6, .16], [.68, .3], [.68, .45]], [[.5, .62], [.5, .74]]],
    check: [[[.15, .52], [.4, .76], [.88, .22]]],
    x: [[[.22, .22], [.78, .78]], [[.78, .22], [.22, .78]]],
    car: [[[.08, .66], [.08, .5], [.25, .47], [.36, .32], [.67, .32], [.8, .47], [.92, .5], [.92, .66], [.08, .66]], circ(.27, .7, .08, 12), circ(.73, .7, .08, 12)],
    dollar: [[[.68, .26], [.56, .2], [.42, .2], [.3, .28], [.3, .4], [.42, .48], [.58, .52], [.7, .6], [.7, .72], [.58, .8], [.42, .8], [.3, .74]], [[.5, .08], [.5, .92]]],
    doc: [[[.2, .08], [.64, .08], [.8, .24], [.8, .92], [.2, .92], [.2, .08]], [[.64, .08], [.64, .24], [.8, .24]], [[.32, .42], [.68, .42]], [[.32, .58], [.68, .58]], [[.32, .74], [.54, .74]]],
    court: [[[.08, .3], [.5, .08], [.92, .3], [.08, .3]], [[.14, .38], [.86, .38]], [[.22, .42], [.22, .78]], [[.4, .42], [.4, .78]], [[.6, .42], [.6, .78]], [[.78, .42], [.78, .78]], [[.1, .86], [.9, .86]]]
};
function icon(c, name, cx, cy, size, hex, t) {
    var l = shape(c, "icon " + name); var g = grp(l, "strokes"); var lines = ICONS[name];
    for (var i = 0; i < lines.length; i++) { var pts = []; for (var j = 0; j < lines[i].length; j++) pts.push([(lines[i][j][0] - .5) * size, (lines[i][j][1] - .5) * size]); pathOf(VG(l, "strokes"), pts, false); }
    stroke(VG(l, "strokes"), hex, Math.max(2.5, size * 0.035));
    var tr = VG(l, "strokes").addProperty("ADBE Vector Filter - Trim");
    P(l, "ADBE Position").setValue([cx, cy]);
    K(tr.property("ADBE Vector Trim End"), t, 0, t + 14 * F, 100, "out"); return l;
}
function parentTo(layers, n) { for (var i = 0; i < layers.length; i++) layers[i].parent = n; }
function nul(c, name, x, y) { var n = c.layers.addNull(c.duration); n.name = name; P(n, "ADBE Position").setValue([x || 0, y || 0]); P(n, "ADBE Anchor Point").setValue([0, 0]); return n; }
function vo(c, line) { var l = c.layer(c.numLayers); l.property("ADBE Marker").setValueAtTime(0, new MarkerValue("VO: " + line)); }
function fontCheck(c) { var miss = []; for (var i = 1; i <= c.numLayers; i++) { var l = c.layer(i); if (l instanceof TextLayer) { var f = l.property("ADBE Text Properties").property("ADBE Text Document").value.font; if (f != FD && f != FB && f != FBS && f != FBM) miss.push(l.name + "=" + f); } } return miss; }
