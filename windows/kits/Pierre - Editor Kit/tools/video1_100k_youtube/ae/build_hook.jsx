// Build SCENE01_Hook + TITLE_A/B/C in Pieree.aep. Frame numbers are EDIT frames @25 fps (hook starts at edit 0).
// Word sync source: _pipeline/data/hook_words_edit.json. Shotcraft card per layer in the layer comment.
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ae/lib.jsx"));
(function () {
    var LOG = [], ERR = [];
    var FPS = 25, W = 1920, H = 1080;
    var C = { bg: A1.hex("#252525"), deep: A1.hex("#1b1b1b"), hair: A1.hex("#2b2b2b"), bur: A1.hex("#550411"), bur2: A1.hex("#8a0a22"),
              white: [1, 1, 1], sec: A1.hex("#a49b9d"), card: A1.hex("#2d2d2d") };
    var SANS = "Inter-SemiBold", MONO = "Consolas";   // IBM Plex Mono not installed -> Consolas (flagged)
    function f(n) { return n / FPS; }
    function step(name, fn) { try { fn(); LOG.push("ok " + name); } catch (e) { ERR.push(name + ": " + e.toString() + " (line " + e.line + ")"); } }
    function ease(prop, infl) {
        infl = infl || 70;
        for (var k = 1; k <= prop.numKeys; k++) {
            var dims = prop.value instanceof Array ? prop.value.length : 1;
            if (prop.propertyValueType === PropertyValueType.ThreeD_SPATIAL || prop.propertyValueType === PropertyValueType.TwoD_SPATIAL) dims = 1;
            var e = [], i;
            for (i = 0; i < dims; i++) e.push(new KeyframeEase(0, infl));
            try { prop.setTemporalEaseAtKey(k, e, e); } catch (x) {}
        }
    }
    function keys(prop, arr, infl) { for (var i = 0; i < arr.length; i++) prop.setValueAtTime(f(arr[i][0]), arr[i][1]); ease(prop, infl); return prop; }
    function comp(name, dur) {
        // rebuild IN PLACE (keeps the comp id, so Premiere's Dynamic Link stays connected)
        var old = A1.compsNamed(name), c;
        if (old.length) { c = old[0]; for (var i = 1; i < old.length; i++) old[i].remove(); while (c.numLayers > 0) c.layer(1).remove(); c.duration = dur; }
        else c = app.project.items.addComp(name, W, H, 1, dur, FPS);
        c.bgColor = C.deep; return c;
    }
    // shape layers start at the comp centre; paths drawn in comp coordinates need the layer at [0,0]
    function abs(l) { l.property("Position").setValue([0, 0]); return l; }
    // soft glow that renders through Dynamic Link: solid + rounded mask with feather (Gaussian Blur on shapes did not render in Premiere)
    function softGlow(c, name, w, h, color, x, y, feather, opa) {
        var s = c.layers.addSolid(color, name, Math.round(w + feather * 2), Math.round(h + feather * 2), 1, c.duration);
        var m = s.Masks.addProperty("ADBE Mask Atom"); m.maskMode = MaskMode.ADD;
        var x0 = feather, y0 = feather, x1 = feather + w, y1 = feather + h, r = Math.min(w, h) * 0.3;
        var sh = new Shape();
        sh.vertices = [[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]]; sh.closed = true;
        m.property("ADBE Mask Shape").setValue(sh); m.property("ADBE Mask Feather").setValue([feather, feather]);
        s.property("Position").setValue([x, y]); s.property("Opacity").setValue(opa === undefined ? 100 : opa);
        return s;
    }
    function text(c, name, str, size, font, color, tracking, x, y, just) {
        var l = c.layers.addText(str); l.name = name;
        var st = l.property("Source Text"), d = st.value;
        d.font = font; d.fontSize = size; d.fillColor = color; d.applyFill = true; d.applyStroke = false; d.tracking = tracking;
        d.justification = just || ParagraphJustification.LEFT_JUSTIFY; st.setValue(d);
        l.property("Position").setValue([x, y]); return l;
    }
    function rrect(c, name, w, h, r, color, x, y, opa) {
        var l = c.layers.addShape(); l.name = name;
        var g = l.property("Contents").addProperty("ADBE Vector Group");
        var rc = g.property("Contents").addProperty("ADBE Vector Shape - Rect");
        rc.property("Size").setValue([w, h]); rc.property("Roundness").setValue(r);
        var fl = g.property("Contents").addProperty("ADBE Vector Graphic - Fill"); fl.property("Color").setValue(color);
        l.property("Position").setValue([x, y]); if (opa !== undefined) l.property("Opacity").setValue(opa); return l;
    }
    function shadow(l, dist, soft, opa) {
        var e = l.property("Effects").addProperty("ADBE Drop Shadow");
        e.property("Shadow Color").setValue([0, 0, 0]); e.property("Opacity").setValue(opa * 2.55);
        e.property("Direction").setValue(180); e.property("Distance").setValue(dist); e.property("Softness").setValue(soft); return e;
    }
    function glow(l, radius, intensity) {
        var e = l.property("Effects").addProperty("ADBE Glo2");
        e.property("Glow Radius").setValue(radius); e.property("Glow Intensity").setValue(intensity);
        try { e.property("Glow Colors").setValue(2); e.property("Color A").setValue(C.bur2); e.property("Color B").setValue(C.bur); } catch (x) {}
        return e;
    }
    function fadeInOut(l, a, b, c2, d) { keys(l.property("Opacity"), [[a, 0], [b, 100], [c2, 100], [d, 0]], 70); }
    function matte(layer, matteLayer) {
        // AE 2023+: setTrackMatte(layer, type) — matte can be anywhere; keep matte hidden
        try { layer.setTrackMatte(matteLayer, TrackMatteType.ALPHA); matteLayer.enabled = false; return "new"; }
        catch (e) { matteLayer.moveBefore(layer); layer.trackMatteType = TrackMatteType.ALPHA; matteLayer.enabled = false; return "legacy"; }
    }
    function hold(prop) { for (var k = 1; k <= prop.numKeys; k++) prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD); }
    function importStill(path) {
        var want = new File(path).fsName.toLowerCase();
        for (var i = 1; i <= app.project.numItems; i++) { var x = app.project.item(i); if (x instanceof FootageItem && x.file && x.file.fsName.toLowerCase() === want) return x; }
        var io = new ImportOptions(new File(path)); var it = app.project.importFile(io); return it;
    }

    // ---------------- SCENE01_Hook ----------------
    var hook = comp("SCENE01_Hook", f(780));
    var cam;
    step("camera+DOF [shotcraft camera/depth-layer-moves, tension-camera-moves slow-push]", function () {
        cam = hook.layers.addCamera("CTRL_Camera", [W / 2, H / 2]);
        var co = cam.property("Camera Options");
        co.property("Zoom").setValue(2666.7);   // ~50 mm on 36 mm film at 1920 wide
        co.property("Depth of Field").setValue(1);
        co.property("Focus Distance").setValue(2666.7); co.property("Aperture").setValue(60); co.property("Blur Level").setValue(100);
        // slow dolly 4% per act, accelerating toward the reveal, settle in the silence
        keys(cam.property("Position"), [[0, [W / 2, H / 2, -2666.7]], [180, [W / 2, H / 2, -2560]], [181, [W / 2, H / 2, -2700]],
            [424, [W / 2, H / 2, -2590]], [425, [W / 2, H / 2, -2740]], [714, [W / 2, H / 2, -2560]], [726, [W / 2, H / 2, -2550]]], 75);
    });
    step("FX_Vignette [subtle vignette, hook only]", function () {
        var v = hook.layers.addSolid([0, 0, 0], "FX_Vignette", W, H, 1, f(780));
        var m = v.Masks.addProperty("ADBE Mask Atom"); m.maskMode = MaskMode.SUBTRACT;
        var sh = new Shape(); sh.vertices = [[W * 0.06, H * 0.08], [W * 0.94, H * 0.08], [W * 0.94, H * 0.92], [W * 0.06, H * 0.92]]; sh.closed = true;
        m.property("ADBE Mask Shape").setValue(sh); m.property("ADBE Mask Feather").setValue([520, 520]);
        keys(v.property("Opacity"), [[0, 35], [180, 40], [181, 62], [424, 62], [425, 45], [700, 55], [714, 70], [726, 0]], 60);
    });
    step("FX_Grain [subtle grain]", function () {
        var g = hook.layers.addSolid([0.5, 0.5, 0.5], "FX_Grain", W, H, 1, f(780));
        var n = g.property("Effects").addProperty("ADBE Fractal Noise");
        n.property("Contrast").setValue(160); n.property("Scale").setValue(12);
        n.property("Evolution").expression = "time*1800";
        g.blendingMode = BlendingMode.OVERLAY; g.property("Opacity").setValue(6); g.enabled = false; // grain is done in Premiere (blend modes do not cross a DL comp)
    });
    // (ambient orbs removed after the V2 frame check: over the A-roll they read as red stains, not depth)
    // Act 1: first visual event + label
    step("FX_Hairline draw 0-10f [typography/marker-underline-title logic]", function () {
        var l = abs(hook.layers.addShape()); l.name = "FX_Hairline";
        var g = l.property("Contents").addProperty("ADBE Vector Group");
        var p = g.property("Contents").addProperty("ADBE Vector Shape - Group");
        var s = new Shape(); s.vertices = [[96, 112], [W - 96, 112]]; s.closed = false; p.property("Path").setValue(s);
        var st = g.property("Contents").addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(C.white); st.property("Stroke Width").setValue(1.5);
        var tp = g.property("Contents").addProperty("ADBE Vector Filter - Trim");
        // draws at 0-10 f; callback redraw on "the exact system" (458-469 f) fills the 17-20 s gap
        keys(tp.property("End"), [[0, 0], [10, 100], [452, 100], [453, 0], [464, 100]], 80);
        keys(l.property("Opacity"), [[0, 45], [170, 45], [180, 0], [452, 0], [454, 45], [498, 45], [504, 0]], 60);
    });
    step("TXT_LabelSystem 'THE EXACT SYSTEM' 22f [typography/type-entrance-moves]", function () {
        var l = text(hook, "TXT_LabelSystem", "THE EXACT SYSTEM", 30, MONO, C.sec, 160, 96, 96);
        var an = l.property("Text").property("Animators").addProperty("ADBE Text Animator");
        an.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity").setValue(0);
        var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
        keys(sel.property("ADBE Text Percent Start"), [[22, 0], [40, 100], [452, 100], [453, 0], [469, 100]], 50);
        keys(l.property("Opacity"), [[170, 100], [180, 0], [453, 0], [455, 100], [498, 100], [504, 0]], 60);
    });
    step("CARD_ProofBadge 36-62f [ui-entrance/card-stack + opening/spotlight-hero-card, 14deg tilt]", function () {
        var img = importStill("F:/Adobe PR X Claude/allegory1/_proofs_png/IMG_5831_upright.png")   // EXIF-upright copy (AE ignores EXIF);
        var holder = rrect(hook, "CARD_ProofBadge_bg", 520, 700, 20, C.card, 1490, 520);
        holder.threeDLayer = true;
        var l = hook.layers.add(img); l.name = "CARD_ProofBadge"; l.threeDLayer = true;
        var sc = Math.min(500 / img.width, 680 / img.height) * 100;
        l.property("Scale").setValue([sc, sc, sc]);
        var tm = hook.layers.addShape(); tm.name = "CARD_ProofBadge_matte"; // rounded mask via track matte
        var g = tm.property("Contents").addProperty("ADBE Vector Group");
        var rc = g.property("Contents").addProperty("ADBE Vector Shape - Rect"); rc.property("Size").setValue([500, 680]); rc.property("Roundness").setValue(18);
        g.property("Contents").addProperty("ADBE Vector Graphic - Fill").property("Color").setValue([1, 1, 1]);
        tm.threeDLayer = true; LOG.push("badge matte " + matte(l, tm));
        var grp = [holder, l, tm];
        for (var i = 0; i < grp.length; i++) {
            var L = grp[i];
            L.inPoint = f(30); L.outPoint = f(70);
            keys(L.property("Position"), [[34, [2300, 520, 120]], [44, [1490, 520, 0]], [58, [1470, 520, -20]], [66, [2400, 520, 200]]], 75);
            keys(L.property("Y Rotation"), [[34, -32], [44, -14], [58, -12], [66, -30]], 75);
        }
        shadow(holder, 26, 90, 55); shadow(holder, 4, 10, 60);
        glow(holder, 140, 0.35);
    });
    step("IMPACT01_Counter $100,000 88-180f [data/odometer-digit-roll adapted: eased numeric roll + lock pulse]", function () {
        var glowCard = softGlow(hook, "FX_CounterGlow", 640, 150, C.bur, 420, 815, 110, 0);
        keys(glowCard.property("Opacity"), [[88, 0], [122, 85], [130, 60], [170, 55], [180, 0]], 70);
        var l = text(hook, "IMPACT01_Counter", "$0", 150, SANS, C.white, -35, 96, 860);
        l.property("Source Text").expression =
            "var t0=" + f(88) + ", t1=" + f(122) + "; var p=(time<t0)?0:(time>t1)?1:(time-t0)/(t1-t0); p=1-Math.pow(1-p,3);" +
            "var v=Math.round(100000*p); '$'+String(v).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',');";
        keys(l.property("Opacity"), [[86, 0], [90, 100], [172, 100], [180, 0]], 60);
        keys(l.property("Scale"), [[88, [96, 96]], [122, [104, 104]], [126, [100, 100]], [180, [98, 98]]], 70);
        var db = l.property("Effects").addProperty("ADBE Motion Blur");
        keys(db.property("Blur Length"), [[88, 0], [100, 18], [118, 10], [122, 0]], 50);
        glow(l, 30, 0.4);
        var lab = text(hook, "TXT_PerMonth", "PER MONTH", 30, MONO, C.white, 160, 104, 920);
        var pill = rrect(hook, "CARD_PerMonthPill", 220, 50, 25, C.bur, 210, 911);
        pill.moveAfter(lab);
        keys(pill.property("Opacity"), [[128, 0], [131, 100], [172, 100], [180, 0]], 70);
        keys(lab.property("Opacity"), [[129, 0], [133, 100], [172, 100], [180, 0]], 70);
        var lab2 = text(hook, "TXT_YouTubeAlone", "WITH YOUTUBE ALONE", 30, MONO, C.sec, 160, 352, 920);
        keys(lab2.property("Opacity"), [[152, 0], [158, 100], [172, 100], [180, 0]], 70);
    });
    // Act 2: villain — advice pills then views vs money chart
    step("PILLS_Advice 181-330f [typography/pill-slot-cycle, interaction/chip-grid-single-select-blackout]", function () {
        var head = text(hook, "TXT_AdviceHead", "EVERY PIECE OF ADVICE", 30, MONO, C.sec, 160, 96, 720);
        keys(head.property("Opacity"), [[181, 0], [188, 100], [325, 100], [332, 0]], 70);
        var labels = ["Thumbnails", "Titles", "Editing"], at = [259, 278, 308], x0 = 96;
        for (var i = 0; i < 3; i++) {
            var w = 70 + labels[i].length * 26, cx = x0 + w / 2;
            var p = rrect(hook, "CARD_Pill_" + labels[i], w, 76, 38, C.card, cx, 800);
            var t = text(hook, "TXT_Pill_" + labels[i], labels[i], 44, SANS, C.white, -35, x0 + 34, 815);
            // enter on its word, active (burgundy) until the next pill takes over
            keys(p.property("Opacity"), [[at[i] - 2, 0], [at[i] + 6, 100], [325, 100], [332, 0]], 70);
            keys(t.property("Opacity"), [[at[i] - 2, 0], [at[i] + 6, 100], [325, 100], [332, 0]], 70);
            keys(p.property("Scale"), [[at[i] - 2, [92, 92]], [at[i] + 6, [104, 104]], [at[i] + 10, [100, 100]]], 70);
            var fillC = p.property("Contents").property(1).property("Contents").property(2).property("Color");
            var nextAt = (i < 2) ? at[i + 1] : 330;
            fillC.setValueAtTime(f(at[i]), C.bur); fillC.setValueAtTime(f(nextAt), C.card); hold(fillC);
            x0 += w + 18;
        }
    });
    step("CHART_ViewsMoney 329-425f [data/chart-live-moves axis-rescale-shock + Trim Paths]", function () {
        var base = 960;  // chart in right half, clear of the face (A-roll is punched in by Premiere during the chart)
        var grid = rrect(hook, "CARD_ChartBg", 640, 520, 20, C.card, 1510, 590, 0);   // right of the face zone (storyboard QA)
        grid.threeDLayer = true; grid.property("Position").setValue([1510, 590, 160]);
        keys(grid.property("Opacity"), [[329, 0], [337, 92], [418, 92], [425, 0]], 70);
        shadow(grid, 24, 80, 50);
        function line(name, pts, color, w, t0, t1) {
            var l = abs(hook.layers.addShape()); l.name = name;
            var g = l.property("Contents").addProperty("ADBE Vector Group");
            var p = g.property("Contents").addProperty("ADBE Vector Shape - Group");
            var s = new Shape(); s.vertices = pts; s.closed = false; p.property("Path").setValue(s);
            var st = g.property("Contents").addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(color); st.property("Stroke Width").setValue(w);
            st.property("Line Cap").setValue(2);
            var tp = g.property("Contents").addProperty("ADBE Vector Filter - Trim");
            keys(tp.property("End"), [[t0, 0], [t1, 100]], 85);
            keys(l.property("Opacity"), [[t0 - 1, 0], [t0, 100], [418, 100], [425, 0]], 60);
            return l;
        }
        // baseline + views line (rises and breaks the frame), money line (flat)
        line("FX_ChartBase", [[1230, 800], [1790, 800]], C.hair, 2, 330, 340);
        var views = line("FX_LineViews", [[1230, 780], [1370, 745], [1500, 670], [1615, 560], [1715, 450], [1790, 380]], C.white, 6, 346, 362);
        glow(views, 25, 0.5);
        var money = line("FX_LineMoney", [[1230, 792], [1420, 790], [1610, 791], [1790, 790]], C.bur2, 6, 370, 404);
        var tv = text(hook, "TXT_Views", "VIEWS", 30, MONO, C.white, 160, 1650, 372);
        keys(tv.property("Opacity"), [[354, 0], [360, 100], [418, 100], [425, 0]], 70);
        var tm = text(hook, "TXT_Money", "MONEY", 30, MONO, C.bur2, 160, 1650, 772);
        keys(tm.property("Opacity"), [[402, 0], [408, 100], [418, 100], [425, 0]], 70);
        var flat = rrect(hook, "CARD_NothingMarker", 18, 18, 9, C.bur2, 1790, 790, 0);
        keys(flat.property("Opacity"), [[404, 0], [407, 100], [418, 100], [425, 0]], 70);
        keys(flat.property("Scale"), [[404, [40, 40]], [408, [130, 130]], [412, [100, 100]]], 70);
    });
    // Act 3: reveal — "sales", idea chips converge into "that filter"
    step("TXT_Sales 504-580f [typography/lead-word-zoom-assemble]", function () {
        var l = text(hook, "TXT_Sales", "Sales", 140, SANS, C.white, -35, 96, 820);
        keys(l.property("Scale"), [[506, [230, 230]], [514, [100, 100]], [575, [97, 97]]], 80);
        keys(l.property("Opacity"), [[505, 0], [508, 100], [575, 100], [582, 0]], 70);
        glow(l, 28, 0.35);
        var lab = text(hook, "TXT_FromYouTube", "FROM YOUTUBE", 30, MONO, C.sec, 160, 104, 880);
        keys(lab.property("Opacity"), [[521, 0], [527, 100], [575, 100], [582, 0]], 70);
    });
    step("FLOW_IdeasToFilter 587-714f [ui-entrance/bezier-source-converge-merge + effects/glow-flyline-moves]", function () {
        var gx = 1500, gy = 560;
        var gate = rrect(hook, "CARD_FilterGate", 30, 420, 15, C.bur, gx, gy, 0);
        keys(gate.property("Opacity"), [[676, 0], [684, 100], [712, 100], [714, 0]], 70);
        keys(gate.property("Scale"), [[676, [100, 10]], [686, [100, 100]]], 80);
        glow(gate, 60, 0.7);
        var gl = text(hook, "TXT_Filter", "THAT FILTER", 30, MONO, C.white, 160, gx - 90, gy - 250);
        keys(gl.property("Opacity"), [[694, 0], [699, 100], [712, 100], [714, 0]], 70);
        var chips = [["New strategy", 587, 300], ["New idea", 624, 460], ["", 640, 600], ["", 650, 690], ["", 660, 780]];
        for (var i = 0; i < chips.length; i++) {
            var lbl = chips[i][0], t0 = chips[i][1], y = chips[i][2];
            var w = lbl ? 90 + lbl.length * 22 : 26, h = lbl ? 64 : 26;
            var ch = rrect(hook, "CARD_Chip_" + (lbl || ("dot" + i)), w, h, h / 2, lbl ? C.card : C.white, -200, y, 0);
            var lay = [ch];
            if (lbl) { var tt = text(hook, "TXT_Chip_" + lbl, lbl, 36, SANS, C.white, -35, 0, 0); tt.parent = ch; tt.property("Position").setValue([-w / 2 + 30, 12]); lay.push(tt); }
            // travel on a curve to the gate, accelerating; first chips stop at the gate, last dot passes through glowing
            var pass = (i === chips.length - 1);
            keys(ch.property("Position"), [[t0, [-200, y]], [t0 + 14, [260 + i * 40, y]], [684, [gx - 120 - (lbl ? w / 2 : 0), gy + (y - gy) * 0.7]],
                [700, [gx - (lbl ? w / 2 + 30 : 30), gy + (y - gy) * 0.5]], [712, pass ? [gx + 260, gy] : [gx - (lbl ? w / 2 + 30 : 30), gy + (y - gy) * 0.5]]], 70);
            // opacity on the chip AND its text (parenting does not pass opacity down)
            for (var li = 0; li < lay.length; li++) keys(lay[li].property("Opacity"), [[t0, 0], [t0 + 4, 100], [704, 100], [708, pass ? 100 : 35], [714, 0]], 60);
            if (pass) glow(ch, 40, 1.2);
        }
    });
    LOG.push("hook built: layers " + hook.numLayers);

    // ---------------- Title variants (separate comps, 2.6 s) ----------------
    var titles = [["TITLE_A", "The filter", "SALES FROM YOUTUBE"], ["TITLE_B", "The exact system", "SIX STEPS · SALES FROM YOUTUBE"], ["TITLE_C", "Sales not views", "THE FILTER"]];
    for (var ti = 0; ti < titles.length; ti++) {
        (function (T) {
            step(T[0] + " [typography/lead-word-zoom-assemble + marker-underline-title + effects/light-play-moves sheen + title-demote-to-label]", function () {
                var c = comp(T[0], f(65));
                var bg = c.layers.addSolid(C.bg, "CARD_TitleBg", W, H, 1, f(65));
                keys(bg.property("Opacity"), [[0, 100], [36, 100], [48, 0]], 70);
                var gl = softGlow(c, "FX_TitleGlow", 160 + T[1].length * 58, 170, C.bur, 160 + (160 + T[1].length * 58) / 2 - 60, 570, 150, 0);
                keys(gl.property("Opacity"), [[0, 0], [4, 95], [36, 70], [46, 0]], 70);
                var hl = abs(c.layers.addShape()); hl.name = "FX_TitleHairline";
                var g = hl.property("Contents").addProperty("ADBE Vector Group"); var p = g.property("Contents").addProperty("ADBE Vector Shape - Group");
                var s = new Shape(); s.vertices = [[160, 470], [1760, 470]]; s.closed = false; p.property("Path").setValue(s);
                var st = g.property("Contents").addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(C.hair); st.property("Stroke Width").setValue(2);
                keys(g.property("Contents").addProperty("ADBE Vector Filter - Trim").property("End"), [[0, 0], [10, 100]], 80);
                keys(hl.property("Opacity"), [[36, 100], [46, 0]], 70);
                var lab = text(c, "TXT_TitleLabel", T[2], 30, MONO, C.sec, 160, 160, 440);
                keys(lab.property("Opacity"), [[2, 0], [8, 100], [40, 100], [50, 0]], 70);
                var head = text(c, "TXT_TitleHead", T[1], 128, SANS, C.white, -35, 160, 610);
                // hit, hold, then recede with the card (no demote-to-label: a white label over the white board was unreadable)
                keys(head.property("Scale"), [[0, [124, 124]], [8, [100, 100]], [36, [97, 97]], [48, [90, 90]]], 80);
                keys(head.property("Opacity"), [[0, 0], [2, 100], [38, 100], [47, 0]], 70);
                // sheen on the hero text only
                var sh = c.layers.addSolid([1, 1, 1], "FX_Sheen", 260, 400, 1, f(65));
                sh.property("Rotation").setValue(18); sh.property("Opacity").setValue(55);
                sh.property("Effects").addProperty("ADBE Gaussian Blur 2").property("Blurriness").setValue(60);
                keys(sh.property("Position"), [[6, [-200, 560]], [22, [1800, 560]]], 60);
                var headMatte = head.duplicate(); headMatte.name = "TXT_TitleHead_matte";
                LOG.push(T[0] + " sheen matte " + matte(sh, headMatte));
                // burgundy underline marker
                var ul = abs(c.layers.addShape()); ul.name = "FX_TitleUnderline";
                var g2 = ul.property("Contents").addProperty("ADBE Vector Group"); var p2 = g2.property("Contents").addProperty("ADBE Vector Shape - Group");
                var s2 = new Shape(); s2.vertices = [[160, 650], [160 + T[1].length * 62, 646]]; s2.closed = false; p2.property("Path").setValue(s2);
                var st2 = g2.property("Contents").addProperty("ADBE Vector Graphic - Stroke"); st2.property("Color").setValue(C.bur2); st2.property("Stroke Width").setValue(10); st2.property("Line Cap").setValue(2);
                keys(g2.property("Contents").addProperty("ADBE Vector Filter - Trim").property("End"), [[10, 0], [20, 100]], 75);
                keys(ul.property("Opacity"), [[34, 100], [44, 0]], 70);
            });
        })(titles[ti]);
    }
    step("save", function () { app.project.save(new File("F:/Adobe PR X Claude/allegory1/ae/Pieree.aep")); });
    return A1.ser({ ok: ERR.length === 0, log: LOG, errors: ERR, items: A1.items().length });
})();
