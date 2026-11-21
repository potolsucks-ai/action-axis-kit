// cta_extract.jsx - pulls the exact Amboras 1 CTA comp ("Amboras Linked Comp 03") into its own small project.
// Works on a scratch COPY of Amboras 1/AE/Amboras.aep (the original is never opened or saved):
// open copy -> log the comp -> reduce to that comp -> save as AE/Assets/CTA/A1_CTA_LinkedComp03.aep -> reopen Amboras 2.aep.
var ROOT = "/Volumes/1TB /Action Axis/Amboras/Amboras 2/";
var COPY = "/PATH/TO/SCRATCH/A1_copy.aep";
var OUT = new File(ROOT + "AE/Scripts/cta_extract_log.txt"); OUT.encoding = "UTF-8"; OUT.lineFeed = "Unix"; OUT.open("w");
function log(s) { OUT.writeln(s); }
function dumpProp(g, ind) {
    for (var i = 1; i <= g.numProperties; i++) {
        var p = g.property(i);
        if (p.propertyType == PropertyType.PROPERTY) {
            if (p.numKeys > 0) {
                var ks = [];
                for (var k = 1; k <= p.numKeys; k++) { var v = p.keyValue(k); ks.push(p.keyTime(k).toFixed(3) + "=" + (v && v.toString ? v.toString() : v)); }
                log(ind + p.name + " KEYS " + ks.join("  "));
            } else if (p.expressionEnabled) log(ind + p.name + " EXPR " + p.expression.substr(0, 200));
        } else dumpProp(p, ind + "  ");
    }
}
try {
    app.project.save();
    app.open(new File(COPY));
    var c = null;
    for (var i = 1; i <= app.project.numItems; i++) if (app.project.item(i) instanceof CompItem && app.project.item(i).name == "Amboras Linked Comp 03") c = app.project.item(i);
    log("comp " + c.name + " " + c.width + "x" + c.height + " fps " + c.frameRate + " dur " + c.duration + " (" + Math.round(c.duration * c.frameRate) + " f) layers " + c.numLayers);
    for (var l = 1; l <= c.numLayers; l++) {
        var L = c.layer(l);
        log("L" + l + " " + L.name + " in " + L.inPoint.toFixed(3) + " out " + L.outPoint.toFixed(3) + " start " + L.startTime.toFixed(3) + (L.source ? " src " + L.source.name + (L.source.file ? " " + L.source.file.fsName : "") : "") + (L instanceof TextLayer ? " TEXT '" + L.property("Source Text").value.text + "' font " + L.property("Source Text").value.font : ""));
        dumpProp(L, "    ");
    }
    app.project.reduceProject([c]);
    var items = []; for (i = 1; i <= app.project.numItems; i++) items.push(app.project.item(i).name);
    log("reduced items: " + items.join(" | "));
    app.project.save(new File(ROOT + "AE/Assets/CTA/A1_CTA_LinkedComp03.aep"));
    log("saved reduced copy");
} catch (e) { log("ERR line " + e.line + ": " + e); }
try { app.open(new File(ROOT + "AE/Amboras 2.aep")); log("reopened " + app.project.file.fsName); } catch (e2) { log("ERR reopen " + e2); }
OUT.close();
