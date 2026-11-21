// Apply data/close_gaps.json in Premiere (after ae/run_all.jsx made the comps longer):
//   end   -> trim out the last clip of that comp to the new end
//   start -> the comp starts earlier: its (single, un-split) clip is re-placed at the new start
(function () {
    var TPS = 254016000000;
    function seq() { for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === "Cashflow") return app.project.sequences[i]; }
    function rd(p) { var f = new File(p); f.encoding = "UTF-8"; f.open("r"); var j = eval("(" + f.read() + ")"); f.close(); return j; }
    function tm(sec) { var t = new Time(); t.ticks = String(Math.round(sec * 25) * (TPS / 25)); return t; }
    var G = rd("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/data/close_gaps.json"), s = seq(), out = [];
    for (var name in G) {
        var hits = [];
        for (var t = 1; t < s.videoTracks.numTracks; t++) {
            var T = s.videoTracks[t];
            for (var i = 0; i < T.clips.numItems; i++) if (T.clips[i].name.split("/")[0] === name) hits.push({ c: T.clips[i], t: t });
        }
        if (!hits.length) { out.push(name + " not found"); continue; }
        try {
            if (G[name].start !== undefined) {
                if (hits.length > 1 || hits[0].c.inPoint.seconds > 0.001) { out.push(name + " start skipped (clip was split/trimmed by the user)"); continue; }
                // shift the clip (in-point stays 0, so comp frame 0 lands on the new start), then set the end; no overwrite -> neighbours untouched
                var k = hits[0].c, endWas = k.end.seconds, d = new Time(); d.ticks = String(tm(G[name].start).ticks - Number(k.start.ticks));
                if (G[name].start < k.start.seconds) { k.move(d); k.end = tm(G[name].end !== undefined ? G[name].end : endWas); }
                else { k.end = tm(G[name].end !== undefined ? G[name].end : endWas); k.move(d); k.end = tm(G[name].end !== undefined ? G[name].end : endWas); }
                out.push(name + " re-placed " + k.start.seconds.toFixed(2) + "-" + k.end.seconds.toFixed(2));
            } else {
                var last = hits[0];
                for (var m = 1; m < hits.length; m++) if (hits[m].c.end.seconds > last.c.end.seconds) last = hits[m];
                last.c.end = tm(G[name].end);
                out.push(name + " end -> " + last.c.end.seconds.toFixed(2));
            }
        } catch (e) { out.push(name + " ERR " + e); }
    }
    return out.join(" | ");
})();
