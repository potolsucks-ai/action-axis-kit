// Action Axis - After Effects project handling with NO dialogs (every modal box blocks full automation).
// Run inside AE: AA.ae(...) from Premiere, or a separate instance (AfterFX -m -r <path without spaces>). Not the AE MCP: it cannot set easing. Wrap your own build code the same way:
//   $.evalFile("<skill>/scripts/aa_ae.jsx"); AX.run(function () { ...build comps...; });  AX.saveAs("<path>_V2.aep"); AX.close();
// Rules: one AE project per graphics group, kept small; save + close before Premiere imports it (Dynamic Link);
// never open a group .aep just to look at it (it knocks its Dynamic Link items offline); never render unless the editor asks.
// DESIGN GATE (every comp, before save/import): AX.designCheck(comp) = AX.startCheck + AX.layoutCheck + AX.textKeyCheck; batch: AX.fingerprints -> aa_variety.py --built
// AE crashes on "text" + e ("Object of type Error found where a Number, Array, or Property is needed"), which hides the real error. This makes it join as text.
Error.prototype["+"] = function (o, rev) { var s = this.toString(); return rev ? String(o) + s : s + String(o); };
var AX = {};
AX.run = function (fn) {
    app.beginSuppressDialogs();
    try { return fn(); }
    catch (e) { return "ERROR line " + e.line + ": " + String(e); }
    finally { app.endSuppressDialogs(false); }
};
AX.open = function (path) {
    return AX.run(function () {
        var f = new File(path);
        if (!f.exists) return "missing " + path;
        if (app.project && app.project.file && app.project.file.fsName === f.fsName) return "already open";
        if (app.project && app.project.file) app.project.save();                    // current one saved, so no "save changes?" box
        app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES);                        // (unsaved Untitled project is just dropped)
        app.open(f);
        return "opened " + f.fsName;
    });
};
AX.save = function () { return AX.run(function () { app.project.save(); return "saved " + app.project.file.fsName; }); };
AX.saveAs = function (path) {
    return AX.run(function () {
        var f = new File(path);
        if (f.exists) return "REFUSED: " + path + " exists - next _V number (never overwrite)";
        app.project.save(f);
        return "now working in " + f.fsName;
    });
};
AX.close = function () {
    return AX.run(function () {
        if (app.project && app.project.file) app.project.save();
        app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES);
        return "saved + closed (safe for Dynamic Link import now)";
    });
};
AX.newProject = function (path) {
    return AX.run(function () {
        var f = new File(path);
        if (f.exists) return "REFUSED: " + path + " exists";
        if (app.project && app.project.file) app.project.save();
        app.newProject();
        app.project.save(f);
        return "created " + f.fsName;
    });
};
AX.quit = function () { // save, then quit a moment later (so the caller can still report back)
    return AX.run(function () {
        if (app.project && app.project.file) app.project.save();
        app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES);
        app.scheduleTask("app.quit()", 800, false);
        return "saved, quitting AE";
    });
};
// ---- TEXT ANIMATION = TextEvo 2 ONLY (editor rule: never animate text with Scale / Position keys) ----
// The TextEvo setup (pseudo effect "TextEvo" + per-character expression selector) lives in assets/textevo_template.aep.
// It is a pseudo effect saved in the project, so it works on any PC; the TextEvo 2 panel is only needed to design new styles.
// AX.textEvo(layer, {start: s, dur: 1.5, delay: 1.2 (frames per word), speak, come, dist, set: {"<param name>": value}})  (direction is always 1)
//   direction (fx 3) is forced to 1 = left->right; 2-6 (right-left, centre out, edges in, random) are banned
//   Replaces the text layer with a TextEvo copy that keeps its text, font, size, colour, position, timing and parent.
// AX.textEvoParams(layer) lists the TextEvo controls (name = value) so you can vary them per text (blur, offset, rotation...).
AX.TEVO_TEMPLATE = (function () { var f = new File($.fileName); return f.parent.parent.fsName.replace(/\\/g, "/") + "/assets/textevo_template.aep"; })();
AX._tevoLayer = null;
AX.textEvoSource = function () {
    if (AX._tevoLayer) { try { if (AX._tevoLayer.containingComp) return AX._tevoLayer; } catch (e) {} }
    function scan(folderOnly) {
        for (var i = 1; i <= app.project.numItems; i++) {
            var it = app.project.item(i);
            if (!(it instanceof CompItem)) continue;
            if (folderOnly && !(it.parentFolder && it.parentFolder.name.indexOf("_TEXTEVO") === 0)) continue;
            for (var l = 1; l <= it.numLayers; l++) {
                var L = it.layer(l);
                if (L instanceof TextLayer && L.property("ADBE Effect Parade").property("TextEvo")) return L;
            }
        }
        return null;
    }
    var L = scan(true);
    if (!L) {
        var f = new File(AX.TEVO_TEMPLATE);
        if (!f.exists) throw new Error("TextEvo template missing: " + AX.TEVO_TEMPLATE);
        var folder = app.project.importFile(new ImportOptions(f));
        folder.name = "_TEXTEVO_TEMPLATE";
        L = scan(true);
    }
    if (!L) throw new Error("no text layer with a TextEvo effect in the template");
    AX._tevoLayer = L;
    return L;
};
AX._tevoProgress = function (fx) {
    for (var i = 1; i <= fx.numProperties; i++) if (/progress|anim|evolution|completion|reveal/i.test(fx.property(i).name)) return fx.property(i);
    return fx.property(1); // the template's expression reads fx(1) as the animation value
};
AX.textEvo = function (layer, o) {
    o = o || {};
    var comp = layer.containingComp, src = AX.textEvoSource();
    // copyToComp pastes above the SELECTED layer (nothing selected = not on top): select only the top layer first,
    // then find the copy for sure (the template's own text, TextEvo on it) instead of trusting index 1
    for (var zs = 1; zs <= comp.numLayers; zs++) comp.layer(zs).selected = (zs === 1);
    var tplText = String(src.property("Source Text").value.text);
    src.copyToComp(comp);
    var L = comp.layer(1); // copyToComp puts the copy on top
    var isCopy = function (X) { try { return X instanceof TextLayer && X !== layer && X.property("ADBE Effect Parade").property("TextEvo") && String(X.property("Source Text").value.text) === tplText; } catch (e) { return false; } };
    if (!isCopy(L)) { L = null; for (var zf = 1; zf <= comp.numLayers; zf++) if (isCopy(comp.layer(zf))) { L = comp.layer(zf); break; } }
    if (!L) throw new Error("textEvo: template copy not found in " + comp.name);
    for (var zd = 1; zd <= comp.numLayers; zd++) comp.layer(zd).selected = false;
    L.property("Source Text").setValue(layer.property("Source Text").value);
    L.name = layer.name;
    var keep = ["ADBE Anchor Point", "ADBE Position", "ADBE Scale", "ADBE Rotate Z", "ADBE Opacity"];
    for (var k = 0; k < keep.length; k++) {
        var p = layer.transform.property(keep[k]), q = L.transform.property(keep[k]);
        if (p && q) { while (q.numKeys) q.removeKey(1); q.setValue(p.numKeys ? p.valueAtTime(o.start || layer.inPoint, false) : p.value); }
    }
    L.threeDLayer = layer.threeDLayer || L.threeDLayer;
    if (layer.parent) L.parent = layer.parent;
    L.startTime = layer.startTime; L.inPoint = layer.inPoint; L.outPoint = layer.outPoint;
    L.moveBefore(layer);
    L.motionBlur = false; // animation.md: motion blur off (AX.motionCheck fails it)
    var fx = L.property("ADBE Effect Parade").property("TextEvo");
    var byWhat = o.by || "words", nUnits = String(L.property("Source Text").value.text).replace(/^\s+|\s+$/g, "").split(/\s+/).length;
    L.property("ADBE Text Properties").property("ADBE Text Animators").property(1).property("ADBE Text Selectors").property(1)
        .property("ADBE Text Range Type2").setValue({ chars: 1, nospace: 2, words: 3, lines: 4 }[byWhat] || 3);
    if (o.speak !== undefined && nUnits > 1) o.delay = Math.min(o.speak, o.drip ? o.speak : 0.6) * comp.frameRate / (nUnits - 1); // SIMPLE PREMIUM: a line sweeps in whole (<= 0.6 s) from its first spoken word, never drips word by word; o.drip only if the editor asks
    if (o.delay !== undefined) fx.property(2).setValue(o.delay);
    fx.property(38).setValue(0); // Opacity: always 0, or the whole sentence ghosts in before its words arrive
    // where the words come from: differs per sentence unless o.come / o.dist are given (fx 13 = Position X, 14 = Position Y)
    var cycle = [["down", 40], ["right", 30], ["down", 28], ["right", 26], ["down", 34], ["right", 32], ["down", 30], ["right", 28]], seen = 0, h = 0; // editor: text never comes from up or left
    for (var cl = 1; cl <= comp.numLayers; cl++) if (comp.layer(cl) instanceof TextLayer && comp.layer(cl).property("ADBE Effect Parade").property("TextEvo")) seen++;
    for (var ch = 0; ch < comp.name.length; ch++) h += comp.name.charCodeAt(ch);
    var pick = cycle[(seen - 1 + h) % cycle.length], come = o.come === "right" || o.come === "down" ? o.come : pick[0], dist = Math.abs(o.dist !== undefined ? o.dist : pick[1]);
    fx.property(13).setValue(come === "right" ? dist : 0);
    fx.property(14).setValue(come === "down" ? dist : 0);
    fx.property(3).setValue(1); // HARD RULE: words always left -> right in spoken order. dir 2-6 (right-left, centre out, edges in, random) made text "animate randomly"; o.dir is ignored on purpose
    for (var nm in (o.set || {})) { var pr = fx.property(isNaN(nm) ? nm : Number(nm)); if (pr) pr.setValue(o.set[nm]); } // use the index from AX.textEvoParams: names like "Y" repeat
    var prog = AX._tevoProgress(fx), t0 = o.start !== undefined ? o.start : layer.inPoint, d = o.dur || 1.5; // owner 2026-12-10: 1.5 s reveal; 0.4 s and 1.0 s both read as too fast / AI slop
    var v0 = prog.numKeys ? prog.keyValue(1) : 0, v1 = prog.numKeys ? prog.keyValue(prog.numKeys) : 100;
    while (prog.numKeys) prog.removeKey(1);
    prog.setValueAtTime(t0, v0); prog.setValueAtTime(t0 + d, v1);
    // editor graph: leave the first key at full speed (out 0.1), land on a 100 % ease-in
    prog.setTemporalEaseAtKey(1, [new KeyframeEase(0, 0.1)], [new KeyframeEase(0, 0.1)]);
    prog.setTemporalEaseAtKey(2, [new KeyframeEase(0, 100)], [new KeyframeEase(0, 0.1)]);
    layer.remove();
    return L;
};
// ONE text layer per sentence, revealed word by word (editor rule: never one layer per word).
// AX.sentence(comp, "Full sentence here.", {x, y, size, font, color, just: "left"|"center"|"right", box: [w, h], leading,
//   accent: {"key words": [r,g,b]}, from, to (layer in/out), start, dur, delay | speak (seconds from first to last word), dir, set, name})
// accent colours words inside the same layer, so a highlighted word never needs its own layer.
AX.sentence = function (comp, text, o) {
    o = o || {};
    var L = comp.layers.addText(text), st = L.property("Source Text"), d = st.value, maxW = o.width || (o.box ? o.box[0] : 0);
    d.text = text; d.font = o.font || "Inter-Bold"; d.fontSize = o.size || 72;
    d.applyFill = true; d.fillColor = o.color || [1, 1, 1]; d.applyStroke = false;
    d.justification = { left: ParagraphJustification.LEFT_JUSTIFY, right: ParagraphJustification.RIGHT_JUSTIFY }[o.just] || ParagraphJustification.CENTER_JUSTIFY;
    if (o.leading) { d.autoLeading = false; d.leading = o.leading; }
    st.setValue(d);
    if (maxW) { // the TextEvo layer is point text, so wrap with line breaks measured at this font and size (still one layer)
        var parts = text.split(/\s+/), lines = [], cur = "";
        for (var p = 0; p < parts.length; p++) {
            var t = cur ? cur + " " + parts[p] : parts[p], m = st.value;
            m.text = t; st.setValue(m);
            if (cur && L.sourceRectAtTime(L.inPoint, false).width > maxW) { lines.push(cur); cur = parts[p]; } else cur = t;
        }
        lines.push(cur); text = lines.join("\r");
        var wrapped = st.value; wrapped.text = text; st.setValue(wrapped);
    }
    if (o.accent) {
        var a = st.value, flat = text.replace(/\r/g, " ");
        for (var w in o.accent) { var i = flat.indexOf(w); if (i >= 0) a.characterRange(i, i + w.length).fillColor = o.accent[w]; }
        st.setValue(a);
    }
    L.name = o.name || text.substring(0, 28);
    var py = o.y === undefined ? comp.height / 2 : o.y;
    if (maxW) { var r = L.sourceRectAtTime(L.inPoint, false); py -= r.top + r.height / 2; } // y = middle of the wrapped block
    L.transform.position.setValue([o.x === undefined ? comp.width / 2 : o.x, py]);
    if (o.from !== undefined) L.inPoint = o.from;  // not "in": a bare `in:` key is a syntax error in ExtendScript
    if (o.to !== undefined) L.outPoint = o.to;
    return AX.textEvo(L, o);
};
AX.textEvoParams = function (layer) {
    var fx = (layer || AX.textEvoSource()).property("ADBE Effect Parade").property("TextEvo"), out = [];
    for (var i = 1; i <= fx.numProperties; i++) { var p = fx.property(i); try { out.push(i + " " + p.name + " = " + p.value); } catch (e) { out.push(i + " " + p.name); } }
    return out.join("\n");
};
// Guard: no Scale/Position keys on any text layer (run before closing a build) - returns the offenders.
AX.textKeyCheck = function (comp) {
    var bad = [];
    for (var l = 1; l <= comp.numLayers; l++) {
        var L = comp.layer(l);
        if (!(L instanceof TextLayer)) continue;
        var t = L.transform;
        if (t.position.numKeys || t.scale.numKeys || (t.property("ADBE Position_0") && t.property("ADBE Position_0").numKeys)) bad.push(L.name + " (transform keys)");
        // static text is fine (editor: "only animate SOME"); text that animates must be TextEvo
        if (!L.property("ADBE Effect Parade").property("TextEvo") && L.property("ADBE Text Properties").property("ADBE Text Animators").numProperties) bad.push(L.name + " (animated without TextEvo)");
    }
    // a line built from one layer per word: 3+ single-word layers on the same baseline, on screen together
    var words = [];
    for (var m = 1; m <= comp.numLayers; m++) {
        var W = comp.layer(m);
        if (W instanceof TextLayer && !/\s/.test(String(W.property("Source Text").value.text).replace(/^\s+|\s+$/g, ""))) words.push(W);
    }
    // on-screen y at the settled frame: follow the parent chain (a text parented to its card has a LOCAL position)
    var tW = Math.max(0, comp.duration - 0.05);
    var worldY = function (L) {
        var y = L.transform.position.valueAtTime(tW, false)[1], P = L.parent;
        while (P) {
            var sc = P.transform.scale.valueAtTime(tW, false)[1] / 100, an = P.transform.anchorPoint.valueAtTime(tW, false)[1];
            y = P.transform.position.valueAtTime(tW, false)[1] + (y - an) * sc; P = P.parent;
        }
        return y;
    };
    var wy = []; for (var q = 0; q < words.length; q++) wy.push(worldY(words[q]));
    for (var a = 0; a < words.length; a++) {
        var n = 1, ya = wy[a];
        for (var b = 0; b < words.length; b++) if (a !== b && Math.abs(wy[b] - ya) < 4 && words[b].inPoint < words[a].outPoint && words[a].inPoint < words[b].outPoint) n++;
        if (n >= 3) { bad.push(n + " single-word layers on one line near '" + words[a].name + "' - use one sentence layer (AX.sentence)"); break; }
    }
    // HARD RULE (owner 2026-12-10): every TextEvo reveal = Strength over >= 1.5 s, first key leaves at full speed (out <= 1 %),
    // last key lands on a 100 % ease-in, TextEvo Opacity 0. Short or mid-eased reveals "don't look smooth".
    for (var e = 1; e <= comp.numLayers; e++) {
        var T = comp.layer(e); if (!(T instanceof TextLayer)) continue;
        var tfx = T.property("ADBE Effect Parade").property("TextEvo"); if (!tfx) continue;
        try { if (tfx.property(38).value !== 0) bad.push(T.name + " (TextEvo Opacity must be 0)"); } catch (x1) {}
        try { if (tfx.property(3).value !== 1) bad.push(T.name + " (TextEvo direction " + tfx.property(3).value + ": must be 1, left -> right; others look random)"); } catch (x2) {}
        var pg = AX._tevoProgress(tfx); if (!pg || pg.numKeys < 2) continue;
        var span = pg.keyTime(pg.numKeys) - pg.keyTime(1), o1 = pg.keyOutTemporalEase(1)[0].influence, iN = pg.keyInTemporalEase(pg.numKeys)[0].influence;
        var tmin = 1.5; if (/\bfast\b/i.test(T.comment)) tmin = 1.0; if (/\bsnappy\b/i.test(T.comment)) tmin = 0.5; // no nested ?: (ExtendScript evaluates it wrongly) // tempo per animation.md rule 4 // host speaks fast: layer comment "fast" allows 1.0 s (animation.md rule 4)
        if (span < tmin - comp.frameDuration / 2) bad.push(T.name + " (TextEvo " + span.toFixed(2) + " s, must be >= " + tmin + " s)");
        if (o1 > 1) bad.push(T.name + " (TextEvo first key out " + o1.toFixed(0) + " %, must be 0.1)");
        if (iN < 95) bad.push(T.name + " (TextEvo last key in " + iN.toFixed(0) + " %, must be 100)");
    }
    return bad.length ? "TEXT RULE BROKEN in " + comp.name + ": " + bad.join(", ") : "text ok in " + comp.name;
};
// HARD RULE (owner 2026-12-10, "you place keyframes so close, that's why it doesn't look smooth"):
// references/animation.md: every move on a non-text layer (position, scale, rotation, size, trim, effect values...) spans >= 1.6 s
// (layer comment "fast" = host speaks fast: 1.0 s), exits (layer ends invisible) = 84 out then leave fast between the keys
// that change value, and its graph is a soft start (>= 25 %) or a full-speed whip (out <= 1) into a >= 70 % landing.
// 2026-12-20 (editor: "not smooth, no motion"): moves from 1.0 s, 35/75 allowed, and no jump over 90 px per frame (84/84 over a long way jumps).
// Opacity fades may be short. Hold keys and expressions are skipped. Returns "motion ok in ..." or the offenders.
AX.smoothCheck = function (comp) {
    var bad = [];
    function same(a, b) { if (a instanceof Array) { for (var i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 1e-4) return false; return true; } return Math.abs(a - b) < 1e-4; }
    function walk(g, L) {
        for (var i = 1; i <= g.numProperties; i++) {
            var p = g.property(i);
            if (p.propertyType !== PropertyType.PROPERTY) { if (p.matchName !== "ADBE Text Properties") walk(p, L); continue; }
            if (p.numKeys < 2 || p.matchName === "ADBE Opacity" || /Opacity/i.test(p.name)) continue;
            if (!/\b(travel|focus)\b/i.test(String(L.comment)) && !/FOCUS/.test(L.name)) continue;   // 2026-12-18: in-place reveals are judged by AX.motionCheck
            if (L instanceof TextLayer && p.propertyGroup(p.propertyDepth - 1) && /TextEvo/.test(String(p.propertyGroup(1).name))) continue;
            for (var k = 1; k < p.numKeys; k++) {
                var v0, v1; try { v0 = p.keyValue(k); v1 = p.keyValue(k + 1); } catch (x) { break; }
                if (typeof v0 !== "number" && !(v0 instanceof Array)) break;
                if (same(v0, v1) || p.keyOutInterpolationType(k) === KeyframeInterpolationType.HOLD) continue;
                var dt = p.keyTime(k + 1) - p.keyTime(k), out = p.keyOutTemporalEase(k)[0].influence, inn = p.keyInTemporalEase(k + 1)[0].influence;
                var where = L.name + " > " + p.name + " @" + p.keyTime(k).toFixed(2) + "s", snappy = /\bsnappy\b/i.test(L.comment), mmin = 1.0; if (/\bfast\b/i.test(L.comment)) mmin = 1.0; if (snappy) mmin = 0.17; // no nested ?:
                var op = L.property("ADBE Transform Group") ? L.property("ADBE Transform Group").property("ADBE Opacity") : null;
                var exit = op && op.valueAtTime(p.keyTime(k + 1), false) <= 1 && op.valueAtTime(p.keyTime(k), false) > 1; // ends invisible = an exit
                if (dt < mmin - comp.frameDuration / 2) bad.push(where + " move " + dt.toFixed(2) + " s (min " + mmin + ")");
                if (snappy) { if (!/velocityAtTime/.test(p.expressionEnabled ? p.expression : "")) bad.push(where + " snappy move without the inertial settle expression"); if (inn < 75) bad.push(where + " landing " + inn.toFixed(0) + " % (min 75)"); continue; }
                if (exit) { if (out < 75) bad.push(where + " exit start " + out.toFixed(0) + " % (84, then leave fast)"); continue; }
                if (inn < 70) bad.push(where + " landing " + inn.toFixed(0) + " % (min 70)");
                if (out > 1 && out < 25) bad.push(where + " start " + out.toFixed(0) + " % (35 soft or 0.1 whip)");
                if (p.matchName === "ADBE Position") { var fdj = comp.frameDuration, jmp = 0, jt = 0, lim = 90 * comp.width / 1920;
                    for (var tj = p.keyTime(k); tj < p.keyTime(k + 1) - fdj / 2; tj += fdj) { var ja = p.valueAtTime(tj, false), jb = p.valueAtTime(tj + fdj, false), jd = Math.sqrt((ja[0] - jb[0]) * (ja[0] - jb[0]) + (ja[1] - jb[1]) * (ja[1] - jb[1])); if (jd > jmp) { jmp = jd; jt = tj; } }
                    if (jmp > lim) bad.push(where + " jumps " + Math.round(jmp) + " px in one frame at " + jt.toFixed(2) + " s (max " + Math.round(lim) + ": longer move or 35/75)"); }
            }
        }
    }
    for (var l = 1; l <= comp.numLayers; l++) { var L = comp.layer(l); if (L instanceof TextLayer) continue; walk(L, L); }
    return bad.length ? "MOTION RULE BROKEN in " + comp.name + ": " + bad.slice(0, 12).join(" | ") + (bad.length > 12 ? " | +" + (bad.length - 12) + " more" : "") : "motion ok in " + comp.name;
};
// Keeps a landed object a little alive (animation.md). o = {rot: degrees, x: px, y: px, period: s, seed: 0-1}. Expressions, no keys.
AX.life = function (L, o) {
    o = o || {}; var per = o.period || 4, s = o.seed || 0, tr = L.property("ADBE Transform Group");
    function w(a) { return a + "*Math.sin((time/" + per + "+" + s + ")*2*Math.PI)"; }
    if (o.rot) tr.property("ADBE Rotate Z").expression = "value+" + w(o.rot);
    if (o.x || o.y) tr.property("ADBE Position").expression = "value+[" + w(o.x || 0) + "," + w(o.y || 0) + (L.threeDLayer ? ",0" : "") + "]";
};
// A push that swings and dies out, from time t (comp s). prop = rotation property (Rotate Z; Rotate X on a 3D layer = a hinge). deg = first swing.
// Put the anchor point on the chain / hinge first. Replaces an AX.life on the same property: pass life = degrees to keep the sway.
AX.swing = function (prop, t, deg, o) {
    o = o || {}; prop.expression = "var u=time-" + t + ";value+" + (o.life || 0) + "*Math.sin(time/4*2*Math.PI)+(u<0?0:" + deg + "*Math.exp(-u*" + (o.decay || 1.4) + ")*Math.sin(u*" + (o.freq || 0.6) + "*2*Math.PI))";
};
// Template packs (references/template-catalog.md): import ONE comp from a pack .aep, keep only what it uses, return it.
// aep = the catalogue's "aep" path (relative to the new-edit skill folder) or an absolute path; compName = its "comp".
AX.importTemplate = function (aep, compName, folderName) {
    var f = new File(aep); if (!f.exists) f = new File(File($.fileName).parent.parent.fsName + "/" + aep);
    if (!f.exists) throw new Error("template aep not found: " + aep);
    var before = {}; for (var i = 1; i <= app.project.numItems; i++) before[app.project.item(i).id] = true;
    app.project.importFile(new ImportOptions(f));
    var added = [], comp = null;
    for (var j = 1; j <= app.project.numItems; j++) { var it = app.project.item(j); if (!before[it.id]) { added.push(it); if (!comp && it instanceof CompItem && it.name === compName) comp = it; } }
    if (!comp) { for (var a = added.length - 1; a >= 0; a--) try { if (added[a] instanceof FolderItem && added[a].parentFolder === app.project.rootFolder) added[a].remove(); } catch (e) {} throw new Error("comp not in template: " + compName); }
    var keep = {};
    (function dep(c) { if (keep[c.id]) return; keep[c.id] = true; if (!(c instanceof CompItem)) return;
        for (var l = 1; l <= c.numLayers; l++) { var src = c.layer(l).source; if (src) dep(src); } })(comp);
    var fold = app.project.items.addFolder(folderName || ("TPL " + compName));
    for (var b = 0; b < added.length; b++) if (!(added[b] instanceof FolderItem) && keep[added[b].id]) added[b].parentFolder = fold;
    for (var r = added.length - 1; r >= 0; r--) { var x = added[r]; try { if (!(x instanceof FolderItem) && !keep[x.id]) x.remove(); } catch (e) {} }
    for (var r2 = added.length - 1; r2 >= 0; r2--) { var y = added[r2]; try { if (y instanceof FolderItem && y.numItems === 0) y.remove(); } catch (e) {} }
    for (var r3 = added.length - 1; r3 >= 0; r3--) { var z = added[r3]; try { if (z instanceof FolderItem && z.numItems === 0) z.remove(); } catch (e) {} }
    return comp;
};
// Stills for aa_still_check.py: first frame, two middle frames and the last frame of a comp (async: keep the project open until the PNGs exist).
AX.qcFrames = function (comp, dir) {
    var d = new Folder(dir); d.create();
    var safe = comp.name.replace(/[^A-Za-z0-9_\-]/g, "_"), fd = comp.frameDuration, times = [0, comp.duration / 3, comp.duration * 2 / 3, comp.duration - fd], tag = ["first", "a", "b", "last"];
    for (var i = 0; i < 4; i++) comp.saveFrameToPng(times[i], new File(d.fsName.replace(/\\/g, "/") + "/" + safe + "__" + tag[i] + ".png"));
    return safe + ": 4 stills queued";
};
// Lean project before an import: removes comps whose names start with any given prefix (superseded versions) and unused footage.
AX.prune = function (prefixes) {
    return AX.run(function () {
        var n = 0;
        for (var i = app.project.numItems; i >= 1; i--) {
            var it = app.project.item(i);
            if (!(it instanceof CompItem)) continue;
            for (var p = 0; p < prefixes.length; p++) if (it.name.indexOf(prefixes[p]) === 0) { it.remove(); n++; break; }
        }
        var u = app.project.removeUnusedFootage();
        app.project.save();
        return "pruned " + n + " comps, " + u + " unused footage";
    });
};

