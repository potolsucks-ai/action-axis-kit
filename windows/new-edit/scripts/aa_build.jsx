// Action Axis - builds the A-roll in Premiere from _axis/plan.jsx (written by aa_plan.py).
// Every call evaluates both files at the TOP LEVEL first (globals do not survive inside a function), e.g.:
//   $.evalFile("F:/Proj/_axis/plan.jsx"); $.evalFile("<skill>/scripts/aa_build.jsx"); AA.setup();
// Steps: AA.setup() -> AA.place(0, 60) -> AA.place(60, 120) ... (until it says "all placed") -> AA.finish() -> AA.check()
// Each returns a one-line string. Long calls may report "bridge not running" but still finish: run AA.check() before retrying.
var AA = {};
AA.P = typeof AA_PLAN !== "undefined" ? AA_PLAN : null; // project/save/snapshot helpers work without a plan
AA.TPS = 254016000000;

AA.norm = function (p) { return String(p).replace(/\\/g, "/").toLowerCase(); };
AA.seq = function (name) {
    for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === name) return app.project.sequences[i];
    return null;
};
AA.buildSeq = function () { return AA.seq(AA.P.seq.nested ? AA.P.seq.inner : AA.P.seq.name); }; // the sequence that holds the cuts
AA.findBin = function (name) {
    var r = app.project.rootItem;
    for (var i = 0; i < r.children.numItems; i++) if (r.children[i].name === name && r.children[i].type === ProjectItemType.BIN) return r.children[i];
    return null;
};
AA.walk = function (item, out) {
    for (var i = 0; i < item.children.numItems; i++) {
        var c = item.children[i];
        if (c.type === ProjectItemType.BIN) AA.walk(c, out);
        else if (c.type === ProjectItemType.CLIP) { try { out[AA.norm(c.getMediaPath())] = c; } catch (e) {} }
    }
    return out;
};
AA.items = function () {
    var all = AA.walk(app.project.rootItem, {}), out = [];
    for (var i = 0; i < AA.P.media.length; i++) out.push(all[AA.norm(AA.P.media[i].path)] || null);
    return out;
};
AA.emptySeq = function (s) {
    for (var t = 0; t < s.videoTracks.numTracks; t++) for (var c = s.videoTracks[t].clips.numItems - 1; c >= 0; c--) s.videoTracks[t].clips[c].remove(false, false);
    for (var a = 0; a < s.audioTracks.numTracks; a++) for (var d = s.audioTracks[a].clips.numItems - 1; d >= 0; d--) s.audioTracks[a].clips[d].remove(false, false);
};
AA.settings = function (s) {
    var st = s.getSettings();
    st.videoFrameWidth = AA.P.seq.w;
    st.videoFrameHeight = AA.P.seq.h;
    var fr = new Time(); fr.ticks = AA.P.seq.tpf;
    st.videoFrameRate = fr;
    s.setSettings(st);
};
AA.ensureTracks = function (s, nv, na) {
    var addV = nv - s.videoTracks.numTracks, addA = na - s.audioTracks.numTracks;
    if (addV <= 0 && addA <= 0) return "";
    app.enableQE();
    app.project.openSequence(s.sequenceID);
    var q = qe.project.getActiveSequence();
    try { q.addTracks(Math.max(0, addV), s.videoTracks.numTracks, Math.max(0, addA), 1, s.audioTracks.numTracks, 0, 0); }
    catch (e) { return " addTracks failed: " + String(e); }
    return " tracks V" + s.videoTracks.numTracks + " A" + s.audioTracks.numTracks;
};

AA.setup = function () {
    var bin = AA.findBin(AA.P.bin) || app.project.rootItem.createBin(AA.P.bin);
    if (!bin || !bin.children) bin = AA.findBin(AA.P.bin);
    var have = AA.items(), todo = [];
    for (var i = 0; i < have.length; i++) if (!have[i]) todo.push(AA.P.media[i].path);
    if (todo.length) app.project.importFiles(todo, true, bin, false);
    var items = AA.items(), miss = [];
    for (var j = 0; j < items.length; j++) if (!items[j]) miss.push(AA.P.media[j].path);
    if (miss.length) return "import failed: " + miss.join(", ");
    var name = AA.P.seq.nested ? AA.P.seq.inner : AA.P.seq.name;
    var s = AA.seq(name), msg = "";
    if (!s) {
        s = app.project.createNewSequenceFromClips(name, [items[0]], bin);
        if (!s) return "could not create sequence " + name;
        AA.emptySeq(s);
        AA.settings(s);
        msg = "made " + name;
    } else msg = name + " exists (not touched - delete it or rename to rebuild)";
    msg += AA.ensureTracks(s, AA.P.tracks.video, AA.P.tracks.audio);
    return "setup ok: " + AA.P.media.length + " media, " + msg + " | " + s.videoTracks.numTracks + "V " + s.audioTracks.numTracks + "A | " + AA.P.items.length + " items to place";
};

AA.place = function (i0, i1) {
    var s = AA.buildSeq(), items = AA.items(), n = 0, errs = [];
    if (!s) return "no sequence - run AA.setup()";
    var end = Math.min(i1, AA.P.items.length);
    for (var k = i0; k < end; k++) {
        var it = AA.P.items[k], pi = items[it.m];
        try {
            var tin = new Time(); tin.ticks = it["in"];
            var tout = new Time(); tout.ticks = String(Number(it["in"]) + Number(it.dur));
            pi.setInPoint(tin.ticks, 4);
            pi.setOutPoint(tout.ticks, 4);
            s.overwriteClip(pi, it.at, Math.max(0, it.v), Math.max(0, it.a));
            n++;
        } catch (e) { errs.push(k + ":" + String(e)); }
    }
    for (var j = 0; j < items.length; j++) { try { items[j].clearInPoint(4); items[j].clearOutPoint(4); } catch (e2) {} }
    return "placed " + n + " (" + i0 + "-" + (end - 1) + ")" + (end >= AA.P.items.length ? " - all placed" : " - next AA.place(" + end + ", " + (end + (i1 - i0)) + ")") +
        (errs.length ? " ERRORS " + errs.slice(0, 5).join(" ; ") : "");
};

AA.isRole = function (clip, role) {
    var p = AA.norm(clip.projectItem ? clip.projectItem.getMediaPath() : "");
    for (var i = 0; i < AA.P.media.length; i++) if (AA.P.media[i].role === role && AA.norm(AA.P.media[i].path) === p) return true;
    return false;
};

AA.scale = function (clip, w, h) {
    if (!w || !h || (w === AA.P.seq.w && h === AA.P.seq.h)) return false;
    var pct = 100 * Math.min(AA.P.seq.w / w, AA.P.seq.h / h);
    for (var c = 0; c < clip.components.numItems; c++) {
        var comp = clip.components[c];
        if (comp.matchName === "AE.ADBE Motion" || comp.displayName === "Motion") {
            for (var p = 0; p < comp.properties.numItems; p++) {
                var prop = comp.properties[p];
                if (prop.displayName === "Scale") { prop.setValue(pct, true); return true; }
            }
        }
    }
    return false;
};

AA.readScale = function (clip) {
    for (var c = 0; c < clip.components.numItems; c++) {
        var comp = clip.components[c];
        if (comp.matchName === "AE.ADBE Motion" || comp.displayName === "Motion")
            for (var p = 0; p < comp.properties.numItems; p++) if (comp.properties[p].displayName === "Scale") return comp.properties[p].getValue();
    }
    return null;
};

