// snap_smooth7.jsx - Revision 02 #7, second preview (user: "show that exact count - no more, no less - match the number
// taken when moving to the next form, make the transition smoother, match the Amboras 1 screenshots the client approved").
// The chat at Main 4005 has exactly 5 screenshots attached, so FX_SnapA1Smooth_03966 (Main 3966-4028, 62 f) keeps the
// Amboras 1 FX09 look for all 5 (white flash, the captured frame shrinks 100 -> 20 % into the tilted top-right stack with a
// white border and soft shadow, 14 f house curve) but removes what was jarring:
//   - the page no longer jump-cuts section to section every 6 f: the 5 captures are consecutive scroll positions of the
//     same Squatch page (measured offsets 0 / 1202 / 2568 / 3844 / 5378 px), stitched into one tall page that scrolls
//     smoothly (one continuous curve, sticky nav + "20% Off" badge pinned like the real site), and each snap fires on the
//     frame the page reaches that position, so the capture is exactly what is on screen;
//   - snaps 7 f apart (3970 / 3977 / 3984 / 3991 / 3998) instead of 6, flash 20 % instead of 35 %;
//   - nothing lingers over the chat: after the cut each card flies from the stack into its own attachment thumbnail
//     (1 -> 5, left to right, the same order as attached) and dissolves into it, so the count on screen hands over 5 -> 5.
// The old FX_SnapA1_03970_HomeSections and FX_SnapCalm_03966 are kept untouched.
$.evalFile(new File("/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/hk_lib.jsx"));
var OUT = new File("/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/snap_smooth7_log.txt");
OUT.open("w"); OUT.lineFeed = "Unix"; function log(s) { OUT.writeln(s); }
function find(n) { for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name == n) return it; } return null; }
function rectMask(L, x0, y0, x1, y1) {
    var m = L.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), sh = new Shape();
    sh.vertices = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; sh.closed = true;
    m.property("ADBE Mask Shape").setValue(sh); return m;
}
var IM = ["snap_B_1020_00", "snap_B_0258_00", "snap_B_0315_00", "snap_B_0317_00", "snap_B_0320_00"];
var OFF = [0, 1202, 2568, 3844, 5378];          // page-space scroll of each capture (row match, px @ 2160)
var F = [4, 11, 18, 25, 32];                     // snap frames (comp 0 = Main 3966)
var NAV = 118, ANN = 68, CUT = 39, LEN = 62;     // sticky nav height, announcement bar height, chat cut (Main 4005)
var THUMB = [[160, 1751], [332, 1751], [507, 1751], [676, 1751], [845, 1751]], TS = 4.6;   // chat attachments @ 4K
var ROT = [-3, 2, -1, 3, -2];
try {
    app.beginUndoGroup("rev02 #7 smooth snaps");
    if (find("FX_SnapA1Smooth_03966")) throw new Error("FX_SnapA1Smooth_03966 exists");
    var old = find("FX_SnapA1_03970_HomeSections"), fold = HK.folder("Rev02_7_SnapSmooth", old.parentFolder);
    var it = [];
    for (var i = 0; i < 5; i++) it.push(HK.img("Snaps_A1/" + IM[i] + ".png", fold));
    // tall page: later captures on top, each below the sticky nav (the first keeps its announcement bar + nav)
    var PH = OFF[4] + 2160, pg = HK.comp("PAGE_SquatchScroll_7", 3840, PH, LEN, fold);
    for (var k = 0; k < 5; k++) {
        var Lp = pg.layers.add(it[k]); Lp.name = "page " + (k + 1);
        P(Lp).setValue([1920, OFF[k] + 1080]);
        if (k > 0) rectMask(Lp, 0, NAV, 3840, 2160);
    }
    var c = HK.comp("FX_SnapA1Smooth_03966", 3840, 2160, LEN, old.parentFolder);
    c.comment = "Rev02 #7: Amboras 1 FX09 snaps, 5 = the 5 attached, smooth scroll + fly into the chat thumbnails";
    var page = c.layers.add(pg); page.name = "PAGE scroll"; A(page).setValue([0, 0]);
    var pp = P(page);
    for (var k = 0; k < 5; k++) pp.setValueAtTime(F[k] * HK.FD, [0, -OFF[k]]);
    for (var k = 1; k <= 5; k++) {          // one continuous scroll: rest -> through every snap -> rest (house ends)
        pp.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
        var sp = (k == 1 || k == 5) ? 0 : (OFF[k] - OFF[k - 2]) / ((F[k] - F[k - 2]) * HK.FD);
        var iE = [new KeyframeEase(sp, k == 5 ? 90 : 33)], oE = [new KeyframeEase(sp, k == 1 ? 25 : 33)];
        pp.setTemporalEaseAtKey(k, iE, oE);
        if (k > 1 && k < 5) pp.setTemporalContinuousAtKey(k, true);
    }
    page.motionBlur = true; page.outPoint = CUT * HK.FD;
    var nav = c.layers.add(it[1]); nav.name = "sticky nav"; rectMask(nav, 0, 0, 3840, NAV);
    P(nav).expression = 'var s=-thisComp.layer("PAGE scroll").transform.position[1];[1920,1080+Math.max(0,' + ANN + '-s)];';
    nav.outPoint = CUT * HK.FD;
    var bdg = c.layers.add(it[1]); bdg.name = "sticky 20% badge"; rectMask(bdg, 30, 2000, 310, 2130); bdg.outPoint = CUT * HK.FD;
    var fl = c.layers.addSolid([1, 1, 1], "flash", 3840, 2160, 1, LEN * HK.FD), fk = [[0, 0]];
    for (var k = 0; k < 5; k++) {
        var f = F[k], a = f + 14, p2 = 41 + 2 * k, e = p2 + 12, st = [3330 - k * 22, 540 + k * 48];
        fk.push([f, 0], [f + 1, 20], [f + 6, 0]);
        var L = c.layers.add(it[k]); L.name = "snap " + (k + 1); L.inPoint = f * HK.FD; L.outPoint = (e + 1) * HK.FD;
        SM.keys(P(L), [[f, [1920, 1080]], [a, st], [p2, st], [e, THUMB[k]]]);
        SM.keys(S(L), [[f, [100, 100]], [a, [20, 20]], [p2, [20, 20]], [e, [TS, TS]]]);
        SM.keys(R(L), [[f, 0], [a, ROT[k]], [p2, ROT[k]], [e, 0]]);
        SM.keys(O(L), [[e - 4, 100], [e, 0]]);
        var bd = c.layers.addSolid([1, 1, 1], "snap border " + (k + 1), 3960, 2280, 1, LEN * HK.FD);
        bd.parent = L; P(bd).setValue([1920, 1080]); bd.moveAfter(L); bd.inPoint = L.inPoint; bd.outPoint = L.outPoint;
        SM.keys(O(bd), [[p2, 100], [e - 2, 0]]);
        var sh = c.layers.addSolid([0, 0, 0], "snap shadow " + (k + 1), 3960, 2280, 1, LEN * HK.FD);
        sh.parent = L; P(sh).setValue([1940, 1120]); sh.moveAfter(bd); sh.inPoint = L.inPoint; sh.outPoint = L.outPoint;
        sh.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2").property(1).setValue(120);
        SM.keys(O(sh), [[p2, 35], [p2 + 6, 0]]);
        bd.motionBlur = true; sh.motionBlur = true;
    }
    SM.keys(O(fl), fk); fl.moveToBeginning(); fl.outPoint = CUT * HK.FD;
    log("built; audit " + SM.audit(c).split("\n").slice(0, 6).join(" ; "));
    var D = "/Volumes/1TB /Action Axis/Amboras/Amboras 2/_review/rev02/ae/";
    var QF = [4, 8, 11, 15, 22, 32, 38, 45, 52, 58];
    for (var q = 0; q < QF.length; q++) c.saveFrameToPng(QF[q] * HK.FD, new File(D + "n7s_f" + QF[q] + ".png"));
    app.endUndoGroup(); app.project.save(); log("saved");
} catch (e) { try { app.endUndoGroup(); } catch (e2) {} log("ERR line " + e.line + ": " + e.toString()); }
OUT.close();