// =====================================================================================================================
// DESIGN QC (2026-11-22 editor rules) - run on EVERY comp before it is saved / imported. All three are hard gates.
//   AX.startCheck(comp)            rule 1: content visible on frame 0 (an empty start = the graphic appears frames after its cut)
//   AX.layoutCheck(comp, o)        rule 3: true centring, text centred in its box, aligned edges, safe margins, no overlaps,
//                                  anchor points centred on anything that scales/rotates, even spacing
//   AX.fingerprints(names, path)   rule 2: writes a style fingerprint of each built comp; aa_variety.py --built <path> fails
//                                  comps that look like the one before them
//   AX.designCheck(comp, o)        all of the above for one comp (+ AX.textKeyCheck) - "DESIGN OK" or the list to fix
// Helpers that make the rules easy to keep:  AX.centerAnchor(layer)  AX.centerIn(layer, comp, "x"|"y"|"xy")
// =====================================================================================================================
AX._keys = function (group, out, depth) { // every keyed property under a layer / group: [{p, n: matchName}]
    if (depth > 12) return out;
    for (var i = 1; i <= group.numProperties; i++) {
        var p = group.property(i);
        if (!p) continue;
        if (p.propertyType === PropertyType.PROPERTY) { try { if (p.numKeys > 0) out.push({ p: p, n: p.matchName }); } catch (e) {} }
        else { try { AX._keys(p, out, depth + 1); } catch (e2) {} }
    }
    return out;
};
AX._hasExpr = function (group, depth) {
    if (depth > 12) return false;
    for (var i = 1; i <= group.numProperties; i++) {
        var p = group.property(i);
        if (!p) continue;
        if (p.propertyType === PropertyType.PROPERTY) { try { if (p.expressionEnabled && p.expression !== "") return true; } catch (e) {} }
        else { try { if (AX._hasExpr(p, depth + 1)) return true; } catch (e2) {} }
    }
    return false;
};
AX._skip = function (L) { // layers that are never "design elements"
    if (!L.enabled) return true;
    if (L instanceof CameraLayer || L instanceof LightLayer) return true;
    if (L.nullLayer || L.adjustmentLayer || L.guideLayer) return true;
    try { if (L.isTrackMatte) return true; } catch (e) {}
    return false;
};
AX._pos = function (L, t) {
    var tr = L.transform;
    if (tr.position.dimensionsSeparated) return [tr.property("ADBE Position_0").valueAtTime(t, false), tr.property("ADBE Position_1").valueAtTime(t, false)];
    return tr.position.valueAtTime(t, false);
};
AX._rotated = function (L, t) {
    for (var x = L; x; x = x.parent) {
        if (x.threeDLayer) return "3D";
        var r = 0; try { r = x.transform.rotation.valueAtTime(t, false); } catch (e) {}
        if (Math.abs(r % 360) > 0.5) return "rotated";
    }
    return "";
};
AX._toComp = function (L, pt, t) { // layer space -> comp space through the parent chain (2D, no rotation)
    var a = L.transform.anchorPoint.valueAtTime(t, false), s = L.transform.scale.valueAtTime(t, false), p = AX._pos(L, t);
    var q = [(pt[0] - a[0]) * s[0] / 100 + p[0], (pt[1] - a[1]) * s[1] / 100 + p[1]];
    return L.parent ? AX._toComp(L.parent, q, t) : q;
};
AX._rect = function (L, t) { // comp-space box of what the layer draws: {l, t, r, b, w, h, cx, cy}
    var sr;
    try { sr = L.sourceRectAtTime(t, !(L instanceof TextLayer)); } catch (e) { return null; }
    if (!sr || sr.width <= 0 || sr.height <= 0) return null;
    var p0 = AX._toComp(L, [sr.left, sr.top], t), p1 = AX._toComp(L, [sr.left + sr.width, sr.top + sr.height], t);
    var l = Math.min(p0[0], p1[0]), r = Math.max(p0[0], p1[0]), tp = Math.min(p0[1], p1[1]), b = Math.max(p0[1], p1[1]);
    return { l: l, t: tp, r: r, b: b, w: r - l, h: b - tp, cx: (l + r) / 2, cy: (tp + b) / 2 };
};
AX._opacity = function (L, t) {
    var o = 1;
    for (var x = L; x; x = x.parent) { try { o *= x.transform.opacity.valueAtTime(t, false) / 100; } catch (e) {} }
    return o;
};
AX._keyTimes = function (comp) {
    var ts = [];
    for (var l = 1; l <= comp.numLayers; l++) {
        var ks = AX._keys(comp.layer(l), [], 0);
        for (var k = 0; k < ks.length; k++) for (var j = 1; j <= ks[k].p.numKeys; j++) ts.push(ks[k].p.keyTime(j));
    }
    ts.sort(function (a, b) { return a - b; });
    return ts;
};
// the moment the layout is settled: middle of the longest stretch with no keyframe (the hold), or o.t
AX.settleTime = function (comp) {
    var ts = AX._keyTimes(comp), fd = comp.frameDuration;
    var edges = [0].concat(ts).concat([comp.duration - fd]), best = 0, at = comp.duration / 2;
    for (var i = 1; i < edges.length; i++) { var g = edges[i] - edges[i - 1]; if (g > best) { best = g; at = (edges[i] + edges[i - 1]) / 2; } }
    return Math.round(at / fd) * fd;
};

