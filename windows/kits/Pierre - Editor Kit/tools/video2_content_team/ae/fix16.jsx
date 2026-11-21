// fix16.jsx -- user fix list 2026-10-16, applied IN PLACE to the existing comps (no rebuild: the user's own AE edits stay).
// Needs ae/out/fix16_data.jsx (FIX16 word-relative times, FACEKEYS per A-roll clip, FACEREF). Each step reports; nothing is deleted
// except the S11 belt's rectangle path (replaced by an ellipse). Saves Pierre 2.aep at the end (backup in _backup_2026-10-16_preFixes).
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/out/fix16_data.jsx"));
(function () {
    var o = [];
    function comp(n) { for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name === n) return it; } return null; }
    function lay(c, n) { try { return c.layer(n); } catch (e) { return null; } }
    function tr(l, n) { return l.property("ADBE Transform Group").property(n); }
    function rectSize(l) { return l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Shape - Rect").property("ADBE Vector Rect Size"); }
    function clearKeys(p) { while (p.numKeys > 0) p.removeKey(1); }
    function keysAfter(p, t) { for (var k = p.numKeys; k >= 1; k--) if (p.keyTime(k) > t) p.removeKey(k); }
    function hold(p) { for (var k = 1; k <= p.numKeys; k++) p.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); }
    function ease(p) { for (var k = 1; k <= p.numKeys; k++) { var v = p.keyValue(k), n = (v instanceof Array && p.propertyValueType !== PropertyValueType.TwoD_SPATIAL && p.propertyValueType !== PropertyValueType.ThreeD_SPATIAL) ? v.length : 1, a = []; for (var j = 0; j < n; j++) a.push(new KeyframeEase(0, 75)); try { p.setTemporalEaseAtKey(k, a, a); } catch (x) {} } }
    function step(name, f) { try { o.push(name + ": " + f()); } catch (e) { o.push(name + ": ERR " + e + " line " + e.line); } }

    // 1. H07: the moving nav highlight and the burgundy 05 card are 40 px wider (same centre) so the index sits inside
    step("H07 nav", function () { var c = comp("H07_Roadmap"), n = 0; var A = ["FX_NavHighlight", "CARD_NavDest"];
        for (var i = 0; i < A.length; i++) { var l = lay(c, A[i]); if (l) { rectSize(l).setValue([548, 86]); n++; } } return n + " layers"; });

    // 2. keep him in the middle: FACE_TRACK null in AROLL_MASTER (median face x of every A-roll clip, hold keys) + every masked
    //    host layer's anchor and crop follow it (clamped so the crop stays inside the frame)
    step("face track", function () {
        var m = comp("AROLL_MASTER"), ft = lay(m, "FACE_TRACK");
        if (!ft) { ft = m.layers.addNull(m.duration); ft.name = "FACE_TRACK"; ft.enabled = false; }
        var p = tr(ft, "ADBE Position"); clearKeys(p);
        for (var i = 0; i < FACEKEYS.length; i++) p.setValueAtTime(FACEKEYS[i][0], [FACEKEYS[i][1], 540]);
        hold(p); return FACEKEYS.length + " keys";
    });
    step("hosts follow face", function () {
        var m = comp("AROLL_MASTER"), n = 0, comps = 0;
        for (var i = 1; i <= app.project.numItems; i++) {
            var c = app.project.item(i); if (!(c instanceof CompItem) || c === m) continue; var hit = false;
            for (var j = 1; j <= c.numLayers; j++) {
                var l = c.layer(j); if (l.source !== m) continue;
                var mp = l.property("ADBE Mask Parade"); if (!mp || mp.numProperties < 1) continue;
                var ms = mp.property(1).property("ADBE Mask Shape"), sh = ms.valueAtTime(c.duration * 0.5, true), mn = 1e9, mx = -1e9;
                for (var v = 0; v < sh.vertices.length; v++) { mn = Math.min(mn, sh.vertices[v][0]); mx = Math.max(mx, sh.vertices[v][0]); }
                var lo = Math.min(0, -mn), hi = Math.max(0, 1920 - mx);
                var D = "var ft = comp(\"AROLL_MASTER\").layer(\"FACE_TRACK\").transform.position.valueAtTime(time - thisLayer.startTime)[0];\nvar d = clamp(ft - " + FACEREF + ", " + lo.toFixed(1) + ", " + hi.toFixed(1) + ");\n";
                tr(l, "ADBE Anchor Point").expression = D + "value + [d, 0];";
                ms.expression = D + "var p = points(); for (var i = 0; i < p.length; i++) p[i] = [p[i][0] + d, p[i][1]];\ncreatePath(p, inTangents(), outTangents(), isClosed());";
                n++; hit = true;
            }
            if (hit) comps++;
        }
        return n + " host layers in " + comps + " comps";
    });

    // 3. S11: the belt becomes a real ellipse (420 x 300) and the chips orbit exactly on it
    step("S11 belt", function () {
        var c = comp("S11_MoveToThriving"), b = lay(c, "FX_Belt"), g = b.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group");
        var rc = g.property("ADBE Vector Shape - Rect"); if (rc) rc.remove();
        var el = g.addProperty("ADBE Vector Shape - Ellipse"); el.property("ADBE Vector Ellipse Size").setValue([420, 300]); el.moveTo(1);
        var n = 0; for (var i = 0; i < 4; i++) { var ch = lay(c, "CARD_Task" + i); if (!ch) continue;
            tr(ch, "ADBE Position").expression = "var u = (time * 0.18 + " + (i * 0.25) + ") % 1; var a = u * 2 * Math.PI; [Math.cos(a) * 210, 20 + Math.sin(a) * 150];"; n++; }
        return "ellipse + " + n + " chips";
    });

    // 4. S12: the knob is burgundy WHILE it slides (the white label never sits on a white knob)
    step("S12 toggle", function () {
        var c = comp("S12_HonestToggle"), t0 = FIX16.S12.t1376, knob = lay(c, "CARD_Knob"), on = lay(c, "CARD_KnobActive"), aW = lay(c, "TXT_OptA_White"), a = lay(c, "TXT_OptA");
        tr(on, "ADBE Position").expression = "thisComp.layer(\"CARD_Knob\").transform.position";
        var po = tr(on, "ADBE Opacity"); clearKeys(po); po.setValueAtTime(0, 0); po.setValueAtTime(t0 - 0.02, 0); po.setValueAtTime(t0 + 0.08, 100);
        var ko = tr(knob, "ADBE Opacity"); keysAfter(ko, t0 - 0.03); ko.setValueAtTime(t0 + 0.02, 100); ko.setValueAtTime(t0 + 0.1, 0);
        var wo = tr(aW, "ADBE Opacity"); clearKeys(wo); wo.setValueAtTime(0, 0); wo.setValueAtTime(t0 + 0.12, 0); wo.setValueAtTime(t0 + 0.26, 100);
        var ao = tr(a, "ADBE Opacity"); keysAfter(ao, t0); ao.setValueAtTime(t0 + 0.12, 100); ao.setValueAtTime(t0 + 0.26, 0);
        return "ok";
    });

    // 5. S21: the Monday highlight starts below the "Mon" label
    step("S21 Mon", function () { var c = comp("S21_MondayMeetings"), l = lay(c, "FX_MondayCol"); rectSize(l).setValue([200, 520]); var p = tr(l, "ADBE Position").value; tr(l, "ADBE Position").setValue([p[0], 60]); return "ok"; });

    // 6. S23: one card at a time -- Meeting slides out as Output wins comes in, Output slides out as Process wins slides in, Process leaves for "Regular wins"
    step("S23 one at a time", function () {
        var c = comp("S23_MeetingWins"), F = FIX16.S23;
        function slide(name, keys) { var l = lay(c, name), p = tr(l, "ADBE Position"); for (var i = 0; i < keys.length; i++) p.setValueAtTime(keys[i][0], keys[i][1]); ease(p); return l; }
        var ag = lay(c, "Agenda").transform.position.value, ou = lay(c, "Output").transform.position.value, pr = lay(c, "Process").transform.position.value;
        slide("Agenda", [[F.t3672 - 0.25, ag], [F.t3672 + 0.2, [ag[0] - 760, ag[1]]]]);
        slide("Output", [[F.t3701 - 0.3, ou], [F.t3701 + 0.15, [ou[0] - 780, ou[1]]]]);
        slide("Process", [[0, [pr[0] + 760, pr[1]]], [F.t3701 - 0.05, [pr[0] + 760, pr[1]]], [F.t3701 + 0.45, pr], [F.t3786 - 0.45, pr], [F.t3786 - 0.05, [pr[0] + 760, pr[1]]]]);
        return "ok";
    });

    // 8. S33 / S34: the facecam PiP on top, so the panels slide underneath him
    step("PiP on top", function () { var n = 0, N = ["S33_Step06Dashboard", "S34_TeamsTab", "S35_DataFirst"];
        for (var i = 0; i < N.length; i++) { var c = comp(N[i]); if (!c) continue; var b = lay(c, "FX_CardBorder"), h = lay(c, "HOST_Card"); if (b) { b.moveToBeginning(); n++; } if (h) { h.moveToBeginning(); n++; } }
        return n + " layers"; });

    // 9. S35: the column highlights cover exactly their column (header to the last row)
    step("S35 highlights", function () { var c = comp("S35_DataFirst"), X = [[-640, -330], [-320, -90], [-80, 280], [290, 470]], n = 0;
        for (var i = 0; i < 4; i++) { var l = lay(c, "FX_ColFocus" + i); if (!l) continue; rectSize(l).setValue([X[i][1] - X[i][0], 625]); tr(l, "ADBE Position").setValue([(X[i][0] + X[i][1]) / 2, 107.5]); n++; }
        return n + " columns"; });

    // 7. S32: two more frames at the head so the scene starts on the A-roll cut (923.48) instead of 2 frames after it
    step("S32 head +2f", function () {
        var c = comp("S32_EnergyCall"), d = 0.08; if (c.duration > 65.25) return "already extended";
        c.duration = c.duration + d; var n = 0, ext = 0;
        for (var i = 1; i <= c.numLayers; i++) { var l = c.layer(i), wasIn = l.inPoint, wasOut = l.outPoint; l.startTime = l.startTime + d; n++;
            if (wasIn <= 0.001) { try { l.inPoint = 0; ext++; } catch (e) {} }
            if (wasOut >= c.duration - d - 0.05) { try { l.outPoint = c.duration; } catch (e2) {} } }
        return n + " layers shifted, " + ext + " heads extended";
    });

    app.project.save();
    return o.join(" || ");
})();
