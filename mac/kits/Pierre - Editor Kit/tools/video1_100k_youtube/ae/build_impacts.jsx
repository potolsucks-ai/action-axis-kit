// Build impact comps from _pipeline/data/impacts_spec.json. Optional global IMPACT_ONLY = ["NAME",...] to build a subset.
// Design system: cards #2d2d2d r18 + soft/tight shadows, Inter SemiBold headlines (-35), Consolas mono labels (+160), burgundy accents.
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ae/lib.jsx"));
(function () {
    var LOG = [], ERR = [];
    var FPS = 25, W = 1920, H = 1080;
    var C = { bg: A1.hex("#252525"), deep: A1.hex("#1b1b1b"), hair: A1.hex("#2b2b2b"), bur: A1.hex("#550411"), bur2: A1.hex("#8a0a22"),
              white: [1, 1, 1], sec: A1.hex("#a49b9d"), card: A1.hex("#2d2d2d") };
    var SANS = "Inter-SemiBold", MONO = "Consolas";
    var f = new File((typeof IMPACT_SPEC_PATH !== "undefined") ? IMPACT_SPEC_PATH : "F:/Adobe PR X Claude/allegory1/_pipeline/data/impacts_spec_v2.json"); f.encoding = "UTF-8"; f.open("r"); var SPEC = eval("(" + f.read() + ")"); f.close();
    var ONLY = (typeof IMPACT_ONLY !== "undefined") ? IMPACT_ONLY : null;

    function ease(prop, infl) {
        infl = infl || 70;
        for (var k = 1; k <= prop.numKeys; k++) {
            var dims = (prop.value instanceof Array) ? prop.value.length : 1;
            if (prop.propertyValueType === PropertyValueType.ThreeD_SPATIAL || prop.propertyValueType === PropertyValueType.TwoD_SPATIAL) dims = 1;
            var e = []; for (var i = 0; i < dims; i++) e.push(new KeyframeEase(0, infl));
            try { prop.setTemporalEaseAtKey(k, e, e); } catch (x) {}
        }
    }
    function K(prop, arr, infl) { for (var i = 0; i < arr.length; i++) prop.setValueAtTime(Math.max(0, arr[i][0]), arr[i][1]); ease(prop, infl); return prop; }
    function hold(prop) { for (var k = 1; k <= prop.numKeys; k++) prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD); }
    function text(c, name, str, size, font, color, tracking, x, y) {
        var l = c.layers.addText(str); l.name = name;
        var st = l.property("Source Text"), d = st.value;
        d.font = font; d.fontSize = size; d.fillColor = color; d.applyFill = true; d.applyStroke = false; d.tracking = tracking;
        d.justification = ParagraphJustification.LEFT_JUSTIFY; st.setValue(d);
        l.property("Position").setValue([x, y]); return l;
    }
    function width(l) { var r = l.sourceRectAtTime(0, false); return r.width; }
    function rrect(c, name, w, h, r, color, x, y) {
        var l = c.layers.addShape(); l.name = name;
        var g = l.property("Contents").addProperty("ADBE Vector Group");
        var rc = g.property("Contents").addProperty("ADBE Vector Shape - Rect"); rc.property("Size").setValue([w, h]); rc.property("Roundness").setValue(r);
        g.property("Contents").addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(color);
        l.property("Position").setValue([x, y]); return l;
    }
    function fillOf(l) { return l.property("Contents").property(1).property("Contents").property(2).property("Color"); }
    function card(c, name, x, y, w, h) {   // x,y = top-left
        var l = rrect(c, name, w, h, 18, C.card, x + w / 2, y + h / 2);
        var s1 = l.property("Effects").addProperty("ADBE Drop Shadow"); s1.property("Opacity").setValue(140); s1.property("Direction").setValue(180); s1.property("Distance").setValue(24); s1.property("Softness").setValue(80);
        var s2 = l.property("Effects").addProperty("ADBE Drop Shadow"); s2.property("Opacity").setValue(150); s2.property("Direction").setValue(180); s2.property("Distance").setValue(3); s2.property("Softness").setValue(8);
        var hl = rrect(c, name + "_tophighlight", w - 36, 1, 0, [1, 1, 1], x + w / 2, y + 1); hl.property("Opacity").setValue(10);
        return [l, hl];
    }
    function line(c, name, pts, color, wdt) {
        var l = c.layers.addShape(); l.name = name;
        l.property("Position").setValue([0, 0]);   // shape layers start at the comp centre; these paths are in comp coordinates
        var g = l.property("Contents").addProperty("ADBE Vector Group"); var p = g.property("Contents").addProperty("ADBE Vector Shape - Group");
        var s = new Shape(); s.vertices = pts; s.closed = false; p.property("Path").setValue(s);
        var st = g.property("Contents").addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(color); st.property("Stroke Width").setValue(wdt); st.property("Line Cap").setValue(2);
        var tp = g.property("Contents").addProperty("ADBE Vector Filter - Trim"); return [l, tp];
    }
    // group in/out: slide 40 px + fade, 12 f in, 10 f out
    function inout(layers, tin, tout, dx) {
        dx = dx === undefined ? -40 : dx;
        for (var i = 0; i < layers.length; i++) {
            var L = layers[i], p = L.property("Position").value;
            if (L.parent) continue;
            K(L.property("Position"), [[tin, [p[0] + dx, p[1]]], [tin + 12 / FPS, p], [tout - 10 / FPS, p], [tout, [p[0] + dx / 2, p[1]]]], 75);
            var op = L.property("Opacity").value;
            K(L.property("Opacity"), [[tin, 0], [tin + 10 / FPS, op], [tout - 10 / FPS, op], [tout, 0]], 70);
        }
    }
    function appear(layers, t, tout) { for (var i = 0; i < layers.length; i++) { var L = layers[i]; var op = L.property("Opacity").value; K(L.property("Opacity"), [[t - 2 / FPS, 0], [t + 6 / FPS, op], [tout - 10 / FPS, op], [tout, 0]], 70);
        try { K(L.property("Scale"), [[t - 2 / FPS, [94, 94]], [t + 6 / FPS, [104, 104]], [t + 10 / FPS, [100, 100]]], 70); } catch (x) {} } }
    function newComp(sp) {
        // rebuild IN PLACE (same comp id keeps Premiere's Dynamic Link connected)
        var old = A1.compsNamed(sp.name), c;
        if (old.length) { c = old[0]; for (var i = 1; i < old.length; i++) old[i].remove(); while (c.numLayers > 0) c.layer(1).remove(); c.duration = (sp.t1 - sp.t0) + 0.2; }
        else c = app.project.items.addComp(sp.name, W, H, 1, (sp.t1 - sp.t0) + 0.2, FPS);
        c.bgColor = C.deep;
        c.comment = "shotcraft: " + (sp.card || sp.tpl) + " | edit t0=" + sp.t0; return c;
    }
    function importStill(path) {
        var want = new File(path).fsName.toLowerCase();
        for (var i = 1; i <= app.project.numItems; i++) { var x = app.project.item(i); if (x instanceof FootageItem && x.file && x.file.fsName.toLowerCase() === want) return x; }
        return app.project.importFile(new ImportOptions(new File(path)));
    }
    var LAB = 28, SUB = 26;   // mono label sizes (phone-readable)
    var X0 = 96;   // left margin; face zone (x 760-1160, y 160-560) and circle zone (x>1524, y>684) are never used

    var T = {};
    T.STEP = function (c, sp, b, D) {
        var lab = text(c, "TXT_StepNum", sp.num, LAB, MONO, C.sec, 160, X0 + 36, 846);
        var head = text(c, "TXT_StepTitle", sp.title, 56, SANS, C.white, -35, X0 + 36, 916);
        var w = Math.max(width(head), width(lab)) + 72;
        var cd = card(c, "CARD_Step", X0, 800, w, 150);
        var bar = rrect(c, "FX_StepAccent", 6, 96, 3, C.bur2, X0 + 14, 875);
        cd[0].moveToEnd(); cd[1].moveBefore(cd[0]);
        inout([cd[0], cd[1], bar, lab, head], 0, D);
    };
    T.KINETIC = function (c, sp, b, D) {
        var head = text(c, "TXT_Head", sp.head, 96, SANS, C.white, -35, X0, 880);
        K(head.property("Scale"), [[b[0] - 0.08, [180, 180]], [b[0] + 8 / FPS, [100, 100]]], 80);
        var parts = [head];
        if (sp.pill) {   // last word in a burgundy pill (e.g. "People buy you")
            var full = sp.head, cut = full.lastIndexOf(" " + sp.pill);
            head.property("Source Text").setValue(full.substring(0, cut));
            var pw = 0, hw = width(head);
            var pt = text(c, "TXT_PillWord", sp.pill, 96, SANS, C.white, -35, X0 + hw + 46, 880); pw = width(pt);
            var pl = rrect(c, "CARD_PillWord", pw + 56, 118, 59, C.bur, X0 + hw + 46 + pw / 2, 846); pl.moveAfter(pt);
            parts.push(pl, pt);
            appear([pl, pt], b[0] + 0.45, D);
        }
        if (sp.sub) {
            var sub = text(c, "TXT_Sub", sp.sub, 52, SANS, C.sec, -35, X0 + 4, 960);
            parts.push(sub); appear([sub], b[1] || b[0] + 0.6, D);
            if (sp.strike) {
                // strike only the named word (e.g. "views" in "not random views"), measured with a temporary text layer
                var cutAt = sp.sub.lastIndexOf(sp.strike), sx = X0 + 4, sw = width(sub);
                if (cutAt > 0) {
                    var tmp = text(c, "TMP_Measure", sp.sub.substring(0, cutAt), 52, SANS, C.sec, -35, 0, 0);
                    sx = X0 + 4 + width(tmp); tmp.remove();
                    var tmp2 = text(c, "TMP_Measure2", sp.strike, 52, SANS, C.sec, -35, 0, 0); sw = width(tmp2); tmp2.remove();
                }
                var ln = line(c, "FX_Strike", [[sx - 4, 942], [sx + sw + 4, 942]], C.bur2, 6);
                K(ln[1].property("End"), [[(b[1] || b[0]) + 0.35, 0], [(b[1] || b[0]) + 0.35 + 8 / FPS, 100]], 80);
                appear([ln[0]], (b[1] || b[0]) + 0.33, D);
            }
        }
        inout([head], 0, D, -30);   // pill/sub/strike layers have their own appear() timing
    };
    T.PILLS = function (c, sp, b, D) {
        var lab = text(c, "TXT_Label", sp.label, LAB, MONO, C.sec, 160, X0, 820);
        var x = X0, all = [lab];
        for (var i = 0; i < sp.items.length; i++) {
            var t = text(c, "TXT_Pill_" + sp.items[i], sp.items[i], 44, SANS, C.white, -35, 0, 0);
            var w = width(t) + 68;
            var p = rrect(c, "CARD_Pill_" + sp.items[i], w, 80, 40, C.card, x + w / 2, 890);
            t.property("Position").setValue([x + 34, 905]); p.moveAfter(t);
            var fc = fillOf(p); fc.setValueAtTime(b[i], C.bur);
            if (i < sp.items.length - 1) fc.setValueAtTime(b[i + 1], C.card);
            hold(fc);
            appear([p, t], b[i], D);
            x += w + 18;
        }
        inout([lab], 0, D);
    };
    T.LOWER3 = function (c, sp, b, D) {
        var tag = text(c, "TXT_Tag", sp.tag, LAB, MONO, C.white, 160, X0 + 38, 958);
        var tw = width(tag) + 48;
        var pill = rrect(c, "CARD_Tag", tw, 48, 24, C.bur, X0 + 14 + tw / 2, 950); pill.moveAfter(tag);
        var tx = text(c, "TXT_Lower3", sp.text, 40, SANS, C.white, -35, X0 + 30 + tw, 964);
        var cd = card(c, "CARD_Lower3", X0 - 10, 912, tw + width(tx) + 70, 78); cd[0].moveToEnd(); cd[1].moveBefore(cd[0]);
        var all = [cd[0], cd[1], pill, tag, tx];
        for (var i = 0; i < all.length; i++) { var p = all[i].property("Position").value;
            K(all[i].property("Position"), [[b[0], [p[0], p[1] + 60]], [b[0] + 12 / FPS, p], [D - 10 / FPS, p], [D, [p[0], p[1] + 40]]], 75);
            K(all[i].property("Opacity"), [[b[0], 0], [b[0] + 10 / FPS, 100], [D - 10 / FPS, 100], [D, 0]], 70); }
    };
    T.FILTER = function (c, sp, b, D) {
        var lab = text(c, "TXT_Label", sp.label, LAB, MONO, C.sec, 160, X0, 600);
        var gate = rrect(c, "CARD_FilterGate", 14, 330, 7, C.bur2, X0 + 540, 790);
        var slots = [];
        for (var i = 0; i < sp.items.length; i++) {
            var y = 690 + i * 100;
            var t = text(c, "TXT_Slot_" + i, sp.items[i], 40, SANS, C.white, -35, X0 + 30, y + 14);
            var p = rrect(c, "CARD_Slot_" + i, 420, 76, 38, C.card, X0 + 210, y); p.moveAfter(t);
            var fc = fillOf(p); fc.setValueAtTime(b[i + 1], C.bur); hold(fc);
            appear([p, t], b[i + 1] - 0.25, D); slots.push(p, t);
        }
        // idea packets flow into the gate from the left on beat 0
        for (var j = 0; j < 5; j++) {
            var d = rrect(c, "FX_Packet_" + j, 18, 18, 9, C.white, X0 - 60, 700 + j * 60);
            K(d.property("Position"), [[b[0] + j * 0.12, [X0 - 60, 700 + j * 60]], [b[0] + 1.2 + j * 0.12, [X0 + 530, 790 + (j - 2) * 30]]], 70);
            K(d.property("Opacity"), [[b[0] + j * 0.12, 0], [b[0] + 0.2 + j * 0.12, 100], [b[0] + 1.25 + j * 0.12, 0]], 60);
        }
        inout([lab, gate], 0, D);
    };
    T.MAP3 = function (c, sp, b, D) {
        var lab = text(c, "TXT_Label", sp.label, LAB, MONO, C.sec, 160, X0, 640);
        // arrow column sits after the WIDEST left label (fixed x overlapped long labels)
        var froms = [], maxW = 0;
        for (var m = 0; m < sp.rows.length; m++) { froms.push(text(c, "TXT_From_" + m, sp.rows[m][0], 44, SANS, C.white, -35, X0, 720 + m * 92)); maxW = Math.max(maxW, width(froms[m])); }
        var ax = X0 + maxW + 34;
        for (var i = 0; i < sp.rows.length; i++) {
            var y = 720 + i * 92;
            var a = froms[i];
            var ar = line(c, "FX_Arrow_" + i, [[ax, y - 14], [ax + 90, y - 14]], C.bur2, 4);
            var z = text(c, "TXT_To_" + i, sp.rows[i][1], 44, SANS, C.white, -35, ax + 124, y);
            K(ar[1].property("End"), [[b[i] + 0.2, 0], [b[i] + 0.2 + 8 / FPS, 100]], 80);
            appear([a], b[i], D); appear([ar[0]], b[i] + 0.15, D); appear([z], b[i] + 0.45, D);
        }
        inout([lab], 0, D);
    };
    T.LEVELS = function (c, sp, b, D) {
        var lab = text(c, "TXT_Label", sp.label, LAB, MONO, C.sec, 160, X0, 640);
        for (var i = 0; i < sp.rows.length; i++) {
            var y = 720 + i * 96;
            for (var s = 0; s < 3; s++) {
                var seg = rrect(c, "FX_Meter_" + i + "_" + s, 34, 14, 7, s <= i ? C.bur2 : C.hair, X0 + 17 + s * 42, y - 14);
                appear([seg], b[i] + s * 0.08, D);
            }
            var t = text(c, "TXT_Level_" + i, sp.rows[i], 40, SANS, C.white, -35, X0 + 150, y);
            var tg = text(c, "TXT_Tag_" + i, sp.tags[i], SUB, MONO, i === 2 ? C.white : C.sec, 160, X0 + 160 + width(t) + 26, y - 4);
            appear([t, tg], b[i], D);
        }
        inout([lab], 0, D);
    };
    T.SPLIT = function (c, sp, b, D) {
        var total = 960, x = X0, y = 860;
        var base = rrect(c, "FX_BarBase", total, 26, 13, C.hair, X0 + total / 2, y); inout([base], 0, D);
        for (var i = 0; i < sp.segs.length; i++) {
            var w = total * sp.segs[i][0] / 100;
            var seg = rrect(c, "FX_Seg_" + i, w - 6, 26, 13, i === 0 ? C.bur2 : (i === 1 ? C.white : C.sec), x + w / 2, y);
            K(seg.property("Scale"), [[b[i], [0, 100]], [b[i] + 12 / FPS, [100, 100]]], 80);
            seg.property("Anchor Point").setValue([-(w - 6) / 2, 0]); seg.property("Position").setValue([x + 3, y]);
            var pct = text(c, "TXT_Pct_" + i, sp.segs[i][0] + "%", 56, SANS, C.white, -35, x, y - 40);
            var lb = text(c, "TXT_SegLabel_" + i, sp.segs[i][1], SUB, MONO, C.sec, 160, x + 2, y + 54);
            appear([pct, lb], b[i] + 0.2, D); K(seg.property("Opacity"), [[b[i], 0], [b[i] + 0.1, 100], [D - 10 / FPS, 100], [D, 0]], 60);
            x += w;
        }
    };
    T.METRIC = function (c, sp, b, D) {
        var lab = text(c, "TXT_Label", sp.label, LAB, MONO, C.sec, 160, X0 + 36, 800);
        var big = text(c, "TXT_Big", sp.big, 88, SANS, C.white, -35, X0 + 36, 900);
        // long headlines shrink to fit 860 px (keeps the card off the centre of frame)
        if (width(big) > 860) { var bd = big.property("Source Text").value; bd.fontSize = Math.floor(88 * 860 / width(big)); big.property("Source Text").setValue(bd); }
        var parts = [lab, big], w = Math.max(width(big), width(lab)) + 72, h = 160;
        if (sp.sub) { var sb = text(c, "TXT_Sub", sp.sub, SUB, MONO, C.sec, 160, X0 + 36, 952); parts.push(sb); h = 232; w = Math.max(w, width(sb) + 72); }
        var cd = card(c, "CARD_Metric", X0, 752, w, h); cd[0].moveToEnd(); cd[1].moveBefore(cd[0]);
        K(big.property("Scale"), [[b[0], [120, 120]], [b[0] + 8 / FPS, [100, 100]]], 80);
        inout([cd[0], cd[1]].concat(parts), 0, D);
    };
    T.TYPE = function (c, sp, b, D) {
        var lab = text(c, "TXT_Label", sp.label, LAB, MONO, C.sec, 160, X0, 810);
        var u = text(c, "TXT_URL", sp.text, 44, MONO, C.white, 20, X0 + 40, 900);
        var cd = card(c, "CARD_URLBar", X0, 846, width(u) + 80, 80); cd[0].moveToEnd(); cd[1].moveBefore(cd[0]);
        var an = u.property("Text").property("Animators").addProperty("ADBE Text Animator");
        an.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity").setValue(0);
        var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
        K(sel.property("ADBE Text Percent Start"), [[b[0] + 0.3, 0], [b[0] + 1.6, 100]], 30);
        var cur = rrect(c, "FX_Caret", 4, 46, 0, C.bur2, X0 + 44, 886);
        K(cur.property("Opacity"), [[0, 0], [b[0] + 0.3, 100], [D - 0.4, 100], [D - 0.2, 0]], 50);
        cur.property("Position").expression = "var u=thisComp.layer('TXT_URL'); var r=u.sourceRectAtTime(time,false); var s=u.text.animator('Animator 1').selector('Range Selector 1').start/100; [" + (X0 + 44) + "+r.width*s, 886]";
        inout([cd[0], cd[1], lab, u], 0, D);
    };
    T.NODES = function (c, sp, b, D) {
        var lab = text(c, "TXT_Label", sp.label, LAB, MONO, C.sec, 160, X0, 820);
        var n = sp.items.length, y = 900, xs = [], ts = [], x = X0;
        // node spacing follows label widths (a fixed 200 px step made long labels collide)
        for (var m = 0; m < n; m++) {
            xs.push(x);
            ts.push(text(c, "TXT_Node_" + sp.items[m], sp.items[m], 36, SANS, C.white, -35, x - 10, y + 62));
            x += Math.max(170, width(ts[m]) + 56);
        }
        var ln = line(c, "FX_FlowLine", [[X0, y], [xs[n - 1], y]], C.hair, 4);
        K(ln[1].property("End"), [[b[0], 0], [b[n - 1], 100]], 40);
        for (var i = 0; i < n; i++) {
            var dot = rrect(c, "FX_Node_" + i, 22, 22, 11, i === n - 1 ? C.bur2 : C.white, xs[i], y);
            appear([dot, ts[i]], b[i], D);
        }
        inout([lab, ln[0]], 0, D);
    };
    T.CHART = function (c, sp, b, D) {
        var cd = card(c, "CARD_Chart", X0, 600, 640, 380); cd[0].moveToEnd(); cd[1].moveBefore(cd[0]);
        var base = line(c, "FX_Base", [[X0 + 40, 920], [X0 + 600, 920]], C.hair, 2); K(base[1].property("End"), [[0, 0], [0.4, 100]], 70);
        var up = line(c, "FX_LineUp", [[X0 + 40, 900], [X0 + 200, 860], [X0 + 340, 780], [X0 + 470, 690], [X0 + 590, 640]], C.white, 6);
        K(up[1].property("End"), [[b[0] - 0.2, 0], [b[0] + 0.6, 100]], 85);
        var fl = line(c, "FX_LineFlat", [[X0 + 40, 912], [X0 + 590, 911]], C.bur2, 6);
        K(fl[1].property("End"), [[b[1], 0], [b[1] + 1.0, 100]], 60);
        var tu = text(c, "TXT_Up", sp.up, LAB, MONO, C.white, 160, X0 + 470, 640);
        var tf = text(c, "TXT_Flat", sp.flat, LAB, MONO, C.bur2, 160, X0 + 480, 890);
        appear([tu], b[0] + 0.4, D); appear([tf], b[1] + 0.6, D);
        inout([cd[0], cd[1], base[0], up[0], fl[0]], 0, D);
    };
    T.SLOTS = function (c, sp, b, D) {
        var lab = text(c, "TXT_Label", sp.label, LAB, MONO, C.sec, 160, X0, 810);
        for (var i = 0; i < sp.n; i++) {
            var x = X0 + 45 + i * 110;
            var s = rrect(c, "CARD_Slot_" + i, 90, 90, 18, i === 0 ? C.bur : C.card, x, 890);
            var t = text(c, "TXT_SlotNum_" + i, "0" + (i + 1), 30, MONO, C.white, 60, x - 22, 902);
            appear([s, t], b[0] + i * 0.12, D);
        }
        inout([lab], 0, D);
    };
    T.COUNTER = function (c, sp, b, D) {
        var l = text(c, "IMPACT_Counter", "$0", 110, SANS, C.white, -35, X0, 880);
        l.property("Source Text").expression = "var t0=" + (b[0]) + ", t1=" + (b[1] + 0.3) + "; var p=(time<t0)?0:(time>t1)?1:(time-t0)/(t1-t0); p=1-Math.pow(1-p,3);" +
            "var v=Math.round(" + sp.value + "*p); '$'+String(v).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',');";
        var lab = text(c, "TXT_PerMonth", sp.label, LAB, MONO, C.white, 160, X0 + 4, 940);
        var sub = text(c, "TXT_Sub", sp.sub, SUB, MONO, C.sec, 160, X0 + 4, 990);
        appear([lab], b[1] + 0.3, D); appear([sub], b[2], D);
        inout([l], 0, D);
    };
    // GRID: n x n dots appear row by row on beat 0; on beat 1 the "top" ones light burgundy and the rest dim; beat 2 pulses the lit ones
    T.GRID = function (c, sp, b, D) {
        var lab = text(c, "TXT_Label", sp.label, LAB, MONO, C.sec, 160, X0, 600);
        var n = sp.n || 10, gap = 38, x0 = X0 + 12, y0 = 650, lit = sp.lit || [];
        var isLit = {}; for (var q = 0; q < lit.length; q++) isLit[lit[q]] = true;
        for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) {
            var idx = r * n + k, d = rrect(c, "FX_Dot_" + idx, 16, 16, 8, C.white, x0 + k * gap, y0 + r * gap);
            var tIn = b[0] + r * 0.05, on = isLit[idx];
            var fc = fillOf(d);
            if (on) { fc.setValueAtTime(b[1], C.white); fc.setValueAtTime(b[1] + 0.02, C.bur2); hold(fc); }
            K(d.property("Opacity"), [[tIn, 0], [tIn + 0.15, 70], [b[1], 70], [b[1] + 0.25, on ? 100 : 18], [D - 10 / FPS, on ? 100 : 18], [D, 0]], 60);
            if (on) K(d.property("Scale"), [[b[1], [100, 100]], [b[1] + 0.2, [160, 160]], [b[1] + 0.4, [125, 125]]].concat(b[2] ? [[b[2], [125, 125]], [b[2] + 0.15, [150, 150]], [b[2] + 0.3, [125, 125]]] : []), 70);
        }
        if (sp.note) { var nt = text(c, "TXT_Note", sp.note, LAB, MONO, C.white, 160, x0 + n * gap + 30, y0 + (n - 1) * gap / 2 + 10); appear([nt], b[1] + 0.3, D); }
        inout([lab], 0, D);
    };
    // TIMELINE: a video bar fills left to right; markers drop in at fractions on their beats
    T.TIMELINE = function (c, sp, b, D) {
        var lab = text(c, "TXT_Label", sp.label, LAB, MONO, C.sec, 160, X0, 790);
        var Wb = 900, y = 880;
        var base = rrect(c, "FX_TrackBase", Wb, 14, 7, C.hair, X0 + Wb / 2, y);
        var fill = rrect(c, "FX_TrackFill", Wb, 14, 7, C.sec, X0 + Wb / 2, y);
        fill.property("Anchor Point").setValue([-Wb / 2, 0]); fill.property("Position").setValue([X0, y]);
        K(fill.property("Scale"), [[0.1, [0, 100]], [b[b.length - 1], [100, 100]]], 30);
        K(fill.property("Opacity"), [[0, 0], [0.1, 60], [D - 10 / FPS, 60], [D, 0]], 60);
        for (var i = 0; i < sp.marks.length; i++) {
            var x = X0 + Wb * sp.marks[i][0];
            var pin = rrect(c, "FX_Mark_" + i, 6, 46, 3, C.bur2, x, y);
            var pl = text(c, "TXT_Mark_" + i, sp.marks[i][1], 40, SANS, C.white, -35, Math.min(x - 20, X0 + Wb - 160), y - 44);
            appear([pin, pl], b[i], D);
        }
        inout([lab, base], 0, D);
    };
    T.END = function (c, sp, b, D) {
        var bg = c.layers.addSolid(C.bg, "CARD_EndBg", W, H, 1, D);   // hard cut to the charcoal card (a fade-in showed 6 black frames)
        var img = importStill("F:/Adobe PR X Claude/allegory1/assets and proofs/allegory1.png");
        var l = c.layers.add(img); l.name = "CARD_Wordmark";
        K(l.property("Scale"), [[0.2, [92, 92]], [1.2, [100, 100]]], 80); K(l.property("Opacity"), [[0.2, 0], [0.8, 100], [D - 0.4, 100], [D, 0]], 70);
        var hl = line(c, "FX_EndHairline", [[760, 640], [1160, 640]], C.hair, 2); K(hl[1].property("End"), [[0.8, 0], [1.4, 100]], 75);
    };

    for (var i = 0; i < SPEC.length; i++) {
        var sp = SPEC[i];
        if (ONLY) { var ok = false; for (var o = 0; o < ONLY.length; o++) if (ONLY[o] === sp.name) ok = true; if (!ok) continue; }
        try {
            var c = newComp(sp), D = (sp.t1 - sp.t0) + 0.2, b = [];
            for (var k = 0; k < sp.beats.length; k++) b.push(Math.max(0, sp.beats[k] - sp.t0));
            T[sp.tpl](c, sp, b, D);
            LOG.push(sp.name + " ok (" + c.numLayers + " layers, " + D.toFixed(2) + "s)");
        } catch (e) { ERR.push(sp.name + ": " + e.toString() + " line " + e.line); }
    }
    try { app.project.save(new File("F:/Adobe PR X Claude/allegory1/ae/Pieree.aep")); LOG.push("saved"); } catch (e2) { ERR.push("save: " + e2); }
    return A1.ser({ ok: ERR.length === 0, built: LOG, errors: ERR });
})();
