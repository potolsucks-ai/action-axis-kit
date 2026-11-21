// dump_r2.jsx - Revision 02 check: every enabled clip on every video track of Main in a frame range
var DR2 = function (outPath, lo, hi) {
    var s = SC.seqByName("Main"), L = [];
    for (var t = 0; t < s.videoTracks.numTracks; t++) {
        var tr = s.videoTracks[t];
        for (var i = 0; i < tr.clips.numItems; i++) {
            var c = tr.clips[i]; if (c.disabled) continue;
            var a = SC.fr(c.start), b = SC.fr(c.end); if (b <= lo || a >= hi) continue;
            var pi = c.projectItem, mp = ""; try { mp = pi ? pi.getMediaPath() : ""; } catch (e) {}
            var fx = []; for (var k = 0; k < c.components.numItems; k++) fx.push(c.components[k].displayName);
            L.push([t + 1, a, b, c.inPoint.seconds.toFixed(3), c.name.replace(/\|/g, "/"), mp.split("/").pop(), fx.join(",")].join("|"));
        }
    }
    var F = new File(outPath); F.encoding = "UTF-8"; F.open("w"); F.lineFeed = "Unix"; F.write(L.join("\n")); F.close();
    return L.length;
};