// ---- rule 1: starts on the cut ----
AX.startCheck = function (comp, o) {
    o = o || {};
    var fd = comp.frameDuration, maxF = o.frames === undefined ? 2 : o.frames, bad = [], first = null, visible0 = 0, lateLayers = [];
    var ts = AX._keyTimes(comp);
    if (ts.length) first = ts[0];
    for (var l = 1; l <= comp.numLayers; l++) {
        var L = comp.layer(l);
        if (AX._skip(L)) continue;
        if (L.inPoint <= fd * 0.5 && L.outPoint > fd && AX._opacity(L, 0) > 0.05) visible0++;
    }
    var moving = first !== null && first <= maxF * fd + 1e-6;
    // (a comp may hold still before it moves - placement on the cut is checked in Premiere by AA.gfxCheck NEAR-MISS CUT;
    //  here: the comp must SHOW something on its first frame, or the clip looks like it starts frames after the cut)
    if (!visible0) bad.push("EMPTY FIRST FRAME: nothing visible at frame 0 - an element must be on screen (and moving) on the cut");
    // layers whose in-point sits late with an empty comp before them = the clip effectively starts after the cut
    var firstIn = null;
    for (var m = 1; m <= comp.numLayers; m++) { var M = comp.layer(m); if (AX._skip(M)) continue; if (firstIn === null || M.inPoint < firstIn) firstIn = M.inPoint; }
    if (firstIn !== null && firstIn > maxF * fd + 1e-6) bad.push("LATE LAYERS: the first layer starts at " + Math.round(firstIn / fd) + "f - trim the comp so content starts at 0");
    return bad.length ? "START RULE BROKEN in " + comp.name + ": " + bad.join("; ") : "start ok in " + comp.name + "";
};
AX._exprMotion = function (comp) { // expression-driven motion (wiggle / time) counts as moving
    for (var l = 1; l <= comp.numLayers; l++) if (!AX._skip(comp.layer(l)) && AX._hasExpr(comp.layer(l), 0)) return true;
    return false;
};

