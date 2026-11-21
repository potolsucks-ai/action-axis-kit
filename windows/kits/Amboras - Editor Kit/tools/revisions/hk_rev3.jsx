// hk_rev3.jsx - Frame.io Revision 02 (Action Axis, 2026-11-03), hook + overlay notes. Edits in place; replaced layers are
// kept disabled as "ARCHIVE ...".
// #8  0:03:19 "fix the highlighting": the three headline highlights now sit on the same rule: from the first to the last
//     letter of the phrase (OCR word boxes) + 6 px, height 1.14x the line's text box. eCommerceNews started inside "The",
//     Modern Retail started inside "the", KEYT was 1.4x taller than the others.
// #9  0:12:18 "manage": he says "help brand owners manage their store"; the title word "run" is now "manage", line re-centred.
// #1  0:30:12 "show upcoming section like we did previously": Amboras 1's LATER IN THE VIDEO tease (TEASE_LaterClone_0045):
//     the finished Stoneface store from the recording (rec 2828.5, 1x) in an orange-framed card, Mosaic-pixelated, an orange
//     "LATER IN THE VIDEO" label, the Meta Muse and OpenAI Dots chips settling in on "Muse" / "Dots". PiP bottom-left is in
//     Premiere. HK13_TheTest is archived in HK00.
// #2  0:39:15 "Alignment fix": "Take off my plate" and "Needs correcting" at the same height, mirrored about his head
//     (x 880 / 3040, y 911), both orange.
// #4  0:46:01 "Make these bigger, Muse logo bigger, don't keep the box": Dr Squatch card 90 -> 101.5 %, brief 90 -> 110 %,
//     Muse = the round avatar (no card box) 420 px + "Muse" name; arrows redrawn between the new edges.
// #6  1:45:01 "Too small": Slack / Gmail chips 100 -> 160 %, Gmail moved down to keep the gap.
// #15 8:34:00 Dots card: the near-empty "Good morning" admin is replaced by Dots' own window with its three A/B variants
//     (drsquatchdotsabtest.mp4 at 578 s, cursor painted out).
$.evalFile(new File("/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/hk_lib.jsx"));
var OUT = new File("/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/hk_rev3_log.txt");
OUT.open("w"); OUT.lineFeed = "Unix"; function log(s) { OUT.writeln(s); }
function find(n) { for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name == n) return it; } return null; }
function item(n) { for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it.name == n && !(it instanceof FolderItem)) return it; } return null; }
function lay(c, n) { for (var i = 1; i <= c.numLayers; i++) if (c.layer(i).name == n) return c.layer(i); return null; }
function clear(p) { while (p.numKeys > 0) p.removeKey(1); }
var FD = HK.FD, A2 = "/Volumes/1TB /Action Axis/Amboras/Amboras 2/";
function imp(path, fold) { var it = app.project.importFile(new ImportOptions(new File(path))); if (fold) it.parentFolder = fold; return it; }
// shift every key of a spatial / multi-dim property by d (array), or scale every key by k
function shiftKeys(p, d) {
    if (!p.numKeys) { var v = p.value; p.setValue([v[0] + d[0], v[1] + d[1]]); return; }
    for (var k = 1; k <= p.numKeys; k++) { var v2 = p.keyValue(k); p.setValueAtKey(k, [v2[0] + d[0], v2[1] + d[1]].concat(v2.length > 2 ? [v2[2]] : [])); }
}
function scaleKeys(p, f) {
    if (!p.numKeys) { var v = p.value; p.setValue([v[0] * f, v[1] * f]); return; }
    for (var k = 1; k <= p.numKeys; k++) { var v2 = p.keyValue(k); p.setValueAtKey(k, [v2[0] * f, v2[1] * f].concat(v2.length > 2 ? [v2[2]] : [])); }
}
function keyList(p) { var a = []; for (var k = 1; k <= p.numKeys; k++) a.push([Math.round(p.keyTime(k) / FD), p.keyValue(k)]); return a; }
function strokeGroup(L) {
    var g = L.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group"), r = { path: null, stroke: null, dot: null };
    for (var k = 1; k <= g.numProperties; k++) {
        var p = g.property(k);
        if (p.matchName == "ADBE Vector Shape - Group") r.path = p.property("ADBE Vector Shape");
        if (p.matchName == "ADBE Vector Graphic - Stroke") r.stroke = p;
    }
    var root = L.property("ADBE Root Vectors Group");
    for (var j = 1; j <= root.numProperties; j++) {
        var gr = root.property(j); if (gr.matchName != "ADBE Vector Group") continue;
        var vs = gr.property("ADBE Vectors Group");
        for (var q = 1; q <= vs.numProperties; q++) if (vs.property(q).matchName == "ADBE Vector Shape - Ellipse") r.dot = vs.property(q).property("ADBE Vector Ellipse Position");
    }
    return r;
}
function setLine(L, x0, y0, x1, y1, w) {
    var s = strokeGroup(L), sh = s.path.value;
    sh.vertices = [[x0, y0], [x1, y1]]; sh.inTangents = [[0, 0], [0, 0]]; sh.outTangents = [[0, 0], [0, 0]]; s.path.setValue(sh);
    if (w != null) s.stroke.property("ADBE Vector Stroke Width").setValue(w);
    if (s.dot) s.dot.setValue([x1, y1]);
}
function textOf(L) { return L.property("ADBE Text Properties").property("ADBE Text Document"); }
function setText(L, str, col) { var td = textOf(L), v = td.value; if (str != null) v.text = str; if (col) { v.applyFill = true; v.fillColor = col; } td.setValue(v); }
function archive(L, why) { var D = L.duplicate(); L.enabled = false; L.name = "ARCHIVE " + L.name + (why ? " (" + why + ")" : ""); return D; }

