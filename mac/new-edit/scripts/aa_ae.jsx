// Action Axis - After Effects project handling with NO dialogs (every modal box blocks full automation).
// Run inside AE (AE MCP run-script, or BridgeTalk from Premiere). Wrap your own build code the same way:
//   $.evalFile("<skill>/scripts/aa_ae.jsx"); AX.run(function () { ...build comps...; });  AX.saveAs("<path>_V2.aep"); AX.close();
// Rules: one AE project per graphics group, kept small; save + close before Premiere imports it (Dynamic Link);
// never open a group .aep just to look at it (it knocks its Dynamic Link items offline); never render unless the editor asks.
// DESIGN GATE (every comp, before save/import): AX.designCheck(comp) = AX.startCheck + AX.layoutCheck + AX.textKeyCheck; batch: AX.fingerprints -> aa_variety.py --built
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
// AX.textEvo(layer, {start: s, dur: 0.8, delay: 1.2 (frames per character), dir: 1..6, set: {"<param name>": value}})
//   dir: 1 left->right  2 right->left  3 centre out  4 edges in  5 random  6 (see the template)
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
    src.copyToComp(comp);
    var L = comp.layer(1); // copyToComp puts the copy on top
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
    L.motionBlur = true;
    var fx = L.property("ADBE Effect Parade").property("TextEvo");
    var byWhat = o.by || "words", nUnits = String(L.property("Source Text").value.text).replace(/^\s+|\s+$/g, "").split(/\s+/).length;
    L.property("ADBE Text Properties").property("ADBE Text Animators").property(1).property("ADBE Text Selectors").property(1)
        .property("ADBE Text Range Type2").setValue({ chars: 1, nospace: 2, words: 3, lines: 4 }[byWhat] || 3);
    if (o.speak !== undefined && nUnits > 1) o.delay = o.speak * comp.frameRate / (nUnits - 1); // words appear as fast as he says them
    if (o.delay !== undefined) fx.property(2).setValue(o.delay);
    fx.property(38).setValue(0); // Opacity: always 0, or the whole sentence ghosts in before its words arrive
    // where the words come from: differs per sentence unless o.come / o.dist are given (fx 13 = Position X, 14 = Position Y)
    var cycle = [["down", 40], ["right", 30], ["down", 28], ["right", 26], ["down", 34], ["right", 32], ["down", 30], ["right", 28]], seen = 0, h = 0; // editor: text never comes from up or left
    for (var cl = 1; cl <= comp.numLayers; cl++) if (comp.layer(cl) instanceof TextLayer && comp.layer(cl).property("ADBE Effect Parade").property("TextEvo")) seen++;
    for (var ch = 0; ch < comp.name.length; ch++) h += comp.name.charCodeAt(ch);
    var pick = cycle[(seen - 1 + h) % cycle.length], come = o.come === "right" || o.come === "down" ? o.come : pick[0], dist = Math.abs(o.dist !== undefined ? o.dist : pick[1]);
    fx.property(13).setValue(come === "right" ? dist : 0);
    fx.property(14).setValue(come === "down" ? dist : 0);
    if (o.dir !== undefined) fx.property(3).setValue(o.dir);
    for (var nm in (o.set || {})) { var pr = fx.property(isNaN(nm) ? nm : Number(nm)); if (pr) pr.setValue(o.set[nm]); } // use the index from AX.textEvoParams: names like "Y" repeat
    var prog = AX._tevoProgress(fx), t0 = o.start !== undefined ? o.start : layer.inPoint, d = o.dur || (byWhat === "words" ? 0.5 : 0.8);
    var v0 = prog.numKeys ? prog.keyValue(1) : 0, v1 = prog.numKeys ? prog.keyValue(prog.numKeys) : 100;
    while (prog.numKeys) prog.removeKey(1);
    prog.setValueAtTime(t0, v0); prog.setValueAtTime(t0 + d, v1);
    for (var j = 1; j <= 2; j++) prog.setTemporalEaseAtKey(j, [new KeyframeEase(0, j === 1 ? 70 : 33)], [new KeyframeEase(0, j === 1 ? 33 : 85)]);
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
    for (var a = 0; a < words.length; a++) {
        var n = 1, ya = words[a].transform.position.value[1];
        for (var b = 0; b < words.length; b++) if (a !== b && Math.abs(words[b].transform.position.value[1] - ya) < 4 && words[b].inPoint < words[a].outPoint && words[a].inPoint < words[b].outPoint) n++;
        if (n >= 3) { bad.push(n + " single-word layers on one line near '" + words[a].name + "' - use one sentence layer (AX.sentence)"); break; }
    }
    return bad.length ? "TEXT RULE BROKEN in " + comp.name + ": " + bad.join(", ") : "text ok in " + comp.name;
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
        // (b) text inside a box: equal padding left/right and top/bottom; enough padding
        for (i = 0; i < fg.length; i++) {
            if (!fg[i].text) continue;
            var T = fg[i].r, box = null;
            for (var j = 0; j < fg.length; j++) {
                if (j === i || fg[j].text) continue;
                var B = fg[j].r;
                if (B.l <= T.l + 0.5 && B.r >= T.r - 0.5 && B.t <= T.t + 0.5 && B.b >= T.b - 0.5 && (!box || B.w * B.h < box.r.w * box.r.h)) box = fg[j];
            }
            if (!box) continue;
            var B2 = box.r, pl = T.l - B2.l, pr = B2.r - T.r, pt = T.t - B2.t, pb = B2.b - T.b;
            if (B2.w > W * 0.8 && B2.h > H * 0.5) continue; // a big panel, not a pill/box around this text
            if (Math.abs(pl - pr) > tol * 1.5) bad.push("TEXT NOT CENTRED IN BOX " + fg[i].name + " in " + box.name + ": left " + pl.toFixed(1) + " vs right " + pr.toFixed(1) + " px" + at);
            if (Math.abs(pt - pb) > Math.max(4, T.h * 0.12)) bad.push("TEXT NOT CENTRED IN BOX (vertical) " + fg[i].name + " in " + box.name + ": top " + pt.toFixed(1) + " vs bottom " + pb.toFixed(1) + " px" + at);
            if (Math.min(pl, pr) < T.h * 0.35) bad.push("CRAMPED BOX " + box.name + ": " + Math.min(pl, pr).toFixed(0) + " px side padding for " + T.h.toFixed(0) + " px text (>= 0.5x text height)" + at);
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
