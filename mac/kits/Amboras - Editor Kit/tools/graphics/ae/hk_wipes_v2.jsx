// hk_wipes_v2.jsx - review note 17:03 "transition is not looking good, analyze the reference frame by frame",
// 20:04 "do not have to show the a-roll here", 30:03 / 39:17 "transition should be here so the cut isn't noticeable".
// Reference ("I Cloned a $600M Brand", c600 sheet 8.9 s, f217-227): solid orange band, hard edges, NO motion blur,
// ~60 deg lean, band-centre x per frame 86,65,48,36,26,17,10,6,3,1 % = strong ease-out; A-roll->GFX and GFX->A-roll
// both wipe (the next shot already sits behind the band). This script re-keys every band per frame on that curve,
// adds wipe-outs on the GFX->A-roll cuts (388, 646, 1295), holds the outgoing graphic under the 483 GFX->GFX wipe,
// and moves the 726 / 958 wipes so they END on the A-roll cut (start 719 / 953) - the jump cut is never seen.
$.evalFile(new File("/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/hk_lib.jsx"));
var OUT = new File("/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/hk_wipes_v2_log.txt");
OUT.open("w"); function log(s) { OUT.writeln(s); }
var FD = HK.FD, W = 640, LN = HK.LEAN;
var CURVE = [0, .14, .35, .52, .64, .74, .83, .90, .94, .97, 1];
function F(t) { var x = t * 10, i = Math.min(9, Math.floor(x)); return CURVE[i] + (CURVE[i + 1] - CURVE[i]) * (x - i); }
function ends(dir) { return dir == "RL" ? [5110, -W - 30] : [-W - 30, 5110]; }
// which side shows the NEW shot: reveal side is behind the band
function revealPoly(dir, X) {
    var s = new Shape();
    s.vertices = dir == "RL" ? [[X + W, -40], [9000, -40], [9000, 2200], [X + W - LN - 23, 2200]]
                             : [[-9000, -40], [X, -40], [X - LN - 23, 2200], [-9000, 2200]];
    s.closed = true; return s;
}
function hidePoly(dir, X) { return revealPoly(dir == "RL" ? "LR" : "RL", X); }   // the part the band has not reached
function clear(p) { while (p.numKeys > 0) p.removeKey(1); }
function keyFrames(p, a, dur, fn) {
    clear(p);
    for (var k = 0; k <= dur; k++) p.setValueAtTime((a + k) * FD, fn(F(k / dur)));
    for (var j = 1; j <= p.numKeys; j++) p.setInterpolationTypeAtKey(j, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR);
}
function band(M, name, a, dur, dir, above) {
    var b = null;
    for (var i = 1; i <= M.numLayers; i++) if (M.layer(i).name == name) b = M.layer(i);
    if (!b) { b = HK.shape(M, name); HK.path(b, [[0, -40], [W, -40], [W - LN - 23, 2200], [-LN - 23, 2200]], true, null, 0, 1, HK.C.band); A(b).setValue([0, 0]); }
    if (above) b.moveBefore(above);
    var e = ends(dir);
    b.motionBlur = false;
    b.inPoint = a * FD; b.outPoint = (a + dur + 1) * FD;
    keyFrames(P(b), a, dur, function (p) { return [e[0] + (e[1] - e[0]) * p, 0]; });
    return b;
}
function maskOn(L, name, a, dur, dir, hide) {
    var mp = L.property("ADBE Mask Parade"), mk = null;
    for (var i = 1; i <= mp.numProperties; i++) if (mp.property(i).name == name) mk = mp.property(i);
    if (!mk) { mk = mp.addProperty("ADBE Mask Atom"); mk.name = name; }
    var e = ends(dir);
    keyFrames(mk.property("ADBE Mask Shape"), a, dur, function (p) { var X = e[0] + (e[1] - e[0]) * p; return hide ? hidePoly(dir, X) : revealPoly(dir, X); });
    return mk;
}
// a frozen copy of precomp layer L (one source frame) shown on [a, b)
function hold(L, srcF, a, b, name) {
    var d = L.duplicate(); d.name = name;
    var mp = d.property("ADBE Mask Parade"); while (mp.numProperties > 0) mp.property(1).remove();
    d.timeRemapEnabled = true;
    var tr = d.property("ADBE Time Remapping");
    d.startTime = a * FD;
    tr.setValueAtTime(a * FD, srcF * FD);
    for (var k = tr.numKeys; k >= 1; k--) if (Math.abs(tr.keyTime(k) - a * FD) > FD / 4) tr.removeKey(k);
    d.inPoint = a * FD; d.outPoint = b * FD;
    return d;
}
function lay(M, name) { for (var i = 1; i <= M.numLayers; i++) if (M.layer(i).name == name) return M.layer(i); return null; }

