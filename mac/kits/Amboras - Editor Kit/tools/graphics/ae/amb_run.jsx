// amb_run.jsx - builds the comps listed in BUILD_LIST, audits, grabs frames, saves.
var SCR = "/Volumes/1TB /Action Axis/Amboras/AE/scripts/";
$.evalFile(new File(SCR + "amb_build.jsx"));
var cfg = new File(SCR + "run_cfg.txt"); cfg.open("r"); var lines = cfg.read().split("\n"); cfg.close();
var GRAB = "/Volumes/1TB /Action Axis/Amboras/_review/ae_frames/";
new Folder(GRAB).create();
app.beginUndoGroup("AMB build");
for (var i = 0; i < lines.length; i++) {
    var ln = lines[i].replace(/^\s+|\s+$/g, ""); if (!ln) continue;
    var parts = ln.split("|"), name = parts[0];
    try {
        var rep;
        if (name.indexOf("FX") == 0) {
            var spec = { name: name, t0: +parts[1], t1: +parts[2], items: [] };
            var its = parts[3].split(";");
            for (var k = 0; k < its.length; k++) { var a = its[k].split(","); spec.items.push({ type: a[0], x: +a[1], y: +a[2], w: +a[3], h: +a[4], t: +a[5], tw: +a[6] }); }
            rep = B.FX(spec);
        } else rep = B[name]();
        log(name + " AUDIT " + rep.split("\n")[0]);
        if (rep.indexOf("\n") >= 0) log("   " + rep.split("\n").slice(1, 8).join(" | "));
        var comp = findItem(name) || findItem("TXT_" + name);
        var ts = (parts[1] && name.indexOf("FX") != 0) ? parts[1].split(",") : [];
        if (name.indexOf("FX") == 0) ts = [String(Math.min(comp.duration - 0.05, 1.0))];
        for (var g = 0; g < ts.length; g++) {
            var t = Math.min(+ts[g], comp.duration - comp.frameDuration);
            comp.saveFrameToPng(t, new File(GRAB + comp.name + "_" + ("000" + Math.round(t * 100)).slice(-5) + ".png"));
        }
    } catch (e) { log(name + " ERROR " + e.toString() + " line " + e.line); }
}
app.endUndoGroup();
app.project.save();
var lf = new File(SCR + "run_log.txt"); lf.open("w"); lf.write(LOG.join("\n")); lf.close();