// ---- rule 3: layout / UI-UX ----
// o: {t: seconds (default AX.settleTime), tol: px (2), safe: fraction (0.05), centreZone: px (60), times: [extra seconds]}
AX.layoutCheck = function (comp, o) {
    o = o || {};
    var W = comp.width, H = comp.height, tol = o.tol || 2, safe = o.safe === undefined ? 0.05 : o.safe, zone = o.centreZone || Math.round(W * 0.03);
    var times = [o.t === undefined ? AX.settleTime(comp) : o.t].concat(o.times || []), bad = [], skipped = [];
    for (var ti = 0; ti < times.length; ti++) {
        var t = times[ti], els = [];
        for (var l = 1; l <= comp.numLayers; l++) {
            var L = comp.layer(l);
            if (AX._skip(L) || t < L.inPoint || t >= L.outPoint || AX._opacity(L, t) < 0.05) continue;
            var why = AX._rotated(L, t);
            if (why) { skipped.push(L.name + " (" + why + ")"); continue; }
            var r = AX._rect(L, t);
            if (!r) continue;
            var bg = r.w >= W * 0.9 && r.h >= H * 0.9;
            els.push({ L: L, r: r, text: L instanceof TextLayer, bg: bg, name: L.name });
        }
        var fg = [];
        for (var i = 0; i < els.length; i++) if (!els[i].bg) fg.push(els[i]);
        var at = " @" + Math.round(t / comp.frameDuration) + "f";
        // (a) meant-to-be-centred elements that are a few px off
        for (i = 0; i < fg.length; i++) {
            var dx = fg[i].r.cx - W / 2, dy = fg[i].r.cy - H / 2;
            if (Math.abs(dx) > tol && Math.abs(dx) <= zone) bad.push("OFF-CENTRE X " + fg[i].name + ": " + dx.toFixed(1) + " px from the centre line" + at);
            if (Math.abs(dy) > tol && Math.abs(dy) <= zone * 0.6 && fg[i].r.h > H * 0.04) bad.push("OFF-CENTRE Y " + fg[i].name + ": " + dy.toFixed(1) + " px from the middle" + at);
        }
        // (b) text inside a box: equal padding left/right and top/bottom; enough padding. Several texts stacked in ONE box
        //     (label + line, title + subtitle) are judged as a GROUP: the group is centred, each line is centred left/right.
        var boxes = [];
        for (i = 0; i < fg.length; i++) {
            if (!fg[i].text) continue;
            var T = fg[i].r, box = null;
            for (var j = 0; j < fg.length; j++) {
                if (j === i || fg[j].text) continue;
                var B = fg[j].r;
                if (B.l <= T.l + 0.5 && B.r >= T.r - 0.5 && B.t <= T.t + 0.5 && B.b >= T.b - 0.5 && (!box || B.w * B.h < box.r.w * box.r.h)) box = fg[j];
            }
            if (!box || (box.r.w > W * 0.8 && box.r.h > H * 0.5)) continue; // no box, or a big panel (not a pill/box around this text)
            var slot = null;
            for (var q = 0; q < boxes.length; q++) if (boxes[q].box === box) slot = boxes[q];
            if (!slot) { slot = { box: box, texts: [] }; boxes.push(slot); }
            slot.texts.push(fg[i]);
        }
        for (q = 0; q < boxes.length; q++) {
            var bx = boxes[q].box, B2 = bx.r, ts = boxes[q].texts, G = { l: 1e9, t: 1e9, r: -1e9, b: -1e9 }, hmax = 0;
            for (var u = 0; u < ts.length; u++) {
                var R1 = ts[u].r, pl = R1.l - B2.l, pr = B2.r - R1.r;
                G.l = Math.min(G.l, R1.l); G.t = Math.min(G.t, R1.t); G.r = Math.max(G.r, R1.r); G.b = Math.max(G.b, R1.b); hmax = Math.max(hmax, R1.h);
                if (Math.abs(pl - pr) > tol * 1.5) bad.push("TEXT NOT CENTRED IN BOX " + ts[u].name + " in " + bx.name + ": left " + pl.toFixed(1) + " vs right " + pr.toFixed(1) + " px" + at);
                if (Math.min(pl, pr) < R1.h * 0.35) bad.push("CRAMPED BOX " + bx.name + ": " + Math.min(pl, pr).toFixed(0) + " px side padding for " + R1.h.toFixed(0) + " px text (>= 0.5x text height)" + at);
            }
            var gt = G.t - B2.t, gb = B2.b - G.b, gh = G.b - G.t;
            if (Math.abs(gt - gb) > Math.max(4, gh * 0.12)) bad.push("TEXT NOT CENTRED IN BOX (vertical) " + (ts.length > 1 ? "group of " + ts.length + " lines" : ts[0].name) + " in " + bx.name + ": top " + gt.toFixed(1) + " vs bottom " + gb.toFixed(1) + " px" + at);
        }
        // (c) near-miss alignment: edges / centres 1-12 px apart should be identical
        var near = function (a, b) { var d = Math.abs(a - b); return d > tol && d <= 12; };
        for (i = 0; i < fg.length; i++) for (j = i + 1; j < fg.length; j++) {
            var A = fg[i].r, C = fg[j].r;
            var stacked = A.b <= C.t + 2 || C.b <= A.t + 2;
            if (!stacked) continue;
            if (near(A.cx, C.cx) && !near(A.l, C.l)) bad.push("MISALIGNED CENTRES " + fg[i].name + " / " + fg[j].name + ": " + Math.abs(A.cx - C.cx).toFixed(1) + " px" + at);
            else if (near(A.l, C.l) && Math.abs(A.cx - C.cx) > 12) bad.push("MISALIGNED LEFT EDGES " + fg[i].name + " / " + fg[j].name + ": " + Math.abs(A.l - C.l).toFixed(1) + " px" + at);
        }
        // (d) safe margins
        for (i = 0; i < fg.length; i++) {
            var R = fg[i].r, mx = W * safe, my = H * safe;
            if (R.l < mx - 0.5 || R.r > W - mx + 0.5 || R.t < my - 0.5 || R.b > H - my + 0.5) {
                if (R.r < 0 || R.l > W || R.b < 0 || R.t > H) continue; // fully off screen (parked before/after its move)
                bad.push("OUTSIDE SAFE AREA " + fg[i].name + " (keep " + Math.round(safe * 100) + " % margin = " + Math.round(mx) + " px)" + at);
            }
        }
        // (e) overlaps: text on text, or an element cutting partly across text (containment = a box, allowed)
        for (i = 0; i < fg.length; i++) for (j = i + 1; j < fg.length; j++) {
            if (!fg[i].text && !fg[j].text) continue;
            var P = fg[i].r, Q = fg[j].r;
            var ix = Math.min(P.r, Q.r) - Math.max(P.l, Q.l), iy = Math.min(P.b, Q.b) - Math.max(P.t, Q.t);
            if (ix <= 1 || iy <= 1) continue;
            var inPQ = P.l >= Q.l - 0.5 && P.r <= Q.r + 0.5 && P.t >= Q.t - 0.5 && P.b <= Q.b + 0.5;
            var inQP = Q.l >= P.l - 0.5 && Q.r <= P.r + 0.5 && Q.t >= P.t - 0.5 && Q.b <= P.b + 0.5;
            if (fg[i].text && fg[j].text) bad.push("TEXT OVERLAPS TEXT " + fg[i].name + " / " + fg[j].name + at);
            else if (!inPQ && !inQP) bad.push("OVERLAP " + fg[i].name + " / " + fg[j].name + ": " + ix.toFixed(0) + "x" + iy.toFixed(0) + " px cut across the text" + at);
        }
        // (f) uneven vertical rhythm in a column of 3+ stacked elements
        var col = [];
        for (i = 0; i < fg.length; i++) if (fg[i].text) col.push(fg[i]);
        col.sort(function (a, b) { return a.r.t - b.r.t; });
        if (col.length >= 3) {
            var gaps = [];
            for (i = 1; i < col.length; i++) if (Math.abs(col[i].r.cx - col[i - 1].r.cx) < 12 || Math.abs(col[i].r.l - col[i - 1].r.l) < 3) gaps.push(col[i].r.t - col[i - 1].r.b);
            if (gaps.length >= 2) {
                var gmin = gaps[0], gmax = gaps[0];
                for (i = 1; i < gaps.length; i++) { gmin = Math.min(gmin, gaps[i]); gmax = Math.max(gmax, gaps[i]); }
                if (gmax - gmin > Math.max(6, gmax * 0.3) && gmin >= 0) bad.push("UNEVEN SPACING between stacked lines: gaps " + gmin.toFixed(0) + "-" + gmax.toFixed(0) + " px (use one spacing value)" + at);
            }
        }
    }
    // (g) anything that scales or rotates must have its anchor on its own centre, else it drifts off its spot while animating
    for (var a2 = 1; a2 <= comp.numLayers; a2++) {
        var Z = comp.layer(a2);
        if (AX._skip(Z)) continue;
        var tr = Z.transform, anim = (tr.scale.numKeys > 0) || (tr.rotation && tr.rotation.numKeys > 0);
        if (!anim) continue;
        var t0 = AX.settleTime(comp), sr;
        try { sr = Z.sourceRectAtTime(t0, false); } catch (e) { continue; }
        if (!sr || sr.width <= 0) continue;
        var an = tr.anchorPoint.valueAtTime(t0, false), cx = sr.left + sr.width / 2, cy = sr.top + sr.height / 2;
        if (Math.abs(an[0] - cx) > Math.max(3, sr.width * 0.02) || Math.abs(an[1] - cy) > Math.max(3, sr.height * 0.02)) bad.push("ANCHOR OFF-CENTRE " + Z.name + " (scales/rotates around " + (an[0] - cx).toFixed(0) + "," + (an[1] - cy).toFixed(0) + " px from its centre) - AX.centerAnchor(layer)");
    }
    var uniq = [], seen = {};
    for (var u = 0; u < bad.length; u++) if (!seen[bad[u]]) { seen[bad[u]] = 1; uniq.push(bad[u]); }
    return (uniq.length ? "LAYOUT RULE BROKEN in " + comp.name + " (" + uniq.length + "):\n  " + uniq.slice(0, 40).join("\n  ") : "layout ok in " + comp.name)
        + (skipped.length ? "\n  (not measured, check the still by eye: " + skipped.slice(0, 10).join(", ") + ")" : "");
};

