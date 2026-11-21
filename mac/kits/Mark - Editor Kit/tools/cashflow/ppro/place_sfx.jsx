// Place the minimal SFX (ppro/sfx_list.jsx, from py/sfx_cues.py) on A2/A3 of sequence Cashflow, clip gain from the cue.
// SFX.place(i0, i1); SFX.clear() removes only clips whose name is one of the SFX files. SX.more() switches SFX to the second layer (ppro/sfx_more.jsx).
$.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ppro/sfx_list.jsx"));
var SX = {};
SX.DIR = "F:\\Adobe PR X Claude\\If you dont know cash flow\\sfx\\";
SX.FILES = ["whoosh_soft_a.wav", "whoosh_soft_b.wav", "whoosh_soft_c.wav", "click_soft.wav", "pop_soft.wav", "pop_click.wav", "tick_counter.wav", "sweep_soft.wav", "page_a.wav", "page_b.wav", "page_c.wav", "cap_a.wav", "cap_b.wav", "marker_1.wav", "marker_2.wav", "marker_3.wav", "marker_4.wav"];
SX.brief = function () { var f = new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ppro/sfx_brief.jsx"); f.open("r"); var t = f.read(); f.close(); SX.cues = eval("(" + t.split("var SFX = ")[1].replace(/;\s*$/, "") + ")"); return "cues = sfx_brief (" + SX.cues.length + ")"; };   // client brief palette (py/sfx_brief.py)
SX.more = function () { var f = new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ppro/sfx_more.jsx"); f.open("r"); var t = f.read(); f.close(); SX.cues = eval("(" + t.split("var SFX = ")[1].replace(/;\s*$/, "") + ")"); return "cues = sfx_more (" + SX.cues.length + ")"; };   // second layer from py/sfx_more.py
SX.TPS = 254016000000;
SX.seq = function () { for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === "Cashflow") return app.project.sequences[i]; };
SX.bin = function () { var r = app.project.rootItem; for (var i = 0; i < r.children.numItems; i++) if (r.children[i].name === "_SFX" && r.children[i].type === 2) return r.children[i]; return r.createBin("_SFX"); };
SX.item = function (name) { var b = SX.bin(); for (var i = 0; i < b.children.numItems; i++) if (b.children[i].name === name) return b.children[i]; return null; };
SX.importAll = function () {
    var need = []; for (var i = 0; i < SX.FILES.length; i++) if (!SX.item(SX.FILES[i])) need.push(SX.DIR + SX.FILES[i]);
    if (need.length) app.project.importFiles(need, true, SX.bin(), false);
    var got = 0; for (var j = 0; j < SX.FILES.length; j++) if (SX.item(SX.FILES[j])) got++;
    return "sfx items " + got + "/" + SX.FILES.length;
};
SX.level = function (db) { return Math.pow(10, (db - 15) / 20); };   // Premiere Volume.Level: 0 dB = 0.17783
SX.ticks = function (s) { return String(Math.round(s * 25) * (SX.TPS / 25)); };   // on the 25 fps grid
SX.place = function (i0, i1) {
    var s = SX.seq(), n = 0, errs = [], L = SX.cues || SFX;
    for (var i = i0; i < Math.min(i1, L.length); i++) {
        var c = L[i], it = SX.item(c.file);
        if (!it) { errs.push("missing " + c.file); continue; }
        try {
            s.overwriteClip(it, SX.ticks(c.t), 0, c.trk);
            var T = s.audioTracks[c.trk], placed = null, t0 = Math.round(c.t * 25) / 25;
            for (var k = 0; k < T.clips.numItems; k++) if (Math.abs(T.clips[k].start.seconds - t0) < 0.03 && T.clips[k].name === c.file) placed = T.clips[k];
            if (!placed) { errs.push(i + " not found after placing"); continue; }
            for (var q = 0; q < placed.components.numItems; q++) {
                var cp = placed.components[q];
                if (cp.displayName === "Volume") for (var p = 0; p < cp.properties.numItems; p++) if (cp.properties[p].displayName === "Level") cp.properties[p].setValue(SX.level(c.gain), true);
            }
            n++;
        } catch (e) { errs.push(i + ": " + e); }
    }
    return "placed " + n + " (" + i0 + "-" + (Math.min(i1, L.length) - 1) + ")" + (errs.length ? " errs: " + errs.slice(0, 4).join("; ") : "");
};
SX.clear = function () {
    var s = SX.seq(), n = 0, names = {}; for (var i = 0; i < SX.FILES.length; i++) names[SX.FILES[i]] = 1;
    for (var t = 1; t < s.audioTracks.numTracks; t++) { var T = s.audioTracks[t]; for (var k = T.clips.numItems - 1; k >= 0; k--) if (names[T.clips[k].name]) { T.clips[k].remove(false, false); n++; } }
    return "removed " + n + " sfx clips";
};
SX.list = function () {
    var s = SX.seq(), o = [], names = {}; for (var i = 0; i < SX.FILES.length; i++) names[SX.FILES[i]] = 1;
    for (var t = 1; t < s.audioTracks.numTracks; t++) { var T = s.audioTracks[t], n = 0; for (var k = 0; k < T.clips.numItems; k++) if (names[T.clips[k].name]) n++; o.push("A" + (t + 1) + " sfx " + n + " / clips " + T.clips.numItems); }
    return o.join(" | ");
};
