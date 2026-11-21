// scenes_steps.jsx -- full-frame STEP roadmap scenes (user 2026-10-15: "whenever he says step ... separate scenes, no portrait, a roadmap
// like the first project"). V1 step card language (STEP kicker, big "#N", burgundy title, dotted roadmap with the current node burgundy)
// on the hook's premium stage. Placed on V3 over the scene below; straight cuts in and out.
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/kit2.jsx"));
(function () {
    var L = V2, C = L.C, K = K2, out = [];
    var BUR = L.hex("5b0b18"), INK = L.hex("141414"), MUT = L.hex("6b6560"), SEC = L.hex("555555"), STAGE = L.hex("ece9e4"), LINE = L.hex("c4c4c4"), W = [1, 1, 1];
    var MONO = "Consolas", DOTS = "F:/Adobe PR X Claude/allegory1/V 2/ae/assets/hook_dotgrid.png";
    var NAMES = ["Diagnose", "Ownership", "Weekly meetings", "Daily calls", "Culture", "Dashboard"];
    // [n, title, start, end, word index of the title]; stage scenes (S08/S13/S30/S33) hold the card until that scene's first content word
    var STEPS = [[1, "Diagnose your team", L.mid(525, 526), K.fr(L.w(550)), 529], [2, "Clear ownership", L.mid(1397, 1411), K.fr(L.w(1422)), 1416], [3, "Weekly meetings", L.mid(2293, 2305), L.mid(2312, 2360), 2310],
                 [4, "Daily calls", L.mid(4020, 4021), L.mid(4031, 4032), 4029], [5, "Team culture", L.mid(3535, 4621), K.fr(L.w(4638)), 4625], [6, "Head of media dashboard", L.mid(5399, 5401), K.fr(L.w(5422)), 5410]];
    var NX = [], NY = [];
    for (var i = 0; i < 6; i++) { NX.push(230 + i * 292); NY.push(i % 2 ? 772 : 842); }
    // future steps are blurred; the current step un-blurs as it arrives (user 2026-10-15: "like we are progressing on steps")
    var FUT = 10;
    function blur(l, v) { var gb = l.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2"); var b = gb.property("ADBE Gaussian Blur 2-0001"); b.setValue(v); return b; }
    function vg(l) { return l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group"); }
    function wavePath(c, name, col, sw, parent) {
        var inT = [], outT = []; for (var k = 0; k < 6; k++) { inT.push([-120, 0]); outT.push([120, 0]); }
        var pts = []; for (var k2 = 0; k2 < 6; k2++) pts.push([NX[k2], NY[k2]]);
        return L.path(c, name, pts, { stroke: col, sw: sw, inT: inT, outT: outT, parent: parent });
    }
    for (var s = 0; s < STEPS.length; s++) {
        var S = STEPS[s], n = S[0], cur = n - 1;
        var sc = K.scene("STEP0" + n + "_Roadmap", S[2], S[3], "STEP0" + n, true), c = sc.c, T = sc.T, D = sc.d;
        var bg = c.layers.addSolid(STAGE, "CARD_Stage", 1920, 1080, 1, D);
        var dg = c.layers.add(L.footage(DOTS)); dg.name = "FX_DotGrid"; dg.outPoint = D;
        var Wd = K.world(c);
        // header: STEP 0N, #N, title (title lands on the spoken title word)
        var kd = L.ellipse(c, "FX_KickerDot", 10, BUR, 166, 182, { parent: Wd, ref: "Accent" });
        var kk = L.text(c, "TXT_Kicker", "STEP 0" + n, 20, MUT, 184, 190, { parent: Wd, font: MONO, track: 220 });
        var num = L.text(c, "TXT_Number", "#" + n, 230, INK, 150, 440, { parent: Wd, font: L.F.bold, track: -40 });
        var tt = L.text(c, "TXT_Title", S[1], 92, BUR, 156, 560, { parent: Wd, font: L.F.semi, track: -40 });
        var rule = L.rrect(c, "FX_TitleRule", 180, 6, 3, BUR, 156 + 90, 600, { parent: Wd, ref: "Accent" }); L.tr(rule, "ADBE Anchor Point").setValue([-90, 0]); L.pos(rule).setValue([156, 600]);
        var tTitle = Math.max(0.35, Math.min(T(S[4]), D - 1.2));
        K.gate([kd, kk], 0.04); L.appear(kd, 0.04, { from: 0.3 }); L.appear(kk, 0.04, { dx: -14 });
        K.gate([num], 0.1); L.appear(num, 0.1, { dy: 40, from: 0.92 });
        K.gate([tt], tTitle); L.appear(tt, tTitle, { dy: 26 }); K.gate([rule], tTitle + 0.1); L.appear(rule, tTitle + 0.1, {}); K.grow(rule, tTitle + 0.1, 0.45);
        // the roadmap: dotted wave, burgundy progress up to the current step
        var dot = wavePath(c, "FX_RoadDotted", LINE, 3, Wd);
        try { var ds = vg(dot).property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Dashes"); ds.addProperty("ADBE Vector Stroke Dash 1").setValue(2); ds.addProperty("ADBE Vector Stroke Gap 1").setValue(12); } catch (e) {}
        L.K(dot.trimEnd, [[0.05, 0], [0.75, 100]], "out");
        var prog = wavePath(c, "FX_RoadProgress", BUR, 5, Wd);
        try { vg(prog).property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Color").expression = L.cref("Accent"); } catch (e2) {}
        var pFrom = Math.max(0, (cur - 1) / 5 * 100), pTo = cur / 5 * 100, tP0 = 0.55, tP1 = 1.35;
        L.K(prog.trimEnd, [[0, pFrom], [tP0, pFrom], [tP1, pTo]], "out");
        if (cur === 0) L.opa(prog).setValue(0);
        for (var j = 0; j < 6; j++) {
            var nx = NX[j], ny = NY[j], tn = 0.12 + j * 0.05, lab, idx;
            idx = L.text(c, "TXT_NodeIdx" + j, "0" + (j + 1), 14, j === cur ? BUR : L.hex("9b9b9b"), nx, ny - (j === cur ? 50 : 34), { parent: Wd, font: MONO, just: "C", track: 100 });
            if (j < cur) {   // done
                var dn = L.ellipse(c, "FX_NodeDone" + j, 26, INK, nx, ny, { parent: Wd });
                var ck = L.path(c, "FX_NodeCheck" + j, [[nx - 6, ny], [nx - 2, ny + 4], [nx + 6, ny - 5]], { stroke: W, sw: 2.4, trim: false, parent: Wd });
                K.gate([dn, ck], tn); L.appear(dn, tn, { from: 0.3 }); L.appear(ck, tn + 0.04, {});
            } else if (j === cur) {   // current: burgundy node + soft halo, lands when the progress line arrives
                var halo = L.ellipse(c, "FX_NodeHalo", 80, BUR, nx, ny, { parent: Wd, ref: "Accent" });
                try { vg(halo).property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Opacity").setValue(16); } catch (e3) {}
                var cn = L.ellipse(c, "FX_NodeCurrent", 46, BUR, nx, ny, { parent: Wd, ref: "Accent" });
                var cw = L.ellipse(c, "FX_NodeCurrentDot", 14, W, nx, ny, { parent: Wd });
                var tl = cur === 0 ? 0.4 : tP1 - 0.05;
                K.gate([halo, cn, cw], tl); L.appear(cn, tl, { from: 0.2 }); L.appear(cw, tl + 0.06, { from: 0.2 }); L.appear(halo, tl + 0.1, { from: 0.4 });
                L.scl(halo).expression = "var t0 = " + (tl + 0.6).toFixed(3) + "; if (time < t0) value; else { var k = 100 + 6 * Math.sin((time - t0) * 3); [value[0] * k / 100, value[1] * k / 100]; }";
            } else {   // ahead
                var fu = L.ellipse(c, "FX_NodeNext" + j, 24, STAGE, nx, ny, { parent: Wd, stroke: LINE, sw: 3 });
                K.gate([fu], tn); L.appear(fu, tn, { from: 0.3 }); blur(fu, FUT);
            }
            lab = L.text(c, "TXT_Node" + j, NAMES[j], j === cur ? 26 : 22, j === cur ? BUR : SEC, nx, ny + (j === cur ? 72 : 58), { parent: Wd, font: j === cur ? L.F.bold : L.F.semi, just: "C", track: -10 });
            K.gate([idx, lab], tn + 0.05); L.appear(idx, tn + 0.05, {}); L.appear(lab, tn + 0.05, { dy: 10 });
            if (j > cur) { blur(idx, FUT); blur(lab, FUT); L.opa(lab).expression = "value * 0.75"; }
            else if (j === cur && cur > 0) { var tu = cur === 0 ? 0.4 : tP1 - 0.05; L.K(blur(idx, FUT), [[tu - 0.1, FUT], [tu + 0.35, 0]], "out"); L.K(blur(lab, FUT), [[tu - 0.1, FUT], [tu + 0.35, 0]], "out"); }
        }
        out.push(K.done(sc));
    }
    return out.join(" || ");
})();
