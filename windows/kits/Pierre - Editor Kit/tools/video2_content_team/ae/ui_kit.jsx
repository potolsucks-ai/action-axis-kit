// ui_kit.jsx -- real-looking app UI pieces (user 2026-10-15: "make it look like actual UI", "the exact Slack UI").
// Screens are built in their own precomps (folder V2_PRECOMPS) so content clips to the screen and can scroll; the precomp layer
// gets a rounded mask in the scene. Coordinates inside a screen precomp: top-left origin, pixels. Times = scene times
// (the precomp starts at scene time 0 and has the scene's duration).
// Palettes are the apps' own (Slack light theme); the burgundy identity stays outside the app chrome.
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/kit2.jsx"));
var U = (function () {
    var L = V2, K = K2, U = {};
    U.SL = { ink: L.hex("1d1c1d"), sec: L.hex("616061"), mut: L.hex("868686"), line: L.hex("dddddd"), soft: L.hex("f8f8f8"), aub: L.hex("4a154b"),
             aub2: L.hex("3f0e40"), side: L.hex("350d36"), sel: L.hex("1164a3"), blue: L.hex("1264a3"), green: L.hex("007a5a"), white: [1, 1, 1],
             mention: L.hex("e8f5fa"), react: L.hex("eff8ff"), reactLine: L.hex("1d9bd1"), yellow: L.hex("ecb22e"), red: L.hex("e01e5a") };
    U.D = { bg: L.hex("f7f7f8"), card: [1, 1, 1], line: L.hex("e6e6e9"), ink: L.hex("16161a"), sec: L.hex("6b6b76"), mut: L.hex("9a9aa6"), nav: L.hex("111114"),
            navSel: L.hex("26262c"), navTxt: L.hex("b9b9c2"), green: L.hex("1f9d63"), greenBg: L.hex("e3f5ec"), amber: L.hex("b7791f"), amberBg: L.hex("fdf2df"),
            red: L.hex("c43d3d"), redBg: L.hex("fbe7e7"), bur: L.hex("550411"), burBg: L.hex("f5e6e9"), blue: L.hex("2f6fdb") };
    U.pc = function (name, w, h, dur, bg) { var c = L.comp(name, dur, "V2_PRECOMPS"); c.width = w; c.height = h; c.bgColor = [1, 1, 1];
        var s = c.layers.addSolid(bg || [1, 1, 1], "BG_Screen", w, h, 1, dur); s.moveToEnd(); return c; };   // opaque screen background (renders transparent otherwise)
    U.place = function (c, pc, x, y, r, parent) {   // precomp layer + rounded mask (r) -> content clipped to the screen
        var l = c.layers.add(pc); l.name = "SCREEN_" + pc.name; l.outPoint = c.duration;
        if (r) { var m = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); m.property("ADBE Mask Shape").setValue(L.roundRect(0, 0, pc.width, pc.height, r)); }
        if (parent) l.parent = parent; L.pos(l).setValue([x, y]); return l;
    };
    U.box = function (c, name, x0, y0, w, h, r, col, o) { return L.rrect(c, name, w, h, r, col, x0 + w / 2, y0 + h / 2, o); };   // top-left coords
    U.tx = function (c, name, s, size, col, x, y, o) { o = o || {}; return L.text(c, name, s, size, col, x, y, { font: o.font || L.F.reg, just: o.just, parent: o.parent, track: o.track === undefined ? 0 : o.track }); };
    U.w = function (l) { try { return l.sourceRectAtTime(0, false).width; } catch (e) { return 100; } };
    U.line = function (c, name, x0, y0, x1, y1, col, sw, parent) { return L.path(c, name, [[x0, y0], [x1, y1]], { stroke: col, sw: sw || 1, trim: false, parent: parent }); };
    // ---- icons (stroke drawings, centred on x,y)
    U.chev = function (c, name, x, y, s, col, dir, parent) { var k = s / 2, p = dir === "L" ? [[x + k / 2, y - k], [x - k / 2, y], [x + k / 2, y + k]] : (dir === "D" ? [[x - k, y - k / 2], [x, y + k / 2], [x + k, y - k / 2]] : [[x - k / 2, y - k], [x + k / 2, y], [x - k / 2, y + k]]);
        return L.path(c, name, p, { stroke: col, sw: 2.5, trim: false, parent: parent }); };
    U.hash = function (c, name, x, y, s, col, parent) { var k = s / 2, sh = c.layers.addShape(); sh.name = name;
        var g = sh.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
        var P = [[[x - k * 0.35, y - k], [x - k * 0.6, y + k]], [[x + k * 0.45, y - k], [x + k * 0.2, y + k]], [[x - k, y - k * 0.35], [x + k, y - k * 0.35]], [[x - k * 1.05, y + k * 0.4], [x + k * 0.95, y + k * 0.4]]];
        for (var i = 0; i < P.length; i++) { var s2 = new Shape(); s2.vertices = P[i]; s2.closed = false; g.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(s2); }
        var st = g.addProperty("ADBE Vector Graphic - Stroke"); st.property("ADBE Vector Stroke Color").setValue(col); st.property("ADBE Vector Stroke Width").setValue(Math.max(1.6, s / 9));
        if (parent) sh.parent = parent; L.pos(sh).setValue([0, 0]); L.tr(sh, "ADBE Anchor Point").setValue([0, 0]); return sh; };
    U.search = function (c, name, x, y, s, col, parent) { var e = L.ellipse(c, name, s * 0.72, null, x - s * 0.1, y - s * 0.1, { stroke: col, sw: 2, parent: parent }); var h = L.path(c, name + "H", [[x + s * 0.17, y + s * 0.17], [x + s * 0.45, y + s * 0.45]], { stroke: col, sw: 2.2, trim: false, parent: parent }); return [e, h]; };
    U.clock = function (c, name, x, y, d, col, parent) {   // ring + hands; returns {all, min, hr}
        var ring = L.ellipse(c, name + "_Ring", d, null, x, y, { stroke: col, sw: Math.max(3, d / 12), parent: parent });
        var hr = L.path(c, name + "_Hour", [[x, y], [x, y - d * 0.22]], { stroke: col, sw: Math.max(3, d / 12), trim: false, parent: parent });
        var mn = L.path(c, name + "_Min", [[x, y], [x + d * 0.3, y]], { stroke: col, sw: Math.max(3, d / 12), trim: false, parent: parent });
        L.tr(hr, "ADBE Anchor Point").setValue([x, y]); L.pos(hr).setValue([x, y]); L.tr(mn, "ADBE Anchor Point").setValue([x, y]); L.pos(mn).setValue([x, y]);
        var dot = L.ellipse(c, name + "_Dot", Math.max(5, d / 9), col, x, y, { parent: parent });
        return { all: [ring, hr, mn, dot], ring: ring, hr: hr, min: mn };
    };
    // avatar: rounded square with a letter (Slack) or a circle (o.circle)
    U.avatar = function (c, name, x0, y0, s, col, letter, o) { o = o || {};
        var b = U.box(c, "CARD_" + name, x0, y0, s, s, o.circle ? s / 2 : Math.round(s * 0.22), col, { parent: o.parent });
        var t = letter ? L.text(c, "TXT_" + name, letter, Math.round(s * 0.5), o.txt || [1, 1, 1], x0 + s / 2, y0 + s * 0.68, { just: "C", font: L.F.bold, track: 0, parent: o.parent }) : null;
        return t ? [b, t] : [b]; };
    // photo avatar from a file (circle or rounded square); falls back to a letter avatar when the file is missing
    U.photo = function (c, name, path, x, y, s, o) { o = o || {}; var f = new File(path);
        if (!f.exists) return U.avatar(c, name, x - s / 2, y - s / 2, s, o.fallback || U.SL.aub, o.letter || "", { circle: o.circle !== false, parent: o.parent });
        var it = L.footage(path), l = c.layers.add(it); l.name = "IMG_" + name; l.outPoint = c.duration;
        var sc = s / Math.min(it.width, it.height) * 100; L.scl(l).setValue([sc, sc]);
        var m = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), side = Math.min(it.width, it.height), x0 = (it.width - side) / 2, y0 = (it.height - side) / 2;
        m.property("ADBE Mask Shape").setValue(o.circle === false ? L.roundRect(x0, y0, x0 + side, y0 + side, side * 0.22) : L.ellipseShape(it.width / 2, it.height / 2, side / 2, side / 2));
        if (o.parent) l.parent = o.parent; L.pos(l).setValue([x, y]); return [l]; };
    // ---- Slack pieces
    U.appTag = function (c, name, x0, yBase, parent) { var b = U.box(c, "CARD_" + name, x0, yBase - 14, 34, 18, 3, L.hex("e8e8e8"), { parent: parent });
        var t = L.text(c, "TXT_" + name, "APP", 11, U.SL.sec, x0 + 17, yBase, { just: "C", font: L.F.bold, track: 20, parent: parent }); return [b, t]; };
    U.dayDivider = function (c, name, label, w, y, parent) {   // line + centred pill "Today"
        var ln = U.line(c, "FX_" + name, 0, y, w, y, U.SL.line, 1, parent);
        var t = L.text(c, "TXT_" + name, label, 13, U.SL.ink, w / 2, y + 5, { just: "C", font: L.F.bold, track: 0, parent: parent }), tw = U.w(t) + 28;
        var p = U.box(c, "CARD_" + name, w / 2 - tw / 2, y - 13, tw, 26, 13, [1, 1, 1], { parent: parent, stroke: U.SL.line, sw: 1 }); t.moveBefore(p);
        return [ln, p, t]; };
    // message header: avatar + bold name (+APP) + grey time. Returns {all, x (text left), y (first body baseline)}
    U.msgHead = function (c, name, x0, y0, who, time, o) { o = o || {}; var s = o.av || 40, par = o.parent;
        var av = o.avatar || U.avatar(c, name + "Av", x0, y0, s, o.avCol || U.SL.aub, o.letter || who.charAt(0), { parent: par });
        var tx0 = x0 + s + 12, nm = L.text(c, "TXT_" + name + "Name", who, o.nameSize || 17, U.SL.ink, tx0, y0 + 15, { font: L.F.bold, track: 0, parent: par }), all = av.concat([nm]), xx = tx0 + U.w(nm) + 8;
        if (o.app) { all = all.concat(U.appTag(c, name + "App", xx, y0 + 15, par)); xx += 42; }
        var tm = L.text(c, "TXT_" + name + "Time", time, o.timeSize || 13, U.SL.sec, xx, y0 + 15, { font: L.F.reg, track: 0, parent: par }); all.push(tm);
        return { all: all, x: tx0, y: y0 + 40 }; };
    U.button = function (c, name, label, x0, y0, o) { o = o || {}; var size = o.size || 15, t = L.text(c, "TXT_" + name, label, size, o.primary ? [1, 1, 1] : U.SL.ink, 0, 0, { font: L.F.bold, track: 0, parent: o.parent, just: "C" });
        var w = o.w || U.w(t) + 32, h = o.h || 34; L.pos(t).setValue([x0 + w / 2, y0 + h / 2 + size * 0.36]);
        var b = U.box(c, "CARD_" + name, x0, y0, w, h, 6, o.primary ? U.SL.green : [1, 1, 1], { parent: o.parent, stroke: o.primary ? null : L.hex("bbbbbb"), sw: 1 }); t.moveBefore(b);
        return { all: [b, t], bg: b, t: t, w: w }; };
    // status bar (phone): time + signal + wifi + battery
    U.statusBar = function (c, w, time, col, parent) { var all = [];
        all.push(L.text(c, "TXT_StatusTime", time, 17, col, 38, 34, { font: L.F.semi, track: 0, parent: parent }));
        for (var i = 0; i < 4; i++) all.push(U.box(c, "FX_Sig" + i, w - 112 + i * 6, 30 - i * 3, 4, 6 + i * 3, 1, col, { parent: parent }));
        all.push(L.path(c, "FX_Wifi", [[w - 80, 24], [w - 72, 18], [w - 64, 24]], { stroke: col, sw: 2.2, trim: false, parent: parent }));
        all.push(L.ellipse(c, "FX_WifiDot", 4, col, w - 72, 30, { parent: parent }));
        all.push(U.box(c, "FX_Batt", w - 56, 22, 26, 13, 4, null, { parent: parent, stroke: col, sw: 1.5 })); all.push(U.box(c, "FX_BattIn", w - 54, 24, 19, 9, 2, col, { parent: parent }));
        return all; };
    // reveal helpers (opacity gate + small move)
    U.show = function (arr, t, o) { for (var i = 0; i < arr.length; i++) if (arr[i]) { K.gate([arr[i]], t); L.appear(arr[i], t, o || {}); } };
    U.typeOn = function (l, t, d) {   // text write-on via a Text Animator (characters reveal left -> right)
        var an = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
        an.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity").setValue(0);
        var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Selector"), st = sel.property("ADBE Text Percent Start");
        st.setValueAtTime(t, 0); st.setValueAtTime(t + (d || 0.5), 100); return l; };

    // ---- Slack desktop window (precomp): dark sidebar with workspace + channels, white channel pane with header and composer.
    // o = {ws, channels:[...], sel, title, topic, members, avCols}; returns {pc, x0 (message column left), top, bottom, side, head}
    U.slackDesk = function (name, w, h, dur, o) {
        var S = U.SL, pc = U.pc(name, w, h, dur), SB = o.side || 250, all = [];
        U.box(pc, "CARD_Side", 0, 0, SB, h, 0, S.aub2, {});
        var ws = L.text(pc, "TXT_Workspace", o.ws || "Content Team", 19, [1, 1, 1], 20, 44, { font: L.F.bold, track: 0 });
        U.chev(pc, "FX_WsChev", 28 + U.w(ws), 38, 10, [1, 1, 1], "D");
        U.line(pc, "FX_SideLine", 0, 70, SB, 70, L.hex("5d2c5d"), 1);
        var items = [["Threads", 0], ["Activity", 0]];
        for (var i = 0; i < items.length; i++) L.text(pc, "TXT_Side" + i, items[i][0], 16, L.hex("cfc3cf"), 46, 104 + i * 30, { font: L.F.reg, track: 0 });
        L.text(pc, "TXT_ChHead", "Channels", 15, L.hex("cfc3cf"), 20, 190, { font: L.F.semi, track: 0 });
        var ch = o.channels || ["general"], y = 222;
        for (var c2 = 0; c2 < ch.length; c2++) {
            var sel = c2 === o.sel;
            if (sel) U.box(pc, "CARD_ChSel", 8, y - 21, SB - 16, 30, 6, S.sel, {});
            U.hash(pc, "FX_ChHash" + c2, 32, y - 6, 13, sel ? [1, 1, 1] : L.hex("cfc3cf"));
            L.text(pc, "TXT_Ch" + c2, ch[c2], 16, sel ? [1, 1, 1] : L.hex("cfc3cf"), 48, y, { font: sel ? L.F.bold : L.F.reg, track: 0 });
            y += 32;
        }
        // channel pane
        var x0 = SB, hd = [];
        U.box(pc, "CARD_HeadBg", SB, 0, w - SB, 86, 0, [1, 1, 1], {});
        U.hash(pc, "FX_TitleHash", x0 + 32, 38, 18, S.ink);
        var tt = L.text(pc, "TXT_ChannelTitle", o.title, 20, S.ink, x0 + 46, 45, { font: L.F.bold, track: 0 });
        U.chev(pc, "FX_TitleChev", x0 + 54 + U.w(tt), 38, 10, S.ink, "D");
        if (o.topic) L.text(pc, "TXT_Topic", o.topic, 14, S.sec, x0 + 24, 70, { font: L.F.reg, track: 0 });
        var cols = o.avCols || [L.hex("e8912d"), L.hex("2bac76"), L.hex("1d9bd1"), L.hex("e01e5a"), L.hex("4a154b"), L.hex("ecb22e")];
        var nm = o.members || 6, mx = w - 64 - (Math.min(nm, 4) - 1) * 18;
        for (var m = 0; m < Math.min(nm, 4); m++) { var a = U.avatar(pc, "HeadAv" + m, mx + m * 18 - 14, 26, 28, cols[m], String.fromCharCode(65 + m * 3), { circle: false }); hd = hd.concat(a); }
        hd.push(L.text(pc, "TXT_MemberCount", String(nm), 15, S.ink, w - 26, 46, { font: L.F.semi, track: 0, just: "R" }));
        U.line(pc, "FX_HeadLine", x0, 86, w, 86, S.line, 1);
        // composer
        U.box(pc, "CARD_ComposerBg", SB, h - 118, w - SB, 118, 0, [1, 1, 1], {});
        var cb = U.box(pc, "CARD_Composer", x0 + 20, h - 96, w - x0 - 40, 76, 8, [1, 1, 1], { stroke: L.hex("c4c4c4"), sw: 1 });
        L.text(pc, "TXT_ComposerPh", "Message #" + o.title, 16, S.mut, x0 + 36, h - 66, { font: L.F.reg, track: 0 });
        var tb = ["B", "I", "S"]; for (var t = 0; t < tb.length; t++) L.text(pc, "TXT_Fmt" + t, tb[t], 14, S.mut, x0 + 38 + t * 26, h - 32, { font: t ? L.F.reg : L.F.bold, track: 0 });
        var send = U.box(pc, "CARD_Send", w - 70, h - 46, 34, 26, 5, L.hex("dddddd"), {});
        L.path(pc, "FX_SendArrow", [[w - 60, h - 40], [w - 44, h - 33], [w - 60, h - 26]], { closed: true, fill: [1, 1, 1], trim: false });
        return { pc: pc, x0: x0 + 24, top: 104, bottom: h - 110, head: hd, side: SB };
    };
    // emoji-like reaction pill: small yellow face + count (count text returned for Source Text keys)
    U.reaction = function (c, name, x0, y0, n, parent, col) {
        var b = U.box(c, "CARD_" + name, x0, y0, 62, 28, 14, U.SL.react, { parent: parent, stroke: U.SL.reactLine, sw: 1.2 });
        var f = L.ellipse(c, "FX_" + name + "Face", 17, col || U.SL.yellow, x0 + 18, y0 + 14, { parent: parent });
        var e1 = L.ellipse(c, "FX_" + name + "E1", 2.6, U.SL.ink, x0 + 15, y0 + 12, { parent: parent }), e2 = L.ellipse(c, "FX_" + name + "E2", 2.6, U.SL.ink, x0 + 21, y0 + 12, { parent: parent });
        var sm = L.path(c, "FX_" + name + "Smile", [[x0 + 13.5, y0 + 16], [x0 + 18, y0 + 19.5], [x0 + 22.5, y0 + 16]], { stroke: U.SL.ink, sw: 1.4, trim: false, parent: parent });
        var t = L.text(c, "TXT_" + name, String(n), 14, U.SL.blue, x0 + 33, y0 + 19, { font: L.F.semi, track: 0, parent: parent });
        return { all: [b, f, e1, e2, sm, t], t: t };
    };
    U.count = function (t, keys) {   // Source Text keys: [[time, "3"], ...]
        var st = t.property("Source Text");
        for (var i = 0; i < keys.length; i++) { var d = st.valueAtTime(keys[i][0], false); d.text = keys[i][1]; st.setValueAtTime(keys[i][0], d); }
        for (var k = 1; k <= st.numKeys; k++) st.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD);
    };
    // lift a Slack window's header + composer above scrolled content (call after the messages are built)
    U.chromeTop = function (pc) {
        var pre = ["CARD_HeadBg", "FX_TitleHash", "TXT_ChannelTitle", "FX_TitleChev", "TXT_Topic", "CARD_HeadAv", "TXT_HeadAv", "TXT_MemberCount", "FX_HeadLine",
                   "CARD_ComposerBg", "CARD_Composer", "TXT_ComposerPh", "TXT_Fmt", "CARD_Send", "FX_SendArrow", "TXT_Typing", "FX_TypingDot"], ls = [];
        for (var p = 0; p < pre.length; p++) for (var i = 1; i <= pc.numLayers; i++) { var n = pc.layer(i).name; if (n.indexOf(pre[p]) === 0 && n !== "CARD_ComposerBgX") ls.push(pc.layer(i)); }
        for (var k = 0; k < ls.length; k++) ls[k].moveToBeginning();
        var hb = null, cbg = null, lowest = null;
        for (var k3 = 0; k3 < ls.length; k3++) { var nm = ls[k3].name; if (nm === "CARD_HeadBg") hb = ls[k3]; else if (nm === "CARD_ComposerBg") cbg = ls[k3]; else if (!lowest || ls[k3].index > lowest.index) lowest = ls[k3]; }
        if (hb) hb.moveAfter(lowest); if (cbg) cbg.moveAfter(lowest);
    };
    return U;
})();