// ---- helpers ----
AX.centerAnchor = function (L, t) { // anchor to the layer's visual centre WITHOUT moving it on screen
    t = t === undefined ? L.containingComp.time : t;
    var sr = L.sourceRectAtTime(t, false), tr = L.transform, a = tr.anchorPoint.value, s = tr.scale.value;
    var c = [sr.left + sr.width / 2, sr.top + sr.height / 2], d = [(c[0] - a[0]) * s[0] / 100, (c[1] - a[1]) * s[1] / 100];
    if (tr.anchorPoint.numKeys) return L.name + ": anchor is keyed - not changed";
    tr.anchorPoint.setValue(a.length > 2 ? [c[0], c[1], a[2]] : c);
    if (tr.position.dimensionsSeparated) {
        var px = tr.property("ADBE Position_0"), py = tr.property("ADBE Position_1");
        if (px.numKeys) for (var i = 1; i <= px.numKeys; i++) px.setValueAtKey(i, px.keyValue(i) + d[0]); else px.setValue(px.value + d[0]);
        if (py.numKeys) for (var j = 1; j <= py.numKeys; j++) py.setValueAtKey(j, py.keyValue(j) + d[1]); else py.setValue(py.value + d[1]);
    } else if (tr.position.numKeys) {
        for (var k = 1; k <= tr.position.numKeys; k++) { var v = tr.position.keyValue(k); v[0] += d[0]; v[1] += d[1]; tr.position.setValueAtKey(k, v); }
    } else { var p = tr.position.value; p[0] += d[0]; p[1] += d[1]; tr.position.setValue(p); }
    return L.name + ": anchor centred";
};
AX.centerIn = function (L, comp, axis, t) { // move a layer (all its position keys) so its visual box is exactly centred
    t = t === undefined ? AX.settleTime(comp) : t; axis = axis || "x";
    var r = AX._rect(L, t); if (!r) return L.name + ": nothing to measure";
    var d = [axis.indexOf("x") >= 0 ? comp.width / 2 - r.cx : 0, axis.indexOf("y") >= 0 ? comp.height / 2 - r.cy : 0];
    if (L.parent) return L.name + ": parented - centre the parent instead (" + d[0].toFixed(1) + "," + d[1].toFixed(1) + " px off)";
    var tr = L.transform;
    if (tr.position.dimensionsSeparated) {
        var px = tr.property("ADBE Position_0"), py = tr.property("ADBE Position_1");
        if (px.numKeys) for (var i = 1; i <= px.numKeys; i++) px.setValueAtKey(i, px.keyValue(i) + d[0]); else px.setValue(px.value + d[0]);
        if (py.numKeys) for (var j = 1; j <= py.numKeys; j++) py.setValueAtKey(j, py.keyValue(j) + d[1]); else py.setValue(py.value + d[1]);
    } else if (tr.position.numKeys) {
        for (var k = 1; k <= tr.position.numKeys; k++) { var v = tr.position.keyValue(k); v[0] += d[0]; v[1] += d[1]; tr.position.setValueAtKey(k, v); }
    } else { var p = tr.position.value; p[0] += d[0]; p[1] += d[1]; tr.position.setValue(p); }
    return L.name + ": moved " + d[0].toFixed(1) + "," + d[1].toFixed(1) + " px";
};

// ---- rule 2: style fingerprint of built comps (aa_variety.py --built compares them) ----
AX._fp = function (comp) {
    var tok = {}, fd = comp.frameDuration, nT = 0, nS = 0, nA = 0, cam = 0;
    function add(k) { tok[k] = 1; }
    for (var l = 1; l <= comp.numLayers; l++) {
        var L = comp.layer(l);
        if (L instanceof CameraLayer) { cam = 1; add("camera"); continue; }
        if (AX._skip(L)) continue;
        var kind = L instanceof TextLayer ? "text" : (L instanceof ShapeLayer ? "shape" : "av");
        if (kind === "text") nT++; else if (kind === "shape") nS++; else nA++;
        var fx = L.property("ADBE Effect Parade");
        for (var e = 1; fx && e <= fx.numProperties; e++) add("fx:" + fx.property(e).matchName);
        var ks = AX._keys(L, [], 0);
        for (var k = 0; k < ks.length; k++) {
            var p = ks[k].p;
            add(kind + ":" + ks[k].n);
            if (p.numKeys >= 2) {
                var dur = Math.round((p.keyTime(2) - p.keyTime(1)) / fd / 3) * 3, inf = 0;
                try { inf = Math.round(p.keyOutTemporalEase(1)[0].influence / 10) * 10; } catch (x) {}
                add(kind + ":" + ks[k].n + ":" + dur + "f:" + inf);
            }
        }
        if (L.motionBlur) add("mblur");
        if (L.threeDLayer) add("3d");
    }
    add("mix:" + Math.min(nT, 4) + "t" + Math.min(nS, 6) + "s" + Math.min(nA, 4) + "a");
    var out = [];
    for (var key in tok) if (tok.hasOwnProperty(key)) out.push(key);
    return out;
};
AX._q = function (s) { return '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"'; };
// names: comp names IN TIMELINE ORDER; path: where to write the JSON (e.g. PROJ/_axis/qc/fingerprints.json)
AX.fingerprints = function (names, path) {
    var rows = [], miss = [];
    for (var i = 0; i < names.length; i++) {
        var c = null;
        for (var j = 1; j <= app.project.numItems; j++) { var it = app.project.item(j); if (it instanceof CompItem && it.name === names[i]) { c = it; break; } }
        if (!c) { miss.push(names[i]); continue; }
        var fp = AX._fp(c), q = [];
        for (var k = 0; k < fp.length; k++) q.push(AX._q(fp[k]));
        rows.push("{" + AX._q("name") + ":" + AX._q(c.name) + "," + AX._q("tokens") + ":[" + q.join(",") + "]}");
    }
    var f = new File(path); f.encoding = "UTF-8"; f.open("w"); f.write("[\n" + rows.join(",\n") + "\n]\n"); f.close();
    return rows.length + " fingerprints -> " + path + (miss.length ? " | missing comps: " + miss.join(", ") : "");
};

// ---- one call per comp: the gate before save / import ----
AX.designCheck = function (comp, o) {
    var r = [AX.startCheck(comp, o), AX.layoutCheck(comp, o), AX.textKeyCheck(comp)], bad = 0;
    for (var i = 0; i < r.length; i++) if (/BROKEN/.test(r[i])) bad++;
    return (bad ? "DESIGN FAIL (" + bad + "/3) " : "DESIGN OK ") + comp.name + "\n" + r.join("\n");
};

