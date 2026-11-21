// place_all.jsx -- after a full rebuild: clear V2/V3 (only our AE comp clips live there) and place every scene from
// data/placement.json ([[comp, start, end, vIdx], ...]); bin items can keep stale durations, so each clip's end is set explicitly.
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ppro/place_v2.jsx"));
(function () {
    var f = new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/placement.json"); f.open("r"); var P = eval(f.read()); f.close();
    var s = PV.seq(), o = [], bad = [];
    // safety: refuse if V2/V3 hold anything that is not one of our comps
    for (var t = 1; t <= 2; t++) { var V = s.videoTracks[t]; for (var k = 0; k < V.clips.numItems; k++) { var n = V.clips[k].name; if (!/^(H0\d|S\d\d|STEP0\d)/.test(n)) bad.push(n); } }
    if (bad.length) return "REFUSED, foreign clips on V2/V3: " + bad.join(", ");
    var removed = 0;
    for (var t2 = 1; t2 <= 2; t2++) { var V2t = s.videoTracks[t2]; for (var k2 = V2t.clips.numItems - 1; k2 >= 0; k2--) { V2t.clips[k2].remove(false, false); removed++; } }
    var list = []; for (var i = 0; i < P.length; i++) list.push([P[i][0], P[i][1], P[i][3]]);
    o.push("removed " + removed); o.push(PV.place(list).split(" | ")[0]);
    var fixed = 0, miss = [];
    for (var j = 0; j < P.length; j++) {
        var V3 = s.videoTracks[P[j][3]], cl = null;
        for (var q = 0; q < V3.clips.numItems; q++) { var c = V3.clips[q]; if (c.name.split("/")[0] === P[j][0] && Math.abs(c.start.seconds - P[j][1]) < 0.03) { cl = c; break; } }
        if (!cl) { miss.push(P[j][0]); continue; }
        if (Math.abs(cl.end.seconds - P[j][2]) > 0.01) { var te = new Time(); te.seconds = P[j][2]; cl.end = te; fixed++; }
    }
    o.push("ends fixed " + fixed); if (miss.length) o.push("NOT FOUND " + miss.join(", "));
    var chk = [];
    for (var j2 = 0; j2 < P.length; j2++) {
        var V4 = s.videoTracks[P[j2][3]], ok = false;
        for (var q2 = 0; q2 < V4.clips.numItems; q2++) { var c2 = V4.clips[q2]; if (c2.name.split("/")[0] === P[j2][0] && Math.abs(c2.start.seconds - P[j2][1]) < 0.03 && Math.abs(c2.end.seconds - P[j2][2]) < 0.03) ok = true; }
        if (!ok) chk.push(P[j2][0]);
    }
    o.push(chk.length ? "MISMATCH " + chk.join(", ") : "all " + P.length + " clips at their new times");
    o.push("V2 " + s.videoTracks[1].clips.numItems + " V3 " + s.videoTracks[2].clips.numItems);
    return o.join(" | ");
})();