AA.finish = function () {
    var s = AA.buildSeq(), out = [];
    if (!s) return "no sequence";
    var dims = {};
    for (var i = 0; i < AA.P.media.length; i++) dims[AA.norm(AA.P.media[i].path)] = AA.P.media[i];
    var scaled = 0, dis = 0, sv = AA.P.tracks.scratch_video || [], rmv = 0;
    for (var v = 0; v < sv.length; v++) { // picture of a voice file that has video: not part of the edit -> kept but OFF (never deleted)
        var st = s.videoTracks[sv[v]];
        for (var q = st.clips.numItems - 1; q >= 0; q--) { st.clips[q].disabled = true; rmv++; }
    }
    if (rmv) out.push("disabled " + rmv + " voice-file picture clips (kept)");
    for (var t = 0; t < s.videoTracks.numTracks; t++) {
        var tr = s.videoTracks[t];
        for (var c = 0; c < tr.clips.numItems; c++) {
            var cl = tr.clips[c], md = dims[AA.norm(cl.projectItem.getMediaPath())];
            if (md && AA.scale(cl, md.w, md.h)) scaled++;
            if (t === 2 && AA.isRole(cl, "cam2")) { cl.disabled = true; dis++; } // V3 = un-switched cam 2 backup; V2 switches stay ON
        }
    }
    var cam2a = AA.P.tracks.cam2_audio, scr = AA.P.tracks.scratch_audio || [], rm = 0;
    for (var a = 0; a < cam2a.length; a++) {
        var at = s.audioTracks[cam2a[a]];
        for (var d = 0; d < at.clips.numItems; d++) { at.clips[d].disabled = true; dis++; }
    }
    // KEEP ALL AUDIO (owner rule 2026-11-30): never delete audio. The V2 switch clips' linked audio stays on its own track, MUTED.
    for (var r = 0; r < scr.length; r++) { var sa = s.audioTracks[scr[r]]; sa.setMute(1); rm += sa.clips.numItems; }
    out.push("scaled " + scaled + " to frame, disabled " + dis + " V3/cam2-audio clips, V2 switches " + (AA.P.count.cam2sw || 0) + " ON, " + rm + " switch-audio clips kept MUTED");
    if (AA.P.tracks.voice_audio.length) {
        for (var m = 0; m < AA.P.tracks.cam1_audio.length; m++) s.audioTracks[AA.P.tracks.cam1_audio[m]].setMute(1);
        out.push("camera audio muted (voice file is live)");
    }
    if (AA.P.seq.nested && !AA.seq(AA.P.seq.name)) {
        var bin = AA.findBin(AA.P.bin);
        var main = app.project.createNewSequenceFromClips(AA.P.seq.name, [s.projectItem], bin);
        if (main) { AA.settings(main); out.push("made " + AA.P.seq.name + " with " + AA.P.seq.inner + " nested on V1 (swap footage inside " + AA.P.seq.inner + ")"); }
        else out.push("NEST FAILED - make " + AA.P.seq.name + " by dragging " + AA.P.seq.inner + " into a new sequence");
    }
    app.project.openSequence((AA.seq(AA.P.seq.name) || s).sequenceID);
    return out.join(" | ");
};

AA.check = function () {
    var s = AA.buildSeq(), bad = [], tpf = Number(AA.P.seq.tpf);
    if (!s) return "no sequence";
    function fr(t) { return Math.round(Number(t.ticks) / tpf); }
    var want = [], k;
    for (k = 0; k < AA.P.items.length; k++) if (AA.P.items[k].role === "cam1") want.push(AA.P.items[k]);
    var V = s.videoTracks[0];
    if (V.clips.numItems !== want.length) bad.push("V1 has " + V.clips.numItems + " clips, plan " + want.length);
    for (k = 0; k < Math.min(want.length, V.clips.numItems); k++) {
        var c = V.clips[k], st = Math.round(Number(want[k].at) / tpf), du = Math.round(Number(want[k].dur) / tpf);
        if (fr(c.start) !== st || fr(c.end) - fr(c.start) !== du) bad.push("#" + k + " at " + fr(c.start) + "/" + st + " len " + (fr(c.end) - fr(c.start)) + "/" + du);
    }
    for (k = 1; k < V.clips.numItems; k++) if (fr(V.clips[k].start) !== fr(V.clips[k - 1].end)) { bad.push("gap/overlap at frame " + fr(V.clips[k].start)); break; }
    // V1 must be the camera, at the scale that fits the frame (voice files with video and rotated phone footage both broke this)
    for (k = 0; k < V.clips.numItems; k++) {
        if (!AA.isRole(V.clips[k], "cam1")) { bad.push("V1 #" + k + " is not the camera: " + V.clips[k].name); break; }
        var md = null, mp = AA.norm(V.clips[k].projectItem.getMediaPath());
        for (var mi = 0; mi < AA.P.media.length; mi++) if (AA.norm(AA.P.media[mi].path) === mp) md = AA.P.media[mi];
        if (md && md.w && md.h) {
            var pct = 100 * Math.min(AA.P.seq.w / md.w, AA.P.seq.h / md.h), now = AA.readScale(V.clips[k]);
            if (now !== null && (md.w !== AA.P.seq.w || md.h !== AA.P.seq.h) && Math.abs(now - pct) > 0.5) { bad.push("V1 #" + k + " scale " + now + " should be " + pct.toFixed(2)); break; }
            if (k === 0 && (md.w * pct / 100 < AA.P.seq.w - 2 || md.h * pct / 100 < AA.P.seq.h - 2)) bad.push("note: " + md.w + "x" + md.h + " at " + pct.toFixed(1) + " % does not fill the " + AA.P.seq.w + "x" + AA.P.seq.h + " frame (black bars)");
        }
    }
    if (AA.P.count.cam2) {
        var V3 = s.videoTracks.numTracks > 2 ? s.videoTracks[2] : null;
        if (!V3 || V3.clips.numItems !== AA.P.count.cam2) bad.push("V3 cam2 " + (V3 ? V3.clips.numItems : 0) + "/" + AA.P.count.cam2);
        var V2 = s.videoTracks[1];
        if (V2.clips.numItems !== (AA.P.count.cam2sw || 0)) bad.push("V2 switches " + V2.clips.numItems + "/" + AA.P.count.cam2sw);
        for (k = 0; k < V2.clips.numItems; k++) if (V2.clips[k].disabled) { bad.push("V2 switch disabled @" + fr(V2.clips[k].start)); break; }
        for (k = 0; k < (V3 ? V3.clips.numItems : 0); k++) if (!V3.clips[k].disabled) { bad.push("V3 clip ENABLED @" + fr(V3.clips[k].start)); break; }
    }
    var nested = AA.P.seq.nested ? (AA.seq(AA.P.seq.name) ? " | " + AA.P.seq.name + " ok" : " | " + AA.P.seq.name + " MISSING") : "";
    return "check: " + bad.length + " issues" + (bad.length ? " - " + bad.slice(0, 8).join(" ; ") : "") + " | length " + (Number(s.end) / AA.TPS).toFixed(2) + " s" + nested;
};

// ---- no-dialog project handling (a modal "save changes?" / "project modified" box stops full automation) ----
// app.project.save() HANGS Premiere when called from a script (Richard, 2026-11-04, twice) - it is never used here.
// Every save is a saveAs to the next _V file: Premiere writes it itself, keeps working in it, and nothing is overwritten.
// AA.save()            = AA.saveAs(AA.nextV())  - call after every step that changes the timeline
// AA.saveAs(path)      explicit next version (refuses an existing file)
// AA.open(path)        opens another project with every warning/locate/conversion dialog suppressed
// AA.importComps(aep, [names], bin)  Dynamic Link import - AE must be SAVED and CLOSED first
AA.nextV = function () {
    var p = String(app.project.path).replace(/\\/g, "/"), m = p.match(/^(.*?)(_V(\d+))?\.prproj$/i), n = m && m[3] ? Number(m[3]) + 1 : 1;
    var base = m ? m[1] : p.replace(/\.prproj$/i, "");
    while (new File(base + "_V" + n + ".prproj").exists) n++;
    return base + "_V" + n + ".prproj";
};
AA.saveAs = function (path) {
    path = String(path).replace(/\\/g, "/");
    if (new File(path).exists) return "REFUSED: " + path + " exists - pick the next _V number (never overwrite)";
    app.project.saveAs(path);
    return "now working in " + app.project.path;
};
AA.save = function () { return AA.saveAs(AA.nextV()); };
AA.newProject = function (path, bins) { // creates and opens a new project with the standard bins
    path = String(path).replace(/\\/g, "/");
    if (new File(path).exists) return "REFUSED: " + path + " exists - open it with AA.open or pick the next _V";
    if (!app.newProject(path)) return "newProject FAILED " + path;
    var b = bins || ["_AXIS footage", "_AE_GFX", "_SFX", "_MUSIC", "_TRASH"];
    for (var i = 0; i < b.length; i++) if (!AA.findBin(b[i])) app.project.rootItem.createBin(b[i]);
    return "created " + app.project.path + " with bins " + b.join(", ") + " (saved on the next AA.save)";
};
AA.quit = function () { var r = AA.save(); app.quit(); return r + ", quitting Premiere"; }; // then: aa_apps.py wait-exit premiere
AA.open = function (path) {
    path = String(path).replace(/\\/g, "/");
    if (app.project && app.project.path && AA.norm(app.project.path) === AA.norm(path)) return "already open";
    var ok = app.openDocument(path, true, true, true, true); // suppressConversion, bypassLocateFile, bypassWarning, doNotAddToMRU
    return (ok ? "opened " : "OPEN FAILED ") + path;
};
AA.importComps = function (aep, names, binName) {
    var bin = AA.findBin(binName) || app.project.rootItem.createBin(binName);
    if (!bin || !bin.children) bin = AA.findBin(binName);
    var ok = app.project.importAEComps(String(aep).replace(/\\/g, "/"), names, bin);
    return (ok ? "imported " : "IMPORT FAILED ") + names.length + " comps into " + binName;
};