// =====================================================================================================================
// VIEWZ PROJECT (project.json "viewz": true) - disclaimer per the Viewz Disclaimer doc (references/viewz.md section 4)
//   ONE disclaimer as the last line of the hook (kind "hook"), + one at the start of the CTA when a platform / service is
//   pushed (kind "cta"). Never at the open, never repeated on every number.
//   AX.disclaimer(comp, {kind: "hook"|"cta", text: "<exact line>", start: s, dur: s, font: "Inter-Medium", label: "DISCLAIMER"})
//       style (references/viewz/disclaimer_style.png): lower third, dark smoked rounded box, small red monospace DISCLAIMER label,
//       the line in solid white with a drop shadow, fade in / fade out
//   AX.disclaimerCheck(comp, kind, text)  exact wording, readable size, hook <= 6 s, inside the safe area, fully visible
// =====================================================================================================================
AX.DISCLAIMER_LINES = {
    income: "Everyone's results are different, and what worked for me is not a promise of what you'll make.",
    trading: "This is not financial advice. Trading is risky and you can lose money.",
    tax: "This is general information, not tax advice for your situation. Talk to your own CPA."
};
AX.firstFont = function (names) { // first PostScript name that is really installed (AE 24+ app.fonts), else null
    for (var i = 0; i < names.length; i++) {
        try { if (app.fonts && app.fonts.getFontsByPostScriptName(names[i]).length) return names[i]; } catch (e) { return names[0]; }
    }
    return null;
};
AX._discMin = function (comp) { return Math.round(comp.height * 0.03); }; // the line: >= 3 % of the frame height (32 px at 1080p)
AX.disclaimer = function (comp, o) {
    o = o || {};
    var kind = o.kind || "hook", H = comp.height, W = comp.width, fd = comp.frameDuration;
    var text = o.text || AX.DISCLAIMER_LINES.income, size = o.size || Math.round(H * 0.034);
    var start = o.start || 0, dur = o.dur || (comp.duration - start), end = Math.min(comp.duration, start + dur);
    var maxW = W * 0.78;
    // the line (wraps to 2 lines inside 78 % of the width when long)
    var T = comp.layers.addBoxText([maxW, size * 3], text), st = T.property("Source Text"), d = st.value;
    try { d.resetCharStyle(); } catch (e0) {} d.fontSize = size; d.fillColor = [1, 1, 1]; d.justification = ParagraphJustification.CENTER_JUSTIFY; d.tracking = 0;
    d.leading = Math.round(size * 1.25);
    if (o.font) { try { d.font = o.font; } catch (e) {} }
    st.setValue(d); T.name = "DISCLAIMER line";
    var L = comp.layers.addText(o.label || "DISCLAIMER"), ls = L.property("Source Text"), ld = ls.value;
    try { ld.resetCharStyle(); } catch (e1) {} ld.fontSize = Math.round(size * 0.62); ld.fillColor = [0.93, 0.27, 0.27]; ld.justification = ParagraphJustification.CENTER_JUSTIFY; ld.tracking = 0;
    ld.font = AX.firstFont(o.labelFont ? [o.labelFont] : ["RobotoMono-Medium", "JetBrainsMono-Medium", "IBMPlexMono-Medium", "Consolas", "Menlo-Regular", "CourierNewPSMT"]) || ld.font;
    ls.setValue(ld); L.name = "DISCLAIMER label";
    var t1 = start + fd, rT = AX._rect(T, t1), rL = AX._rect(L, t1);
    var gap = Math.round(size * 0.45), padX = Math.round(size * 1.3), padY = Math.round(size * 0.75);
    var bw = Math.round(Math.max(rT.w, rL.w) + padX * 2), bh = Math.round(rL.h + gap + rT.h + padY * 2);
    var B = comp.layers.addShape(); B.name = "DISCLAIMER box";
    var g = B.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
    var rect = g.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
    rect.property("ADBE Vector Rect Size").setValue([bw, bh]); rect.property("ADBE Vector Rect Roundness").setValue(Math.round(size * 0.55));
    var fill = g.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
    fill.property("ADBE Vector Fill Color").setValue([0.12, 0.12, 0.13]); fill.property("ADBE Vector Fill Opacity").setValue(80);
    var cy = o.y || Math.round(H - H * 0.07 - bh / 2);                      // lower third, inside the safe area
    B.transform.position.setValue([W / 2, cy]);
    var top = cy - bh / 2 + padY;
    function place(Lr, r, ycen) { var p = Lr.transform.position.value; Lr.transform.position.setValue([p[0] + (W / 2 - r.cx), p[1] + (ycen - r.cy)]); }
    place(L, rL, top + rL.h / 2);
    place(T, rT, top + rL.h + gap + rT.h / 2);
    // drop shadow on the line (Viewz doc: "solid text, drop shadow")
    var sh = T.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
    sh.property("ADBE Drop Shadow-0002").setValue(60); sh.property("ADBE Drop Shadow-0004").setValue(Math.max(2, Math.round(size * 0.06)));
    sh.property("ADBE Drop Shadow-0005").setValue(Math.round(size * 0.25));
    var layers = [B, L, T];
    for (var i = 0; i < layers.length; i++) { layers[i].inPoint = start; layers[i].outPoint = end; }
    L.parent = B; T.parent = B; L.moveBefore(B); T.moveBefore(L);
    // fade in / fade out (6 frames) on the box; label + line ride along via opacity expression
    var op = B.transform.opacity;
    op.setValueAtTime(start, 20); op.setValueAtTime(start + 6 * fd, 100); // starts at 20 %: visible on its first frame (no empty first frame), still a fade
    if (end - start > 18 * fd) { op.setValueAtTime(end - 6 * fd, 100); op.setValueAtTime(end, 0); }
    for (var k = 1; k <= op.numKeys; k++) { var ez = new KeyframeEase(0, 75); op.setTemporalEaseAtKey(k, [ez], [ez]); }
    L.transform.opacity.expression = 'thisComp.layer("' + B.name + '").transform.opacity';
    T.transform.opacity.expression = 'thisComp.layer("' + B.name + '").transform.opacity';
    return AX.disclaimerCheck(comp, kind, text);
};
AX.disclaimerCheck = function (comp, kind, text) {
    kind = kind || "hook";
    var found = null, bad = [], fd = comp.frameDuration;
    for (var l = 1; l <= comp.numLayers; l++) {
        var L = comp.layer(l);
        if (!(L instanceof TextLayer) || !L.enabled) continue;
        var s = String(L.property("Source Text").value.text).replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
        if (/results are different|not financial advice|not tax advice|not a promise|results vary|disclaim/i.test(s) && !/^disclaimer$/i.test(s)) { found = L; break; }
    }
    if (!found) return "DISCLAIMER MISSING in " + comp.name + ": AX.disclaimer(comp, {kind: '" + kind + "', text: ...})";
    var s2 = String(found.property("Source Text").value.text).replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
    if (text && s2 !== text) bad.push("wording must be exactly '" + text + "' (is '" + s2 + "')");
    var t = Math.max(found.inPoint, 0) + 8 * fd, sc = 1;
    for (var x = found; x; x = x.parent) sc *= x.transform.scale.valueAtTime(t, false)[1] / 100;
    var px = found.property("Source Text").value.fontSize * sc, min = AX._discMin(comp);
    if (px < min) bad.push("too small to read: " + px.toFixed(0) + " px (min " + min + " px at " + comp.height + "p)");
    var on = Math.min(found.outPoint, comp.duration) - Math.max(found.inPoint, 0);
    if (kind === "hook" && on > 6.01) bad.push("hook disclaimer on screen " + on.toFixed(1) + " s - one sentence, under 5 s (match the spoken line)");
    var r = AX._rect(found, t), m = 0.05;
    if (r && (r.l < comp.width * m || r.r > comp.width * (1 - m) || r.t < comp.height * m || r.b > comp.height * (1 - m))) bad.push("outside the 5 % safe area");
    if (AX._opacity(found, t) < 0.95) bad.push("not fully visible 8 frames after it starts");
    if (!found.property("ADBE Effect Parade").property("ADBE Drop Shadow")) bad.push("no drop shadow on the line (Viewz style)");
    return bad.length ? "DISCLAIMER RULE BROKEN in " + comp.name + ": " + bad.join("; ") : "disclaimer ok in " + comp.name + " (" + kind + ", " + px.toFixed(0) + " px, " + on.toFixed(1) + " s)";
};

// =====================================================================================================================
// PERFORMANCE (editor 2026-11-30: "the project gets heavier, we can't play it back") - with ZERO effect on final quality.
//   AX.perfCheck(comp, {seqW, seqH, fix: true})
//       reports what makes the comp slow; with fix:true applies ONLY changes that cannot change the rendered pixels:
//         - comp preview resolution Half (Quarter at 4K+)   [preview only - Dynamic Link / export always render Full]
//       everything else is REPORTED for Claude to fix by hand without changing the look:
//         - comp bigger than the sequence (unless a camera push-in needs it), images far bigger than their largest on-screen size
//           (incl. animated scale) -> downscale the file (aa_imgfit.py), expressions driven by time on many layers -> AX.bakeExpressions,
//           heavy effects listed (NEVER swapped for lighter-looking ones), motion blur / 3D / DOF noted (never turned down)
//   AX.bakeExpressions(comp, {layers: [names] | all})  time-based expressions -> one keyframe per frame (pixel-identical), expression off; layers with motion blur are left alone
// =====================================================================================================================
AX.HEAVY_FX = { "ADBE Gaussian Blur 2": "Gaussian Blur", "ADBE Glo2": "Glow", "ADBE Mosaic": "Mosaic", "ADBE Camera Lens Blur": "Camera Lens Blur",
    "ADBE Turbulent Displace": "Turbulent Displace", "ADBE Fractal Noise": "Fractal Noise", "ADBE Radial Blur": "Radial Blur",
    "ADBE Motion Blur": "Directional Blur", "CC Particle World": "CC Particle World", "ADBE Drop Shadow": "Drop Shadow",
    "ADBE Displacement Map": "Displacement Map", "ADBE Lens Flare": "Lens Flare", "ADBE Echo": "Echo", "Pixel Motion Blur": "Pixel Motion Blur",
    "ADBE Lumetri": "Lumetri", "ADBE Noise": "Noise", "ADBE Bulge": "Bulge" };
