// place_sfx.jsx -- place SFX cues from data/sfx_plan.json on audio lanes A3.. (one lane per overlapping event). Set SFX_RANGE = [i0, i1]
// before evalFile. Only touches audio tracks 3+ (the SFX tracks); video / dialogue untouched.
(function () {
    var TK = 254016000000, s = app.project.activeSequence;
    var f = new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/sfx_plan.json"); f.open("r"); var P = eval(f.read()); f.close();
    var root = app.project.rootItem, bin = null;
    for (var i = 0; i < root.children.numItems; i++) if (root.children[i].name === "_SFX" && root.children[i].type === 2) bin = root.children[i];
    if (!bin) bin = root.createBin("_SFX");
    // lanes needed
    var need = 0; for (var q = 0; q < P.length; q++) need = Math.max(need, P[q].lane + 1);
    if (s.audioTracks.numTracks < 2 + need) { app.enableQE(); var qs = qe.project.getActiveSequence(); qs.addTracks(0, 0, 2 + need - s.audioTracks.numTracks, 1, s.audioTracks.numTracks); s = app.project.activeSequence; }
    if (s.audioTracks.numTracks < 2 + need) return "ERR not enough audio tracks: " + s.audioTracks.numTracks;
    // import the files not yet in the bin
    function find(path) { var nm = path.split("/").pop(); for (var k = 0; k < bin.children.numItems; k++) if (bin.children[k].name === nm) return bin.children[k]; return null; }
    var miss = [], seen = {};
    for (var a = SFX_RANGE[0]; a < Math.min(SFX_RANGE[1], P.length); a++) { var lp = P[a].local; if (!seen[lp] && !find(lp)) miss.push(new File(lp).fsName); seen[lp] = 1; }
    if (miss.length) app.project.importFiles(miss, true, bin, false);
    var placed = 0, errs = [], lvl0 = null;
    for (var b = SFX_RANGE[0]; b < Math.min(SFX_RANGE[1], P.length); b++) {
        var c = P[b], it = find(c.local); if (!it) { errs.push("noitem " + c.local); continue; }
        var tr = s.audioTracks[2 + c.lane];
        tr.overwriteClip(it, String(Math.round(c.start * TK)));
        var cl = null; for (var k2 = 0; k2 < tr.clips.numItems; k2++) { var x = tr.clips[k2]; if (Math.abs(x.start.seconds - c.start) < 0.021 && x.name === it.name) { cl = x; } }
        if (!cl) { errs.push("noclip " + b); continue; }
        if (c.src_in > 0) { var ti = new Time(); ti.seconds = c.src_in; cl.inPoint = ti; }
        var te = new Time(); te.seconds = cl.start.seconds + c.len; cl.end = te;
        // clip volume: Premiere stores Level as amplitude where 0 dB = 10^(-15/20)
        try { var cs = cl.components; for (var m = 0; m < cs.numItems; m++) if (cs[m].displayName === "Volume") { var pr = cs[m].properties; for (var n = 0; n < pr.numItems; n++) if (pr[n].displayName === "Level") { if (lvl0 === null) lvl0 = pr[n].getValue(); pr[n].setValue(Math.pow(10, (c.gain - 15) / 20), true); } } } catch (e) { errs.push("vol " + b + " " + e); }
        placed++;
    }
    return "placed " + placed + " (" + SFX_RANGE.join("-") + ") imported " + miss.length + " lanes " + need + " tracks " + s.audioTracks.numTracks + " defaultLevel " + lvl0 + (errs.length ? " ERR " + errs.slice(0, 5).join("; ") : "");
})();