// After Effects via BridgeTalk from Premiere (AfterFX -r did NOT execute scripts on Richard; BridgeTalk did).
// AA.ae('$.evalFile("<S>/aa_ae.jsx"); AX.run(function(){ ... return "done"; })', 120) -> AE's answer, or "TIMEOUT".
AA.ae = function (body, secs) {
    if (!BridgeTalk.isRunning("aftereffects")) { BridgeTalk.launch("aftereffects"); var w = 0; while (!BridgeTalk.isRunning("aftereffects") && w++ < 120) $.sleep(1000); }
    var bt = new BridgeTalk(), res = null;
    bt.target = "aftereffects"; bt.body = body;
    bt.onResult = function (r) { res = String(r.body); };
    bt.onError = function (r) { res = "AE ERROR " + r.body; };
    bt.send(secs || 60);
    var t = 0;
    while (res === null && t++ < (secs || 60) * 10) { BridgeTalk.pump(); $.sleep(100); }
    return res === null ? "STUCK: After Effects gave no answer in " + (secs || 60) + " s - run aa_apps.py dialogs (screenshots) and TELL THE EDITOR NOW" : res;
};

// 1-frame gaps from source/sequence rate rounding (60 fps camera in a 25 / 29.97 sequence): extend the earlier clip to butt.
AA.fixGaps = function (trackIdx) {
    var s = (AA.P ? AA.buildSeq() : null) || app.project.activeSequence, n = 0;
    var tpf = Number(s.getSettings().videoFrameRate.ticks);
    function fix(tr) {
        for (var c = 0; c < tr.clips.numItems - 1; c++) {
            var a = tr.clips[c], b = tr.clips[c + 1], gap = Number(b.start.ticks) - Number(a.end.ticks);
            if (gap > tpf / 2 && gap < tpf * 1.5) {
                var e = new Time(); e.ticks = String(b.start.ticks); a.end = e;
                var o = new Time(); o.ticks = String(Number(a.outPoint.ticks) + gap); a.outPoint = o;
                n++;
            }
        }
    }
    var idx = trackIdx || [0];
    for (var k = 0; k < idx.length; k++) { fix(s.videoTracks[idx[k]]); if (s.audioTracks[idx[k]]) fix(s.audioTracks[idx[k]]); }
    return "fixGaps: " + n + " one-frame gaps closed";
};
AA.offline = function () {
    var all = [], n = 0;
    (function walk(it) {
        for (var i = 0; i < it.children.numItems; i++) {
            var c = it.children[i];
            if (c.type === ProjectItemType.BIN) walk(c);
            else { try { if (c.isOffline()) { all.push(c.name); n++; } } catch (e) {} }
        }
    })(app.project.rootItem);
    return "offline " + n + (n ? ": " + all.slice(0, 30).join(", ") : "");
};

// ---- timeline snapshot: every clip of a sequence to a TSV, so aa_diff.py can see what the EDITOR changed between passes ----
// AA.snapshot("PROJ/_axis/snapshots/Main_<stamp>.tsv", "Main")  columns: kind track start end in out disabled name media (ticks)
AA.snapshot = function (path, name) {
    var s = AA.seq(name) || app.project.activeSequence, rows = [];
    function clean(x) { return String(x).replace(/[\t\r\n]/g, " "); }
    function dump(kind, tracks) {
        for (var t = 0; t < tracks.numTracks; t++) for (var c = 0; c < tracks[t].clips.numItems; c++) {
            var cl = tracks[t].clips[c], mp = "";
            try { mp = cl.projectItem ? cl.projectItem.getMediaPath() : ""; } catch (e) {}
            rows.push([kind, t + 1, cl.start.ticks, cl.end.ticks, cl.inPoint.ticks, cl.outPoint.ticks, cl.disabled ? 1 : 0, clean(cl.name), clean(mp)].join("\t"));
        }
    }
    dump("V", s.videoTracks); dump("A", s.audioTracks);
    var f = new File(String(path).replace(/\\/g, "/"));
    f.parent.create();
    f.encoding = "UTF-8"; f.open("w");
    var mutes = [];   // track mute state, so aa_multicam.py --qc can check "never-live audio muted (kept)"
    for (var mt = 0; mt < s.audioTracks.numTracks; mt++) { var mu = 0; try { mu = s.audioTracks[mt].isMuted() ? 1 : 0; } catch (em) {} mutes.push("#mute\tA\t" + (mt + 1) + "\t" + mu); }
    f.write("#seq\t" + clean(s.name) + "\t" + s.getSettings().videoFrameRate.ticks + "\n" + mutes.join("\n") + "\n" + rows.join("\n") + "\n");
    f.close();
    return "snapshot " + rows.length + " clips -> " + f.fsName;
};

// ---- 2-frame audio crossfades at every butt cut on the live audio tracks (no clicks at jump cuts) ----
// AA.crossfades(2) uses AA_PLAN's live tracks (voice if present, else cam 1); AA.crossfades(2, [0]) for given 0-based tracks.
AA.crossfades = function (frames, tracks) {
    var nm = AA.P ? (AA.P.seq.nested ? AA.P.seq.inner : AA.P.seq.name) : "";
    var s = AA.seq(nm) || app.project.activeSequence;
    tracks = tracks || (AA.P ? (AA.P.tracks.voice_audio.length ? AA.P.tracks.voice_audio : AA.P.tracks.cam1_audio) : [0]);
    app.enableQE();
    app.project.openSequence(s.sequenceID);
    var q = qe.project.getActiveSequence(), tr = qe.project.getAudioTransitionByName("Constant Power"), n = 0, fail = 0;
    var tpf = Number(s.getSettings().videoFrameRate.ticks), fps = Math.round(AA.TPS / tpf);
    var dur = "00:00:00:" + (frames < 10 ? "0" : "") + frames;
    for (var k = 0; k < tracks.length; k++) {
        var at = q.getAudioTrackAt(tracks[k]), dom = s.audioTracks[tracks[k]];
        for (var c = 0; c < dom.clips.numItems - 1; c++) {
            if (Math.abs(Number(dom.clips[c].end.ticks) - Number(dom.clips[c + 1].start.ticks)) > tpf / 2) continue; // only butt cuts
            // verified on Richard: addTransition on the clip AFTER the join, at its START, centres a fade on the cut
            var qi = null, want = Number(dom.clips[c + 1].start.ticks);
            for (var j = 0; j < at.numItems; j++) {
                var it = at.getItemAt(j);
                if (it.type !== "Empty" && Math.abs(Number(it.start.ticks) - want) < tpf / 2) { qi = it; break; }
            }
            if (!qi) { fail++; continue; }
            try { qi.addTransition(tr, true, dur, "00:00:00:00", 0.5, false, true); n++; } catch (e) { fail++; }
        }
    }
    return "crossfades " + frames + "f: " + n + " added" + (fail ? ", " + fail + " FAILED (check one by hand: Constant Power, centre on cut)" : "") + " @" + fps + " fps";
};

// ---- graphics, SFX and the other cam follow an A-roll change (aa_follow.py writes _axis/follow.jsx: var AA_FOLLOW) ----
// $.evalFile(".../_axis/follow.jsx"); $.evalFile(".../aa_build.jsx"); AA.follow(0, 60) ... until "all moved"
AA.follow = function (i0, i1) {
    var F = AA_FOLLOW, s = AA.seq(F.seq) || app.project.activeSequence, tpf = Number(F.tpf), n = 0, bad = [], end = Math.min(i1, F.moves.length);
    for (var k = i0; k < end; k++) {
        var m = F.moves[k], tr = (m.kind === "V" ? s.videoTracks : s.audioTracks)[m.track - 1], hit = null;
        for (var c = 0; c < tr.clips.numItems; c++) if (Math.abs(Number(tr.clips[c].start.ticks) - Number(m.start)) < tpf / 2 && tr.clips[c].name === m.name) { hit = tr.clips[c]; break; }
        if (!hit) { bad.push(m.kind + m.track + " " + m.name + " not found"); continue; }
        var d = new Time(); d.ticks = String(m.delta);
        hit.move(d);
        if (Math.abs(Number(hit.start.ticks) - (Number(m.start) + Number(m.delta))) >= tpf / 2) bad.push(m.kind + m.track + " " + m.name + " landed at " + hit.start.seconds.toFixed(3));
        else n++;
    }
    return "moved " + n + " (" + i0 + "-" + (end - 1) + ")" + (end >= F.moves.length ? " - all moved" : " - next AA.follow(" + end + ", " + (end + (i1 - i0)) + ")") + (bad.length ? " PROBLEMS: " + bad.slice(0, 8).join(" ; ") : "");
};