try {
    app.beginUndoGroup("HK rev03");

    // ---------- #8 headline highlights ----------
    (function () {
        var H = [["CARD_Art_eCommerceNews_v4", "highlight 1", 1770, 2161, 607.2, 92],
                 ["CARD_Art_eCommerceNews_v4", "highlight 2", 1365, 1714, 711.2, 92],
                 ["CARD_Art_ModernRetail_v4", "highlight 1", 617, 1650, 785.8, 110],
                 ["CARD_Art_KEYT_v4", "highlight 1", 408, 1053, 415.2, 71]];
        for (var i = 0; i < H.length; i++) { var h = H[i]; setLine(lay(find(h[0]), h[1]), h[2], h[4], h[3], h[4], h[5]); }
        log("#8 highlights reset (4)");
    })();

    // ---------- #9 run -> manage ----------
    (function () {
        var c = find("HK03_AgentsBoard"), N = ["Help 2", "brand", "owners", "run", "their 2", "store"], L = [], w = [], i;
        for (i = 0; i < N.length; i++) L.push(lay(c, N[i]));
        var gap = (P(L[1]).keyValue(1)[0] - HK.textW(L[1]) / 2) - (P(L[0]).keyValue(1)[0] + HK.textW(L[0]) / 2);
        var run = L[3]; run.name = "manage"; setText(run, "manage"); HK.centreAnchor(run, textOf(run).value.fontSize);
        var tot = 0; for (i = 0; i < L.length; i++) { w.push(HK.textW(L[i])); tot += w[i]; } tot += gap * (L.length - 1);
        var x = 1920 - tot / 2;
        for (i = 0; i < L.length; i++) { var cx = x + w[i] / 2, p = P(L[i]); shiftKeys(p, [cx - p.keyValue(1)[0], 0]); x += w[i] + gap; }
        log("#9 manage, gap " + gap.toFixed(1) + " line " + tot.toFixed(0) + " px");
    })();

    // ---------- #2 pills ----------
    (function () {
        var c = find("HK14_PlateCorrecting"), a = lay(c, "pill Take off my plate"), b = lay(c, "pill Needs correcting");
        var pa = P(a), pb = P(b), ya = pa.keyValue(pa.numKeys)[1], yb = pb.keyValue(pb.numKeys)[1], y = Math.round((ya + yb) / 2);
        shiftKeys(pa, [880 - pa.keyValue(pa.numKeys)[0], y - ya]); shiftKeys(pb, [3040 - pb.keyValue(pb.numKeys)[0], y - yb]);
        var nc = find("PILL_NeedsCorrecting"), tp = find("PILL_TakeOffMyPlate");
        var fillFrom = strokeFill(lay(tp, "pill")), fillTo = strokeFill(lay(nc, "pill"));
        fillTo.setValue(fillFrom.value);
        setText(lay(nc, "Needs correcting"), null, textOf(lay(tp, "Take off my plate")).value.fillColor);
        log("#2 pills at y " + y + ", x 880 / 3040, both orange");
        function strokeFill(Lp) { var g = Lp.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group"); for (var k = 1; k <= g.numProperties; k++) if (g.property(k).matchName == "ADBE Vector Graphic - Fill") return g.property(k).property("ADBE Vector Fill Color"); return null; }
    })();

    // ---------- #4 roadmap section 1 ----------
    (function () {
        var c = find("HK16_Roadmap");
        if (lay(c, "Muse logo")) { log("#4 already done"); return; }
        var sq = lay(c, "Dr Squatch home"), br = lay(c, "brand brief"), mu = lay(c, "Muse"), rp = lay(c, "pill Research");
        scaleKeys(S(sq), 101.5 / 90); shiftKeys(P(sq), [820 - P(sq).keyValue(P(sq).numKeys)[0], 0]);
        scaleKeys(S(br), 110 / 90); shiftKeys(P(br), [3071 - P(br).keyValue(P(br).numKeys)[0], 0]);
        var MX = 1971, MY = 1180, D = 420;
        var im = imp(A2 + "AE/Assets/Logos/muse_avatar_circle.png", mu.source.parentFolder);
        var lg = c.layers.add(im); lg.name = "Muse logo"; lg.parent = mu.parent; lg.moveBefore(mu);
        HK.span(lg, mu.inPoint / FD, mu.outPoint / FD);
        var k = D / im.width * 100, sk = keyList(S(mu)), pk = keyList(P(mu)), ok = keyList(O(mu));
        var s1 = sk[sk.length - 1][1][0];
        var dy = pk[0][1][1] - pk[pk.length - 1][1][1];
        SM.keys(S(lg), [[sk[0][0], [k * sk[0][1][0] / s1, k * sk[0][1][0] / s1]], [sk[sk.length - 1][0], [k, k]]]);
        SM.keys(P(lg), [[pk[0][0], [MX, MY + dy]], [pk[pk.length - 1][0], [MX, MY]]]);
        if (ok.length) SM.keys(O(lg), [[ok[0][0], ok[0][1]], [ok[ok.length - 1][0], ok[ok.length - 1][1]]]);
        lg.motionBlur = true;
        var nm = HK.text(c, "Muse", "Inter-SemiBold", 84, HK.C.ink, -20); nm.name = "Muse name"; nm.parent = mu.parent; nm.moveBefore(mu);
        HK.span(nm, mu.inPoint / FD, mu.outPoint / FD);
        SM.keys(P(nm), [[pk[0][0], [MX, MY + D / 2 + 110 + dy]], [pk[pk.length - 1][0], [MX, MY + D / 2 + 110]]]);
        if (ok.length) SM.keys(O(nm), [[ok[0][0], ok[0][1]], [ok[ok.length - 1][0], ok[ok.length - 1][1]]]);
        nm.motionBlur = true;
        mu.enabled = false; mu.name = "ARCHIVE Muse (card box)";
        shiftKeys(P(rp), [MX - P(rp).keyValue(P(rp).numKeys)[0], (MY + D / 2 + 300) - P(rp).keyValue(P(rp).numKeys)[1]]);
        // arrows: card edges at the new sizes (visible card = comp - 2 x 90 margin)
        var sqR = 820 + (sq.source.width - 180) * 1.015 / 2, brL = 3071 - (br.source.width - 180) * 1.10 / 2;
        setLine(lay(c, "arrow squatch-muse"), sqR + 40, MY, MX - D / 2 - 40, MY);
        setLine(lay(c, "arrow muse-brief"), MX + D / 2 + 40, MY, brL - 40, MY);
        log("#4 squatch 101.5 % @820, brief 110 % @3071, Muse logo " + D + " px @" + MX + "," + MY + " (" + im.width + " px src), arrows " + Math.round(sqR + 40) + "-" + Math.round(MX - D / 2 - 40) + " / " + Math.round(MX + D / 2 + 40) + "-" + Math.round(brL - 40));
    })();

    // ---------- #6 Slack / Gmail ----------
    (function () {
        var c = find("BD_R1_Overlays"), sl = lay(c, "Slack"), gm = lay(c, "Gmail");
        if (S(sl).value[0] > 150) { log("#6 already done"); return; }
        S(sl).setValue([160, 160]); S(gm).setValue([160, 160]);
        shiftKeys(P(gm), [0, 80]);
        log("#6 Slack/Gmail 160 %, Gmail +80 px");
    })();

    // ---------- #15 Dots card ----------
    (function () {
        var c = find("CARD_DotsComputer"), L = lay(c, "image");
        if (!L) { var big = null; for (var i = 1; i <= c.numLayers; i++) { var x = c.layer(i); if (x.source && x.source instanceof FootageItem && x.enabled && (!big || x.source.width > big.source.width)) big = x; } L = big; }
        if (L.source.name.indexOf("dots_ab_variants") == 0) { log("#15 already done"); return; }
        var w = L.source.width * S(L).value[0] / 100, h = L.source.height * S(L).value[1] / 100;
        var im = imp(A2 + "AE/Footage/rev02/dots_ab_variants_578.png", L.source.parentFolder);
        var D = archive(L, "Good morning admin"); D.replaceSource(im, false); D.name = "image";
        var k = Math.max(w / im.width, h / im.height) * 100; S(D).setValue([k, k]);
        log("#15 Dots card: slot " + Math.round(w) + "x" + Math.round(h) + ", variants " + im.width + "x" + im.height + " @" + k.toFixed(1) + " %");
    })();

    // ---------- #1 LATER IN THE VIDEO tease ----------
    (function () {
        var hk = find("HK00_Hook_Master");
        if (find("HK13b_LaterTease")) { log("#1 already built"); return; }
        var t13 = find("HK13_TheTest"), fold = t13.parentFolder, FR = 137;
        var recName = "2026-10-16 Dr Squatch Full Store Rebuild - Amboras - 4K.mp4", rec = item(recName);
        if (!rec) rec = imp(A2 + "Screen Recording/" + recName, fold);
        // page: the store preview of the Amboras builder (x 1155-3840, y 75-1590 of the 4K recording), Mosaic like A1
        var pg = HK.comp("TEASE_StonefacePage", 2685, 1515, FR, fold);
        var rl = pg.layers.add(rec); rl.startTime = -2828.5; rl.name = "rec 2828.5 (Stoneface store)";
        P(rl).setValue([1920 - 1155, 1080 - 75]);
        var mo = rl.Effects.addProperty("ADBE Mosaic"); mo.property(1).setValue(71); mo.property(2).setValue(40);
        var card = HK.card("TEASE_Card", pg, 3407, { border: "#E86F27", bw: 6, radius: 30, frames: FR, fold: fold });
        var c = HK.comp("HK13b_LaterTease", 3840, 2160, FR, fold);
        var bg = c.layers.add(lay(t13, "BG cream").source); bg.name = "BG cream";
        var cd = c.layers.add(card); cd.name = "tease card"; P(cd).setValue([1920, 1080]);
        SM.keys(S(cd), [[0, [100, 100]], [FR, [102.5, 102.5]]]);
        var ch = [["CHIP_MetaMuse_v4", 757 - 719], ["CHIP_OpenAIDots_v4", 780 - 719]], cw = [], i;
        for (i = 0; i < 2; i++) cw.push(find(ch[i][0]).width - 120);
        var tot = cw[0] + 60 + cw[1], x = 1920 - tot / 2;
        for (i = 0; i < 2; i++) {
            var L = c.layers.add(find(ch[i][0])); L.name = "chip " + ch[i][0].replace("CHIP_", "").replace("_v4", "");
            P(L).setValue([x + cw[i] / 2, 1000]); x += cw[i] + 60; HK.settleIn(L, ch[i][1], 12, 88);
        }
        var lb = HK.shape(c, "label LATER IN THE VIDEO"); HK.rect(lb, 1881, 290, 18, "#E86F27"); P(lb).setValue([1918, 1820]);
        var tx = HK.text(c, "LATER IN THE VIDEO", "Inter-Bold", 150, "#FFFFFF", -20); tx.name = "label text"; P(tx).setValue([1918, 1820]);
        tx.moveToBeginning();
        cd.motionBlur = true;
        // HK00: archive HK13 (+ its pre-roll) and lay the tease in its place, one continuous instance from 719
        var m = lay(hk, "HK13_TheTest"), pr = lay(hk, "PREROLL HK13_TheTest 719-726");
        var T = m.duplicate(); T.replaceSource(c, false); T.name = "HK13b_LaterTease"; T.startTime = 719 * FD; T.inPoint = 719 * FD; T.outPoint = 856 * FD;
        m.enabled = false; m.name = "ARCHIVE HK13_TheTest (Rev02 #1 tease)";
        if (pr) { pr.enabled = false; pr.name = "ARCHIVE PREROLL HK13_TheTest (Rev02 #1)"; }
        log("#1 tease built: card 3407 wide, chips " + cw.join("/") + ", in HK00 719-856");
    })();

    var A = ["HK03_AgentsBoard", "HK14_PlateCorrecting", "HK16_Roadmap", "HK13b_LaterTease", "BD_R1_Overlays"];
    for (var q = 0; q < A.length; q++) log(A[q] + " audit " + SM.audit(find(A[q])).split("\n").slice(0, 4).join(" ; "));
    app.endUndoGroup(); app.project.save(); log("saved");
} catch (e) { app.endUndoGroup(); log("ERR line " + e.line + ": " + e.toString()); }
OUT.close();
