// read_timeline.jsx -- dump V1/A1 of the edit sequence to data/timeline_actual_new.json
// v: [start, end, srcIn, srcOut, mediaIdx, scale, posX px, posY px] ; a: [start, end, srcIn, mediaIdx] ; media: [paths]
(function () {
    var TK = 254016000000, s = app.project.activeSequence, media = [], o = { v: [], a: [], media: media, end: s.end / TK };
    function mi(cl) { var p = ""; try { p = cl.projectItem.getMediaPath(); } catch (e) {} for (var i = 0; i < media.length; i++) if (media[i] === p) return i; media.push(p); return media.length - 1; }
    function r(x) { return Math.round(x * 1000) / 1000; }
    var vt = s.videoTracks[0];
    for (var i = 0; i < vt.clips.numItems; i++) {
        var c = vt.clips[i], sc = 100, px = 0.5, py = 0.5;
        try { var cs = c.components; for (var k = 0; k < cs.numItems; k++) if (cs[k].displayName === "Motion") { sc = cs[k].properties[1].getValue(); var pv = cs[k].properties[0].getValue(); px = pv[0]; py = pv[1]; break; } } catch (e2) {}
        o.v.push([r(c.start.seconds), r(c.end.seconds), r(c.inPoint.seconds), r(c.outPoint.seconds), mi(c), sc, Math.round(px * 1920 * 100) / 100, Math.round(py * 1080 * 100) / 100]);
    }
    var at = s.audioTracks[0];
    for (var j = 0; j < at.clips.numItems; j++) { var a = at.clips[j]; o.a.push([r(a.start.seconds), r(a.end.seconds), r(a.inPoint.seconds), mi(a)]); }
    var f = new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/timeline_actual_new.json"); f.encoding = "UTF-8"; f.open("w");
    var parts = []; for (var q = 0; q < o.v.length; q++) parts.push("[" + o.v[q].join(",") + "]");
    var pa = []; for (var q2 = 0; q2 < o.a.length; q2++) pa.push("[" + o.a[q2].join(",") + "]");
    var pm = []; for (var q3 = 0; q3 < media.length; q3++) pm.push('"' + media[q3].replace(/\\/g, "/") + '"');
    f.write('{"end":' + r(o.end) + ',"media":[' + pm.join(",") + '],"v":[' + parts.join(",") + '],"a":[' + pa.join(",") + ']}'); f.close();
    return "v " + o.v.length + " a " + o.a.length + " media " + media.length + " end " + r(o.end);
})();
