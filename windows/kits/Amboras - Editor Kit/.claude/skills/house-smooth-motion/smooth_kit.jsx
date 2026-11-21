// smooth_kit.jsx - house motion system for After Effects (see motion-system.md)
// Usage: $.evalFile(new File("~/.claude/skills/smooth-motion/smooth_kit.jsx")); then SM.fadeIn(layer, frame) etc.
// Frames are comp frames. Distances scale with comp height (40 px @ 2160).
var SM = (function () {
    var OUT_INF = 25, IN_INF = 90;
    var EXPR = "function pe(x){if(x<=0)return 0;if(x>=1)return 1;var x1=0.25,y1=0,x2=0.10,y2=1,u=x;for(var i=0;i<12;i++){var bx=3*(1-u)*(1-u)*u*x1+3*(1-u)*u*u*x2+u*u*u-x;var dx=3*(1-u)*(1-u)*x1+6*(1-u)*u*(x2-x1)+3*u*u*(1-x2);if(Math.abs(bx)<1e-7||Math.abs(dx)<1e-7)break;u=Math.min(1,Math.max(0,u-bx/dx));}return 3*(1-u)*(1-u)*u*y1+3*(1-u)*u*u*y2+u*u*u;}";
    function tg(L) { return L.property("ADBE Transform Group"); }
    function op(L) { return tg(L).property("ADBE Opacity"); }
    function sc(L) { return tg(L).property("ADBE Scale"); }
    function pos(L) { return tg(L).property("ADBE Position"); }
    function anc(L) { return tg(L).property("ADBE Anchor Point"); }
    function fd(L) { return L.containingComp.frameDuration; }
    // house curve on every key of a property: speed 0, out 25 % / in 90 %
    function ease(prop) {
        if (!prop || prop.numKeys < 2) return;
        var t = prop.propertyValueType, dims = 1;
        if (t === PropertyValueType.TwoD) dims = 2; else if (t === PropertyValueType.ThreeD) dims = 3;
        function arr(inf) { var a = []; for (var d = 0; d < dims; d++) a.push(new KeyframeEase(0, inf)); return a; }
        for (var k = 1; k <= prop.numKeys; k++) {
            try { prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER); } catch (e) {}
            prop.setTemporalEaseAtKey(k, (k > 1) ? arr(IN_INF) : arr(16.67), (k < prop.numKeys) ? arr(OUT_INF) : arr(16.67));
        }
    }
    // keys(prop, [[frame, value], ...]) - sets keys, applies the curve, turns on layer motion blur for moves
    function keys(prop, list) {
        var L = prop.propertyGroup(prop.propertyDepth), f = L.containingComp.frameDuration;
        for (var i = 0; i < list.length; i++) prop.setValueAtTime(list[i][0] * f, list[i][1]);
        ease(prop);
        var mn = prop.matchName;
        if (mn == "ADBE Position" || mn == "ADBE Scale" || mn == "ADBE Rotate Z") L.motionBlur = true;
    }
    function rise(L) { return Math.round(L.containingComp.height * 40 / 2160); }
    // slide up while fading in; 30 f house curve via expression so later position edits stay valid
    function riseIn(L, f, px) {
        if (px == null) px = rise(L);
        var d = Math.round(1 / fd(L));     // 30 f at 29.97/30, 1 s at any rate
        pos(L).expression = EXPR + "var t0=" + f + "*thisComp.frameDuration;var k=pe((time-t0)/(" + d + "*thisComp.frameDuration));value+[0," + px + "*(1-k)];";
        L.motionBlur = true; return L;
    }
    function fadeOnly(L, f) { var n = Math.round(0.4 / fd(L)); keys(op(L), [[f, 0], [f + n, 100]]); return L; }
    function fadeIn(L, f, px) { fadeOnly(L, f); return riseIn(L, f, px); }            // text, tiles, photos, boxes
    function settleIn(L, f, s0) {                                                     // pins, dots, rings: 88 -> 100 %, never from 0
        var n = Math.round(0.5 / fd(L)); s0 = s0 || 88;
        keys(sc(L), [[f, [s0, s0]], [f + n, [100, 100]]]); keys(op(L), [[f, 0], [f + n, 100]]); return L;
    }
    // soft drift: parent every top-level layer to a centred null that scales 100 -> 102.5 % across the comp
    function drift(comp, amount) {
        var dn = comp.layers.addNull(); dn.name = "drift"; anc(dn).setValue([50, 50]); pos(dn).setValue([comp.width / 2, comp.height / 2]);
        for (var i = 1; i <= comp.numLayers; i++) { var L = comp.layer(i); if (L !== dn && !L.parent) L.parent = dn; }
        var last = Math.max(31, Math.round(comp.duration / comp.frameDuration) - 1), a = 100 + (amount || 2.5);
        keys(sc(dn), [[0, [100, 100]], [last, [a, a]]]); return dn;
    }
    function textOnTop(comp) {
        var T = []; for (var i = comp.numLayers; i >= 1; i--) if (comp.layer(i) instanceof TextLayer) T.push(comp.layer(i));
        for (var q = 0; q < T.length; q++) T[q].moveToBeginning();
    }
    function blurComp(comp) { comp.motionBlur = true; comp.shutterAngle = 180; }
    // footage layer: source time t0 (s) plays at frame appear; never backwards, never a seam
    function playFootage(L, appear, t0) {
        var comp = L.containingComp, f = comp.frameDuration, src = L.source, need = comp.duration - appear * f;
        if (t0 + need > src.duration) t0 = Math.max(0, src.duration - need);         // start earlier first
        L.startTime = appear * f - t0;
        if (t0 + need > src.duration) {                                                  // still short: gentle slow motion
            var k = need / src.duration;
            if (k > 1.6) return "clip too short (" + k.toFixed(2) + "x): pick a longer clip";
            L.stretch = k * 100; L.startTime = appear * f;
            L.frameBlendingType = FrameBlendingType.FRAME_MIX; comp.frameBlending = true;
        }
        L.outPoint = comp.duration; try { L.audioEnabled = false; } catch (e) {}
        return "ok";
    }
    // audit a comp (and its precomps): returns a one-line report plus details
    function audit(comp) {
        var r = { keys: 0, badEase: 0, linear: 0, hold: 0, fromZero: 0, mbOff: 0, stretch: 0, fps: 0 }, det = [];
        function walk(g, cb) { for (var i = 1; i <= g.numProperties; i++) { var p = g.property(i); if (!p) continue; if (p.propertyType == PropertyType.PROPERTY) cb(p); else walk(p, cb); } }
        function one(c) {
            if (Math.abs(c.frameRate - comp.frameRate) > 0.01) { r.fps++; det.push("comp fps " + c.name); }
            for (var li = 1; li <= c.numLayers; li++) {
                var L = c.layer(li), moving = false;
                if (L.source instanceof CompItem) one(L.source);
                if (L.source instanceof FootageItem && L.source.hasVideo && !L.source.mainSource.isStill) {
                    if (Math.abs((L.source.mainSource.conformFrameRate || L.source.frameRate) - c.frameRate) > 0.02) { r.fps++; det.push("footage fps " + L.name); }
                    if (L.stretch > 160 || L.stretch < 0) { r.stretch++; det.push("stretch " + L.name + " " + L.stretch); }
                }
                walk(L, function (p) {
                    if (p.numKeys < 2 || p.matchName == "ADBE Time Remapping" || p.matchName == "ADBE Marker") return;
                    r.keys += p.numKeys; var mn = p.matchName;
                    if (mn == "ADBE Position" || mn == "ADBE Scale" || mn == "ADBE Rotate Z") moving = true;
                    if (mn == "ADBE Scale") for (var k = 1; k <= p.numKeys; k++) { var v = p.keyValue(k); if (v[0] < 1 || v[1] < 1) { r.fromZero++; det.push("scale from 0 " + L.name); break; } }
                    for (var k = 1; k <= p.numKeys; k++) {
                        if (k < p.numKeys && p.keyOutInterpolationType(k) == KeyframeInterpolationType.LINEAR) r.linear++;
                        if (k < p.numKeys && p.keyOutInterpolationType(k) == KeyframeInterpolationType.HOLD) r.hold++;
                        try {
                            var oe = p.keyOutTemporalEase(k)[0], ie = p.keyInTemporalEase(k)[0];
                            if (k < p.numKeys && (Math.abs(oe.influence - OUT_INF) > 2 || Math.abs(oe.speed) > 0.001)) { r.badEase++; det.push("ease " + L.name + " " + p.name + " k" + k); }
                            if (k > 1 && (Math.abs(ie.influence - IN_INF) > 2 || Math.abs(ie.speed) > 0.001)) { r.badEase++; det.push("ease " + L.name + " " + p.name + " k" + k); }
                        } catch (e) {}
                    }
                });
                if (pos(L).expression.indexOf("pe((time-t0)") >= 0) moving = true;
                if (moving && !L.motionBlur && !(L instanceof CameraLayer) && L.name != "drift") { r.mbOff++; det.push("motion blur off " + L.name); }
            }
        }
        one(comp);
        var s = []; for (var k in r) s.push(k + "=" + r[k]);
        return s.join(" ") + (det.length ? "\n" + det.slice(0, 60).join("\n") : "");
    }
    return { EXPR: EXPR, ease: ease, keys: keys, riseIn: riseIn, fadeOnly: fadeOnly, fadeIn: fadeIn, settleIn: settleIn, drift: drift, textOnTop: textOnTop, blurComp: blurComp, playFootage: playFootage, audit: audit, op: op, sc: sc, pos: pos, anc: anc };
})();
