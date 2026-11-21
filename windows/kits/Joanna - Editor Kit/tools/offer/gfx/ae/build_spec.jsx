// Generic scene interpreter: reads gfx spec JSON (path in J_SPEC, optional J_ONLY = array of scene names) and builds each comp.
$.evalFile(new File("F:/Adobe PR X Claude/Joanna/_work/gfx/ae/lib_j.jsx"));
$.evalFile(new File("F:/Adobe PR X Claude/Joanna/_work/gfx/ae/kit2.jsx"));
(function () {
    function rd(p) { var f = new File(p); f.encoding = "UTF-8"; f.open("r"); var j = eval("(" + f.read() + ")"); f.close(); return j; }
    var S = rd(J_SPEC), built = [], errs = [];
    var only = (typeof J_ONLY !== "undefined" && J_ONLY) ? J_ONLY : null;
    function want(n) { if (!only) return true; for (var i = 0; i < only.length; i++) if (only[i] === n) return true; return false; }
    function col(k) { return k ? (J.C[k] || J.hex(k)) : undefined; }

    // ---- roadmap grid: 15 shield badges (5 x 3) + blue serpentine string
    var GX = [-1120, -560, 0, 560, 1120], GY = [-400, 140, 680];
    function slot(n) { var i = n - 1, row = Math.floor(i / 5), c = i % 5; if (row === 1) c = 4 - c; return [1920 + GX[c], 1080 + GY[row]]; }
    function roadmap(c, R, e) {
        var pts = [[1920 + GX[0] - 360, 1080 + GY[0]]];
        for (var n = 1; n <= 15; n++) pts.push(slot(n));
        pts.push([slot(15)[0] + 360, slot(15)[1]]);
        var stringOn = e.intro ? [e.t + 0.25, e.t + 2.2] : [0, 0.001];
        var st = J.string(c, pts, stringOn[0], stringOn[1], { parent: R, sw: 12, smooth: 0.18 });
        var badges = [];
        for (var k = 1; k <= 15; k++) {
            var p = slot(k), b = J.badge(c, k, p[0], p[1], 1.3, { parent: R });
            badges.push(b);
            if (e.intro) {   // fly up from below, staggered 2 frames
                var pp = b.n.property("Position"), v = pp.value, t0 = J.snap(e.t + (k - 1) * 2 * J.FR);
                pp.setValueAtTime(t0, [v[0], v[1] + 1300]); pp.setValueAtTime(t0 + 26 * J.FR, v);
                J.easeOut(pp, 1, 2);
            } else if (k < e.active) {   // visited slots stay empty
                J.setOpacity(b, 22);
            }
        }
        st.moveToEnd(); c.layer("BG tan").moveToEnd();
        if (!e.intro && e.active) {   // active badge flies out large to the left
            var a = badges[e.active - 1], ap = a.n.property("Position"), as = a.n.property("Scale"), v0 = ap.value;
            var t1 = J.snap(e.t), tgt = [e.bx || -1080, e.by || 0];
            ap.setValueAtTime(t1, v0); ap.setValueAtTime(t1 + 20 * J.FR, tgt); J.easeOut(ap, 1, 2);
            as.setValueAtTime(t1, [100, 100]); as.setValueAtTime(t1 + 20 * J.FR, [e.bs || 200, e.bs || 200]); J.easeOut(as, 1, 2);
            // grid fades back behind the hero badge (a tan veil above the grid, below the hero)
            var veil = c.layers.addSolid(J.C.tan, "veil", J.W, J.H, 1); veil.property("Opacity").setValueAtTime(t1, 0);
            veil.property("Opacity").setValueAtTime(t1 + 8 * J.FR, 93);
            veil.moveBefore(st); var ord = badges; for (var q = 0; q < ord.length; q++) if (q !== e.active - 1) { ord[q].n.moveAfter(veil); ord[q].edge.moveAfter(veil); ord[q].face.moveAfter(veil); ord[q].num.moveAfter(veil); }
        }
    }

    function person(c, R, e) {   // B&W cut-out, blue brush stroke behind, name tag bottom-left of the photo
        var stroke = J.rect(c, e.h * 0.72, e.h * 0.62, e.x, e.y + e.h * 0.12, { fill: J.C.blue, r: e.h * 0.2, name: "brush " + e.name });
        stroke.property("Rotation").setValue(-6);
        var rg = stroke.Effects.addProperty("ADBE Roughen Edges"); rg.property("Border").setValue(28); rg.property("Edge Sharpness").setValue(0.6); rg.property("Scale").setValue(260);
        var img = J.image(c, e.png, e.x, e.y, e.h);
        var tagT = J.text(c, e.name, { size: 58, color: J.C.dark, just: "L" }), w = J.width(tagT) + 70;
        var tag = J.rect(c, Math.max(w, 420), 150, e.x - e.h * 0.28 + Math.max(w, 420) / 2, e.y + e.h * 0.46, { fill: J.C.white, r: 6, name: "tag " + e.name });
        var r = tagT.sourceRectAtTime(0, false); tagT.property("Position").setValue([e.x - e.h * 0.28 + 35 - r.left, e.y + e.h * 0.46 - 8]);
        var roleT = J.text(c, e.role || "", { size: 30, color: J.C.dark, just: "L", font: J.F.bold }); var r2 = roleT.sourceRectAtTime(0, false);
        roleT.property("Position").setValue([e.x - e.h * 0.28 + 35 - r2.left, e.y + e.h * 0.46 + 46]);
        tagT.moveBefore(tag); roleT.moveBefore(tag);
        var ls = [stroke, img, tag, tagT, roleT];
        for (var i = 0; i < ls.length; i++) J.parent(ls[i], R);
        if (e.t !== undefined && e.t > 0) {   // soft build: brush + photo rise in, tag follows 4 f later
            J.reveal(stroke, e.t, { dy: 0 }); J.reveal(img, e.t, { dy: 90 });
            J.reveal(tag, e.t + 4 * J.FR, { dy: 40, also: [tagT, roleT] });
        }
        if (e.off !== undefined) for (var i2 = 0; i2 < ls.length; i2++) J.cutOff(ls[i2], e.off);
    }

    function el(c, R, e) {
        var o = { parent: R };
        switch (e.type) {
            case "line":
                return J.line(c, e.words, e.x, e.y, { size: e.size, align: e.align, font: e.font ? J.F[e.font] : undefined, parent: R, off: e.off, color: col(e.color) });
            case "text":
                var l = J.text(c, e.str, { size: e.size, color: col(e.color), font: e.font ? J.F[e.font] : undefined, just: e.just, leading: e.leading });
                var r = l.sourceRectAtTime(0, false);
                l.property("Position").setValue([e.just === "L" ? e.x - r.left : e.x, e.y]);
                J.parent(l, R); if (e.t !== undefined) J.cutOn(l, e.t, e.off); return l;
            case "pill":
                var p = J.pill(c, e.label, e.x, e.y, { t: e.t, off: e.off, dy: e.slide ? 0 : undefined, fill: col(e.fill), tcolor: col(e.tcolor), size: e.size, parent: R, minW: e.minW, r: e.r });
                if (e.recolor) for (var i = 0; i < e.recolor.length; i++) J.recolor(p, col(e.recolor[i][1]), e.recolor[i][0]);
                if (e.slide) { J.slideIn(p.bg, e.slide[0], e.slide[1], e.t, e.frames || 14); }
                return p;
            case "logo": return J.logoCircle(c, J.ROOTDIR + e.png, e.x, e.y, e.d, { t: e.t, parent: R, k: e.k });
            case "count": return J.count(c, e.from, e.to, e.t, e.dur, e.x, e.y, { size: e.size, color: col(e.color), pre: e.pre, post: e.post, parent: R, t: (e.show !== undefined ? e.show : e.t), font: e.font ? J.F[e.font] : undefined });
            case "image":
                var im = J.image(c, J.ROOTDIR + e.path, e.x, e.y, e.h, { parent: R, t: (e.slide || e.move) ? undefined : e.t, off: e.off });
                if (e.slide) J.slideIn(im, e.slide[0], e.slide[1], e.t, e.frames || 16);
                if (e.dim) { var dop = im.property("Opacity"), dt0 = J.snap(e.dim[0]); dop.setValueAtTime(dt0, 100); dop.setValueAtTime(dt0 + 14 * J.FR, e.dim[1]); J.ease(dop, dop.nearestKeyIndex(dt0), dop.nearestKeyIndex(dt0 + 14 * J.FR), 0, 60, 75); }
                if (e.move) {   // visible from the start at +offset, moves home at move[2] over move[3] frames (illustration secondary motion)
                    var mp = im.property("Position"), mv = mp.value, mt = Math.max(J.FR, J.snap(e.move[2])), md = [mv[0] + e.move[0], mv[1] + e.move[1]];
                    mp.setValueAtTime(0, md); mp.setValueAtTime(mt, md); mp.setValueAtTime(mt + Math.round(e.move[3] * 1.5) * J.FR, mv);
                    J.easeOut(mp, 2, 3);
                }
                return im;
            case "card":   // real UI screenshot in a rounded card (ref ~20 px radius at 1080 -> 40 at 4K); rises in softly
                var it = J.footage(J.ROOTDIR + e.path), ch = e.w * it.height / it.width;
                var ci = c.layers.add(it), cs = e.w / it.width * 100;
                ci.property("Scale").setValue([cs, cs]); ci.property("Position").setValue([e.x, e.y]);
                var mt = J.rect(c, e.w, ch, e.x, e.y, { fill: J.C.white, r: 40, name: "card matte" });
                mt.moveBefore(ci); mt.parent = ci;
                try { ci.setTrackMatte(mt, TrackMatteType.ALPHA); } catch (x1) { ci.trackMatteType = TrackMatteType.ALPHA; }
                J.parent(ci, R);
                if (e.t > 0) J.reveal(ci, e.t, { dy: 80 });   // first card is on screen from the cut (no blank tan frame)
                return ci;
            case "rect":
                var rc = J.rect(c, e.w, e.h, e.x, e.y, { fill: e.fill === false ? false : col(e.fill || "card"), stroke: col(e.stroke), sw: e.sw, r: e.r === undefined ? 40 : e.r, name: e.name });
                J.parent(rc, R);
                if (e.fade && e.t !== undefined) J.reveal(rc, e.t, { dy: 0, n: 16 }); else if (e.t !== undefined) J.cutOn(rc, e.t, e.off);
                if (e.slide) J.slideIn(rc, e.slide[0], e.slide[1], e.t, e.frames || 16);
                return rc;
            case "ellipse":
                var ec = J.ellipse(c, e.d, e.x, e.y, { fill: e.fill === false ? false : col(e.fill || "blue"), stroke: col(e.stroke), sw: e.sw, h: e.h });
                J.parent(ec, R); if (e.t !== undefined) J.cutOn(ec, e.t, e.off); return ec;
            case "string": return J.string(c, e.pts, e.t0, e.t1, { parent: R, sw: e.sw, color: col(e.color), smooth: e.smooth });
            case "strike":   // red strike line drawn across (x0..x1) at y
                return J.string(c, [[e.x0, e.y], [e.x1, e.y]], e.t, e.t + 6 * J.FR, { parent: R, sw: e.sw || 14, color: col(e.color || "red"), smooth: 0 });
            case "shade":   // soft feathered bottom darkening (ref grade) behind A-roll captions; fades 6 f in/out
                var sd = c.layers.addSolid([0, 0, 0], "bottom shade", J.W, J.H, 1);
                var mk = sd.Masks.addProperty("ADBE Mask Atom"), shp = new Shape();
                shp.vertices = [[-200, J.H * 0.60], [J.W + 200, J.H * 0.60], [J.W + 200, J.H + 600], [-200, J.H + 600]]; shp.closed = true;
                mk.property("ADBE Mask Shape").setValue(shp); mk.property("ADBE Mask Feather").setValue([0, 560]);
                var so = sd.property("Opacity"), te = c.duration;
                so.setValueAtTime(0, 0); so.setValueAtTime(6 * J.FR, e.op || 55); so.setValueAtTime(te - 6 * J.FR, e.op || 55); so.setValueAtTime(te, 0);
                sd.moveToEnd(); return sd;
            case "bar":   // bar growing from base y (keys [[t, h]], S-curve), value label riding its top (h / h0 as "1.5×"), label under the base
                var bl = c.layers.addShape(); bl.name = "bar " + e.id;
                var bct = bl.property("Contents").addProperty("ADBE Vector Group").property("Contents"), brr = bct.addProperty("ADBE Vector Shape - Rect");
                brr.property("Roundness").setValue(e.r === undefined ? 28 : e.r);
                var bsz = brr.property("Size"); bsz.setValue([e.w, e.h0]);
                var bk = e.keys || [];
                for (var bi = 0; bi < bk.length; bi++) bsz.setValueAtTime(J.snap(bk[bi][0]), [e.w, bk[bi][1]]);
                for (var bj = 1; bj < bsz.numKeys; bj++) J.ease(bsz, bj, bj + 1, 0, 65, 75);
                brr.property("Position").expression = "var s = thisProperty.propertyGroup(1).size; [0, -s[1] / 2]";
                bct.addProperty("ADBE Vector Graphic - Fill").property("Color").setValue(col(e.fill || "blue"));
                bl.property("Position").setValue([e.x, e.y]); J.parent(bl, R);
                var bv = J.text(c, "1×", { size: e.vsize || 190, color: col(e.vcolor || e.fill || "blue"), font: J.F.serif, name: "value " + e.id });
                bv.property("Source Text").expression = "var h = thisComp.layer('bar " + e.id + "').content(1).content(1).size[1] / " + e.h0 + "; var r = Math.round(h * 10) / 10; (Math.abs(r - Math.round(r)) < 0.05 ? Math.round(r) : r.toFixed(1)) + '×'";
                bv.property("Position").expression = "var b = thisComp.layer('bar " + e.id + "'), h = b.content(1).content(1).size[1]; b.transform.position + [0, -h - 55]";   // same parent as the bar
                J.parent(bv, R);
                var blb = J.text(c, e.label, { size: e.lsize || 92, color: J.C.dark, name: "label " + e.id }); blb.property("Position").setValue([e.x, e.y + 130]); J.parent(blb, R);
                return { layers: [bl, bv, blb] };
            case "roadmap": return roadmap(c, R, e);
            case "roadmap2": return J.roadmap2(c, R, e);
            case "dots": return J.dots(c, R, e);
            case "people": return J.people(c, R, e);
            case "browser": return J.browser(c, R, e);
            case "gauge": return J.gauge(c, R, e);
            case "person": return person(c, R, e);
        }
        throw "unknown element " + e.type;
    }

    app.beginUndoGroup("build spec");
    for (var s = 0; s < S.scenes.length; s++) {
        var sc = S.scenes[s];
        if (!want(sc.name)) continue;
        try {
            var c = J.comp(sc.name, sc.dur, sc.bg);
            var R = J.root(c, { push: sc.push, land: sc.land });
            var GRP = {};   // group nulls: children parent to them, motion keys are added after everything is parented
            for (var k = 0; k < sc.els.length; k++) {
                var e0 = sc.els[k];
                if (e0.type === "group") { var gn = c.layers.addNull(c.duration); gn.name = "GROUP " + e0.id; gn.property("Anchor Point").setValue([0, 0]); gn.parent = R; gn.property("Position").setValue([0, 0]); GRP[e0.id] = { n: gn, e: e0 }; continue; }
                var made = el(c, R, e0);
                if (e0.grp && GRP[e0.grp] && made) {
                    var ls0 = (made.layers ? (made.ctr ? [made.ctr] : made.layers) : (made.bg ? [made.bg] : [made]));
                    for (var q0 = 0; q0 < ls0.length; q0++) ls0[q0].parent = GRP[e0.grp].n;
                }
            }
            for (var gk0 in GRP) if (GRP[gk0].e.pgrp && GRP[GRP[gk0].e.pgrp]) GRP[gk0].n.parent = GRP[GRP[gk0].e.pgrp].n;
            for (var gk1 in GRP) {   // camera-style groups: keys [[t, x, y, scale], ...], smooth S-curve between changes
                var gK = GRP[gk1].e.keys; if (!gK) continue;
                var cpP = GRP[gk1].n.property("Position"), cpS = GRP[gk1].n.property("Scale");
                for (var ki = 0; ki < gK.length; ki++) { var tt0 = J.snap(gK[ki][0]); cpP.setValueAtTime(tt0, [gK[ki][1], gK[ki][2]]); cpS.setValueAtTime(tt0, [gK[ki][3], gK[ki][3]]); }
                for (var kj = 1; kj < cpP.numKeys; kj++) { J.ease(cpP, kj, kj + 1, 0, 65, 75); J.ease(cpS, kj, kj + 1, 0, 65, 75); }
            }
            for (var gk in GRP) {   // e.g. a vehicle driving in: offset -> home, smooth deceleration
                if (GRP[gk].e.keys) continue;
                var ge = GRP[gk].e, gp = GRP[gk].n.property("Position"), gt = J.snap(ge.t || 0), gf = ge.frames || 40;
                gp.setValueAtTime(gt, [ge.dx || 0, ge.dy || 0]); gp.setValueAtTime(gt + gf * J.FR, [0, 0]);
                J.ease(gp, gp.nearestKeyIndex(gt), gp.nearestKeyIndex(gt + gf * J.FR), 0, 20, 85);
                if (gt > 0) gp.setValueAtTime(0, [ge.dx || 0, ge.dy || 0]);
            }
            for (var b = 1; b <= c.numLayers; b++) if (c.layer(b).name === "BG tan") c.layer(b).parent = R;   // bg travels with scene pushes
            if (sc.pin || sc.pout) J.push(R, c, sc.pin || 0, sc.pout || 0);
            if (sc.track === "cap" && !sc.nohalo) {   // ref captions: soft dark halo behind the letters keeps them readable on any background
                for (var hl = 1; hl <= c.numLayers; hl++) if (c.layer(hl) instanceof TextLayer) {
                    var ds = c.layer(hl).Effects.addProperty("ADBE Drop Shadow");
                    ds.property("Shadow Color").setValue([0, 0, 0]); ds.property("Opacity").setValue(178);
                    ds.property("Distance").setValue(0); ds.property("Softness").setValue(46);
                }
            }
            R.moveToBeginning();
            built.push(sc.name);
        } catch (ex) { errs.push(sc.name + ": " + ex.toString() + " line " + ex.line); }
    }
    app.endUndoGroup();
    app.project.save();
    return "built " + built.length + " | errors " + errs.length + (errs.length ? " :: " + errs.join(" || ") : "");
})();
