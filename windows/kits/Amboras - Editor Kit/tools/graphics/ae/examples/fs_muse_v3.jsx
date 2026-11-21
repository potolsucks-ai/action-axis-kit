// fs_muse_v3.jsx - Phase 7 notes on FS_MuseTeam (Main 2655-2824, 01:52:07 and 01:54:19):
//  "the top part is smashing directly against the screen edge" / "things are overlapping" -> one layout with 300 px+
//    margins: team + Slack column left, Muse centre, then one camera pan to Muse + the agent's message (the column fades
//    out during the pan, so nothing is ever half off-frame).
//  "with the bracket callout, Muse needs to come in after the sequence: two underlines, then the middle underline, and
//    then Muse drops in ... make Muse a bit bigger" -> bracket arms from the team and Slack cards on "managing", then the
//    stem, then Muse (1100 wide, was 760) settles in on "Muse".
//  "'Manages it for you' is optional" -> dropped. "Drop those filler texts" -> the role lines under the names are gone.
//  "when the highlight comes in, it bleeds right out of the frame" -> the highlight lives inside the message card comp,
//    so it is clipped to the card, and is measured from the image layer itself (the shadow fix had moved it 140 px).
//  "match font weights ... make the white text on orange just as thin" -> orange pills use Inter-Bold like the white ones.
//  "'Flagged for you' is tilted weirdly, so level it out" -> rotation 0.
//  "keep the Approve / Decline buttons, polish them so they feel like authentic, smooth UI" -> real UI buttons (rounded
//    rects, not badges) under the message, rising in on the house curve; a pointer glides to Approve, presses it
//    (96 % and back), it turns green with a tick, Decline greys out.
// Edited in place: FS_MuseTeam (the master Premiere links to) is untouched; its FS_MuseTeam_scene is duplicated to
// _Archive/FullScreen_old as "(v2 archived)" and then rebuilt. Motion: house curve (SM.keys), motion blur on movers.
$.evalFile(new File("/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/hk_lib.jsx"));
var OUT = new File("/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/fs_muse_v3_log.txt");
OUT.open("w"); function log(s) { OUT.writeln(s); }
function find(name) { for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name == name) return it; } return null; }

// soft shadow (same numbers as ae_shadow_fix.jsx / hk_v3.jsx)
function soft(c, keepPos) {
    var D = 140, sh = c.layer("shadow");
    c.width += 2 * D; c.height += 2 * D;
    for (var j = 1; j <= c.numLayers; j++) { var L = c.layer(j); if (L.parent) continue; var p = P(L).value; P(L).setValue([p[0] + D, p[1] + D]); }
    var pill = c.height < 600, gb = sh.property("ADBE Effect Parade").property(1);
    if (!keepPos) P(sh).setValue([c.width / 2, c.height / 2 + (pill ? 15 : 30)]);
    O(sh).setValue(pill ? 16 : 20); gb.property(1).setValue(pill ? 66 : 110); gb.property(3).setValue(0);
    c.comment = "shadowfix";
    if (HK.meta[c.id] && HK.meta[c.id].m != null) HK.meta[c.id].m += D;
    return c;
}
// card entrance: rise 60 px, 96 -> 100 %, fade 8 f, defocus clears; house curve, dur frames
function cardIn(L, f, dur) {
    dur = dur || 20; L.motionBlur = true;
    var p = P(L).value, s = S(L).value;
    SM.keys(P(L), [[f, [p[0], p[1] + 60]], [f + dur, p]]);
    SM.keys(S(L), [[f, [s[0] * 0.96, s[1] * 0.96]], [f + dur, s]]);
    SM.keys(O(L), [[f, 0], [f + 8, 100]]);
    var gb = L.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
    SM.keys(gb.property(1), [[f, 24], [f + Math.round(dur * 0.6), 0]]);
    return L;
}
// row slide-in inside a list card: 40 px from the left + fade
function rowIn(row, f) {
    for (var i = 0; i < row.length; i++) { var L = row[i]; var p = P(L).value;
        SM.keys(P(L), [[f, [p[0] - 40, p[1]]], [f + 14, p]]); SM.keys(O(L), [[f, 0], [f + 6, 100]]); L.motionBlur = true; }
}
function fadeOut(L, a, b) { SM.keys(O(L), [[a, 100], [b, 0]]); }

