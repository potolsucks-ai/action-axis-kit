// scr_hook_audio.jsx - Phase 10 note "use some sfx and a BGM for HOOK portion like amboras 1" + "do not use same BGM use
// similar instead". Lifts the old no-SFX rule for the hook only (Main 0-1321). Needs scr_lib + scr_notes4 (N4.db).
// Grammar copied from the Amboras 1 hook timeline (Amboras 1/PR/Amboras.prproj): Epidemic "UI Menu Open 04" blip on every
// card / pill entrance, "Close 14" on exits, "Whoosh Deep Short" on the orange wipes, "Cinematic Boom Soft" on big scene
// starts, "Impact Bass Echo" on the big beats, "Riser Metallic" into the hook's end. Files copied into Audio/SFX.
// Music: Amboras 1 used "My Moon and Your Sun" (Hampus Naeselius, 96 bpm, warm, bass-heavy). Not reused; the closest
// licensed track on the drive is "Fifty Fifty" by Ballpoint (Epidemic, 92 bpm, similar low end and dynamics), Audio/Music.
// Frames are the element entrance frames read from the hook comps (HK00_Hook_Master sits at Main 0 with in 0).
// Levels (clip gain from measured file peaks): blips ~-20 dBFS peak, whoosh / boom / impact ~-16, riser ~-18; music bed
// -30 dB (RMS ~-38 dBFS, ~17 dB under the voice), fading out over 1 s into the body (1297-1321), never a hard stop.
var HA = {};
HA.DIR = SC.ROOT + "Audio/";
HA.F = {
    open: ["SFX/ES_Sci Fi Games, UI Menu, Very Short, Open 04 - Epidemic Sound.mp3", -13, 0],
    close: ["SFX/ES_Sci Fi Games, UI Menu, Very Short, Close 14 - Epidemic Sound.mp3", -9, 0],
    whoosh: ["SFX/Whoosh Deep Short.wav", -15, -2],          // file peak at 6 f: peak lands mid-band
    boom: ["SFX/Cinematic Boom Soft.wav", -17.5, 0],
    impact: ["SFX/Impact Bass Echo.wav", -16, -16],          // onset 0.68 s into the file
    riser: ["SFX/ES_Riser Metallic - SFX Producer.mp3", -18, -41], // ends (peaks) 1.70 s in: lands on the 1295 wipe
    music: ["Music/ES_Fifty Fifty - Ballpoint.mp3", -30, 0]
};
HA.EV = {
    whoosh: [2, [25, 483, 646, 719, 953, 1295]],
    boom: [4, [25, 483, 726, 958]],
    impact: [5, [470, 1182]],
    riser: [6, [1295]],
    close: [3, [395]],
    open: [3, [33, 54, 75, 139, 150, 174, 197, 258, 317, 336, 352, 365, 425, 546, 567, 583, 600, 606, 612, 690, 710, 746, 757,
               769, 780, 895, 942, 1030, 1048, 1063, 1095, 1121, 1169, 1176, 1196, 1236, 1276]]
};
HA.bin = function () {
    var r = app.project.rootItem;
    for (var i = 0; i < r.children.numItems; i++) if (r.children[i].name == "Hook Audio") return r.children[i];
    return r.createBin("Hook Audio");
};
HA.item = function (k) { return SC.imp(HA.DIR + HA.F[k][0], HA.bin()); };
HA.put = function (s, ti, k, f, endF) {
    var it = HA.item(k), tr = s.audioTracks[ti], at = f + HA.F[k][2];
    tr.overwriteClip(it, SC.sec(at));
    var c = null; for (var i = 0; i < tr.clips.numItems; i++) if (SC.fr(tr.clips[i].start) == at) c = tr.clips[i];
    if (!c) throw new Error("no clip " + k + " @" + at);
    if (endF) c.end = SC.time(endF);
    c.name = (k == "music" ? "BGM " : "SFX " + k + " @") + f;
    SC.prop(SC.comp(c, "Volume"), "Level").setValue(N4.db(HA.F[k][1]), 1);
    return c;
};
HA.run = function () {
    var s = SC.seqByName("Main"), n = 0;
    for (var t = 1; t <= 6; t++) for (var q = 0; q < s.audioTracks[t].clips.numItems; q++) if (SC.fr(s.audioTracks[t].clips[q].start) < 1400) return "SKIP: A" + (t + 1) + " already has clips in the hook";
    // music first (A2), with the 1 s fade into the body
    var m = HA.put(s, 1, "music", 0, 1321), lv = SC.prop(SC.comp(m, "Volume"), "Level");
    lv.setTimeVarying(true);
    var key = function (f, d) { var t = new Time(); t.ticks = String(Number(m.inPoint.ticks) - Number(m.start.ticks) + Math.round(f * SC.TPF)); lv.addKey(t); lv.setValueAtKey(t, N4.db(d), 1); };
    key(0, -30); key(1297, -30); key(1321, -60);
    // SFX in time order per track; later clips overwrite only the silent tails of earlier ones
    var order = ["whoosh", "boom", "impact", "riser"];
    for (var i = 0; i < order.length; i++) { var e = HA.EV[order[i]]; for (var j = 0; j < e[1].length; j++) { HA.put(s, e[0], order[i], e[1][j]); n++; } }
    var pops = HA.EV.open[1].concat(HA.EV.close[1]).sort(function (a, b) { return a - b; });
    for (var p = 0; p < pops.length; p++) { HA.put(s, 3, pops[p] == 395 ? "close" : "open", pops[p]); n++; }
    return "BGM 0-1321 on A2 (-30 dB, fade 1297-1321) + " + n + " SFX on A3-A7";
};
