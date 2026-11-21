// Board highlight overlays BH_xx (transparent, 1920x1080): board dimmed except a rounded window around the item + burgundy outline. Rect from data/board_hl.json (screen coords after the camera move).
// The host circle (bottom-left, centre (200,860) r 165) is kept bright.
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ae/lib.jsx"));
(function () {
    var LOG = [], ERR = [], W = 1920, H = 1080, FPS = 25;
    var f0 = new File("F:/Adobe PR X Claude/allegory1/_pipeline/data/board_hl.json"); f0.encoding = "UTF-8"; f0.open("r"); var HL = eval("(" + f0.read() + ")"); f0.close();
    var BUR2 = A1.hex("#8a0a22");
    function K(prop, arr, infl) { for (var i = 0; i < arr.length; i++) prop.setValueAtTime(Math.max(0, arr[i][0]), arr[i][1]); for (var k = 1; k <= prop.numKeys; k++) { var dims = (prop.value instanceof Array) ? prop.value.length : 1; var e = []; for (var d = 0; d < dims; d++) e.push(new KeyframeEase(0, infl || 70)); try { prop.setTemporalEaseAtKey(k, e, e); } catch (x) {} } }
    function rshape(cx, cy, w, h, r) {
        var x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2, k = 0.5523 * r, s = new Shape();
        s.vertices = [[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]];
        s.inTangents = [[-k, 0], [0, 0], [0, -k], [0, 0], [k, 0], [0, 0], [0, k], [0, 0]]; s.outTangents = [[0, 0], [k, 0], [0, 0], [0, k], [0, 0], [-k, 0], [0, 0], [0, -k]]; s.closed = true; return s;
    }
    function circ(cx, cy, r) { var s = rshape(cx, cy, 2 * r, 2 * r, r); return s; }
    for (var n = 0; n < HL.length; n++) {
        var h = HL[n];
        try {
            var name = "BH_" + h.id, dur = (h.t1 - h.t0) + 0.35, old = A1.compsNamed(name), c;
            if (old.length) { c = old[0]; for (var q = 1; q < old.length; q++) old[q].remove(); while (c.numLayers > 0) c.layer(1).remove(); c.duration = dur; } else c = app.project.items.addComp(name, W, H, 1, dur, FPS);
            var rc = h.rect, cx = rc[0], cy = rc[1], rw = rc[2], rh = rc[3];
            var tOut = dur - 0.05;
            // dim with a window
            var dim = c.layers.addSolid([0, 0, 0], "FX_Dim", W, H, 1, dur);
            var m1 = dim.Masks.addProperty("ADBE Mask Atom"); var full = new Shape(); full.vertices = [[-20, -20], [W + 20, -20], [W + 20, H + 20], [-20, H + 20]]; full.closed = true; m1.property("ADBE Mask Shape").setValue(full); m1.maskMode = MaskMode.ADD;
            var m2 = dim.Masks.addProperty("ADBE Mask Atom"); m2.property("ADBE Mask Shape").setValue(rshape(cx, cy, rw, rh, 26)); m2.maskMode = MaskMode.SUBTRACT; m2.property("ADBE Mask Feather").setValue([5, 5]);
            var m3 = dim.Masks.addProperty("ADBE Mask Atom"); m3.property("ADBE Mask Shape").setValue(circ(200, 860, 168)); m3.maskMode = MaskMode.SUBTRACT; m3.property("ADBE Mask Feather").setValue([6, 6]);
            K(dim.property("Opacity"), [[0, 0], [0.35, 38], [tOut - 0.25, 38], [tOut, 0]], 60);
            // outline: crisp stroke + soft wide stroke
            var ol = c.layers.addShape(); ol.name = "FX_Outline"; var g = ol.property("Contents").addProperty("ADBE Vector Group"); var rr = g.property("Contents").addProperty("ADBE Vector Shape - Rect");
            rr.property("Size").setValue([rw, rh]); rr.property("Roundness").setValue(26);
            var st = g.property("Contents").addProperty("ADBE Vector Graphic - Stroke"); st.property("Color").setValue(BUR2); st.property("Stroke Width").setValue(7);
            ol.property("Position").setValue([cx, cy]);
            var gl = c.layers.addShape(); gl.name = "FX_OutlineGlow"; var g2 = gl.property("Contents").addProperty("ADBE Vector Group"); var r2 = g2.property("Contents").addProperty("ADBE Vector Shape - Rect");
            r2.property("Size").setValue([rw, rh]); r2.property("Roundness").setValue(26);
            var st2 = g2.property("Contents").addProperty("ADBE Vector Graphic - Stroke"); st2.property("Color").setValue(BUR2); st2.property("Stroke Width").setValue(20);
            gl.property("Position").setValue([cx, cy]);
            K(ol.property("Opacity"), [[0.05, 0], [0.3, 100], [tOut - 0.25, 100], [tOut, 0]], 60); K(gl.property("Opacity"), [[0.05, 0], [0.35, 24], [tOut - 0.25, 24], [tOut, 0]], 60);
            K(ol.property("Scale"), [[0.05, [106, 106]], [0.45, [100, 100]]], 75); K(gl.property("Scale"), [[0.05, [106, 106]], [0.45, [100, 100]]], 75);
            c.comment = "board highlight " + h.name + " timeline start " + (h.t0 - 0.05).toFixed(3);
            LOG.push(name + " ok " + dur.toFixed(2) + "s " + h.name);
        } catch (e) { ERR.push("BH_" + h.id + ": " + e.toString() + " line " + e.line); }
    }
    try { app.project.save(new File("F:/Adobe PR X Claude/allegory1/ae/Pieree.aep")); LOG.push("saved"); } catch (e2) { ERR.push("save " + e2); }
    return A1.ser({ ok: ERR.length === 0, built: HL.length, log: LOG.slice(0, 4).concat(["..."], LOG.slice(-2)), errors: ERR });
})();
