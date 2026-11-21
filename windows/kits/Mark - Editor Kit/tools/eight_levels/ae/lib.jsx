// Cashflow AE helper library (theme + builders). Loaded by every builder via $.evalFile. ExtendScript (ES3).
// Theme taken from the A-roll: cream desk/shirt -> stage, deep green wall -> ink/dark, Shure LED lime-green -> accent.
// Motion = matt-gray-style skill: 5-8 frame front-loaded ease-outs, builds on the spoken word, slow push-in, exits by cut or 6-frame fade.
var CF = CF || {};
(function (A) {
    A.FPS = 25; A.W = 1920; A.H = 1080;   // sequence switched to 25 fps by the user (2026-10-16)
    // user 2026-10-16: "remove all the impacts and zoom, keep static, I'll add those myself" -> no push-ins, drifts, shakes, zoom-throughs, punches
    A.STATIC = true;
    A.snap = function (t) { return Math.round(t * A.FPS) / A.FPS; };
    // edit positions of the placed clips (data/timeline.json, exported from Premiere): A.PLACED[comp] = [start, end]
    // Two time bases:
    //   REF  = the edit the word times were measured on (data/timeline.json; every hook/body word time is in REF seconds)
    //   NOW  = the timeline as the user has it now (data/timeline.json; ripple trims, moved clips)
    // A.toRef(tNow) maps NOW -> REF through the A-roll pieces (same clip + source in-point). Comps are built in REF time
    // (their start = A.PLACED[n][0]), the host / facecam re-cuts use NOW (A.PLACED[n][2]) so they stay lip-synced with V1.
    A.PLACED = {};
    (function () {
        function rd(p) { var f = new File(p); if (!f.exists) return null; f.encoding = "UTF-8"; f.open("r"); var j = eval("(" + f.read() + ")"); f.close(); return j; }
        var D = "F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/data/";
        var j = rd(D + "timeline.json"), ref = rd(D + "timeline.json") || j;
        if (!j) return;
        A.TIMELINE = j; A.REF = ref;
        var rmap = {}; for (var r = 0; r < ref.aroll.length; r++) rmap[ref.aroll[r][0] + "|" + ref.aroll[r][3].toFixed(3)] = ref.aroll[r][1];
        A.toRef = function (t) {
            var AR = j.aroll, best = null;
            for (var i = 0; i < AR.length; i++) { if (AR[i][1] <= t + 1e-6) best = AR[i]; else break; }
            if (!best) return t;
            var k = best[0] + "|" + best[3].toFixed(3);
            return (k in rmap) ? rmap[k] + (t - best[1]) : t;
        };
        var by = {};
        for (var i = 0; i < j.comps.length; i++) {
            var cp = j.comps[i], inP = cp.length > 4 ? cp[4] : 0, zero = cp[1] - inP;
            if (!by[cp[0]]) by[cp[0]] = { zero: zero, dur: 0, lastEnd: -1, lastZero: zero };
            by[cp[0]].dur = Math.max(by[cp[0]].dur, cp[2] - zero);   // a clip the user split keeps the full comp length (each piece has its own in-point)
            if (cp[2] > by[cp[0]].lastEnd) { by[cp[0]].lastEnd = cp[2]; by[cp[0]].lastZero = zero; }
        }
        // close the short gaps between graphics (data/close_gaps.json from py/close_gaps.py): later end / earlier start, NOW seconds
        var G = rd(D + "close_gaps.json") || {};
        for (var g in G) {
            if (!by[g]) continue;
            var endNow = by[g].zero + by[g].dur;
            if (G[g].end !== undefined) endNow = G[g].end;                              // exact end (later or earlier)
            if (G[g].start !== undefined) by[g].zero = G[g].start;                     // exact start (earlier or later)
            by[g].dur = endNow - by[g].zero;
        }
        A.GAPS = G;
        for (var n in by) { var zr = A.toRef(by[n].zero); A.PLACED[n] = [zr, zr + by[n].dur, by[n].zero]; }
    })();
    A.hex = function (h) { h = h.replace("#", ""); return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255]; };
    // client brand brief (2026-10-17): Warm White #F5F2EA, Deep Teal #0E2425, Emerald #2D6A5B, Lamp Amber #E0A458, Walnut #5A3E2B, Red Pen #B3261E
    // (+ mint #E3EEDD from the mood row). Roles: stage = warm white paper, ink = deep teal, deep = emerald (dark pills / bars, white text),
    // sec = walnut, acc = lamp amber (highlighter fills, ink text), accDeep = emerald (positive), neg = red pen.
    A.C = {
        stage: A.hex("#F5F2EA"), stageHi: A.hex("#FAF8F2"), stageLo: A.hex("#EAE4D7"),
        card: A.hex("#FBFAF6"), ink: A.hex("#0E2425"), deep: A.hex("#2D6A5B"), sec: A.hex("#5A3E2B"), line: A.hex("#0E2425"),
        acc: A.hex("#E0A458"), amber: A.hex("#E0A458"),   /* user 2026-10-19: back to the first theme (lamp amber accent, red pen); lemon green dropped */ accDeep: A.hex("#2D6A5B"), neg: A.hex("#B3261E"), white: [1, 1, 1], black: [0, 0, 0], slot: A.hex("#DDD5C6"),
        mint: A.hex("#E3EEDD"), accText: A.hex("#A8702C"), negSoft: A.hex("#EBC4BF")
    };
    // fonts (brief): display = IBM Plex Mono (installed), body = IBM Plex Sans. Plex Sans is not installed yet -> Inter stands in until it is;
    // a rebuild picks Plex Sans up automatically once it is installed.
    A.LOG = [];
    A.hasFont = function (ps) { try { var r = app.fonts.getFontsByPostScriptName(ps); return !!(r && r.length); } catch (e) { return false; } };
    A.SANS = A.hasFont("IBMPlexSans-Regular");
    // Plex Mono PostScript names differ by release (2.5.0 from IBM/plex, installed 2026-10-24: SmBld / Medm / "IBMPlexMono" = Regular):
    // take the first name AE resolves to a real (non-substitute) font
    A.ps = function (names) {
        for (var i = 0; i < names.length; i++) { try { var r = app.fonts.getFontsByPostScriptName(names[i]); for (var k = 0; r && k < r.length; k++) if (!r[k].isSubstitute) return names[i]; } catch (e) {} }
        A.LOG && A.LOG.push("font missing " + names[0]); return names[0];
    };
    A.XB = A.ps(["IBMPlexMono-Bold"]); A.BOLD = A.ps(["IBMPlexMono-SemiBold", "IBMPlexMono-SmBld"]); A.MONO_M = A.ps(["IBMPlexMono-Medium", "IBMPlexMono-Medm"]);
    // user 2026-10-17: ONE font only - IBM Plex Mono everywhere; hierarchy by weight (Bold > SemiBold > Medium > Regular > Light)
    A.SEMI = A.MONO_M; A.MED = A.ps(["IBMPlexMono-Regular", "IBMPlexMono"]); A.REG = A.ps(["IBMPlexMono-Light"]);
    A.isMono = function (f) { return String(f).indexOf("Mono") >= 0; };
    // timings are written in the skill's 24 fps frame counts; SPEED stretches them (user 2026-10-16: "too fast, ease in and out smooth")
    A.SPEED = 3.5;
    A.f = function (n) { return n * A.SPEED / 60; };   // seconds; same feel as the approved V7 (built on a 60 fps base)

    // ---- comps
    A.comp = function (name, dur, bg) {   // reuse an existing comp (keeps Premiere's Dynamic Link) or create it
        var c = null;
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name === name) { c = it; break; } }
        dur = Math.max(1 / A.FPS, A.snap(dur));
        if (c) { while (c.numLayers > 0) { c.layer(1).locked = false; c.layer(1).remove(); } c.frameRate = A.FPS; c.duration = dur; }
        else c = app.project.items.addComp(name, A.W, A.H, 1, dur, A.FPS);
        c.bgColor = bg || A.C.stage;
        c.parentFolder = A.folder(A.FOLDER || "HOOK");
        return c;
    };
    A.folder = function (name) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FolderItem && it.name === name) return it; }
        return app.project.items.addFolder(name);
    };
    A.stageBg = function (c) {   // cream stage with a soft radial light (Gradient Ramp on a solid)
        var s = c.layers.addSolid(A.C.stage, "BG_STAGE", A.W, A.H, 1, c.duration);
        var g = s.property("Effects").addProperty("ADBE Ramp");
        g.property("ADBE Ramp-0001").setValue([960, 470]); g.property("ADBE Ramp-0002").setValue(A.C.stageHi);
        g.property("ADBE Ramp-0003").setValue([960 + 1250, 470 + 700]); g.property("ADBE Ramp-0004").setValue(A.C.stageLo);
        g.property("ADBE Ramp-0005").setValue(2);
        s.locked = true; return s;
    };
    A.ctrl = function (c, name, x, y, s0, s1) {   // null that every content layer parents to: slow continuous push-in
        var n = c.layers.addNull(c.duration); n.name = name || "CTRL_pushin"; n.property("Position").setValue([x, y]);
        n.property("Anchor Point").setValue([50, 50]);
        if (!A.STATIC) { var sc = n.property("Scale"); sc.setValueAtTime(0, [s0 || 100, s0 || 100]); sc.setValueAtTime(c.duration, [s1 || 103, s1 || 103]); }
        return n;
    };
    A.parent = function (layers, p) { for (var i = 0; i < layers.length; i++) layers[i].parent = p; };
    // group controller for an overlay card: null with a "Fade" slider (entrance / exit opacity for every linked layer) + scale pop
    A.fader = function (c, name, x, y) {
        var n = c.layers.addNull(c.duration); n.name = name; n.property("Anchor Point").setValue([50, 50]); n.property("Position").setValue([x, y]);
        var s = n.property("Effects").addProperty("ADBE Slider Control"); s.name = "Fade"; s.property(1).setValue(100);
        return n;
    };
    A.link = function (layers, fader) {
        for (var i = 0; i < layers.length; i++) {
            layers[i].parent = fader;
            layers[i].property("Opacity").expression = 'value * thisComp.layer("' + fader.name + '").effect("Fade")(1) / 100';
        }
    };
    // standard overlay life: in = fade + scale 92->100 (7 f) at tIn, slow drift 100->102, out = fade + 95% (6 f) ending at comp end
    A.life = function (c, fader, tIn, o) {
        o = o || {};
        var fd = fader.property("Effects").property("Fade").property(1), sc = fader.property("Scale"), tOut = c.duration - A.f(6);
        A.anim(fd, tIn, 6, 0, 100);
        sc.setValueAtTime(tIn, [o.s0 || 92, o.s0 || 92]); sc.setValueAtTime(tIn + A.f(8), [100, 100]); if (!A.STATIC) sc.setValueAtTime(tOut, [102, 102]);
        A.ease(sc, 1, 2, A.EIN, A.EOUT);
        if (!o.noExit) { A.anim(fd, tOut, 6, 100, 0, "io"); if (!A.STATIC) sc.setValueAtTime(c.duration, [97, 97]); }
    };

    // ---- easing: front-loaded ease-out (key1 leaves fast, key2 settles long) = the skill's expo-out house ease
    A.ease = function (prop, k1, k2, outInfl, inInfl) {
        var d = 1;
        if (prop.value instanceof Array && prop.propertyValueType !== PropertyValueType.TwoD_SPATIAL && prop.propertyValueType !== PropertyValueType.ThreeD_SPATIAL && prop.propertyValueType !== PropertyValueType.COLOR) d = prop.value.length;
        function e(i) { var a = []; for (var j = 0; j < d; j++) a.push(new KeyframeEase(0, i)); return a; }
        try { prop.setTemporalEaseAtKey(k1, prop.keyInTemporalEase(k1), e(outInfl)); prop.setTemporalEaseAtKey(k2, e(inInfl), prop.keyOutTemporalEase(k2)); } catch (x) { var xm = "?"; try { xm = x.message; } catch (x2) {} A.LOG.push("ease " + prop.name + " " + xm); }
    };
    // animate prop v0 -> v1 from t over n frames (house ease). mode "io" = symmetric ease-in-out
    A.EIN = 50; A.EOUT = 78;   // smooth ease-in / ease-out (key1 outgoing influence, key2 incoming influence)
    // user 2026-10-24 (8 Levels V5): "we don't want any in animation in any animations" -> entrances are instant, on the spoken word:
    // opacity jumps 0 -> 100 at t, slide/pop/rotate/blur-in settle at their final value. Drawing moves stay animated (bars growing from 0,
    // counters, pen strokes, axis trims, the roadmap unblur / amber fill, fade-outs).
    A.NOIN = true;
    A.anim = function (prop, t, n, v0, v1, mode) {
        t = Math.max(0, A.snap(t));
        var grow = mode === "grow"; if (grow) mode = "io";   // a value that grows on a spoken word (range bar lo -> hi): never treated as an entrance
        if (A.NOIN && !grow) {
            var mn = prop.matchName, arr = v0 instanceof Array;
            var inst = (mn === "ADBE Opacity" && v1 > v0) || mn === "ADBE Position" || mn === "ADBE Rotate Z" ||
                       (mn === "ADBE Scale" && arr && v0[0] > 0 && v0[1] > 0) || (mn === "ADBE Gaussian Blur 2-0001" && v0 === 8 && v1 === 0);
            if (inst) {
                if (mn === "ADBE Opacity") { prop.setValueAtTime(t, v1); if (t > 0) A.hold(prop, Math.max(0, t - 1 / A.FPS), v0); var k = prop.nearestKeyIndex(t); prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); }
                else if (prop.numKeys > 0) A.hold(prop, t, v1); else prop.setValue(v1);
                return prop;
            }
        }
        var t1 = Math.max(t + 1 / A.FPS, A.snap(t + A.f(n)));
        try { var cd = prop.propertyGroup(prop.propertyDepth).containingComp.duration; if (t1 > cd - 1 / A.FPS) t1 = Math.max(t + 1 / A.FPS, cd - 1 / A.FPS); } catch (x0) {}
        prop.setValueAtTime(t, v0); prop.setValueAtTime(t1, v1);
        var k1 = prop.nearestKeyIndex(t), k2 = prop.nearestKeyIndex(t1);
        if (mode === "io") A.ease(prop, k1, k2, 66, 66); else if (mode === "lin") {} else A.ease(prop, k1, k2, A.EIN, A.EOUT);
        return prop;
    };
    A.hold = function (prop, t, v) { prop.setValueAtTime(t, v); var k = prop.nearestKeyIndex(t); prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); };
    A.fadeIn = function (l, t, n) { A.anim(l.property("Opacity"), t, n || 6, 0, 100); };
    A.fadeOut = function (l, t, n) { A.anim(l.property("Opacity"), t, n || 6, 100, 0, "io"); };
    A.popIn = function (l, t, n, s0) {   // fade + scale s0 -> 100 (keeps current scale as 100 reference)
        A.fadeIn(l, t, n || 6); A.anim(l.property("Scale"), t, n || 7, [s0 || 85, s0 || 85], [100, 100]);
    };
    A.slideUp = function (l, t, n, dy) { var p = l.property("Position").value; A.anim(l.property("Position"), t, n || 7, [p[0], p[1] + (dy || 24)], p); };

    // ---- text
    A.text = function (c, name, str, size, color, x, y, o) {
        o = o || {};
        var font = o.font || A.BOLD, track = (o.track === undefined ? -35 : o.track);
        if (name === "KICKER") { str = String(str).toUpperCase(); font = A.MONO_M; color = A.C.neg; size = Math.round(size * 0.74); track = 160; }   // brief: red mono caps labels
        else if (A.isMono(font)) { size = Math.round(size * 0.9); track = Math.max(-25, track); }   // mono is ~15% wider than Inter: keep the layouts' widths
        var l = c.layers.addText(str); l.name = name;
        var st = l.property("Source Text"), d = st.value;
        try { d.resetCharStyle(); } catch (e0) {} d.font = font; d.fontSize = size; d.fillColor = color; d.applyFill = true; d.applyStroke = false;
        d.tracking = track;
        d.justification = o.just === "C" ? ParagraphJustification.CENTER_JUSTIFY : (o.just === "R" ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.LEFT_JUSTIFY);
        if (o.leading) { d.autoLeading = false; d.leading = o.leading; }
        st.setValue(d);
        l.property("Position").setValue([x, y]);
        return l;
    };
    A.setText = function (l, t, str, color) {   // hold-keyed text swap (stays editable in AE)
        var st = l.property("Source Text");
        if (st.numKeys === 0) st.setValueAtTime(0, st.value);
        var d = st.valueAtTime(Math.max(0, t - 0.001), false);
        d.text = str; if (color) d.fillColor = color;
        st.setValueAtTime(t, d);
    };
    A.width = function (l, t) { return l.sourceRectAtTime(t || 0, false).width; };
    A.rect = function (l, t) { return l.sourceRectAtTime(t || 0, false); };
    // word-by-word reveal: one layer marker per word (move a marker in AE to retime that word)
    A.words = function (l, times, n, o) {
        o = o || {};
        for (var i = 0; i < times.length; i++) l.property("Marker").setValueAtTime(times[i], new MarkerValue("w" + (i + 1)));
        var an = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"); an.name = "WORDS_ON_MARKERS";
        var pr = an.property("ADBE Text Animator Properties");
        pr.addProperty("ADBE Text Opacity").setValue(0);
        pr.addProperty("ADBE Text Scale 3D").setValue([o.scale || 88, o.scale || 88, 100]);
        if (o.dy !== 0) pr.addProperty("ADBE Text Position 3D").setValue([0, o.dy === undefined ? 14 : o.dy, 0]);
        if (o.blur) pr.addProperty("ADBE Text Blur").setValue([o.blur, o.blur]);
        if (o.rot) pr.addProperty("ADBE Text Rotation").setValue(o.rot);
        var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
        try { sel.property("ADBE Text Range Type2").setValue(3); } catch (e) { A.LOG.push("basedOn " + e); }
        sel.property("ADBE Text Expressible Amount").expression =
            "var m = thisLayer.marker, k = textIndex, D = " + (A.f(n || 4)).toFixed(3) + ";   // seconds per word\n" +
            "if (k > m.numKeys) 100; else { var t0 = m.key(k).time; ease(time, t0, t0 + D, 100, 0); }";
        return an;
    };

    // ---- shapes
    A.shape = function (c, name) { var l = c.layers.addShape(); l.name = name; return l; };
    A.group = function (l, name) { var g = l.property("Contents").addProperty("ADBE Vector Group"); if (name) g.name = name; return g; };
    A.fill = function (g, col, opa) { var f = g.property("Contents").addProperty("ADBE Vector Graphic - Fill"); f.property("Color").setValue(col); if (opa !== undefined) f.property("Opacity").setValue(opa); return f; };
    A.stroke = function (g, col, w, o) {
        o = o || {}; var s = g.property("Contents").addProperty("ADBE Vector Graphic - Stroke");
        s.property("Color").setValue(col); s.property("Stroke Width").setValue(w); s.property("Line Cap").setValue(2); s.property("Line Join").setValue(2);
        if (o.dash) { var dp = s.property("Dashes"); dp.addProperty("ADBE Vector Stroke Dash 1").setValue(o.dash); dp.addProperty("ADBE Vector Stroke Gap 1").setValue(o.gap || o.dash); }
        return s;
    };
    // rounded rect; anchor "C" centre (default), "L" left-middle, "B" bottom-centre, "TL" top-left
    A.rrect = function (c, name, w, h, r, fill, x, y, o) {
        o = o || {};
        var l = A.shape(c, name), g = A.group(l, "box");
        var rc = g.property("Contents").addProperty("ADBE Vector Shape - Rect"); rc.property("Size").setValue([w, h]); rc.property("Roundness").setValue(r);
        var off = [0, 0]; if (o.anchor === "L") off = [w / 2, 0]; else if (o.anchor === "B") off = [0, -h / 2]; else if (o.anchor === "TL") off = [w / 2, h / 2];
        rc.property("Position").setValue(off);
        if (o.stroke) A.stroke(g, o.stroke, o.sw || 3, o);
        if (fill) A.fill(g, fill, o.fillOpa);
        if (o.trim) { l.trim = g.property("Contents").addProperty("ADBE Vector Filter - Trim"); }
        l.property("Position").setValue([x, y]); if (o.opa !== undefined) l.property("Opacity").setValue(o.opa);
        return l;
    };
    A.circle = function (c, name, d, fill, x, y, o) {
        o = o || {};
        if (name === "K_dot") { fill = A.C.neg; d = Math.round(d * 0.55); }   // kicker dot = small red-pen point (brief)
        var l = A.shape(c, name), g = A.group(l, "dot");
        g.property("Contents").addProperty("ADBE Vector Shape - Ellipse").property("Size").setValue([d, d]);
        if (o.stroke) A.stroke(g, o.stroke, o.sw || 3);
        if (fill) A.fill(g, fill, o.fillOpa);
        l.property("Position").setValue([x, y]); if (o.opa !== undefined) l.property("Opacity").setValue(o.opa);
        return l;
    };
    A.path = function (g, pts, closed, inT, outT) {
        var p = g.property("Contents").addProperty("ADBE Vector Shape - Group"), s = new Shape();
        s.vertices = pts; s.closed = !!closed; if (inT) s.inTangents = inT; if (outT) s.outTangents = outT;
        p.property("Path").setValue(s); return p;
    };
    // red-pen marker mark (client brief: "marker on paper", Red Pen #B3261E): a hand-drawn stroke written on with trim paths.
    //   kind "under"  wavy underline from (x - w/2, y) to (x + w/2, y)
    //   kind "circle" loose ellipse around (x, y), w x h, ~1.1 turns, slightly uneven like a quick pen circle
    //   kind "strike" straight-ish line through (x, y), w wide
    // Every mark is logged to data/pen_marks.txt (comp name, comp time) so py/sfx_brief.py can put a marker-on-paper sound on it.
    A.pen = function (c, name, kind, x, y, w, h, t, o) {
        o = o || {};
        if (t > c.duration - 0.5) return c.layers.addNull(c.duration);   // would only flash before the cut: skip (dummy null keeps callers' arrays valid)
        var l = A.shape(c, name), g = A.group(l, "pen"), pts = [], seed = 0;
        l.property("Position").setValue([0, 0]);   // points are comp coordinates
        for (var q = 0; q < name.length; q++) seed += name.charCodeAt(q);
        function jit(k) { return Math.sin(seed * 12.9898 + k * 78.233) * 0.5; }   // deterministic wobble (same mark on every rebuild)
        if (kind === "circle") {
            var n = 28, a0 = -2.6, turn = 2 * Math.PI * 1.1;
            for (var i = 0; i <= n; i++) { var a = a0 + turn * i / n, rr = 1 + 0.045 * jit(i) + 0.06 * i / n; pts.push([x + Math.cos(a) * w / 2 * rr, y + Math.sin(a) * h / 2 * rr]); }
        } else if (kind === "strike") {
            for (var j = 0; j <= 6; j++) pts.push([x - w / 2 + w * j / 6, y + 3 * jit(j) - 4 * j / 6]);
        } else if (kind === "line") {   // free line from (x, y) to (w, h) = the end point, slight wobble (red-pen X strokes, arrows)
            for (var m = 0; m <= 8; m++) { var u = m / 8; pts.push([x + (w - x) * u + 4 * jit(m), y + (h - y) * u + 4 * jit(m + 9)]); }
        } else {
            for (var k = 0; k <= 10; k++) pts.push([x - w / 2 + w * k / 10, y + 5 * jit(k) + 3 * Math.sin(k * 1.3)]);
            pts.push([x + w / 2 - 18, y + 9]);   // small return flick
        }
        A.path(g, pts, false); A.stroke(g, o.color || A.C.neg, o.sw || 7);   // red pen by default (brief)
        var tr = g.property("Contents").addProperty("ADBE Vector Filter - Trim"); l.property("Opacity").setValue(o.opa === undefined ? 92 : o.opa);
        A.anim(tr.property("End"), Math.max(0, t), o.n || (kind === "circle" ? 7 : 5), 0, 100, "io");
        try { var f = new File("F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/data/pen_marks.txt"); f.encoding = "UTF-8"; f.open("a"); f.writeln(c.name + "\t" + A.snap(t).toFixed(3) + "\t" + kind); f.close(); } catch (e) {}
        return l;
    };
    // soft shadow without effects (survives Dynamic Link): feathered rounded solid
    A.softShadow = function (c, name, w, h, x, y, feather, opa) {
        var s = c.layers.addSolid(A.C.black, name, Math.round(w + feather * 2), Math.round(h + feather * 2), 1, c.duration);
        var m = s.Masks.addProperty("ADBE Mask Atom"); m.maskMode = MaskMode.ADD;
        var x0 = feather, y0 = feather, x1 = feather + w, y1 = feather + h, r = Math.min(40, Math.min(w, h) / 2), k = 0.5523 * r, sh = new Shape();
        sh.vertices = [[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]];
        sh.inTangents = [[-k, 0], [0, 0], [0, -k], [0, 0], [k, 0], [0, 0], [0, k], [0, 0]]; sh.outTangents = [[0, 0], [k, 0], [0, 0], [0, k], [0, 0], [-k, 0], [0, 0], [0, -k]]; sh.closed = true;
        m.property("ADBE Mask Shape").setValue(sh); m.property("ADBE Mask Feather").setValue([feather, feather]);
        s.property("Position").setValue([x, y]); s.property("Opacity").setValue(opa === undefined ? 18 : opa);
        return s;
    };
    // line icons used on the roadmap cards / chapter cards (local size ~150 px, ink strokes)
    A.icon = function (k, kind, x, y, sc) {
        var C = A.C;
            var l = A.shape(k, "ICON_" + kind), g = A.group(l, kind), i, pts = [], s = 8;
            l.property("Position").setValue([x, y]); if (sc) l.property("Scale").setValue([sc, sc]);
            if (kind === "cycle") {
                var r = 50, a0 = -80, a1 = 215;
                for (i = 0; i <= 30; i++) { var a = (a0 + (a1 - a0) * i / 30) * Math.PI / 180; pts.push([r * Math.cos(a), r * Math.sin(a)]); }
                A.path(g, pts, false); A.stroke(g, C.ink, s);
                var ae = a1 * Math.PI / 180, e = [r * Math.cos(ae), r * Math.sin(ae)], d = [-Math.sin(ae), Math.cos(ae)], nrm = [Math.cos(ae), Math.sin(ae)];
                var g2 = A.group(l, "head");
                A.path(g2, [[e[0] + d[0] * 20, e[1] + d[1] * 20], [e[0] + nrm[0] * 17 - d[0] * 4, e[1] + nrm[1] * 17 - d[1] * 4], [e[0] - nrm[0] * 17 - d[0] * 4, e[1] - nrm[1] * 17 - d[1] * 4]], true);
                A.fill(g2, C.ink);
                var g3 = A.group(l, "dollar"); A.path(g3, [[0, -22], [0, 22]], false); A.stroke(g3, C.ink, 6);
                var g4 = A.group(l, "s"); A.path(g4, [[14, -12], [0, -16], [-13, -8], [0, 0], [13, 8], [0, 16], [-14, 12]], false); A.stroke(g4, C.ink, 6);
            } else if (kind === "wave") {
                for (i = 0; i <= 40; i++) { var xx = -72 + 144 * i / 40; pts.push([xx, -30 * Math.sin(xx / 144 * 4 * Math.PI)]); }
                A.path(g, pts, false); A.stroke(g, C.ink, s);
                var gb = A.group(l, "axis"); A.path(gb, [[-76, 50], [76, 50]], false); A.stroke(gb, C.ink, 5, { dash: 6, gap: 9 });
            } else if (kind === "truck") {
                A.path(g, [[-70, -34], [18, -34], [18, 26], [-70, 26]], true); A.stroke(g, C.ink, s);
                var gc = A.group(l, "cab"); A.path(gc, [[18, -14], [50, -14], [70, 8], [70, 26], [18, 26]], true); A.stroke(gc, C.ink, s);
                var w1 = A.group(l, "wheels");
                var e1 = w1.property("Contents").addProperty("ADBE Vector Shape - Ellipse"); e1.property("Size").setValue([28, 28]); e1.property("Position").setValue([-42, 34]);
                var e2 = w1.property("Contents").addProperty("ADBE Vector Shape - Ellipse"); e2.property("Size").setValue([28, 28]); e2.property("Position").setValue([44, 34]);
                A.fill(w1, C.ink);
            } else if (kind === "shield") {
                A.path(g, [[0, -62], [54, -42], [50, 14], [0, 62], [-50, 14], [-54, -42]], true,
                    [[0, 0], [0, 0], [6, -20], [26, -14], [20, 24], [0, 0]], [[0, 0], [0, 0], [-6, 22], [-26, -14], [0, 0], [0, 0]]);
                A.stroke(g, C.ink, s);
                var gk = A.group(l, "check"); A.path(gk, [[-22, 2], [-6, 18], [24, -14]], false); A.stroke(gk, C.ink, s);
            } else if (kind === "bank") {
                A.path(g, [[-70, -22], [0, -62], [70, -22]], true); A.stroke(g, C.ink, s);
                for (i = 0; i < 3; i++) { var gp = A.group(l, "col" + i), xc = -42 + i * 42; A.path(gp, [[xc, -6], [xc, 36]], false); A.stroke(gp, C.ink, s); }
                var gbs = A.group(l, "base"); A.path(gbs, [[-74, 54], [74, 54]], false); A.stroke(gbs, C.ink, s);
            }
            return l;
        };
    // number counter on a text layer: rolls a -> b (ease) between t0 and t1; fmt "$", "+$", "−$"; thousands commas. Editable expression.
    A.counter = function (l, t0, t1, a, b, pre, post, dec) {
        l.property("Source Text").expression =
            "var t0 = " + A.snap(t0).toFixed(3) + ", t1 = " + A.snap(t1).toFixed(3) + ", a = " + a + ", b = " + b + ", d = " + (dec || 0) + ";\n" +
            "var v = ease(time, t0, t1, a, b), s = Math.abs(v).toFixed(d).replace(/\\B(?=(\\d{3})+(?!\\d))/g, \",\");\n" +
            "\"" + (pre || "") + "\" + s + \"" + (post || "") + "\";";
    };
    // quick horizontal shake (alarm) of a layer's position around its current value, n wiggles over ~0.4 s
    A.shake = function (l, t, amp, n) {
        if (A.STATIC) return;
        var p = l.property("Position"), v = p.valueAtTime(Math.max(0, t), false), k = n || 6, dt = 0.4 / k, i;
        p.setValueAtTime(A.snap(t), v);
        for (i = 1; i <= k; i++) { var s = (i % 2 ? 1 : -1) * amp * (1 - i / (k + 1)); p.setValueAtTime(A.snap(t + i * dt), [v[0] + s, v[1]].concat(v.length > 2 ? [v[2]] : [])); }
        p.setValueAtTime(A.snap(t + (k + 1) * dt), v);
    };
    // coloured soft glow (feathered solid) - no effects, safe through Dynamic Link
    A.glow = function (c, name, w, h, color, x, y, feather, opa) {
        var g = A.softShadow(c, name, w, h, x, y, feather, opa === undefined ? 40 : opa);
        try { g.source.mainSource.color = color; g.name = name; } catch (e) { A.LOG.push("glow color " + e); }
        return g;
    };
    // zoom-through exit: content scales up hard over the last few frames (the skill's transition), with fade
    A.zoomOut = function (ctrlNull, c, frames) {
        if (A.STATIC) return;
        var t0 = c.duration - (frames || 4) / A.FPS, sc = ctrlNull.property("Scale"), v = sc.valueAtTime(t0, false);
        sc.setValueAtTime(A.snap(t0), v); sc.setValueAtTime(c.duration, [v[0] * 1.45, v[1] * 1.45]);
        var k1 = sc.nearestKeyIndex(A.snap(t0)), k2 = sc.nearestKeyIndex(c.duration); A.ease(sc, k1, k2, 85, 15);
    };
    A.save = function () { app.project.save(); return "saved " + app.project.file.fsName; };
})(CF);
