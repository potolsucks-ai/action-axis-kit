// Amboras style - After Effects presets (ExtendScript, ES3).
// Values measured from "Watch me build a $1m ecom store in X minutes revised 3.mp4".
// All px are given at 1080 and scaled by comp.height / 1080 (so a 3840x2160 comp doubles them).
// Usage: $.evalFile(".../amboras_ae_presets.jsx"); then call AMB.* (or run AMB.demo() to build a test comp).

var AMB = AMB || {};

AMB.OUT_INF = 16;            // start key outgoing influence (%)
AMB.IN_INF = 93;             // end key incoming influence (%)  == cubic-bezier(0.16, 0, 0.07, 1)
AMB.POP_SMALL = 15;          // frames - chips, pills
AMB.POP_LARGE = 23;          // frames - windows, screenshot cards
AMB.WORD_DROP = 6;           // frames
AMB.WORD_OFFSET = 28;        // px @1080 above baseline
AMB.WIPE = 5;                // frames - yellow box wipe
AMB.BOX_DRAW = 6;            // frames - red box draw-on
AMB.BOX_FADE = 8;            // frames - red box fade-out

AMB.C = {
    bg:        [0xF3/255, 0xEE/255, 0xEB/255],
    white:     [0xFE/255, 0xFF/255, 0xFD/255],
    border:    [0xD6/255, 0xD5/255, 0xD3/255],
    ink:       [0, 0, 0],
    statYellow:[0xE9/255, 0xC3/255, 0x06/255],
    highlighter:[0xF0/255, 0xDD/255, 0x1B/255],
    red:       [0xDA/255, 0x00/255, 0x00/255],
    orange:    [0xEA/255, 0x7A/255, 0x0A/255],
    sage:      [0xAE/255, 0xC1/255, 0xAE/255]
};

AMB.k = function (comp) { return comp.height / 1080; };
AMB.f = function (comp, n) { return n * comp.frameDuration; };