try {
    app.beginUndoGroup("FS MuseTeam v3");
    var F_FS = HK.folder("FullScreen", HK.folder("02_Body_Overlays")), F_CD = HK.folder("Cards v3", F_FS);
    var F_AS = HK.folder("Assets"), F_SCR = HK.folder("Screens", F_AS), F_WEB = HK.folder("Web", F_AS), F_LOGO = HK.folder("Logos", F_AS);
    var I = { museStatus: HK.img("Screens/muse_status.png", F_SCR), chat: HK.img("Web/ex_communication.png", F_WEB),
              slack: HK.img("Logos/logo_slack.png", F_LOGO), users: HK.img("Logos/icons/users.png", F_LOGO) };
    var a = 2655, N = 2824 - a, Lf = function (f) { return f - a; };

    // precomps from an earlier run of this script go to the archive (renamed), never deleted
    for (var q = app.project.numItems; q >= 1; q--) { var it = app.project.item(q);
        if (it instanceof CompItem && it.parentFolder == F_CD && /^FS_.*_v3$/.test(it.name)) { it.name = it.name + " (earlier run)"; it.parentFolder = HK.folder("FullScreen_old", HK.folder("_Archive")); } }
    var c = find("FS_MuseTeam_scene");
    if (!find("FS_MuseTeam_scene (v2 archived)")) { var d = c.duplicate(); d.name = "FS_MuseTeam_scene (v2 archived)"; d.parentFolder = HK.folder("FullScreen_old", HK.folder("_Archive")); }
    while (c.numLayers > 0) c.layer(1).remove();
    var rg = HK.rig(c), W = rg.world; HK.board(c, W);

    function pill(n, label, opt) { opt = opt || {}; opt.fold = F_CD; opt.shadow = 16; return soft(HK.pill(n + "_v3", label, opt)); }
    // native list card, names only (no filler lines)
    function listCard(n, w, icon, title, rows) {
        var rh = 140, h = 190 + rows.length * rh + 40;
        var cc = HK.comp(n + "_v3", w + 200, h + 200, N, F_CD), cx = cc.width / 2, cy = cc.height / 2, x0 = 100, y0 = 100;
        var sh = HK.shape(cc, "shadow"); HK.rect(sh, w, h, 44, "#000000"); P(sh).setValue([cx, cy + 34]);
        sh.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
        var bg = HK.shape(cc, "card"); HK.rect(bg, w, h, 44, HK.C.white, HK.C.border, 3); P(bg).setValue([cx, cy]);
        var ic = cc.layers.add(icon); var k = 96 / Math.max(icon.width, icon.height) * 100; S(ic).setValue([k, k]); P(ic).setValue([x0 + 110, y0 + 100]);
        var t = HK.text(cc, title, "Inter-Bold", 76, HK.C.ink, -30); P(t).setValue([x0 + 190 + HK.textW(t) / 2, y0 + 100]);
        var ln = HK.shape(cc, "rule"); HK.path(ln, [[x0 + 50, y0 + 190], [x0 + w - 50, y0 + 190]], false, HK.C.border, 3); A(ln).setValue([0, 0]); P(ln).setValue([0, 0]);
        var out = [];
        for (var i = 0; i < rows.length; i++) {
            var r = rows[i], ry = y0 + 190 + 30 + rh * i + rh / 2;
            var dot = HK.shape(cc, "row dot " + (i + 1)); HK.rect(dot, 96, 96, r.round ? 48 : 24, r.col); P(dot).setValue([x0 + 110, ry]);
            var ini = HK.text(cc, r.mark, "Inter-Bold", 46, HK.C.white, -20); P(ini).setValue([x0 + 110, ry]);
            var nm = HK.text(cc, r.name, "Inter-SemiBold", 64, HK.C.ink, -30); P(nm).setValue([x0 + 200 + HK.textW(nm) / 2, ry]);
            out.push([dot, ini, nm]);
        }
        return { comp: soft(cc), rows: out };
    }
    // UI button: rounded rect (radius 28), label Inter-SemiBold; returns comp
    function button(n, label, fill, text, stroke) {
        var bw = 0, h = 150, cc = HK.comp(n + "_v3", 2000, h + 120, N, F_CD);
        var t = HK.text(cc, label, "Inter-SemiBold", 64, text, -20); bw = Math.round(HK.textW(t) + 150);
        cc.width = bw + 120; var cx = cc.width / 2, cy = cc.height / 2;
        var sh = HK.shape(cc, "shadow"); HK.rect(sh, bw, h, 28, "#000000"); P(sh).setValue([cx, cy + 8]);
        sh.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
        var bg = HK.shape(cc, "button"); HK.rect(bg, bw, h, 28, fill, stroke, stroke ? 4 : 0); P(bg).setValue([cx, cy]);
        t.moveToBeginning(); P(t).setValue([cx, cy]);
        HK.meta[cc.id] = { w: bw, h: h };
        return soft(cc);
    }

    // ---- phase 1: "employees or Slack channels that you need managing, Muse can do that for you" ----
    var team = listCard("FS_TeamCard", 900, I.users, "Your team", [
        { mark: "SK", name: "Sarah", col: "#E8742C", round: true }, { mark: "JM", name: "James", col: "#3B7DD8", round: true },
        { mark: "PR", name: "Priya", col: "#2E9E5B", round: true }]);
    var sl = listCard("FS_SlackCard", 900, I.slack, "Slack", [
        { mark: "#", name: "orders", col: "#4A154B" }, { mark: "#", name: "customer-support", col: "#4A154B" }, { mark: "#", name: "marketing", col: "#4A154B" }]);
    var TY = 640, SYc = 1520, CX = 760, RX = CX + 450 + 30, BX = 1450, MY = 1080;
    var lT = HK.place(c, team.comp, [CX, TY], W, "Team card"); cardIn(lT, Lf(2675), 20);
    var i; for (i = 0; i < 3; i++) rowIn(team.rows[i], Lf(2679) + 4 * i);
    var lS = HK.place(c, sl.comp, [CX, SYc], W, "Slack card"); cardIn(lS, Lf(2696), 20);
    for (i = 0; i < 3; i++) rowIn(sl.rows[i], Lf(2702) + 4 * i);
    function link(nm, pts, f0, f1, dot) { var s = HK.shape(c, nm); s.parent = W; A(s).setValue([0, 0]); P(s).setValue([0, 0]);
        HK.path(s, pts, false, HK.C.orange, 12, 2); if (dot) HK.ellipse(s, 34, HK.C.orange, pts[pts.length - 1]);
        HK.drawOn(s, Lf(f0), Lf(f1)); s.moveBefore(c.layer("BG cream grid")); return s; }
    // bracket on "managing": the two arms, then the stem, then Muse
    var arm1 = link("bracket arm team", [[RX, TY], [BX, TY], [BX, MY]], 2721, 2731);
    var arm2 = link("bracket arm slack", [[RX, SYc], [BX, SYc], [BX, MY]], 2724, 2734);
    var stem = link("bracket stem", [[BX, MY], [1580, MY]], 2731, 2738, true);
    var cM = soft(HK.card("FS_Muse_Avatar_v3", I.museStatus, 1100, { bg: HK.C.white, radius: 44, fold: F_CD }));
    var lM = HK.place(c, cM, [2150, MY], W, "Muse"); HK.settleIn(lM, Lf(2737), 18, 90);
    SM.keys(P(lM), [[Lf(2737), [2150, MY - 50]], [Lf(2755), [2150, MY]]]);

    // ---- phase 2: "and it will flag any potential things for your approval" ----
    var CHX = 3620, CHY = 980;
    var link2 = link("link muse-chat", [[2720, MY], [2920, MY]], 2770, 2778, true);
    var cC = soft(HK.card("FS_Card_AgentChat_v3", I.chat, 1360, { bg: HK.C.dark, border: HK.C.orange, bw: 10, radius: 40, fold: F_CD }));
    // highlight inside the card comp (clipped to it), placed from the image layer: the snag message rows (image y 336-448)
    var im = cC.layer("image"), ip = P(im).value, isc = S(im).value[0] / 100, iw = I.chat.width * isc, ih = I.chat.height * isc;
    var hx0 = ip[0] - iw / 2 + 14 * isc, hy = ip[1] - ih / 2 + 392 * isc, hw = Math.min(1060 * isc, iw - 28 * isc), hh = 112 * isc;
    var hl = HK.shape(cC, "highlight snag"); A(hl).setValue([0, 0]); P(hl).setValue([hx0, hy]);
    HK.rect(hl, 2, hh, 10, HK.C.orange); O(hl).setValue(38); hl.moveBefore(cC.layer("border"));
    var rs = HK.contents(hl).property(1).property("ADBE Vectors Group").property("ADBE Vector Shape - Rect");
    SM.keys(rs.property("ADBE Vector Rect Size"), [[Lf(2788), [2, hh]], [Lf(2800), [hw, hh]]]);
    SM.keys(rs.property("ADBE Vector Rect Position"), [[Lf(2788), [1, 0]], [Lf(2800), [hw / 2, 0]]]);
    var lC = HK.place(c, cC, [CHX, CHY], W, "agent message"); cardIn(lC, Lf(2774), 20);
    var chH = HK.meta[cC.id].ch;
    var fl = pill("FS_PILL_Flagged", "Flagged for you", { fill: HK.C.pill, text: HK.C.white, size: 84, font: "Inter-Bold" });
    var lF = HK.place(c, fl, [CHX, CHY - chH / 2 - 130], W, "pill Flagged"); HK.settleIn(lF, Lf(2782), 14, 90);
    // buttons under the message, then the pointer presses Approve on "your approval"
    // one Approve button that changes state in place (an earlier version cross-faded two buttons of different widths, so
    // both labels showed at once): fill eases orange -> green, "Approve" fades out, then "\u2713 Approved" fades in -
    // the labels never overlap; the press dips the button to 96 % and back
    var bD = button("FS_BTN_Decline", "Decline", HK.C.white, HK.C.ink, HK.C.border);
    var bA = HK.comp("FS_BTN_ApproveState_v3", 2000, 270, N, F_CD);
    var tA = HK.text(bA, "Approve", "Inter-SemiBold", 64, HK.C.white, -20), tOk = HK.text(bA, "\u2713  Approved", "Inter-SemiBold", 64, HK.C.white, -20);
    var wA = Math.round(HK.textW(tOk) + 150); bA.width = wA + 120;
    var shA = HK.shape(bA, "shadow"); HK.rect(shA, wA, 150, 28, "#000000"); P(shA).setValue([bA.width / 2, 135 + 8]);
    shA.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
    var bgA = HK.shape(bA, "button"); HK.rect(bgA, wA, 150, 28, HK.C.orange); P(bgA).setValue([bA.width / 2, 135]);
    tA.moveToBeginning(); tOk.moveToBeginning(); P(tA).setValue([bA.width / 2, 135]); P(tOk).setValue([bA.width / 2, 135]);
    var fillA = HK.contents(bgA).property(1).property("ADBE Vectors Group").property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color");
    SM.keys(fillA, [[Lf(2807), hex(HK.C.orange).concat([1])], [Lf(2812), hex("#2E9E5B").concat([1])]]);
    SM.keys(O(tA), [[Lf(2806), 100], [Lf(2809), 0]]);
    SM.keys(O(tOk), [[Lf(2809), 0], [Lf(2813), 100]]);
    HK.meta[bA.id] = { w: wA, h: 150 }; soft(bA);
    var by = CHY + chH / 2 + 170, wD = HK.meta[bD.id].w, gap = 40, x0 = CHX - (wA + gap + wD) / 2;
    var pA = [x0 + wA / 2, by], pD = [x0 + wA + gap + wD / 2, by];
    var lA = HK.place(c, bA, pA, W, "button Approve"); HK.riseIn(lA, Lf(2794), 14, 40);
    var lD = HK.place(c, bD, pD, W, "button Decline"); HK.riseIn(lD, Lf(2797), 14, 40);
    SM.keys(S(lA), [[Lf(2806), [100, 100]], [Lf(2808), [96, 96]], [Lf(2814), [100, 100]]]);
    SM.keys(O(lD), [[Lf(2808), 100], [Lf(2814), 45]]);
    // pointer: white arrow with a dark outline, glides in to Approve
    var cur = HK.shape(c, "pointer"); cur.parent = W; A(cur).setValue([0, 0]);
    HK.path(cur, [[0, 0], [0, 76], [20, 58], [34, 90], [48, 84], [34, 52], [60, 52]], true, HK.C.ink, 5, 2, HK.C.white);
    var pc = [pA[0] + 30, pA[1] + 10];
    SM.keys(P(cur), [[Lf(2798), [pc[0] + 360, pc[1] + 260]], [Lf(2806), pc]]);
    SM.keys(O(cur), [[Lf(2798), 0], [Lf(2801), 100]]);
    SM.keys(S(cur), [[Lf(2806), [100, 100]], [Lf(2808), [90, 90]], [Lf(2812), [100, 100]]]);
    cur.motionBlur = true;
    cur.moveToBeginning();

    // camera: the column + Muse framed (300 px+ margins), one pan on "And it will flag" to Muse + the message;
    // the column and its bracket fade out during the pan so nothing sits half off-frame
    HK.cam(W, 0, Lf(2680), [1455, 1080, 1.03 * 100], [1455, 1080, 100]);
    HK.cam(W, Lf(2766), Lf(2790), [1455, 1080, 100], [2950, 1040, 100]);
    var col = [lT, lS, arm1, arm2, stem];
    for (i = 0; i < col.length; i++) fadeOut(col[i], Lf(2766), Lf(2778));
    log("FS_MuseTeam_scene rebuilt " + c.numLayers + " layers | " + SM.audit(c));
    app.endUndoGroup();
    app.project.save();
    log("saved");
} catch (e) { log("ERR line " + e.line + ": " + e.toString()); }
OUT.close();