try {
    app.beginUndoGroup("HK wipes v2");
    var M = null;
    for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name == "HK00_Hook_Master") M = it; }
    if (lay(M, "HOLD HK08 under 483 wipe")) throw new Error("already applied");

    // A-roll -> GFX wipes, re-keyed (same start, 8 f)
    var IN = [["WIPE band RL @25", "HK02_Articles", 25, 8, "RL"], ["WIPE band LR @409", "HK08_JarvisClaim", 409, 8, "LR"],
              ["WIPE band RL @483", "HK09_BigPlayers", 483, 8, "RL"]];
    for (i = 0; i < IN.length; i++) {
        var seg = lay(M, IN[i][1]);
        band(M, IN[i][0], IN[i][2], IN[i][3], IN[i][4], seg);
        maskOn(seg, "wipe reveal", IN[i][2], IN[i][3], IN[i][4], false);
        log("rekeyed " + IN[i][0]);
    }
    // 20:04 - GFX -> GFX: keep the Jarvis card frozen under the incoming wipe (no A-roll flash)
    var h8 = lay(M, "HK08_JarvisClaim");
    hold(h8, 483 - 409 - 1, 483, 492, "HOLD HK08 under 483 wipe");
    log("hold HK08 483-492");

    // 30:03 / 39:17 - wipes moved earlier so they finish ON the A-roll cut (726 / 958); the incoming board holds its first frame
    var MOV = [["WIPE band RL @726", "HK13_TheTest", 719, 726, "RL"], ["WIPE band LR @958", "HK16_Roadmap", 953, 958, "LR"]];
    for (i = 0; i < MOV.length; i++) {
        var sg = lay(M, MOV[i][1]), a = MOV[i][2], cut = MOV[i][3];
        var old = sg.property("ADBE Mask Parade").property("wipe reveal"); if (old) old.maskMode = MaskMode.NONE;
        var pre = hold(sg, 0, a, cut, "PREROLL " + MOV[i][1] + " " + a + "-" + cut);
        var bd = band(M, MOV[i][0], a, cut - a, MOV[i][4], pre);
        maskOn(pre, "wipe reveal", a, cut - a, MOV[i][4], false);
        bd.name = "WIPE band " + MOV[i][4] + " @" + a;
        log("moved " + MOV[i][0] + " -> " + a + "-" + cut);
    }

    // GFX -> A-roll: the graphic is wiped off (L->R, 10 f), the A-roll already sits behind the band
    var OUTW = [["HK03_AgentsBoard", 130, 388], ["HK09_BigPlayers", 483, 646], ["HK16_Roadmap", 958, 1295]];
    for (i = 0; i < OUTW.length; i++) {
        var L = lay(M, OUTW[i][0]), s0 = OUTW[i][1], e0 = OUTW[i][2];
        var hd = hold(L, e0 - s0 - 1, e0, e0 + 10, "WIPEOUT HOLD " + OUTW[i][0]);
        maskOn(hd, "wipe hide", e0, 10, "LR", true);
        band(M, "WIPE band OUT LR @" + e0, e0, 10, "LR", hd);
        log("wipe-out " + OUTW[i][0] + " @" + e0);
    }
    log(SM.audit ? "audit skipped (per-frame linear band keys by design)" : "");
    app.endUndoGroup();
    app.project.save();
    log("saved");
} catch (e) { log("ERR line " + e.line + ": " + e.toString()); }
OUT.close();
