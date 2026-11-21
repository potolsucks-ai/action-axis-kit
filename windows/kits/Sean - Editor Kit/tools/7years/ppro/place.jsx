// Place AE comps (Dynamic Link) and SFX on Main_v2. Requires sv_edit.jsx (SV.*) loaded first.
// Comps: data/gfx_spec.json cues -> importAEComps into bin "_AE_COMPS" -> overwriteClip on V(track) at the cue start frame.
// SFX:   data/sfx_cues.json [{file, t, track, gain_db}] -> import into bin "_SFX" -> overwriteClip on A(track), clip gain set.
var PL = {};
PL.AEP = "F:\\Adobe PR X Claude\\7 years if brutal trading\\AE\\7 Years.aep";
PL.rd = function (p) { var f = new File(SV.ROOT + p); f.encoding = "UTF-8"; f.open("r"); var j = eval("(" + f.read() + ")"); f.close(); return j; };
PL.bin = function (name) {
    var r = app.project.rootItem;
    for (var i = 0; i < r.children.numItems; i++) if (r.children[i].name === name && r.children[i].type === 2) return r.children[i];
    return r.createBin(name);
};
PL.inBin = function (bin, name) {
    for (var i = 0; i < bin.children.numItems; i++) { var c = bin.children[i]; if (c.name === name || c.name.indexOf(name + "/") === 0) return c; }
    return null;
};
PL.ensureTracks = function (nv, na) {   // add tracks via QE when the sequence has fewer than needed
    var s = SV.seq(); app.enableQE(); var q = qe.project.getActiveSequence();
    var addV = Math.max(0, nv - s.videoTracks.numTracks), addA = Math.max(0, na - s.audioTracks.numTracks);
    if (addV || addA) q.addTracks(addV, s.videoTracks.numTracks, addA, 1, s.audioTracks.numTracks, 0, 0);
    return "tracks V" + s.videoTracks.numTracks + " A" + s.audioTracks.numTracks;
};
// import in batches (importAEComps of ~100 comps can outlast the bridge's 45 s): names i0..i1 of the spec that are not in the bin yet
PL.importSome = function (i0, i1) {
    var S = PL.rd("data/gfx_spec.json"), bin = PL.bin("_AE_COMPS"), need = [];
    for (var i = i0; i < Math.min(i1, S.cues.length); i++) if (!PL.inBin(bin, S.cues[i].name)) need.push(S.cues[i].name);
    var r = need.length ? app.project.importAEComps(PL.AEP, need, bin) : "none needed";
    return "importAEComps(" + need.length + ") -> " + r;
};
// remove V2/V3 + A2/A3 clips and every _AE_COMPS bin item that is not in the spec
PL.reset = function () {
    var s = SV.seq(), n = 0;
    for (var t = 1; t < 3; t++) { var T = s.videoTracks[t]; for (var i = T.clips.numItems - 1; i >= 0; i--) { T.clips[i].remove(false, false); n++; }
        var A2 = s.audioTracks[t]; for (var j = A2.clips.numItems - 1; j >= 0; j--) { A2.clips[j].remove(false, false); n++; } }
    var S = PL.rd("data/gfx_spec.json"), keep = {}; for (var k = 0; k < S.cues.length; k++) keep[S.cues[k].name] = 1;
    var b = PL.bin("_AE_COMPS"), old = PL.bin("_AE_COMPS_OLD"), mv = 0;
    for (var m = b.children.numItems - 1; m >= 0; m--) if (!keep[b.children[m].name.split("/")[0]]) { b.children[m].moveBin(old); mv++; }
    old.deleteBin();
    return "cleared " + n + " clips, removed " + mv + " stale bin items";
};
PL.importComps = function () {
    var S = PL.rd("data/gfx_spec.json"), bin = PL.bin("_AE_COMPS"), need = [], names = [];
    for (var i = 0; i < S.cues.length; i++) { names.push(S.cues[i].name); if (!PL.inBin(bin, S.cues[i].name)) need.push(S.cues[i].name); }
    var r = need.length ? app.project.importAEComps(PL.AEP, need, bin) : "none needed";
    var got = 0, miss = []; for (var j = 0; j < names.length; j++) { if (PL.inBin(bin, names[j])) got++; else miss.push(names[j]); }
    return "importAEComps(" + need.length + ") -> " + r + "; present " + got + "/" + names.length + (miss.length ? " MISSING: " + miss.join(",") : "");
};
// remove every clip on V2+ that came from bin _AE_COMPS (re-placement after a rebuild); user clips are left alone
PL.clearComps = function () {
    var s = SV.seq(), n = 0;
    for (var t = 1; t < s.videoTracks.numTracks; t++) {
        var T = s.videoTracks[t];
        for (var i = T.clips.numItems - 1; i >= 0; i--) { var c = T.clips[i]; try { if (c.projectItem && c.projectItem.getMediaPath && /^\d{2,3}[a-z]?_/.test(c.name)) { c.remove(false, false); n++; } } catch (e) {} }
    }
    return "removed " + n;
};
PL.placeComps = function (i0, i1) {
    var S = PL.rd("data/gfx_spec.json"), s = SV.seq(), bin = PL.bin("_AE_COMPS"), n = 0, errs = [];
    for (var i = i0; i < Math.min(i1, S.cues.length); i++) {
        var q = S.cues[i], it = PL.inBin(bin, q.name);
        if (!it) { errs.push("missing " + q.name); continue; }
        try {
            var fr = Math.round(q.start * 25);
            s.overwriteClip(it, String(fr * SV.TPF), q.track - 1, 2);
            {   // every clip ends at its cue length (pdur = full-screen scene trimmed after its last reveal; a rebuilt comp may be
                // shorter than the length Premiere's Dynamic Link cache still reports)
                var T = s.videoTracks[q.track - 1];
                for (var k = 0; k < T.clips.numItems; k++) if (Math.round(T.clips[k].start.seconds * 25) === fr) { var e = new Time(); e.ticks = String((fr + Math.round((q.pdur || q.dur) * 25)) * SV.TPF); T.clips[k].end = e; }
            }
            n++;
        } catch (e) { errs.push(q.name + ": " + e); }
    }
    return "placed " + n + " (" + i0 + "-" + (Math.min(i1, S.cues.length) - 1) + ")" + (errs.length ? " errs: " + errs.join("; ") : "");
};
// verify: each cue has exactly one clip on its track starting at its frame with its duration
PL.checkComps = function () {
    var S = PL.rd("data/gfx_spec.json"), s = SV.seq(), bad = [], ok = 0;
    for (var i = 0; i < S.cues.length; i++) {
        var q = S.cues[i], T = s.videoTracks[q.track - 1], hit = null;
        for (var k = 0; k < T.clips.numItems; k++) if (T.clips[k].name.split("/")[0] === q.name) hit = T.clips[k];
        if (!hit) { bad.push("missing " + q.name); continue; }
        var st = Math.round(hit.start.seconds * 25), du = Math.round((hit.end.seconds - hit.start.seconds) * 25);
        if (st !== Math.round(q.start * 25) || Math.abs(du - Math.round((q.pdur || q.dur) * 25)) > 1) bad.push(q.name + " st" + st + "/" + Math.round(q.start * 25) + " d" + du + "/" + Math.round((q.pdur || q.dur) * 25));
        else ok++;
    }
    return "comps ok " + ok + "/" + S.cues.length + (bad.length ? " BAD: " + bad.slice(0, 12).join(" ; ") : "");
};
PL.importSfx = function () {
    var S = PL.rd("data/sfx_cues.json"), bin = PL.bin("_SFX"), files = {}, need = [];
    for (var i = 0; i < S.length; i++) files[S[i].file] = 1;
    for (var f in files) { var nm = f.replace(/^.*[\\\/]/, ""); if (!PL.inBin(bin, nm)) need.push(f.replace(/\//g, "\\")); }
    if (need.length) app.project.importFiles(need, true, bin, false);
    return "imported " + need.length;
};
PL.clearSfx = function (tracks) {   // tracks: 0-based audio track indexes that only hold our SFX
    var s = SV.seq(), n = 0;
    for (var k = 0; k < tracks.length; k++) { var T = s.audioTracks[tracks[k]]; for (var i = T.clips.numItems - 1; i >= 0; i--) { T.clips[i].remove(false, false); n++; } }
    return "removed " + n;
};
PL.placeSfx = function (i0, i1) {
    var S = PL.rd("data/sfx_cues.json"), s = SV.seq(), bin = PL.bin("_SFX"), n = 0, errs = [];
    for (var i = i0; i < Math.min(i1, S.length); i++) {
        var q = S[i], it = PL.inBin(bin, q.file.replace(/^.*[\\\/]/, ""));
        if (!it) { errs.push("missing " + q.file); continue; }
        try {
            var T = s.audioTracks[q.track - 1], before = T.clips.numItems;
            s.overwriteClip(it, String(Math.round(q.t * 25) * SV.TPF), 0, q.track - 1);
            // the new clip = the one starting at q.t
            for (var k = 0; k < T.clips.numItems; k++) {
                var c = T.clips[k];
                if (Math.abs(c.start.seconds - Math.round(q.t * 25) / 25) < 0.021) {
                    if (q.dur) { var e = new Time(); e.seconds = c.start.seconds + q.dur; c.end = e; }
                    if (q.gain_db !== undefined) PL.setGain(c, q.gain_db);   // files are pre-leveled: normally left at 0 dB
                }
            }
            n++;
        } catch (e) { errs.push(i + ": " + e); }
    }
    return "placed " + n + (errs.length ? " errs: " + errs.slice(0, 5).join("; ") : "");
};
// Volume "Level": Premiere stores dB via a nonlinear value; this is the documented conversion used by the Premiere scripting community
PL.setGain = function (clip, db) {
    for (var i = 0; i < clip.components.numItems; i++) {
        var cp = clip.components[i];
        if (cp.displayName === "Volume") {
            for (var j = 0; j < cp.properties.numItems; j++) {
                var p = cp.properties[j];
                if (p.displayName === "Level") { var v = Math.pow(10, (db - 15) / 20); p.setValue(v, true); return v; }
            }
        }
    }
    return null;
};
PL.listTrack = function (kind, idx) {
    var s = SV.seq(), T = kind === "A" ? s.audioTracks[idx] : s.videoTracks[idx], o = [];
    for (var i = 0; i < T.clips.numItems; i++) { var c = T.clips[i]; o.push(c.name + " " + c.start.seconds.toFixed(2) + "-" + c.end.seconds.toFixed(2)); }
    return kind + (idx + 1) + " (" + o.length + "): " + o.join(" ; ");
};

PL.checkSfx = function () {
    var S = PL.rd("data/sfx_cues.json"), s = SV.seq(), ok = 0, bad = [];
    for (var i = 0; i < S.length; i++) {
        var q = S[i], T = s.audioTracks[q.track - 1], hit = false, fr = Math.round(q.t * 25);
        for (var k = 0; k < T.clips.numItems; k++) if (Math.round(T.clips[k].start.seconds * 25) === fr) hit = true;
        if (hit) ok++; else bad.push(i + "@" + q.t);
    }
    return "sfx ok " + ok + "/" + S.length + (bad.length ? " missing " + bad.join(",") : "");
};
