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
    for (var v = 0; v < sv.length; v++) { // picture of a voice file that has video: not part of the edit
        var st = s.videoTracks[sv[v]];
        for (var q = st.clips.numItems - 1; q >= 0; q--) { st.clips[q].remove(false, false); rmv++; }
    }
    if (rmv) out.push("removed " + rmv + " voice-file picture clips");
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
    for (var r = 0; r < scr.length; r++) { // linked audio of the V2 switch clips: not needed (cam 1 / voice is the live audio)
        var sa = s.audioTracks[scr[r]];
        for (var e = sa.clips.numItems - 1; e >= 0; e--) { sa.clips[e].remove(false, false); rm++; }
    }
    out.push("scaled " + scaled + " to frame, disabled " + dis + " V3/cam2-audio clips, V2 switches " + (AA.P.count.cam2sw || 0) + " ON, removed " + rm + " switch audio");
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
    bt.send(secs || 120);
    var t = 0;
    while (res === null && t++ < (secs || 120) * 10) { BridgeTalk.pump(); $.sleep(100); }
    return res === null ? "TIMEOUT - AE gave no answer (dialog open in After Effects?)" : res;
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
    f.write("#seq\t" + clean(s.name) + "\t" + s.getSettings().videoFrameRate.ticks + "\n" + rows.join("\n") + "\n");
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
