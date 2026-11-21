// camfull.jsx -- client list 2 (#22, #25): the host full screen during parts of the board windows, WITHOUT touching the user's V3 clips
// (their circle look uses Opacity masks, which scripts cannot edit). Full-frame copies of the same camera clips go on a higher track,
// Motion 50 % centred like the user's full-frame clips, the user's Lumetri settings copied from a reference full-frame V3 clip, no audio.
// Requires assemble_edit.jsx + place_layers.jsx loaded and Pieree_EDIT ACTIVE (QE for the Lumetri effect).
var CF = {};
CF.comp = function (c, name) { for (var i = 0; i < c.components.numItems; i++) if (c.components[i].displayName === name) return c.components[i]; return null; };
CF.at = function (T, t) { for (var k = 0; k < T.clips.numItems; k++) { var c = T.clips[k]; if (c.start.seconds <= t + 1e-3 && c.end.seconds > t + 1e-3) return c; } return null; };
CF.startsAt = function (T, t) { for (var k = 0; k < T.clips.numItems; k++) { var c = T.clips[k]; if (Math.abs(c.start.seconds - t) < 0.021) return c; } return null; };
// place copies of every V3 camera clip piece inside [a, b] on video track vIdx (audio parked on aIdx and removed)
CF.place = function (a, b, vIdx, aIdx) {
    var s = AS.seq(), V3 = s.videoTracks[2], A = s.audioTracks[aIdx], log = [], n = 0;
    for (var k = 0; k < V3.clips.numItems; k++) {
        var c = V3.clips[k]; if (c.end.seconds <= a + 1e-3 || c.start.seconds >= b - 1e-3) continue;
        if (!/^C017\d/.test(c.name)) { log.push("skip " + c.name); continue; }
        var st = Math.max(a, c.start.seconds), en = Math.min(b, c.end.seconds), i0 = c.inPoint.seconds + (st - c.start.seconds), it = c.projectItem;
        it.setInPoint(AS.ticks(i0), 4); it.setOutPoint(AS.ticks(i0 + (en - st)), 4);
        s.overwriteClip(it, AS.ticks(st), vIdx, aIdx);
        it.clearInPoint(4); it.clearOutPoint(4);
        var v = CF.startsAt(s.videoTracks[vIdx], st);
        if (v) { var mo = CF.comp(v, "Motion"); for (var p = 0; p < mo.properties.numItems; p++) { var pr = mo.properties[p]; if (pr.displayName === "Scale") pr.setValue(50, true); if (pr.displayName === "Position") pr.setValue([0.5, 0.5], true); } n++; }
        else log.push("not placed @" + st.toFixed(2));
    }
    for (var j = A.clips.numItems - 1; j >= 0; j--) { var ac = A.clips[j]; if (ac.start.seconds >= a - 0.05 && ac.start.seconds < b) ac.remove(false, false); }
    return "placed " + n + (log.length ? " | " + log.join(", ") : "") + " | audio left on A" + (aIdx + 1) + ": " + A.clips.numItems;
};
// add Lumetri (QE) to every clip of vIdx inside [a, b] and copy the scalar settings of the reference clip
CF.grade = function (a, b, vIdx, refT) {
    var s = AS.seq(), qs = qe.project.getActiveSequence(), qt = qs.getVideoTrackAt(vIdx), eff = qe.project.getVideoEffectByName("Lumetri Color");
    var ref = CF.comp(CF.at(s.videoTracks[2], refT), "Lumetri Color"); if (!ref) return "no reference Lumetri at " + refT;
    var T = s.videoTracks[vIdx], done = 0, set = 0, fail = 0;
    for (var k = 0; k < T.clips.numItems; k++) {
        var c = T.clips[k]; if (c.start.seconds < a - 0.01 || c.start.seconds >= b) continue;
        if (!CF.comp(c, "Lumetri Color")) {
            for (var j = 0; j < qt.numItems; j++) { var q = qt.getItemAt(j); if (q && q.type !== "Empty" && Math.abs(q.start.secs - c.start.seconds) < 0.021) { q.addVideoEffect(eff); break; } }
        }
        var tl = CF.comp(c, "Lumetri Color"); if (!tl) continue;
        var nP = Math.min(ref.properties.numItems, tl.properties.numItems);
        for (var p = 0; p < nP; p++) {
            var rp = ref.properties[p], tp = tl.properties[p], rv;
            if (rp.displayName !== tp.displayName) continue;
            try { rv = rp.getValue(); } catch (e1) { continue; }
            if (typeof rv !== "number" && typeof rv !== "boolean") continue;
            try { var tv = tp.getValue(); if (tv !== rv) { tp.setValue(rv, true); set++; } } catch (e2) { fail++; }
        }
        done++;
    }
    return "graded " + done + " clips, " + set + " values set, " + fail + " failed";
};