// ---- Dynamic Link safety: offline DL items go to _TRASH renamed *_OFFLINE so they can be re-imported fresh ----
AA.trashOffline = function () {
    var trash = AA.findBin("_TRASH") || app.project.rootItem.createBin("_TRASH"), moved = [];
    if (!trash || !trash.children) trash = AA.findBin("_TRASH");
    (function walk(it) {
        for (var i = it.children.numItems - 1; i >= 0; i--) {
            var c = it.children[i];
            if (c.type === ProjectItemType.BIN) { if (c.name !== "_TRASH") walk(c); }
            else { try { if (c.isOffline()) { moved.push(c.name); c.name = c.name + "_OFFLINE"; c.moveBin(trash); } } catch (e) {} }
        }
    })(app.project.rootItem);
    return "moved " + moved.length + " offline items to _TRASH" + (moved.length ? ": " + moved.slice(0, 30).join(", ") + " - re-import those comps and re-place them" : "");
};

// ---- no graphic may start or end a few frames off a cut (editor's example: a cut, then the animation 4 frames later = a bad double cut) ----
// AA.snapCuts({frames: 10, apply: true, seq: "Main"}) - every enabled clip above V1 is compared with the cuts of the enabled clips BELOW it.
// Start just after a cut: uses head handles if it has them, else slides the whole clip (entrance stays intact). Start just before a cut: slides.
// End near a cut: trims or extends to the cut. With apply:false it only reports. Run after every placement and after AA.follow.
AA.snapCuts = function (o) {
    o = o || {};
    var s = AA.seq(o.seq || (AA.P ? AA.P.seq.name : "")) || app.project.activeSequence, tpf = Number(s.getSettings().videoFrameRate.ticks);
    var maxT = (o.frames || 15) * tpf, apply = o.apply !== false, done = [], left = [], V = s.videoTracks;
    function T(x) { var t = new Time(); t.ticks = String(x); return t; }
    function S(c) { return Number(c.start.ticks); }
    function E(c) { return Number(c.end.ticks); }
    function F(x) { return Math.round(x / tpf); }
    for (var t = 1; t < V.numTracks; t++) {
        var cuts = [];
        for (var b = 0; b < t; b++) for (var u = 0; u < V[b].clips.numItems; u++) if (!V[b].clips[u].disabled) { cuts.push(S(V[b].clips[u])); cuts.push(E(V[b].clips[u])); }
        var near = function (x) { // the cut to snap x to, or null when x is already on a cut or nothing is close
            var best = null;
            for (var i = 0; i < cuts.length; i++) {
                var d = Math.abs(cuts[i] - x);
                if (d < tpf / 2) return null;
                if (d <= maxT && (best === null || d < Math.abs(best - x))) best = cuts[i];
            }
            return best;
        };
        var tr = V[t];
        for (var c = 0; c < tr.clips.numItems; c++) {
            var cl = tr.clips[c];
            if (cl.disabled) continue;
            var label = "V" + (t + 1) + " " + cl.name, prev = c > 0 ? tr.clips[c - 1] : null, next = c + 1 < tr.clips.numItems ? tr.clips[c + 1] : null;
            var cut = near(S(cl));
            if (cut !== null) {
                var d = cut - S(cl);
                if (!apply) done.push(label + " start " + (d > 0 ? "+" : "") + F(d) + "f");
                else {
                    if (prev && E(prev) > cut && S(prev) < cut) { prev.outPoint = T(Number(prev.outPoint.ticks) - (E(prev) - cut)); prev.end = T(cut); }
                    if (d < 0 && Number(cl.inPoint.ticks) >= -d) { var keepIn = Number(cl.inPoint.ticks) + d; cl.start = T(cut); cl.inPoint = T(keepIn); }
                    else {
                        if (d > 0 && next && E(cl) + d > S(next)) { var over = E(cl) + d - S(next); cl.outPoint = T(Number(cl.outPoint.ticks) - over); cl.end = T(E(cl) - over); }
                        cl.move(T(d));
                    }
                    if (Math.abs(S(cl) - cut) < tpf / 2) done.push(label + " start " + (d > 0 ? "+" : "") + F(d) + "f"); else left.push(label + " start did not land on the cut");
                }
            }
            var ce = near(E(cl));
            if (ce !== null) {
                var e = ce - E(cl), room = true;
                if (e > 0) { try { room = Number(cl.projectItem.getOutPoint(1).ticks) - Number(cl.outPoint.ticks) >= e; } catch (x) { room = false; } if (next && S(next) < ce) room = false; }
                if (!room) left.push(label + " end is " + F(e) + "f before a cut and cannot extend (make the comp longer)");
                else if (!apply) done.push(label + " end " + (e > 0 ? "+" : "") + F(e) + "f");
                else { cl.outPoint = T(Number(cl.outPoint.ticks) + e); cl.end = T(ce); done.push(label + " end " + (e > 0 ? "+" : "") + F(e) + "f"); }
            }
        }
    }
    return (apply ? "snapped " : "off the cut: ") + done.length + (done.length ? " (" + done.slice(0, 30).join(", ") + ")" : "") + (left.length ? " | NEEDS A LOOK: " + left.slice(0, 15).join("; ") : "");
};

// ---- hard graphics checks on the timeline: opens on the host, no host flash, every edge on a cut. first = lowest graphics track (0-based, default V4) ----
AA.gfxCheck = function (o) {
    o = o || {};
    var s = AA.seq(o.seq || (AA.P ? AA.P.seq.name : "")) || app.project.activeSequence, tpf = Number(s.getSettings().videoFrameRate.ticks), bad = [], clips = [], first = o.first === undefined ? 3 : o.first;
    for (var t = first; t < s.videoTracks.numTracks; t++) for (var c = 0; c < s.videoTracks[t].clips.numItems; c++) { var x = s.videoTracks[t].clips[c]; if (!x.disabled) clips.push({ a: Number(x.start.ticks), b: Number(x.end.ticks), n: "V" + (t + 1) + " " + x.name }); }
    clips.sort(function (p, q) { return p.a - q.a; });
    if (clips.length && clips[0].a < tpf / 2) bad.push("OPENS ON A GRAPHIC: " + clips[0].n + " (frame 1 must be the host)");
    var reach = clips.length ? clips[0].b : 0;
    for (var i = 1; i < clips.length; i++) {
        var gap = (clips[i].a - reach) / tpf;
        if (gap >= 0.5 && gap < 10) bad.push("HOST FLASH " + Math.round(gap) + "f before " + clips[i].n + " @" + (clips[i].a / AA.TPS).toFixed(2) + " s");
        reach = Math.max(reach, clips[i].b);
    }
    // rule 1 (editor, 2026-11-22): a graphic may start anywhere, but one that starts or ends CLOSE to a cut below it must sit
    // EXACTLY on that cut - starting a few frames after (or before) the cut reads as a cut error. Hard issue, not a note.
    // o.near = how close counts as "close" (default 15 frames); anything further from a cut is a free placement and fine.
    var nearF = o.near || 15, every = [];
    // every enabled clip above V1 (graphics, adjustment layers, B-roll, cam-2 switches), not only the graphics tracks
    for (var t2 = 1; t2 < s.videoTracks.numTracks; t2++) for (var c3 = 0; c3 < s.videoTracks[t2].clips.numItems; c3++) {
        var x2 = s.videoTracks[t2].clips[c3]; if (!x2.disabled) every.push({ a: Number(x2.start.ticks), b: Number(x2.end.ticks), n: "V" + (t2 + 1) + " " + x2.name });
    }
    for (var g = 0; g < every.length; g++) {
        var tk = Number(every[g].n.split(" ")[0].substr(1)) - 1;
        var edges = [["starts", every[g].a], ["ends", every[g].b]];
        for (var e = 0; e < 2; e++) {
            var at = edges[e][1], best = null;
            for (var b = 0; b < tk; b++) for (var u = 0; u < s.videoTracks[b].clips.numItems; u++) {
                var y = s.videoTracks[b].clips[u];
                if (y.disabled) continue;
                var c2 = [Number(y.start.ticks), Number(y.end.ticks)];
                for (var z = 0; z < 2; z++) if (best === null || Math.abs(c2[z] - at) < Math.abs(best - at)) best = c2[z];
            }
            if (best === null) continue;
            var df = (at - best) / tpf;
            if (Math.abs(df) >= 0.5 && Math.abs(df) <= nearF) bad.push("NEAR-MISS CUT: " + every[g].n + " " + edges[e][0] + " " + Math.round(Math.abs(df)) + "f " + (df > 0 ? "after" : "before") + " the cut @" + (best / AA.TPS).toFixed(2) + " s - put it exactly on the cut (AA.snapCuts({frames: " + nearF + "}))");
        }
    }
    var off = AA.snapCuts({ apply: false, frames: o.frames, seq: s.name });
    return "gfx check " + s.name + ": " + bad.length + " issues" + (bad.length ? "\n" + bad.slice(0, 40).join("\n") : "") + "\n" + off;
};

