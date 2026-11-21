// PORTRAIT_MASTER: 400x500 comp, timeline-time aligned. One layer per camera A-roll clip of the CURRENT timeline (data/inv/V3.txt), taken from the ProRes proxies
// (960x540, frame-identical to the 4K originals). Scene comps include this comp with startTime = -sceneStart, so the portrait always shows the host exactly as on V3.
$.evalFile(new File("F:/Adobe PR X Claude/allegory1/_pipeline/ae/lib.jsx"));
(function () {
    var LOG = [], ERR = [];
    var PROXY = { "C0170.MP4": "F:/Adobe PR X Claude/allegory1/Footage/Proxies/C0170_Proxy.mov", "C0171.mp4": "F:/Adobe PR X Claude/allegory1/Footage/Proxies/C0171_Proxy.mov", "C0172.MP4": "F:/Adobe PR X Claude/allegory1/Footage/Proxies/C0172_Proxy.mov" };
    var CROP = (typeof PORTRAIT_CROP !== "undefined") ? PORTRAIT_CROP : [485, 238];   // crop centre in proxy pixels (960x540)
    var SC = (typeof PORTRAIT_SCALE !== "undefined") ? PORTRAIT_SCALE : 118;          // % : 400x500 card shows ~339x424 proxy px
    var FROM = (typeof PORTRAIT_FROM !== "undefined") ? PORTRAIT_FROM : 30.0;
    function footageFor(path) {
        var want = new File(path).fsName.toLowerCase();
        for (var i = 1; i <= app.project.numItems; i++) { var x = app.project.item(i); if (x instanceof FootageItem && x.file && x.file.fsName.toLowerCase() === want) return x; }
        return app.project.importFile(new ImportOptions(new File(path)));
    }
    try {
        var f = new File("F:/Adobe PR X Claude/allegory1/_pipeline/data/inv/V3.txt"); f.encoding = "UTF-8"; f.open("r"); var lines = f.read().split("\n"); f.close();
        var total = 0; for (var q = 0; q < lines.length; q++) { var pp = lines[q].split("|"); if (pp.length >= 7) total = Math.max(total, parseFloat(pp[2])); }
        var old = A1.compsNamed("PORTRAIT_MASTER"), c;
        if (old.length) { c = old[0]; while (c.numLayers > 0) c.layer(1).remove(); c.duration = total + 1; }
        else c = app.project.items.addComp("PORTRAIT_MASTER", 400, 500, 1, total + 1, 25);
        c.bgColor = [0.1, 0.1, 0.1];
        var cache = {}, n = 0;
        for (var i = 0; i < lines.length; i++) {
            var p = lines[i].split("|"); if (p.length < 7) continue;
            var name = p[0], s = parseFloat(p[1]), e = parseFloat(p[2]), inn = parseFloat(p[3]);
            if (!PROXY[name] || e <= FROM) continue;
            var fi = cache[name] || (cache[name] = footageFor(PROXY[name]));
            var l = c.layers.add(fi);
            l.audioEnabled = false;
            l.startTime = s - inn;                    // layer time 0 = source time 0
            l.inPoint = Math.max(s, FROM - 1); l.outPoint = e;
            l.property("Anchor Point").setValue(CROP);
            l.property("Position").setValue([200, 250]);
            l.property("Scale").setValue([SC, SC]);
            l.name = "P_" + name.substring(0, 5) + "_" + s.toFixed(2);
            n++;
        }
        LOG.push("layers " + n + " comp dur " + c.duration.toFixed(1));
        app.project.save(new File("F:/Adobe PR X Claude/allegory1/ae/Pieree.aep"));
    } catch (e) { ERR.push(e.toString() + " line " + e.line); }
    return A1.ser({ ok: ERR.length === 0, log: LOG, errors: ERR });
})();
