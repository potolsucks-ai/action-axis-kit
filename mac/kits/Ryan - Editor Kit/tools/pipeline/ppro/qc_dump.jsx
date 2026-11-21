// qc_dump.jsx -- write every clip of sequence Main (all tracks: start, end, in, out, name, enabled, offline, motion scale/pos for V1) to data/qc_timeline.json.
(function () {
    var s = null; for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === "Main") s = app.project.sequences[i];
    function q(x) { return '"' + String(x).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"'; }
    function dump(T, kind, ti) {
        var o = [];
        for (var k = 0; k < T.clips.numItems; k++) {
            var c = T.clips[k], off = false, en = true, mo = "";
            try { off = c.projectItem && c.projectItem.isOffline(); } catch (e) {}
            try { en = c.isDisabled ? !c.isDisabled() : true; } catch (e2) {}
            if (kind === "V" && ti === 0) try { var m = c.components[1]; mo = ',"sc":' + m.properties[1].getValue() + ',"px":' + m.properties[0].getValue()[0]; } catch (e3) {}
            o.push('{"k":' + q(kind + (ti + 1)) + ',"n":' + q(c.name) + ',"s":' + c.start.seconds + ',"e":' + c.end.seconds + ',"i":' + c.inPoint.seconds + ',"o":' + c.outPoint.seconds + ',"off":' + (off ? 1 : 0) + ',"en":' + (en ? 1 : 0) + mo + "}");
        }
        return o;
    }
    var all = [];
    for (var v = 0; v < s.videoTracks.numTracks; v++) all = all.concat(dump(s.videoTracks[v], "V", v));
    for (var a = 0; a < s.audioTracks.numTracks; a++) all = all.concat(dump(s.audioTracks[a], "A", a));
    var f = new File("F:/Adobe PR X Claude/template/_pipeline/data/qc_timeline.json"); f.encoding = "UTF-8"; f.open("w"); f.write("[" + all.join(",\n") + "]"); f.close();
    return "wrote " + all.length + " clips";
})();