// ---- voice levelling: aa_level.py writes _axis/level.jsx (var AA_LEVEL = {seq, tracks, gains: {media: dB}}). Sets each clip's Volume > Level. ----
AA.level = function () {
    var L = AA_LEVEL, s = AA.seq(L.seq) || app.project.activeSequence, n = 0, bad = [];
    for (var t = 0; t < L.tracks.length; t++) {
        var tr = s.audioTracks[L.tracks[t]];
        for (var c = 0; c < tr.clips.numItems; c++) {
            var cl = tr.clips[c], mp = "";
            try { mp = String(cl.projectItem.getMediaPath()).toLowerCase(); } catch (e) {}
            if (L.gains[mp] === undefined || cl.disabled) continue;
            var want = Math.pow(10, (L.gains[mp] - 15) / 20), lv = null; // Premiere stores Level as linear with 0 dB = 10^(-15/20)
            for (var k = 0; k < cl.components.numItems && !lv; k++) if (cl.components[k].displayName === "Volume") for (var p = 0; p < cl.components[k].properties.numItems; p++) if (cl.components[k].properties[p].displayName === "Level") lv = cl.components[k].properties[p];
            if (!lv) { bad.push(cl.name + " has no Volume > Level"); continue; }
            lv.setValue(want, true);
            if (Math.abs(lv.getValue() - want) > 0.002) bad.push(cl.name + " read back " + lv.getValue()); else n++;
        }
    }
    return "levelled " + n + " clips" + (bad.length ? " | PROBLEMS: " + bad.slice(0, 8).join("; ") : "");
};

// Timeline QC for Phase 5 (any sequence, default the main one): flash frames, gaps, offline media, stray disabled clips.
AA.qc = function (name) {
    var s = AA.seq(name || AA.P.seq.name) || app.project.activeSequence, bad = [], tpf = Number(s.getSettings().videoFrameRate.ticks);
    function fr(t) { return Math.round(Number(t.ticks) / tpf); }
    function tcs(f) { var fps = AA.TPS / tpf, sec = f / fps; return Math.floor(sec / 60) + ":" + ("0" + (sec % 60).toFixed(2)).slice(-5); }
    for (var t = 0; t < s.videoTracks.numTracks; t++) {
        var tr = s.videoTracks[t];
        for (var c = 0; c < tr.clips.numItems; c++) {
            var cl = tr.clips[c], len = fr(cl.end) - fr(cl.start);
            if (len <= 2) bad.push("V" + (t + 1) + " flash clip " + len + "f @" + tcs(fr(cl.start)));
            try { if (cl.projectItem && cl.projectItem.isOffline()) bad.push("V" + (t + 1) + " OFFLINE " + cl.name + " @" + tcs(fr(cl.start))); } catch (e) {}
            if (t !== 2 && cl.disabled) bad.push("V" + (t + 1) + " disabled clip " + cl.name + " @" + tcs(fr(cl.start)));
            if (t === 0 && c > 0 && fr(cl.start) !== fr(tr.clips[c - 1].end)) bad.push("V1 gap " + (fr(cl.start) - fr(tr.clips[c - 1].end)) + "f @" + tcs(fr(tr.clips[c - 1].end)));
        }
    }
    for (var a = 0; a < s.audioTracks.numTracks; a++) {
        var at = s.audioTracks[a];
        for (var d = 0; d < at.clips.numItems; d++) {
            var ac = at.clips[d];
            try { if (ac.projectItem && ac.projectItem.isOffline()) bad.push("A" + (a + 1) + " OFFLINE " + ac.name); } catch (e3) {}
            if (fr(ac.end) - fr(ac.start) <= 1) bad.push("A" + (a + 1) + " 1-frame audio @" + tcs(fr(ac.start)));
        }
    }
    if (s.videoTracks[0].clips.numItems && fr(s.videoTracks[0].clips[0].start) !== 0) bad.push("V1 does not start at 0");
    return "timeline qc " + s.name + ": " + bad.length + " issues" + (bad.length ? "\n" + bad.slice(0, 60).join("\n") : "");
};

// ---- SFX must be there (Viewz must-have; useful everywhere): every graphic on V<first+1>+ has an SFX starting within
// o.frames (default 6) of its first frame. SFX = an audio-only clip (wav/mp3/aif/m4a/flac) shorter than 8 s. ----
AA.sfxCheck = function (o) {
    o = o || {};
    var s = AA.seq(o.seq || (AA.P ? AA.P.seq.name : "")) || app.project.activeSequence, tpf = Number(s.getSettings().videoFrameRate.ticks);
    var first = o.first === undefined ? 3 : o.first, win = (o.frames || 6) * tpf, sfx = [], bad = [], n = 0;
    for (var a = 0; a < s.audioTracks.numTracks; a++) for (var c = 0; c < s.audioTracks[a].clips.numItems; c++) {
        var x = s.audioTracks[a].clips[c], mp = "";
        try { mp = String(x.projectItem.getMediaPath()); } catch (e) {}
        if (/\.(wav|mp3|aif|aiff|m4a|flac|ogg)$/i.test(mp) && (Number(x.end.ticks) - Number(x.start.ticks)) < 8 * AA.TPS) sfx.push(Number(x.start.ticks));
    }
    for (var t = first; t < s.videoTracks.numTracks; t++) for (var k = 0; k < s.videoTracks[t].clips.numItems; k++) {
        var g = s.videoTracks[t].clips[k];
        if (g.disabled) continue;
        n++;
        var st = Number(g.start.ticks), hit = false;
        for (var i = 0; i < sfx.length && !hit; i++) if (Math.abs(sfx[i] - st) <= win) hit = true;
        if (!hit) bad.push("NO SFX: V" + (t + 1) + " " + g.name + " @" + (st / AA.TPS).toFixed(2) + " s");
    }
    return "sfx check " + s.name + ": " + sfx.length + " SFX, " + n + " graphics, " + bad.length + " without SFX" + (bad.length ? "\n" + bad.slice(0, 40).join("\n") : "");
};

// ---- Viewz timeline gate (project.json "viewz": true), per the Viewz Disclaimer doc: ONE hook disclaimer (comp named
// DISCLAIMER_HOOK*) as the last line of the hook - never at the open, under 5 s, at o.hookEnd (s, from _axis/viewz.json) -
// no repeats; a DISCLAIMER_CTA* comp when o.cta is true; SFX on every graphic; no glitch / flash between cuts (AA.qc + AA.gfxCheck). ----
AA.viewzCheck = function (o) {
    o = o || {};
    var s = AA.seq(o.seq || (AA.P ? AA.P.seq.name : "")) || app.project.activeSequence, out = [], hook = [], cta = [];
    for (var t = 1; t < s.videoTracks.numTracks; t++) for (var c = 0; c < s.videoTracks[t].clips.numItems; c++) {
        var x = s.videoTracks[t].clips[c];
        if (x.disabled || !/disclaimer/i.test(x.name)) continue;
        (/cta/i.test(x.name) ? cta : hook).push(x);
    }
    if (o.required !== false) {
        if (!hook.length) out.push("HOOK DISCLAIMER MISSING on the timeline (a DISCLAIMER_HOOK comp as the last line of the hook)");
        if (hook.length > 1) out.push(hook.length + " hook disclaimers on the timeline - Viewz: said ONCE, never repeated on every number");
        if (hook.length) {
            var a = Number(hook[0].start.ticks) / AA.TPS, b = Number(hook[0].end.ticks) / AA.TPS;
            if (a < 3) out.push("HOOK DISCLAIMER at " + a.toFixed(2) + " s - never open the video with it; it is the last line of the hook");
            if (b - a > 6.01) out.push("HOOK DISCLAIMER " + (b - a).toFixed(1) + " s on screen - one sentence, under 5 s");
            if (o.hookEnd && !(a >= o.hookEnd - 8 && b <= o.hookEnd + 3)) out.push("HOOK DISCLAIMER " + a.toFixed(2) + "-" + b.toFixed(2) + " s is not at the end of the hook (" + Number(o.hookEnd).toFixed(2) + " s)");
        }
    }
    if (o.cta && !cta.length) out.push("CTA DISCLAIMER MISSING (a DISCLAIMER_CTA comp at the very start of the CTA, up for the whole CTA)");
    var sfx = AA.sfxCheck(o), gfx = AA.gfxCheck(o), qc = AA.qc(s.name);
    var ok = !out.length && / 0 without SFX/.test(sfx) && /: 0 issues/.test(gfx) && /: 0 issues/.test(qc);
    return (ok ? "VIEWZ TIMELINE OK " : "VIEWZ TIMELINE FAIL ") + s.name + (out.length ? "\n" + out.join("\n") : "") + "\n" + sfx + "\n" + gfx + "\n" + qc;
};

