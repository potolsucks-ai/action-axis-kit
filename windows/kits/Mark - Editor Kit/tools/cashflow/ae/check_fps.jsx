$.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/lib.jsx"));
(function () {
    var bad = [], n = 0, notFps = 0;
    for (var i = 1; i <= app.project.numItems; i++) {
        var it = app.project.item(i); if (!(it instanceof CompItem)) continue; n++;
        if (Math.abs(it.frameRate - 25) > 0.001) { notFps++; bad.push(it.name + " fps " + it.frameRate); }
        var p = CF.PLACED[it.name];
        if (p && Math.abs((p[1] - p[0]) - it.duration) > 0.021) bad.push(it.name + " dur " + it.duration.toFixed(3) + " vs clip " + (p[1] - p[0]).toFixed(3));
    }
    return "comps " + n + " | not 25 fps " + notFps + " | issues " + bad.length + " " + bad.slice(0, 12).join("; ");
})();
