// verify_save.jsx -- set VS_PATH (new project file, must not exist) before evalFile: checks every placed clip against data/placement.json, then saveAs
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ppro/place_v2.jsx"));
(function () {
    var f = new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/placement.json"); f.open("r"); var P = eval(f.read()); f.close();
    var s = PV.seq(), bad = [];
    for (var j = 0; j < P.length; j++) {
        var V = s.videoTracks[P[j][3]], ok = false;
        for (var q = 0; q < V.clips.numItems; q++) { var c = V.clips[q]; if (c.name.split("/")[0] === P[j][0] && Math.abs(c.start.seconds - P[j][1]) < 0.03 && Math.abs(c.end.seconds - P[j][2]) < 0.03) ok = true; }
        if (!ok) bad.push(P[j][0]);
    }
    if (new File(VS_PATH).exists) return "EXISTS " + VS_PATH;
    app.project.saveAs(VS_PATH);
    return (bad.length ? "MISMATCH " + bad.join(",") : "all " + P.length + " clips ok") + " | saved " + app.project.path + " " + new File(VS_PATH).length;
})();