// ---- Proxies (project.json "proxies": true): attach the quarter-resolution proxies aa_proxies.py encoded. First
// $.evalFile("PROJ/_axis/proxies_attach.jsx") (defines AA_PROXIES = [[source path, proxy path], ...]). Safe to run again: clips that
// already have that proxy are skipped, so attach what is finished and run it again when the rest are done. The editor presses
// Toggle Proxies in the Program Monitor; exports always use the full-quality media. ----
AA.attachProxies = function () {
    if (typeof AA_PROXIES === "undefined" || !AA_PROXIES.length) return "no proxies listed - $.evalFile(PROJ/_axis/proxies_attach.jsx) first (aa_proxies.py status writes it)";
    var map = {}, n = 0, already = 0, fail = [], cant = [];
    for (var i = 0; i < AA_PROXIES.length; i++) map[AA.norm(AA_PROXIES[i][0])] = AA_PROXIES[i][1];
    var all = AA.walk(app.project.rootItem, {});   // every clip in the project (A-roll, B-roll, everything), keyed by media path
    for (var key in all) {
        if (!all.hasOwnProperty(key)) continue;
        var it = all[key], px = map[key];
        if (!px) continue;
        try { if (it.hasProxy() && AA.norm(it.getProxyPath()) === AA.norm(px)) { already++; continue; } } catch (e2) {}
        try { if (!it.canProxy()) { cant.push(it.name); continue; } } catch (e3) {}
        var ok = false;
        // TESTED 2026-11-30: on Windows attachProxy returns false with forward slashes and works with backslashes -> native separators
        var pxPath = /windows/i.test($.os) ? String(px).split("/").join("\\") : String(px).split("\\").join("/");
        try { ok = it.attachProxy(pxPath, 0); } catch (e4) { fail.push(it.name + " (" + String(e4) + ")"); continue; }
        if (ok) n++; else fail.push(it.name);
    }
    return "proxies: " + n + " attached, " + already + " already attached" + (cant.length ? ", " + cant.length + " cannot take a proxy (" + cant.slice(0, 5).join(", ") + ")" : "")
        + (fail.length ? ", FAILED " + fail.length + ": " + fail.slice(0, 8).join("; ") : "") + " - editor: Toggle Proxies in the Program Monitor";
};

// ---- Missing media: list offline clips, then relink to files aa_relink.py found (by name + size). ----
// AA.offlineList("PROJ/_axis/offline.tsv")  -> name \t old media path   (then: aa_relink.py "PROJ")
// $.evalFile("PROJ/_axis/relink.jsx"); AA.relink()  -> changeMediaPath on every matched clip (native path separators)
AA.offlineList = function (path) {
    var rows = [];
    (function walk(it) {
        for (var i = 0; i < it.children.numItems; i++) {
            var c = it.children[i];
            if (c.type === ProjectItemType.BIN) walk(c);
            else { try { if (c.isOffline()) rows.push(String(c.name).replace(/[\t\r\n]/g, " ") + "\t" + String(c.getMediaPath())); } catch (e) {} }
        }
    })(app.project.rootItem);
    var f = new File(String(path).split("\\").join("/")); f.encoding = "UTF-8"; f.open("w"); f.write(rows.join("\n") + "\n"); f.close();
    return rows.length + " offline clips -> " + path;
};
AA.relink = function () {
    if (typeof AA_RELINK === "undefined" || !AA_RELINK.length) return "nothing to relink (run aa_relink.py, then $.evalFile(PROJ/_axis/relink.jsx))";
    var map = {}, n = 0, fail = [];
    for (var i = 0; i < AA_RELINK.length; i++) map[AA.norm(AA_RELINK[i][0])] = AA_RELINK[i][1];
    (function walk(it) {
        for (var k = 0; k < it.children.numItems; k++) {
            var c = it.children[k];
            if (c.type === ProjectItemType.BIN) { walk(c); continue; }
            var mp = ""; try { if (!c.isOffline()) continue; mp = String(c.getMediaPath()); } catch (e) { continue; }
            var to = map[AA.norm(mp)];
            if (!to) continue;
            var pth = /windows/i.test($.os) ? String(to).split("/").join("\\") : String(to).split("\\").join("/");
            var ok = false; try { ok = c.changeMediaPath(pth, true); } catch (e2) { fail.push(c.name + " (" + String(e2) + ")"); continue; }
            if (ok) n++; else fail.push(c.name);
        }
    })(app.project.rootItem);
    return "relinked " + n + (fail.length ? ", FAILED " + fail.length + ": " + fail.slice(0, 10).join("; ") : "") + " - then AA.offline() must be 0";
};

// ---- Place music / SFX from aa_music.py / aa_sfx.py: $.evalFile("PROJ/_axis/music.jsx" or "sfx.jsx"); AA.placeAudio() ----
// AA_AUDIO = {seq, track (-1 = first audio track with nothing in the needed spans, after A1/A2), bin, items: [{file, at, len (0 = whole
// file), db, fadeIn, fadeOut}]}. Sets clip Level to db (Premiere Level = 10^((dB-15)/20)) and keys linear fades. Never touches other tracks.
AA.placeAudio = function () {
    if (typeof AA_AUDIO === "undefined" || !AA_AUDIO.items.length) return "nothing to place";
    var D = AA_AUDIO, s = AA.seq(D.seq) || app.project.activeSequence, bin = AA.findBin(D.bin) || app.project.rootItem.createBin(D.bin);
    var tps = AA.TPS, n = 0, bad = [], items = {};
    function T(sec) { var t = new Time(); t.seconds = sec; return t; }
    function ticks(sec) { return Math.round(sec * tps); }
    var tr = D.track;
    if (tr < 0) {   // first audio track (from A3) that is empty across all spans
        for (var k = 2; k < s.audioTracks.numTracks && tr < 0; k++) {
            var free = true, A = s.audioTracks[k];
            for (var c = 0; c < A.clips.numItems && free; c++) {
                var a0 = Number(A.clips[c].start.ticks), a1 = Number(A.clips[c].end.ticks);
                for (var q = 0; q < D.items.length && free; q++) { var b0 = ticks(D.items[q].at), b1 = b0 + ticks(D.items[q].len || 5); if (a0 < b1 && b0 < a1) free = false; }
            }
            if (free) tr = k;
        }
        if (tr < 0) { AA.ensureTracks(s, s.videoTracks.numTracks, s.audioTracks.numTracks + 1); tr = s.audioTracks.numTracks - 1; }   // new track at the END (addTracks(0,0,1) inserted at the top and shifted every track - Phil 2026-12-01)
    }
    var paths = [];
    for (var i = 0; i < D.items.length; i++) if (!items[D.items[i].file]) { items[D.items[i].file] = 1; paths.push(/windows/i.test($.os) ? D.items[i].file.split("/").join("\\") : D.items[i].file); }
    var all = AA.walk(app.project.rootItem, {}), need = [];
    for (var p = 0; p < paths.length; p++) if (!all[AA.norm(paths[p])]) need.push(paths[p]);
    if (need.length) app.project.importFiles(need, true, bin, false);
    all = AA.walk(app.project.rootItem, {});
    var A2 = s.audioTracks[tr];
    for (var j = 0; j < D.items.length; j++) {
        var it = D.items[j], pi = all[AA.norm(it.file)];
        if (!pi) { bad.push("not imported: " + it.file); continue; }
        var before = A2.clips.numItems;
        A2.overwriteClip(pi, T(it.at));
        var cl = null;
        for (var m = 0; m < A2.clips.numItems; m++) if (Math.abs(Number(A2.clips[m].start.ticks) - ticks(it.at)) < tps / 40) cl = A2.clips[m];
        if (!cl) { bad.push("not placed: " + it.file + " @" + it.at); continue; }
        if (it.len > 0 && Number(cl.end.ticks) > ticks(it.at + it.len)) { cl.end = T(it.at + it.len); }
        var lv = null;
        for (var x = 0; x < cl.components.numItems && !lv; x++) if (cl.components[x].displayName === "Volume") for (var y = 0; y < cl.components[x].properties.numItems; y++) if (cl.components[x].properties[y].displayName === "Level") lv = cl.components[x].properties[y];
        if (lv) {
            var want = Math.pow(10, (it.db - 15) / 20), zero = Math.pow(10, (-96 - 15) / 20), c0 = cl.start.seconds, c1 = cl.end.seconds, inP = cl.inPoint.seconds;
            if (it.fadeIn > 0 || it.fadeOut > 0) {
                lv.setTimeVarying(true);
                var key = function (tl, v) { var tt = new Time(); tt.seconds = inP + (tl - c0); lv.addKey(tt); lv.setValueAtKey(tt, v, true); };
                if (it.fadeIn > 0) { key(c0, zero); key(c0 + it.fadeIn, want); } else key(c0, want);
                if (it.fadeOut > 0) { key(c1 - it.fadeOut, want); key(c1 - 0.02, zero); }
            } else lv.setValue(want, true);
        } else bad.push(cl.name + " has no Volume > Level");
        n++;
    }
    return "placed " + n + " audio clips on A" + (tr + 1) + (bad.length ? " | PROBLEMS: " + bad.slice(0, 8).join("; ") : "");
};

