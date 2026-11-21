// text-reveal-lib.jsx - the "TextEvo" word reveal rebuilt with native AE text animators (no plug-in needed).
// Learned from "Text Animation with Text evo example.aep": per-word stagger driven by one Strength curve.
// ES3 only. Use from a run script:  #include "text-reveal-lib.jsx"
var TEXTREVEAL = (function () {
    // Defaults = the example project's exact settings.
    var DEF = {
        basedOn: 3,        // 1 characters, 2 characters excl. spaces, 3 words, 4 lines
        durFrames: 30,     // Strength 100 -> 0 over 30 frames (per word)
        delayFrames: 4.2,  // each word starts 4.2 frames after the previous one
        direction: 1,      // 1 first->last, 2 last->first, 3 from the centre out, 5 random
        y: 15,             // words start 15 px lower...
        blur: 10,          // ...blurred 10...
        opacity: 0,        // ...and invisible
        outInf: 0.1,       // leave the first key at full speed (no ease out)
        inInf: 100         // and settle with the longest possible ease in
    };
    function opt(o, k) { return (o && o[k] !== undefined) ? o[k] : DEF[k]; }

    // Adds the reveal to a text layer. tStart = comp time the first word starts. Returns the Strength slider property.
    function wordReveal(layer, tStart, o) {
        var fps = layer.containingComp.frameRate, fx = layer.property("ADBE Effect Parade");
        var sFx = fx.addProperty("ADBE Slider Control"); sFx.name = "Reveal Strength";
        var dFx = fx.addProperty("ADBE Slider Control"); dFx.name = "Reveal Delay (frames)";
        var cFx = fx.addProperty("ADBE Slider Control"); cFx.name = "Reveal Direction";
        dFx.property(1).setValue(opt(o, "delayFrames"));
        cFx.property(1).setValue(opt(o, "direction"));
        var s = sFx.property(1);
        s.setValueAtTime(tStart, 100);
        s.setValueAtTime(tStart + opt(o, "durFrames") / fps, 0);
        // TextEvo's curve: out 0.1% influence (full speed off the first key), in 100% (very long decel)
        s.setTemporalEaseAtKey(1, [new KeyframeEase(0, 0.1)], [new KeyframeEase(0, opt(o, "outInf"))]);
        s.setTemporalEaseAtKey(2, [new KeyframeEase(0, opt(o, "inInf"))], [new KeyframeEase(0, 0.1)]);

        var anim = layer.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
        anim.name = "Word Reveal";
        var sel = anim.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
        sel.property("ADBE Text Range Type2").setValue(opt(o, "basedOn"));
        sel.property("ADBE Text Expressible Amount").expression =
            'var s = effect("Reveal Strength")("Slider"), d = effect("Reveal Delay (frames)")("Slider"), dir = Math.round(effect("Reveal Direction")("Slider"));\n' +
            'var fd = thisComp.frameDuration, n = textTotal, i = textIndex, half = Math.ceil(n / 2), off = 0;\n' +
            'if (dir == 2) off = (n - i) * fd * d;\n' +
            'else if (dir == 3) off = Math.abs(i - half) * fd * d;\n' +
            'else if (dir == 5) { seedRandom(i, true); off = fd * random(d * n); }\n' +
            'else off = (i - 1) * fd * d;\n' +
            'var v = s.valueAtTime(time - off); [v, v, v];';
        var P = anim.property("ADBE Text Animator Properties");
        P.addProperty("ADBE Text Position 3D").setValue([o && o.x ? o.x : 0, opt(o, "y"), 0]);
        P.addProperty("ADBE Text Opacity").setValue(opt(o, "opacity"));
        if (opt(o, "blur")) P.addProperty("ADBE Text Blur").setValue([opt(o, "blur"), opt(o, "blur")]);
        if (o && o.scale) P.addProperty("ADBE Text Scale 3D").setValue([o.scale, o.scale, 100]);
        return s;
    }

    // Variety: never give every text the same reveal. Each preset is a different feel; tweak further per text.
    // (No per-letter / typewriter / tracking styles - word or line units only.)
    var STYLES = {
        evo:        { basedOn: 3, durFrames: 30, delayFrames: 4.2, y: 15, blur: 10 },             // the example project, as is
        lineRise:   { basedOn: 4, durFrames: 24, delayFrames: 6, y: 40, blur: 6 },               // whole lines rise, calm
        scaleSettle:{ basedOn: 3, durFrames: 26, delayFrames: 3, y: 0, blur: 6, scale: 86 },     // words grow into place
        dropIn:     { basedOn: 3, durFrames: 28, delayFrames: 3.5, y: -22, blur: 8 },            // words settle from above
        slideIn:    { basedOn: 3, durFrames: 24, delayFrames: 3, y: 0, x: -36, blur: 8 },        // words glide in from the left
        centreOut:  { basedOn: 3, durFrames: 30, delayFrames: 3, y: 12, blur: 10, direction: 3 },// middle word first, spreads out
        heroSlow:   { basedOn: 3, durFrames: 40, delayFrames: 6, y: 30, blur: 14 },              // big headline, slow and soft
        quickSoft:  { basedOn: 3, durFrames: 16, delayFrames: 2, y: 10, blur: 5 },               // small labels, brisk
        blurOnly:   { basedOn: 4, durFrames: 22, delayFrames: 0, y: 0, blur: 18 }                // pure focus-pull, no movement
    };
    // pick(i) cycles through the styles so neighbouring texts never share one; extra = per-text tweaks on top.
    var ORDER = ["evo", "lineRise", "scaleSettle", "slideIn", "dropIn", "centreOut", "quickSoft", "heroSlow", "blurOnly"];
    function pick(i, extra) {
        var b = STYLES[ORDER[i % ORDER.length]], r = {};
        for (var k in b) r[k] = b[k];
        if (extra) for (var k2 in extra) r[k2] = extra[k2];
        return r;
    }

    // Exit: the same animator run backwards (0 -> 100) at tEnd, with the mirrored ease (slow start, fast leave).
    function wordExit(layer, tEnd, durFrames) {
        var s = layer.property("ADBE Effect Parade").property("Reveal Strength").property(1), fps = layer.containingComp.frameRate;
        var t0 = tEnd - (durFrames || 12) / fps;
        var k0 = s.addKey(t0); s.setValueAtKey(k0, 0);
        var k1 = s.addKey(tEnd); s.setValueAtKey(k1, 100);
        k0 = s.nearestKeyIndex(t0); k1 = s.nearestKeyIndex(tEnd);
        s.setTemporalEaseAtKey(k0, [new KeyframeEase(0, 100)], [new KeyframeEase(0, 80)]);
        s.setTemporalEaseAtKey(k1, [new KeyframeEase(0, 0.1)], [new KeyframeEase(0, 0.1)]);
    }

    return { DEF: DEF, STYLES: STYLES, ORDER: ORDER, pick: pick, wordReveal: wordReveal, wordExit: wordExit };
})();