// Amboras curve on every key of a property: speed 0, out 16% / in 93%.
AMB.ease = function (prop, outInf, inInf) {
    outInf = outInf || AMB.OUT_INF; inInf = inInf || AMB.IN_INF;
    if (!prop || prop.numKeys < 2) return;
    var t = prop.propertyValueType, dims = 1;
    if (t === PropertyValueType.TwoD) dims = 2;
    else if (t === PropertyValueType.ThreeD) dims = 3;
    function arr(inf) { var a = []; for (var d = 0; d < dims; d++) a.push(new KeyframeEase(0, inf)); return a; }
    for (var i = 1; i <= prop.numKeys; i++) {
        prop.setInterpolationTypeAtKey(i, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
        prop.setTemporalEaseAtKey(i, (i > 1) ? arr(inInf) : arr(16.67), (i < prop.numKeys) ? arr(outInf) : arr(16.67));
    }
};

AMB.linear = function (prop) {
    for (var i = 1; i <= prop.numKeys; i++)
        prop.setInterpolationTypeAtKey(i, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR);
};

// Move the anchor to the centre of the layer's content without moving it on screen (no parent, scale 100, no rotation).
AMB.centerAnchor = function (layer, t) {
    var r = layer.sourceRectAtTime(t || 0, false);
    var a = layer.transform.anchorPoint.value, p = layer.transform.position.value;
    var na = [r.left + r.width / 2, r.top + r.height / 2];
    layer.transform.anchorPoint.setValue(a.length > 2 ? [na[0], na[1], a[2]] : na);
    var np = [p[0] + (na[0] - a[0]), p[1] + (na[1] - a[1])];
    layer.transform.position.setValue(p.length > 2 ? [np[0], np[1], p[2]] : np);
};

AMB.scaleVal = function (layer, v) { return layer.threeDLayer ? [v, v, v] : [v, v]; };

// Pop-in: scale 0 -> 100 from the element's centre. frames = 15 (small) or 23 (large).
AMB.popIn = function (layer, t, frames, keepAnchor) {
    var comp = layer.containingComp;
    frames = frames || AMB.POP_SMALL;
    if (!keepAnchor) AMB.centerAnchor(layer, t);
    var s = layer.transform.scale;
    s.setValueAtTime(t, AMB.scaleVal(layer, 0));
    s.setValueAtTime(t + AMB.f(comp, frames), AMB.scaleVal(layer, 100));
    AMB.ease(s);
    layer.inPoint = t;
    layer.motionBlur = true; comp.motionBlur = true;
    return layer;
};

// Word drop: the word appears at full opacity 28 px above its baseline and settles in 6 f.
AMB.wordDrop = function (layer, t, frames, offsetPx) {
    var comp = layer.containingComp, k = AMB.k(comp);
    frames = frames || AMB.WORD_DROP; offsetPx = (offsetPx || AMB.WORD_OFFSET) * k;
    var pos = layer.transform.position;
    if (pos.dimensionsSeparated) {
        var y = layer.transform.yPosition, yv = y.value;
        y.setValueAtTime(t, yv - offsetPx); y.setValueAtTime(t + AMB.f(comp, frames), yv); AMB.ease(y);
    } else {
        var v = pos.value, up = v.slice(0); up[1] = v[1] - offsetPx;
        pos.setValueAtTime(t, up); pos.setValueAtTime(t + AMB.f(comp, frames), v); AMB.ease(pos);
    }
    layer.inPoint = t;
    layer.motionBlur = true; comp.motionBlur = true;
    return layer;
};

AMB.text = function (comp, str, sizePx, opts) {
    opts = opts || {};
    var k = AMB.k(comp), l = comp.layers.addText(str), sp = l.property("Source Text"), td = sp.value;
    try { td.resetCharStyle(); } catch (e0) {}
    td.fontSize = sizePx * k;
    try { td.font = opts.font || "Inter-Bold"; } catch (e) { td.font = "Arial-BoldMT"; }
    td.fillColor = opts.color || AMB.C.ink;
    td.applyFill = true; td.applyStroke = false;
    td.tracking = (opts.tracking === undefined) ? -30 : opts.tracking;
    td.justification = opts.justify || ParagraphJustification.LEFT_JUSTIFY;
    sp.setValue(td);
    return l;
};

// Title built word by word. words = [{text:"They", t:5.80}, ...] (t = spoken word onset, comp time).
// Returns the word layers. cx/baseline in 1080 px.
AMB.wordTitle = function (comp, words, cx, baseline, sizePx, opts) {
    var k = AMB.k(comp), layers = [], x = 0, space = sizePx * 0.26 * k, i;
    for (i = 0; i < words.length; i++) {
        var l = AMB.text(comp, words[i].text, sizePx, opts);
        var r = l.sourceRectAtTime(words[i].t, false);
        l.transform.position.setValue([x - r.left, baseline * k]);
        x += r.width + space;
        layers.push(l);
    }
    var shift = cx * k - (x - space) / 2;
    for (i = 0; i < layers.length; i++) {
        var p = layers[i].transform.position.value;
        layers[i].transform.position.setValue([p[0] + shift, p[1]]);
        AMB.wordDrop(layers[i], words[i].t);
    }
    return layers;
};

AMB.shapeLayer = function (comp, name) {
    var l = comp.layers.addShape(); l.name = name || "AMB shape";
    l.transform.anchorPoint.setValue([0, 0]);
    return l;
};

// White pill / card with 1 px border and centred label, popping on t. Geometry in 1080 px (centre x/y, w, h).
AMB.pill = function (comp, label, cx, cy, w, h, t, opts) {
    opts = opts || {};
    var k = AMB.k(comp), l = AMB.shapeLayer(comp, "pill " + label);
    l.transform.position.setValue([cx * k, cy * k]);
    var g = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    var rect = g.addProperty("ADBE Vector Shape - Rect");
    rect.property("ADBE Vector Rect Size").setValue([w * k, h * k]);
    rect.property("ADBE Vector Rect Roundness").setValue((opts.radius || 10) * k);
    var st = g.addProperty("ADBE Vector Graphic - Stroke");
    st.property("ADBE Vector Stroke Color").setValue(opts.border || AMB.C.border);
    st.property("ADBE Vector Stroke Width").setValue(1 * k);
    var fl = g.addProperty("ADBE Vector Graphic - Fill");
    fl.property("ADBE Vector Fill Color").setValue(opts.fill || AMB.C.white);
    var tx = null;
    if (label) {
        tx = AMB.text(comp, label, opts.size || 40, { justify: ParagraphJustification.CENTER_JUSTIFY, font: opts.font || "Inter-Medium", tracking: -20 });
        tx.transform.position.setValue([cx * k, cy * k]);
        AMB.centerAnchor(tx, t);
        tx.transform.position.setValue([cx * k, cy * k]);
        tx.parent = l;
        tx.inPoint = t;
    }
    AMB.popIn(l, t, opts.frames || AMB.POP_SMALL, true);   // anchor already at centre (rect drawn around 0,0)
    return { box: l, label: tx };
};

// Red rounded box callout around a target rect (1080 px: x, y, w, h of the target; padding added).
// Draws on in 6 f from the left-middle in both directions, holds, fades in 8 f.
AMB.redBox = function (comp, x, y, w, h, t, holdSec, opts) {
    opts = opts || {};
    var k = AMB.k(comp), pad = (opts.pad === undefined ? 20 : opts.pad);
    var L = (x - pad) * k, T = (y - pad) * k, R = (x + w + pad) * k, B = (y + h + pad) * k, M = (T + B) / 2;
    var l = AMB.shapeLayer(comp, "red box");
    l.transform.position.setValue([0, 0]);
    var g = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    var sh = new Shape();
    // starts at right-middle, clockwise: left-middle sits at exactly 50% of the length
    sh.vertices = [[R, M], [R, B], [L, B], [L, M], [L, T], [R, T]];
    sh.closed = true;
    g.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(sh);
    g.addProperty("ADBE Vector Filter - RC").property("ADBE Vector RoundCorner Radius").setValue((opts.radius || 8) * k);
    var tr = g.addProperty("ADBE Vector Filter - Trim");
    var st = g.addProperty("ADBE Vector Graphic - Stroke");
    st.property("ADBE Vector Stroke Color").setValue(AMB.C.red);
    st.property("ADBE Vector Stroke Width").setValue((opts.stroke || 5) * k);
    try { st.property("ADBE Vector Stroke Line Cap").setValue(2); } catch (e) {}
    var s = tr.property("ADBE Vector Trim Start"), e2 = tr.property("ADBE Vector Trim End"), d = AMB.f(comp, AMB.BOX_DRAW);
    s.setValueAtTime(t, 50); s.setValueAtTime(t + d, 0); AMB.ease(s);
    e2.setValueAtTime(t, 50); e2.setValueAtTime(t + d, 100); AMB.ease(e2);
    var o = l.transform.opacity, tOut = t + d + (holdSec || 3);
    o.setValueAtTime(tOut, 100); o.setValueAtTime(tOut + AMB.f(comp, AMB.BOX_FADE), 0); AMB.ease(o);
    l.inPoint = t; l.outPoint = tOut + AMB.f(comp, AMB.BOX_FADE);
    return l;
};

// Box behind text that wipes in left -> right (5 f for stat boxes; pass frames = reading time for the prompt highlighter).
// color: AMB.C.statYellow (graphics), AMB.C.highlighter (prompt text), AMB.C.orange (outro). Put it under the text layer.
AMB.highlightBox = function (comp, x, y, w, h, t, frames, color, underLayer) {
    var k = AMB.k(comp), l = AMB.shapeLayer(comp, "highlight");
    var g = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    var rect = g.addProperty("ADBE Vector Shape - Rect");
    rect.property("ADBE Vector Rect Size").setValue([w * k, h * k]);
    rect.property("ADBE Vector Rect Position").setValue([w * k / 2, 0]);   // left edge on the anchor
    g.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(color || AMB.C.statYellow);
    l.transform.position.setValue([x * k, (y + h / 2) * k]);
    var s = l.transform.scale, d = AMB.f(comp, frames || AMB.WIPE);
    s.setValueAtTime(t, [0, 100]); s.setValueAtTime(t + d, [100, 100]);
    if ((frames || AMB.WIPE) > 8) AMB.linear(s); else AMB.ease(s);   // reading-synced wipes run linear
    l.blendingMode = BlendingMode.MULTIPLY;
    l.inPoint = t;
    if (underLayer) l.moveAfter(underLayer);
    return l;
};

// Count-up on a text layer: linear from `from` to `to` over `frames`, opacity 0 -> 100 in the first 3 f.
// prefix/suffix e.g. "$", "/mo" or "$", "M revenue". Land the end on the spoken number.
AMB.countUp = function (textLayer, t, frames, from, to, prefix, suffix) {
    var comp = textLayer.containingComp, t1 = t + AMB.f(comp, frames);
    textLayer.property("Source Text").expression =
        "var v = Math.round(linear(time, " + t + ", " + t1 + ", " + from + ", " + to + "));\n" +
        "var s = v.toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',');\n" +
        "'" + (prefix || "") + "' + s + '" + (suffix || "") + "';";
    var o = textLayer.transform.opacity;
    o.setValueAtTime(t, 0); o.setValueAtTime(t + AMB.f(comp, 3), 100); AMB.linear(o);
    textLayer.inPoint = t;
    return textLayer;
};

// Slow camera drift on a graphic or still: linear scale push by pct over [t0, t1]. Graphics 1% / 5-6 s; stills 1.3% / 1.5 s.
AMB.slowPush = function (layer, t0, t1, pct) {
    var s = layer.transform.scale, v = s.valueAtTime(t0, false), w = [];
    for (var i = 0; i < v.length; i++) w.push(v[i] * (1 + (pct || 1) / 100));
    s.setValueAtTime(t0, v); s.setValueAtTime(t1, w); AMB.linear(s);
    return layer;
};

// Webcam PiP over a screen recording. faceRect = [x, y, w, h] in the A-roll SOURCE pixels to show (aspect 400:440).
// side "right" (default, x 1511 y 634 @1080) or "left" (x 8 y 634). Rounded matte radius 10.
AMB.pip = function (comp, arollLayer, faceRect, side) {
    var k = AMB.k(comp), W = 400 * k, H = 440 * k, m = 8 * k;
    var cx = (side === "left") ? m + W / 2 : comp.width - m - W / 2, cy = comp.height - m - H / 2;
    var sc = W / faceRect[2] * 100;
    arollLayer.transform.anchorPoint.setValue([faceRect[0] + faceRect[2] / 2, faceRect[1] + faceRect[3] / 2]);
    arollLayer.transform.position.setValue([cx, cy]);
    arollLayer.transform.scale.setValue([sc, sc]);
    var matte = AMB.shapeLayer(comp, "PiP matte");
    var g = matte.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    var rect = g.addProperty("ADBE Vector Shape - Rect");
    rect.property("ADBE Vector Rect Size").setValue([W, H]);
    rect.property("ADBE Vector Rect Roundness").setValue(10 * k);
    g.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([1, 1, 1]);
    matte.transform.position.setValue([cx, cy]);
    matte.moveBefore(arollLayer);
    if (typeof arollLayer.setTrackMatte === "function") arollLayer.setTrackMatte(matte, TrackMatteType.ALPHA);
    else arollLayer.trackMatteType = TrackMatteType.ALPHA;
    return matte;
};

// Test comp: hook-style title + 3 pills + red box + stat count-up, all on the measured timings.
AMB.demo = function () {
    app.beginUndoGroup("AMB demo");
    var comp = app.project.items.addComp("AMB_test", 3840, 2160, 1, 10, 29.97);
    comp.bgColor = AMB.C.bg;
    var w = [{ text: "They", t: 0.2 }, { text: "spent", t: 0.45 }, { text: "millions", t: 0.7 }, { text: "on", t: 0.95 }];
    AMB.wordTitle(comp, w, 960, 150, 60);
    AMB.pill(comp, "Researching", 960, 227, 605, 72, 1.3);
    AMB.pill(comp, "Building", 960, 315, 605, 72, 2.0);
    AMB.pill(comp, "Testing", 960, 407, 605, 72, 2.7);
    AMB.redBox(comp, 657, 280, 605, 72, 3.5, 2.5);
    var n = AMB.text(comp, "$0", 96, { justify: ParagraphJustification.CENTER_JUSTIFY });
    n.transform.position.setValue([960 * AMB.k(comp), 820 * AMB.k(comp)]);
    AMB.countUp(n, 6.0, 10, 67000, 200000, "$", "/mo");
    AMB.highlightBox(comp, 700, 740, 520, 100, 7.0, AMB.WIPE, AMB.C.statYellow, n);
    comp.openInViewer();
    app.endUndoGroup();
    return comp;
};