// =====================================================================================================================
// MULTICAM (data from aa_multicam.py: $.evalFile("PROJ/_axis/multicam.jsx") -> AA_MC). Types A / B, every camera on its own
// track (V1 = cam1, V2 = cam2 ...), identical cuts, only the chosen angle enabled - the editor switches with one click.
// KEEP ALL AUDIO: every camera's audio and every mic stays on the timeline; unused ones are disabled + their tracks muted.
//   AA.buildSynced("<Title> SYNC")      full-length synced sequence: every camera file + every mic at its synced time
//   AA.applyAngles("<Title>", 0, 80)    the CUT: places pieces i0..i1 (call again with the next range until "all placed"),
//                                       then enables only the planned angle / live audio and mutes the never-live tracks
//   then AA.snapshot(...) and `aa_multicam.py PROJ --qc <snapshot>`
// =====================================================================================================================
AA.mcData = function () { return (typeof AA_MC !== "undefined") ? AA_MC : $.global.AA_MC; };
AA.mcItems = function () {
    var D = AA.mcData(), bin = AA.findBin("_AXIS footage") || app.project.rootItem.createBin("_AXIS footage");
    var all = AA.walk(app.project.rootItem, {}), need = [], out = [];
    for (var i = 0; i < D.media.length; i++) if (!all[AA.norm(D.media[i].path)]) need.push(/windows/i.test($.os) ? D.media[i].path.split("/").join("\\") : D.media[i].path);
    if (need.length) app.project.importFiles(need, true, bin, false);
    all = AA.walk(app.project.rootItem, {});
    for (var j = 0; j < D.media.length; j++) out.push(all[AA.norm(D.media[j].path)] || null);
    return out;
};
AA.mcSeq = function (name, nv, na) {
    var D = AA.mcData(), items = AA.mcItems(), s = AA.seq(name), first = null;
    if (s) return { s: s, items: items, made: false };
    for (var i = 0; i < D.media.length && !first; i++) if (D.media[i].video && items[i]) first = items[i];
    if (!first) return { s: null, items: items };
    s = app.project.createNewSequenceFromClips(name, [first], AA.findBin("_AXIS footage") || app.project.rootItem);
    AA.emptySeq(s);
    if (typeof AA.P !== "undefined" && AA.P && AA.P.seq) AA.settings(s);
    AA.ensureTracks(s, nv, na);
    return { s: s, items: items, made: true };
};
AA.mcCamAudio = function (list) { // camera name -> its first audio track
    var m = {};
    for (var i = 0; i < list.length; i++) { var a = list[i]; if (a.source.indexOf("mic:") !== 0 && (m[a.source] === undefined || a.track < m[a.source])) m[a.source] = a.track; }
    return m;
};
AA.mcPut = function (s, pi, startTicks, inTicks, durTicks, vTrack, aTrack, audioOnly) {
    var tin = new Time(); tin.ticks = String(inTicks);
    pi.setInPoint(tin.ticks, 4);
    if (durTicks) { var tout = new Time(); tout.ticks = String(Number(inTicks) + Number(durTicks)); pi.setOutPoint(tout.ticks, 4); }
    if (audioOnly) { var at = new Time(); at.ticks = String(startTicks); s.audioTracks[aTrack].overwriteClip(pi, at); }
    else s.overwriteClip(pi, String(startTicks), vTrack, aTrack);
    try { pi.clearInPoint(4); pi.clearOutPoint(4); } catch (e) {}
};
AA.buildSynced = function (name) {
    var D = AA.mcData(), S = D.synced, na = 0, n = 0, errs = [];
    for (var a = 0; a < S.audio.length; a++) na = Math.max(na, S.audio[a].track + 1);
    var r = AA.mcSeq(name, S.video.length, na), s = r.s, items = r.items, cam = AA.mcCamAudio(S.audio);
    if (!s) return "could not make " + name;
    if (!r.made) return name + " exists - not touched (rename / delete it to rebuild)";
    for (var v = 0; v < S.video.length; v++) for (var f = 0; f < S.video[v].files.length; f++) {
        var F = S.video[v].files[f], pi = items[F.m];
        try { AA.mcPut(s, pi, F.start_ticks, 0, 0, S.video[v].track, cam[S.video[v].cam] || 0, false); n++; } catch (e) { errs.push(S.video[v].cam + ": " + String(e)); }
    }
    for (var m = 0; m < S.audio.length; m++) if (S.audio[m].source.indexOf("mic:") === 0) for (var g = 0; g < S.audio[m].files.length; g++) {
        var G = S.audio[m].files[g];
        try { AA.mcPut(s, items[G.m], G.start_ticks, 0, 0, 0, S.audio[m].track, true); n++; } catch (e2) { errs.push(S.audio[m].source + ": " + String(e2)); }
    }
    for (var k = 0; k < D.audio.length; k++) if (D.audio[k].mute && D.audio[k].track < s.audioTracks.numTracks) s.audioTracks[D.audio[k].track].setMute(1);
    return "synced " + name + ": " + n + " files on " + S.video.length + " camera tracks + mics, never-live audio muted (kept)" + (errs.length ? " | ERRORS " + errs.slice(0, 6).join("; ") : "");
};
AA.mcRows = function () { // every piece to place: video rows (with the camera's linked-audio track) then mic rows
    var D = AA.mcData(), cam = AA.mcCamAudio(D.audio), rows = [];
    for (var v = 0; v < D.video.length; v++) for (var c = 0; c < D.video[v].clips.length; c++) rows.push({ v: D.video[v].track, a: cam[D.video[v].cam] || 0, r: D.video[v].clips[c], audioOnly: false });
    for (var a = 0; a < D.audio.length; a++) if (D.audio[a].source.indexOf("mic:") === 0) for (var d = 0; d < D.audio[a].clips.length; d++) rows.push({ v: 0, a: D.audio[a].track, r: D.audio[a].clips[d], audioOnly: true });
    return rows;
};
AA.applyAngles = function (name, i0, i1) {
    var D = AA.mcData(), na = 0, errs = [], n = 0;
    for (var a = 0; a < D.audio.length; a++) na = Math.max(na, D.audio[a].track + 1);
    var r = AA.mcSeq(name, D.video.length, na), s = r.s, items = r.items;
    if (!s) return "could not make " + name;
    var rows = AA.mcRows(), end = Math.min(i1, rows.length);
    for (var k = i0; k < end; k++) {
        var R = rows[k], row = R.r, pi = items[row[3]];
        if (!pi) { errs.push("media " + row[3] + " not imported"); continue; }
        try { AA.mcPut(s, pi, row[5], row[7], Number(row[6]) - Number(row[5]), R.v, R.a, R.audioOnly); n++; } catch (e) { errs.push(k + ": " + String(e)); }
    }
    if (end < rows.length) return "placed " + n + " (" + i0 + "-" + (end - 1) + " of " + rows.length + ") - next AA.applyAngles(\"" + name + "\", " + end + ", " + (end + (i1 - i0)) + ")" + (errs.length ? " | ERRORS " + errs.slice(0, 5).join("; ") : "");
    return "placed " + n + " - all placed | " + AA.mcEnable(name) + (errs.length ? " | ERRORS " + errs.slice(0, 5).join("; ") : "");
};
AA.mcEnable = function (name) { // planned angle ON, other angles OFF (kept); live audio ON, the rest OFF; never-live tracks muted
    var D = AA.mcData(), s = AA.seq(name), tpf = Number(D.tpf), on = 0, off = 0;
    function flag(rows, st) { for (var i = 0; i < rows.length; i++) if (Math.abs(Number(rows[i][5]) - st) < tpf / 2) return rows[i][2]; return null; }
    for (var v = 0; v < D.video.length; v++) {
        var tr = s.videoTracks[D.video[v].track];
        for (var c = 0; c < tr.clips.numItems; c++) { var f = flag(D.video[v].clips, Number(tr.clips[c].start.ticks)); if (f === null) continue; tr.clips[c].disabled = !f; if (f) on++; else off++; }
    }
    for (var a = 0; a < D.audio.length; a++) {
        var at = s.audioTracks[D.audio[a].track];
        for (var d = 0; d < at.clips.numItems; d++) { var g = flag(D.audio[a].clips, Number(at.clips[d].start.ticks)); if (g === null) continue; at.clips[d].disabled = !g; }
        if (D.audio[a].mute) at.setMute(1);
    }
    return "angles: " + on + " pieces ON, " + off + " kept OFF; audio: live sources on, others kept disabled, never-live tracks muted";
};