AX._timeExpr = /\b(time|wiggle|loopOut|loopIn|valueAtTime|random|noise|posterizeTime)\b/;
AX._exprProps = function (group, out, depth) {
    if (depth > 12) return out;
    for (var i = 1; i <= group.numProperties; i++) {
        var p = group.property(i);
        if (!p) continue;
        if (p.propertyType === PropertyType.PROPERTY) { try { if (p.canSetExpression && p.expressionEnabled && p.expression !== "") out.push(p); } catch (e) {} }
        else { try { AX._exprProps(p, out, depth + 1); } catch (e2) {} }
    }
    return out;
};
AX._maxScale = function (L) { // largest scale (%) the layer ever reaches, through its parents
    var s = 100, tr = L.transform.scale, i, m = 0;
    if (tr.numKeys) { for (i = 1; i <= tr.numKeys; i++) m = Math.max(m, Math.abs(tr.keyValue(i)[0]), Math.abs(tr.keyValue(i)[1])); }
    else m = Math.max(Math.abs(tr.value[0]), Math.abs(tr.value[1]));
    s = m;
    if (L.parent) s = s * AX._maxScale(L.parent) / 100;
    return s;
};
AX.perfCheck = function (comp, o) {
    o = o || {};
    var notes = [], fixed = [], nLayers = 0, fx = {}, exprLayers = [], mb = 0, three = 0, cam = null, big = [];
    var seqW = o.seqW || 1920, seqH = o.seqH || 1080;
    if (comp.width > seqW * 1.01 || comp.height > seqH * 1.01) notes.push("comp " + comp.width + "x" + comp.height + " is bigger than the sequence " + seqW + "x" + seqH + " - build at sequence size unless a camera push-in needs the extra pixels");
    for (var l = 1; l <= comp.numLayers; l++) {
        var L = comp.layer(l);
        nLayers++;
        if (L instanceof CameraLayer) { cam = L; continue; }
        if (L.motionBlur) mb++;
        if (L.threeDLayer) three++;
        var parade = L.property("ADBE Effect Parade");
        for (var e = 1; parade && e <= parade.numProperties; e++) {
            var ef = parade.property(e);
            if (ef.enabled && AX.HEAVY_FX[ef.matchName]) fx[AX.HEAVY_FX[ef.matchName]] = (fx[AX.HEAVY_FX[ef.matchName]] || 0) + 1;
        }
        var ex = AX._exprProps(L, [], 0), tex = 0;
        for (var k = 0; k < ex.length; k++) if (AX._timeExpr.test(ex[k].expression)) tex++;
        if (tex) exprLayers.push(L.name + " (" + tex + ")");
        if (L.source && L.source instanceof FootageItem && L.source.width && L.source.height && L.source.mainSource && (L.source.mainSource.isStill || L.source.duration === 0)) {
            var shown = Math.max(L.source.width, L.source.height) * AX._maxScale(L) / 100;   // largest on-screen size in comp px
            var need = Math.ceil(Math.max(shown, 1));
            if (Math.max(L.source.width, L.source.height) > need * 2.05) big.push(L.source.name + " " + L.source.width + "x" + L.source.height + " shown at max ~" + need + " px -> downscale to " + (need * 2) + " px (aa_imgfit.py)");
        }
        if (L.source && L.source instanceof CompItem) {
            var sub = AX.perfCheck(L.source, { seqW: L.source.width, seqH: L.source.height, fix: o.fix, _child: true });
            if (/HEAVY/.test(sub)) notes.push("precomp " + L.source.name + ": " + sub.split("\n")[0]);
        }
    }
    var fxList = [];
    for (var f in fx) if (fx.hasOwnProperty(f)) fxList.push(fx[f] + "x " + f);
    if (fxList.length) notes.push("heavy effects: " + fxList.join(", ") + " (keep the look - never swap for a lighter effect; precompose static ones)");
    if (exprLayers.length >= 4) notes.push("time-based expressions on " + exprLayers.length + " layers: " + exprLayers.slice(0, 8).join(", ") + " -> AX.bakeExpressions(comp) (pixel-identical keyframes)");
    if (big.length) notes.push("oversized images: " + big.slice(0, 8).join("; "));
    if (mb > 8) notes.push("motion blur on " + mb + " layers - keep it only on layers that move fast (never lower the samples)");
    if (cam) { try { if (cam.cameraOption.depthOfField.value) notes.push("3D camera with depth of field (" + three + " 3D layers) - heavy by nature; keep the look"); } catch (e3) {} }
    if (nLayers > 60) notes.push(nLayers + " layers - precompose groups that never change together");
    if (o.fix !== false) {
        var want = comp.width >= 3000 ? [4, 4] : [2, 2];
        if (comp.resolutionFactor[0] < want[0]) { comp.resolutionFactor = want; fixed.push("preview resolution " + (want[0] === 4 ? "Quarter" : "Half") + " (preview only)"); }
    }
    if (o._child) return (notes.length ? "HEAVY " : "light ") + comp.name;
    return (notes.length ? "PERF: HEAVY " : "PERF ok ") + comp.name + (fixed.length ? " | fixed (no quality change): " + fixed.join(", ") : "")
        + (notes.length ? "\n  " + notes.join("\n  ") : "");
};
AX.bakeExpressions = function (comp, o) {
    o = o || {};
    var n = 0, skipped = [], fd = comp.frameDuration, names = o.layers ? "|" + o.layers.join("|") + "|" : null;
    for (var l = 1; l <= comp.numLayers; l++) {
        var L = comp.layer(l);
        if (names && names.indexOf("|" + L.name + "|") < 0) continue;
        if (L.motionBlur) { skipped.push(L.name); continue; }   // motion blur samples BETWEEN frames: baking would change the blur, so leave it
        var ex = AX._exprProps(L, [], 0);
        for (var k = 0; k < ex.length; k++) {
            var p = ex[k];
            if (!AX._timeExpr.test(p.expression) || p.propertyValueType === PropertyValueType.NO_VALUE || p.propertyValueType === PropertyValueType.CUSTOM_VALUE) continue;
            var a = Math.max(0, L.inPoint), b = Math.min(comp.duration, L.outPoint), times = [], vals = [];
            for (var t = a; t < b + fd / 2; t += fd) { times.push(t); vals.push(p.valueAtTime(t, false)); }
            var expr = p.expression;
            p.expressionEnabled = false;
            while (p.numKeys) p.removeKey(1);
            p.setValuesAtTimes(times, vals);
            for (var q = 1; q <= p.numKeys; q++) { try { p.setInterpolationTypeAtKey(q, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR); } catch (e) {} }
            p.expression = "// baked by AX.bakeExpressions (was: " + expr.replace(/\r?\n/g, " ").substring(0, 120) + ")";
            p.expressionEnabled = false;
            n++;
        }
    }
    return n + " expressions baked to keyframes in " + comp.name + " (pixel-identical; original kept as a comment)" + (skipped.length ? " | left live (motion blur on, baking would change the blur): " + skipped.join(", ") : "");
};

// =====================================================================================================================
// CLIENT SCENE LIBRARY - approved looks (roadmap, disclaimer, title card, lower third...) saved into the client's kit so the next
// video starts from what the client already approved. Index + stills are handled by aa_library.py.
//   AX.saveToLibrary(["RM_card", "DISCLAIMER_HOOK"], "<kit>/library/<name>.aep")  saves ONLY those comps (+ what they use) as a
//       small library .aep, then reopens the project you were in. The working project itself is never changed (saved first).
//   AX.importFromLibrary("<kit>/library/<name>.aep")  imports a library .aep into a folder "_LIBRARY <name>" of the open project.
// Reuse = start from the approved comp and change the content; still vary the motion per scene (variety gate still applies).
// =====================================================================================================================
AX.saveToLibrary = function (names, libPath) {
    return AX.run(function () {
        if (!app.project.file) return "save the working project first (AX.saveAs) - it is reopened afterwards";
        var lib = new File(libPath);
        if (lib.exists) return "REFUSED: " + libPath + " exists - pick a new name (library entries are never overwritten)";
        var work = app.project.file, keep = [];
        for (var i = 0; i < names.length; i++) {
            for (var j = 1; j <= app.project.numItems; j++) { var it = app.project.item(j); if (it instanceof CompItem && it.name === names[i]) { keep.push(it); break; } }
        }
        if (keep.length !== names.length) return "MISSING comps: found " + keep.length + " of " + names.length;
        app.project.save();
        app.project.reduceProject(keep);            // removes everything the kept comps do not use (in memory only)
        app.project.save(lib);                       // = save as the library file
        app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES);
        app.open(work);                              // back to the untouched working project
        return "library saved: " + lib.fsName + " (" + keep.length + " comps); reopened " + work.fsName;
    });
};
AX.importFromLibrary = function (libPath) {
    return AX.run(function () {
        var f = new File(libPath);
        if (!f.exists) return "missing " + libPath;
        var io = new ImportOptions(f);
        var folder = app.project.importFile(io);
        try { folder.name = "_LIBRARY " + f.name.replace(/\.aep$/i, ""); } catch (e) {}
        return "imported " + f.name + " into folder " + folder.name;
    });
};

// ---- rule 24.5: hook style dump. Before the editor tweaks the hook and again after -> aa_gates.py hookstyle PROJ a.json b.json ----
// AX.styleDump(["HOOK_01", "HOOK_02"], "PROJ/_axis/hook_style/claude.json")   (precomps inside are dumped too)
AX._j = function (v) {
    if (v === null || v === undefined) return "null";
    if (typeof v === "number") return isFinite(v) ? String(Math.round(v * 1000) / 1000) : "null";
    if (typeof v === "boolean") return v ? "true" : "false";
    if (typeof v === "string") return AX._q(v);
    if (v instanceof Array) { var a = []; for (var i = 0; i < v.length; i++) a.push(AX._j(v[i])); return "[" + a.join(",") + "]"; }
    var o = [];
    for (var k in v) if (v.hasOwnProperty(k)) o.push(AX._q(k) + ":" + AX._j(v[k]));
    return "{" + o.join(",") + "}";
};
AX._ppath = function (p) { var n = [], x = p; while (x && x.parentProperty) { n.unshift(x.matchName); x = x.parentProperty; } return n.join("/"); };
AX._numVal = function (v) { return (typeof v === "number" || v instanceof Array) ? v : null; };
AX._styleProps = function (group, out, depth) {
    if (depth > 12) return out;
    for (var i = 1; i <= group.numProperties; i++) {
        var p = group.property(i);
        if (!p) continue;
        if (p.propertyType === PropertyType.PROPERTY) {
            try {
                var vt = p.propertyValueType;
                if (vt === PropertyValueType.NO_VALUE || vt === PropertyValueType.CUSTOM_VALUE || vt === PropertyValueType.MARKER ||
                    vt === PropertyValueType.SHAPE || vt === PropertyValueType.TEXT_DOCUMENT || vt === PropertyValueType.LAYER_INDEX ||
                    vt === PropertyValueType.MASK_INDEX) continue;
                if (!(p.numKeys > 0 || p.isModified)) continue;
                var rec = { n: AX._ppath(p) };
                if (p.numKeys > 0) {
                    rec.v = AX._numVal(p.keyValue(1));
                    rec.keys = [];
                    for (var k = 1; k <= p.numKeys; k++) {
                        var kk = { t: p.keyTime(k), v: AX._numVal(p.keyValue(k)) };
                        try { kk.inInf = p.keyInTemporalEase(k)[0].influence; kk.outInf = p.keyOutTemporalEase(k)[0].influence; } catch (e1) {}
                        rec.keys.push(kk);
                    }
                } else rec.v = AX._numVal(p.value);
                out.push(rec);
            } catch (e) {}
        } else { try { AX._styleProps(p, out, depth + 1); } catch (e2) {} }
    }
    return out;
};
AX._textStyle = function (L) {
    try {
        var td = L.property("ADBE Text Properties").property("ADBE Text Document").value, r = {};
        try { r.font = td.font; } catch (a) {}
        try { r.size = td.fontSize; } catch (b) {}
        try { r.tracking = td.tracking; } catch (c) {}
        try { r.leading = td.autoLeading ? "auto" : td.leading; } catch (d) {}
        try { if (td.applyFill) r.fill = [Math.round(td.fillColor[0] * 255), Math.round(td.fillColor[1] * 255), Math.round(td.fillColor[2] * 255)]; } catch (f) {}
        try { r.just = String(td.justification); } catch (g) {}
        try { r.caps = td.allCaps ? true : false; } catch (h) {}
        return r;
    } catch (e) { return null; }
};
AX.styleDump = function (names, path) {
    var comps = [], seen = {}, miss = [];
    var addComp = function (c) {
        if (!c || seen[c.id]) return;
        seen[c.id] = 1; comps.push(c);
        for (var l = 1; l <= c.numLayers; l++) { var L = c.layer(l); try { if (L.source instanceof CompItem) addComp(L.source); } catch (e) {} }
    };
    for (var i = 0; i < names.length; i++) {
        var f = null;
        for (var j = 1; j <= app.project.numItems; j++) { var it = app.project.item(j); if (it instanceof CompItem && it.name === names[i]) { f = it; break; } }
        if (f) addComp(f); else miss.push(names[i]);
    }
    var rows = [];
    for (var c = 0; c < comps.length; c++) {
        var C = comps[c], layers = [], used = {};
        for (var m = 1; m <= C.numLayers; m++) {
            var L2 = C.layer(m), nm = L2.name;
            if (used[nm]) nm = nm + " #" + m;
            used[nm] = 1;
            var rec = { name: nm, type: (L2 instanceof TextLayer ? "text" : (L2 instanceof ShapeLayer ? "shape" : (L2 instanceof CameraLayer ? "camera" : "av"))),
                        inPoint: L2.inPoint, outPoint: L2.outPoint, enabled: L2.enabled, props: AX._styleProps(L2, [], 0) };
            if (L2 instanceof TextLayer) rec.text = AX._textStyle(L2);
            layers.push(rec);
        }
        rows.push(AX._j({ name: C.name, fps: C.frameRate, w: C.width, h: C.height, duration: C.duration, layers: layers }));
    }
    var fo = new File(path); fo.parent.create(); fo.encoding = "UTF-8"; fo.open("w"); fo.write("[\n" + rows.join(",\n") + "\n]\n"); fo.close();
    return comps.length + " comps dumped -> " + path + (miss.length ? " | missing: " + miss.join(", ") : "");
};

