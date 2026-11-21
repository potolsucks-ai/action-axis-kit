// Assemble Pieree_EDIT from PLAN (edit_plan.jsx). Load via $.evalFile, then call AS.* functions (each well under 60 s).
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ppro/edit_plan.jsx"));
var AS = {};
AS.TPS = 254016000000;
AS.SEQ = "Pieree_EDIT";
AS.V_MIRO = 0; AS.V_AROLL = 2; AS.A_DIA = 0; AS.A_OBS = 5;   // V1 Miro, V2 under(vignette+shadow), V3 A-roll, V4 matte, V5 rings, V6 gfx, V7 titles; A1 dialogue, A6/A7 OBS mic (muted)
AS.SRC_START = { "C0170.MP4": 0.0, "C0171.mp4": 1133.76, "C0172.MP4": 4950.0, "2026-10-03 16-49-24.mp4": 12.40, "2026-10-04 18-44-16.mp4": 1145.64 };
AS.ticks = function (s) { return String(Math.round(s * AS.TPS)); };
AS.findItem = function (name) {
    var q = [app.project.rootItem];
    while (q.length) {
        var b = q.shift();
        for (var i = 0; i < b.children.numItems; i++) {
            var c = b.children[i];
            if (c.type === 2) q.push(c); else if (c.name === name && c.type === 1) return c;
        }
    }
    return null;
};
AS.seq = function () {
    for (var i = 0; i < app.project.sequences.numSequences; i++) { var s = app.project.sequences[i]; if (s.name === AS.SEQ) return s; }
    return null;
};
AS.info = function () {
    var s = AS.seq(); if (!s) return "no " + AS.SEQ;
    var o = [AS.SEQ + " " + s.frameSizeHorizontal + "x" + s.frameSizeVertical + " V" + s.videoTracks.numTracks + " A" + s.audioTracks.numTracks + " end=" + (s.end / AS.TPS).toFixed(2)];
    for (var t = 0; t < s.videoTracks.numTracks; t++) o.push("V" + (t + 1) + " '" + s.videoTracks[t].name + "' n=" + s.videoTracks[t].clips.numItems);
    for (var t = 0; t < s.audioTracks.numTracks; t++) o.push("A" + (t + 1) + " '" + s.audioTracks[t].name + "' n=" + s.audioTracks[t].clips.numItems + " muted=" + s.audioTracks[t].isMuted());
    return o.join(" | ");
};
// place PLAN[i0..i1)
AS.place = function (i0, i1) {
    var s = AS.seq(); if (!s) return "no seq";
    if (!AS.NO_OPEN) app.project.openSequence(s.sequenceID);   // NO_OPEN: keep another sequence in the timeline panel (avoids the ~5 s redraw stall that times out the MCP bridge)
    var cache = {}, n = 0, errs = [];
    for (var k = i0; k < Math.min(i1, PLAN.length); k++) {
        var p = PLAN[k];
        try {
            var it = cache[p.src] || (cache[p.src] = AS.findItem(p.src));
            if (!it) { errs.push(k + ":missing " + p.src); continue; }
            it.setInPoint(AS.ticks(p.i), 4); it.setOutPoint(AS.ticks(p.o), 4);
            if (p.trk === "AROLL") s.overwriteClip(it, AS.ticks(p.t), AS.V_AROLL, AS.A_DIA);
            else s.overwriteClip(it, AS.ticks(p.t), AS.V_MIRO, AS.A_OBS);
            n++;
        } catch (e) { errs.push(k + ":" + e); }
    }
    for (var src in cache) { try { cache[src].clearInPoint(4); cache[src].clearOutPoint(4); } catch (e2) {} }
    return "placed " + n + " (" + i0 + "-" + (Math.min(i1, PLAN.length) - 1) + ") errs " + errs.length + (errs.length ? " " + errs.slice(0, 5).join(";") : "");
};
AS.motion = function (trackIdx, scale, px, py, i0, i1) {
    var s = AS.seq(), T = s.videoTracks[trackIdx], n = 0, errs = 0;
    for (var i = i0; i < Math.min(i1, T.clips.numItems); i++) {
        try {
            var c = T.clips[i], m = null;
            for (var k = 0; k < c.components.numItems; k++) if (c.components[k].displayName === "Motion") m = c.components[k];
            for (var p = 0; p < m.properties.numItems; p++) {
                var P = m.properties[p];
                if (P.displayName === "Scale") P.setValue(scale, true);
                if (P.displayName === "Position") P.setValue([px, py], true);
            }
            n++;
        } catch (e) { errs++; }
    }
    return "motion V" + (trackIdx + 1) + " set " + n + " errs " + errs + " of " + T.clips.numItems;
};
// structural sync check: at edit time t, both tracks must map back to the same original sequence time
AS.syncAt = function (t) {
    var s = AS.seq(), r = { t: t };
    function at(T) { for (var i = 0; i < T.clips.numItems; i++) { var c = T.clips[i]; if (c.start.seconds <= t + 1e-6 && t < c.end.seconds - 1e-6) return c; } return null; }
    var a = at(s.videoTracks[AS.V_AROLL]), m = at(s.videoTracks[AS.V_MIRO]), d = at(s.audioTracks[AS.A_DIA]);
    function orig(c) { var nm = c.projectItem.name; return AS.SRC_START[nm] + c.inPoint.seconds + (t - c.start.seconds); }
    var oa = a ? orig(a) : null, om = m ? orig(m) : null, od = d ? orig(d) : null;
    return "t=" + t.toFixed(2) + " aroll=" + (oa === null ? "-" : oa.toFixed(3)) + " miro=" + (om === null ? "-" : om.toFixed(3)) + " dialogue=" + (od === null ? "-" : od.toFixed(3)) +
        " | d(miro-aroll)=" + (oa !== null && om !== null ? ((om - oa) * 25).toFixed(2) + "f" : "n/a") + " d(audio-video)=" + (oa !== null && od !== null ? ((od - oa) * 25).toFixed(2) + "f" : "n/a");
};
// Layout constants (verified by a PIL mock-up of real frames, _review/mock_body.jpg):
//  MIRO full screen: crop browser UI + Miro toolbars via Motion only -> scale 130.1, position (0.48781, 0.40963) [source region x240-1716, y200-1030]
//  AROLL full screen: scale 50, position (0.5, 0.5).  AROLL circle: scale 25, position (0.8969, 0.9213), circle centre (1722,882) r150
AS.MIRO_SCALE = 130.1; AS.MIRO_POS = [0.48781, 0.40963];
AS.AROLL_FULL = [50, 0.5, 0.5]; AS.AROLL_CIRCLE = [25, 0.8969, 0.9213];
// The 10-03 recording has an extra 49 px browser notification bar -> its clean board region is x240-1716, y250-1080:
AS.MIRO_POS_BY_SRC = { "2026-10-03 16-49-24.mp4": [0.48781, 0.34944], "2026-10-04 18-44-16.mp4": [0.48781, 0.40963] };
// Apply per-clip framing from PLAN (sc/px/py) to clips on a video track, matched by start time. Chunk with i0/i1.
AS.motionFromPlan = function (trackIdx, trk, i0, i1) {
    var s = AS.seq(), T = s.videoTracks[trackIdx], byT = {}, n = 0, miss = 0, errs = 0;
    for (var k = 0; k < PLAN.length; k++) if (PLAN[k].trk === trk) byT[Math.round(PLAN[k].t * 25)] = PLAN[k];
    for (var i = i0; i < Math.min(i1, T.clips.numItems); i++) {
        var c = T.clips[i], p = byT[Math.round(c.start.seconds * 25)];
        if (!p) { miss++; continue; }
        try {
            var m = null;
            for (var q = 0; q < c.components.numItems; q++) if (c.components[q].displayName === "Motion") m = c.components[q];
            for (var r = 0; r < m.properties.numItems; r++) {
                var P = m.properties[r];
                if (P.displayName === "Scale") P.setValue(p.sc, true);
                if (P.displayName === "Position") P.setValue([p.px, p.py], true);
            }
            n++;
        } catch (e) { errs++; }
    }
    return "motionFromPlan V" + (trackIdx + 1) + " " + n + " set, " + miss + " unmatched, " + errs + " errs (clips " + T.clips.numItems + ")";
};