// =====================================================================================================================
// TWIN GRAPHICS TRACKS (rule 24.8): $.evalFile("PROJ/_axis/prerender.jsx"); $.evalFile("S/aa_build.jsx"); AA.prerenderTracks()
// Every graphics track (V4 up) that holds Dynamic Link clips gets a twin track ABOVE all graphics with the pre-rendered .mov
// (same start / in / out, ENABLED); the Dynamic Link clips stay where they are, DISABLED. Safe to run again (re-places renders).
// Then AA.prerenderCheck() must say TWIN TRACKS OK.
// =====================================================================================================================
AA._isPre = function (cl) { try { return /[\\\/]prerender[\\\/]/i.test(cl.projectItem.getMediaPath()); } catch (e) { return false; } };
AA._isDL = function (cl) { try { var m = cl.projectItem.getMediaPath(); return /\.aep$/i.test(m) || (!m && !AA._isPre(cl) && AA._preFile(cl.name)); } catch (e) { return false; } };
AA._preFile = function (name) {
    var D = $.global.AA_PRE;
    if (!D) return null;
    var bare = String(name).replace(/\/[^\/]*\.aep$/i, ""); // Premiere names DL clips "<comp>/<file>.aep"
    for (var i = 0; i < D.items.length; i++) if (D.items[i].comp === name || D.items[i].comp === bare) return D.items[i].file;
    return null;
};
AA.prerenderTracks = function () {
    var D = $.global.AA_PRE;
    if (!D || !D.items.length) return "no _axis/prerender.jsx loaded (aa_prerender.py jsx PROJ)";
    var s = AA.seq(D.seq) || app.project.activeSequence, bin = AA.findBin(D.bin) || app.project.rootItem.createBin(D.bin);
    if (!bin || !bin.children) bin = AA.findBin(D.bin);
    var src = [], pre = [], t, c;
    for (t = 3; t < s.videoTracks.numTracks; t++) {
        var tr = s.videoTracks[t], dl = 0, pr = 0, other = 0;
        for (c = 0; c < tr.clips.numItems; c++) { var cl = tr.clips[c]; if (AA._isPre(cl)) pr++; else if (AA._isDL(cl)) dl++; else other++; }
        if (pr && !dl && !other) pre.push(t); else if (dl) src.push(t);
    }
    if (!src.length) return "no Dynamic Link clips on V4+";
    var need = src.length - pre.length;
    if (need > 0) {
        AA.ensureTracks(s, s.videoTracks.numTracks + need, s.audioTracks.numTracks);   // new video tracks go on TOP
        for (var a = 0; a < need; a++) pre.push(s.videoTracks.numTracks - need + a);
    }
    var paths = [], seenP = {};
    for (var i = 0; i < D.items.length; i++) { var p = /windows/i.test($.os) ? D.items[i].file.split("/").join("\\") : D.items[i].file; if (!seenP[p]) { seenP[p] = 1; paths.push(p); } }
    var all = AA.walk(app.project.rootItem, {}), imp = [];
    for (var q = 0; q < paths.length; q++) if (!all[AA.norm(paths[q])]) imp.push(paths[q]);
    if (imp.length) app.project.importFiles(imp, true, bin, false);
    all = AA.walk(app.project.rootItem, {});
    var placed = 0, off = 0, miss = [], tps = AA.TPS;
    for (var k = 0; k < src.length; k++) {
        var S = s.videoTracks[src[k]], T = s.videoTracks[pre[k]];
        for (c = 0; c < S.clips.numItems; c++) {
            var d = S.clips[c];
            if (!AA._isDL(d)) continue;
            var f = AA._preFile(d.name), pi = f ? all[AA.norm(f)] : null;
            if (!pi) { miss.push(d.name); continue; }
            var tin = new Time(); tin.ticks = d.inPoint.ticks; pi.setInPoint(tin.ticks, 4);
            var tout = new Time(); tout.ticks = d.outPoint.ticks; pi.setOutPoint(tout.ticks, 4);
            var at = new Time(); at.ticks = d.start.ticks;
            T.overwriteClip(pi, at);
            try { pi.clearInPoint(4); pi.clearOutPoint(4); } catch (e) {}
            var got = null;
            for (var m = 0; m < T.clips.numItems; m++) if (Math.abs(Number(T.clips[m].start.ticks) - Number(d.start.ticks)) < tps / 50) got = T.clips[m];
            if (!got) { miss.push(d.name + " (not placed)"); continue; }
            if (Math.abs(Number(got.end.ticks) - Number(d.end.ticks)) > tps / 50) { var e2 = new Time(); e2.ticks = d.end.ticks; got.end = e2; }
            got.disabled = false;
            d.disabled = true; off++;
            placed++;
        }
    }
    var map = [];
    for (var z = 0; z < src.length; z++) map.push("V" + (src[z] + 1) + " -> V" + (pre[z] + 1));
    return "twin tracks: " + placed + " renders placed (" + map.join(", ") + "), " + off + " Dynamic Link clips DISABLED (kept)" +
        (miss.length ? " | NO RENDER: " + miss.slice(0, 12).join(", ") : "");
};
AA.prerenderCheck = function () {
    var D = $.global.AA_PRE, s = AA.seq(D ? D.seq : "") || app.project.activeSequence, tps = AA.TPS, bad = [], dlOn = 0, pairs = 0, preClips = [];
    var t, c;
    for (t = 3; t < s.videoTracks.numTracks; t++) for (c = 0; c < s.videoTracks[t].clips.numItems; c++) { var x = s.videoTracks[t].clips[c]; if (AA._isPre(x)) preClips.push(x); }
    for (t = 3; t < s.videoTracks.numTracks; t++) for (c = 0; c < s.videoTracks[t].clips.numItems; c++) {
        var d = s.videoTracks[t].clips[c];
        if (!AA._isDL(d)) continue;
        if (!d.disabled) { dlOn++; bad.push("DL ON: " + d.name + " V" + (t + 1)); }
        var twin = null;
        for (var p = 0; p < preClips.length && !twin; p++) {
            var r = preClips[p];
            if (Math.abs(Number(r.start.ticks) - Number(d.start.ticks)) < tps / 50 && Math.abs(Number(r.end.ticks) - Number(d.end.ticks)) < tps / 50) twin = r;
        }
        if (!twin) bad.push("NO TWIN: " + d.name + " @" + (Number(d.start.ticks) / tps).toFixed(2) + " s");
        else if (twin.disabled) bad.push("TWIN OFF: " + d.name);
        else pairs++;
    }
    return (bad.length ? "TWIN TRACKS FAIL (" + bad.length + "): " + bad.slice(0, 15).join("; ") : "TWIN TRACKS OK") + " | " + pairs + " pairs, " + dlOn + " Dynamic Link clips still on";
};