// ---- rule 24.8: what aa_prerender.py needs per comp (one file per .aep; save the project first) ----
// AX.prerenderInfo(["BODY_01", ...], "PROJ/_axis/prerender_info_<aep name>.json")
AX.prerenderInfo = function (names, path) {
    if (!app.project.file) return "SAVE THE PROJECT FIRST (aerender reads the .aep from disk)";
    var rows = [], miss = [];
    for (var i = 0; i < names.length; i++) {
        var C = null;
        for (var j = 1; j <= app.project.numItems; j++) { var it = app.project.item(j); if (it instanceof CompItem && it.name === names[i]) { C = it; break; } }
        if (!C) { miss.push(names[i]); continue; }
        var kind = "overlay";
        for (var l = C.numLayers; l >= 1; l--) {   // bottom-most visible layer: full-frame and opaque = a full-screen scene
            var L = C.layer(l);
            if (!L.enabled || L.adjustmentLayer || L.guideLayer || L instanceof CameraLayer || L instanceof LightLayer) continue;
            try { if (L.isTrackMatte) continue; } catch (e) {}
            var full = false;
            try {
                var r = L.sourceRectAtTime(0, false), sc = L.transform.scale.value;
                var w = r.width * sc[0] / 100, h = r.height * sc[1] / 100;
                var opaque = (L instanceof ShapeLayer) || (L.source && L.source.mainSource instanceof SolidSource) ||
                             (L.source && L.source.mainSource && L.source.mainSource.hasAlpha === false);
                full = opaque && w >= C.width - 2 && h >= C.height - 2 && L.inPoint <= 0.01 && L.outPoint >= C.duration - 0.05 && L.transform.opacity.value >= 99;
            } catch (e2) {}
            kind = full ? "full" : "overlay";
            break;
        }
        var sf = 0;
        try { sf = C.displayStartFrame; } catch (e3) { sf = Math.round(C.displayStartTime * C.frameRate); }
        rows.push(AX._j({ name: C.name, aep: app.project.file.fsName, duration: C.duration, fps: C.frameRate, startFrame: sf, w: C.width, h: C.height, kind: kind }));
    }
    var fo = new File(path); fo.parent.create(); fo.encoding = "UTF-8"; fo.open("w"); fo.write("[\n" + rows.join(",\n") + "\n]\n"); fo.close();
    return rows.length + " comps -> " + path + (miss.length ? " | missing: " + miss.join(", ") : "");
};
// ANIMATION QC (hard rule 26, owner 2026-12-18, references/animation.md). Reads every keyframe, fails what the
// principles forbid. o = {kind: "full"|"overlay", noShadow: true (brand has no shadows), allowTravel: false}
// Layer comment tags: "travel: <why>" = a move that IS the idea (connect / send / make room / swap); "focus" = the one camera move
// that changes what we look at. Anything else that moves is drift.
AX.motionCheck = function (comp, o) {
    o = o || {};
    var bad = [], warn = [], lastKey = 0, n = comp.numLayers, moveDirs = {};
    function keyed(p) { return p && p.numKeys > 1; }
    function span(p) { // biggest change between any two keys (px or %)
        var mx = 0; for (var k = 1; k < p.numKeys; k++) { var a = p.keyValue(k), b = p.keyValue(k + 1), d = 0;
            if (a instanceof Array) { for (var i = 0; i < Math.min(2, a.length); i++) d += (a[i] - b[i]) * (a[i] - b[i]); d = Math.sqrt(d); } else d = Math.abs(a - b);
            mx = Math.max(mx, d); } return mx; }
    function tags(L) { var c = String(L.comment || ""); return { travel: /\btravel\b/i.test(c), focus: /\bfocus\b/i.test(c) || /FOCUS/.test(L.name) }; }
    function chain(L) { var a = []; var p = L.parent; while (p) { a.push(p); p = p.parent; } return a; }
    var kids = {}; for (var l = 1; l <= n; l++) { var P = comp.layer(l).parent; while (P) { kids[P.index] = (kids[P.index] || 0) + 1; P = P.parent; } }
    if (comp.motionBlur) bad.push("comp motion blur ON");
    for (var l2 = 1; l2 <= n; l2++) {
        var L = comp.layer(l2), tr = L.property("ADBE Transform Group"), tg = tags(L), isText = L instanceof TextLayer;
        if (!tr) continue;
        if (L.motionBlur) bad.push(L.name + ": motion blur ON");
        var pos = tr.property("ADBE Position"), sc = tr.property("ADBE Scale"), rot = tr.property("ADBE Rotate Z"), op = tr.property("ADBE Opacity");
        try { if (pos.dimensionsSeparated) pos = null; } catch (e) {}
        var props = [pos, sc, rot, op];
        for (var q = 0; q < props.length; q++) if (props[q] && props[q].numKeys) lastKey = Math.max(lastKey, props[q].keyTime(props[q].numKeys));
        // text never moves: no transform keys on it or on anything it hangs from (unless that parent is the focus camera)
        if (isText) {
            if (keyed(pos) || keyed(sc) || keyed(rot)) bad.push(L.name + ": TEXT MOVES (position/scale/rotation keys) - words appear in place and stay still");
            var ch = chain(L); for (var c = 0; c < ch.length; c++) { var pt = ch[c].property("ADBE Transform Group"), ft = tags(ch[c]);
                var ppos = pt.property("ADBE Position"), psc = pt.property("ADBE Scale"), big = false; // a card may rise <= 24 px / settle <= 12 % with its text on it (animation.md)
                try { big = (keyed(ppos) && !ppos.dimensionsSeparated && span(ppos) > 24) || (keyed(psc) && span(psc) > 12) || (ppos.dimensionsSeparated && (pt.property("ADBE Position_0").numKeys > 1 || pt.property("ADBE Position_1").numKeys > 1)); } catch (eB) { big = true; }
                if (!ft.focus && !ft.travel && big) { bad.push(L.name + ": TEXT RIDES A MOVING PARENT (" + ch[c].name + ")"); break; } }
            if (o.kind === "overlay" && (keyed(pos) || keyed(sc))) bad.push(L.name + ": CAPTION MOVES - captions are dead still");
        }
        // drift: position travel without a reason
        if (keyed(pos) && !tg.travel && !tg.focus) {
            var d = span(pos);
            if (d > 24) { bad.push(L.name + ": DRIFT " + Math.round(d) + " px with no reason (tag the comment 'travel: why' only if the move IS the idea)");
                var a0 = pos.keyValue(1), a1 = pos.keyValue(pos.numKeys), dir = (a1[0] > a0[0] + 2 ? "R" : (a1[0] < a0[0] - 2 ? "L" : "")) + (a1[1] > a0[1] + 2 ? "D" : (a1[1] < a0[1] - 2 ? "U" : ""));
                moveDirs[dir] = (moveDirs[dir] || 0) + 1; }
        }
        // camera push: a parent of most layers that scales / moves without being a focus change
        if ((kids[L.index] || 0) >= Math.max(3, 0.5 * n) && (keyed(sc) || keyed(pos)) && !tg.focus) bad.push(L.name + ": CAMERA PUSH on everything - the camera only moves to change focus (comment 'focus')");
        // entrances: scale pops / big scale-ins are not "in place"
        if (keyed(sc) && !tg.travel && !tg.focus && span(sc) > 12) bad.push(L.name + ": SCALE-IN " + Math.round(span(sc)) + " % (appear in place: <= 12 %)");
        // fades: in place = short; a long fade reads as mush
        if (keyed(op)) for (var k = 1; k < op.numKeys; k++) { var dt = op.keyTime(k + 1) - op.keyTime(k), v0 = op.keyValue(k), v1 = op.keyValue(k + 1);
            if (v0 < v1 && op.keyOutInterpolationType(k) !== KeyframeInterpolationType.HOLD && dt > 0.75) warn.push(L.name + ": slow fade-in " + dt.toFixed(2) + " s"); }
        // shadows the brand does not allow (captions over A-roll may keep a halo named 'halo')
        if (o.noShadow) { var fx = L.property("ADBE Effect Parade"); if (fx) for (var e = 1; e <= fx.numProperties; e++)
            if (fx.property(e).matchName === "ADBE Drop Shadow" && !(o.kind === "overlay" && isText && /halo/i.test(fx.property(e).name))) bad.push(L.name + ": DROP SHADOW (brand: no shadows)"); }
    }
    for (var dk in moveDirs) if (moveDirs[dk] >= 3) bad.push("PATTERN: " + moveDirs[dk] + " layers drift the same way (" + dk + ") - motion copied, not motivated");
    if (o.kind !== "overlay" && comp.duration - lastKey < 0.8 && comp.duration > 2.5) warn.push("no still hold at the end (" + (comp.duration - lastKey).toFixed(2) + " s after the last key; hold >= 0.8 s so it can be read)");
    var out = bad.length ? "MOTION QC FAIL " + comp.name + ": " + bad.slice(0, 14).join(" | ") + (bad.length > 14 ? " | +" + (bad.length - 14) + " more" : "") : "MOTION OK " + comp.name;
    if (warn.length) out += " || look: " + warn.slice(0, 6).join(" | ");
    return out;
};
// 8 fps stills for the motion strip (aa_motion_strip.py): PROJ/_axis/qc/motion/<comp>/fNNN.png. Async: keep the project open until written.
AX.motionFrames = function (comp, dir, fps) {
    fps = fps || 8; var step = Math.max(1, Math.round(comp.frameRate / fps)), safe = comp.name.replace(/[^A-Za-z0-9_\-]/g, "_");
    var d = new Folder(dir + "/" + safe); d.create(); var old = d.getFiles("*.png"); for (var z = 0; z < old.length; z++) old[z].remove();
    var nfr = Math.round(comp.duration * comp.frameRate), files = [], mf = new File(d.fsName + "/_step.txt"); mf.open("w"); mf.write(String(step / comp.frameRate)); mf.close();
    for (var f = 0, i = 0; f < nfr; f += step, i++) { var fl = new File(d.fsName.replace(/\\/g, "/") + "/f" + ("00" + i).slice(-3) + ".png"); comp.saveFrameToPng(f / comp.frameRate, fl); files.push(fl.fsName); }
    return files;
};
