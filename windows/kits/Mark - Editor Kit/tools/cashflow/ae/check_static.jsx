(function () {
    var cams = { HOST: 1, ZOOM: 1, PUSH: 1, SHAKE: 1, CTRL_pushin: 1, SLAM: 1, NET_SHAKE: 1 }, bad = [], n = 0, caps = 0, strokes = 0;
    for (var i = 1; i <= app.project.numItems; i++) {
        var c = app.project.item(i); if (!(c instanceof CompItem) || !(c.name.indexOf("HOOK_") === 0 || c.name.indexOf("BODY_") === 0)) continue; n++;
        for (var j = 1; j <= c.numLayers; j++) {
            var L = c.layer(j);
            if (cams[L.name]) { var sk = L.property("Scale").numKeys, pk = L.property("Position").numKeys; if (sk || pk) bad.push(c.name + "/" + L.name + " s" + sk + " p" + pk); }
            if (L.name === "FLASH") bad.push(c.name + " FLASH");
            if (L.name.indexOf("CAP_") === 0) { caps++; try { if (L.property("Source Text").value.applyStroke) strokes++; } catch (e) {} }
        }
    }
    return "comps " + n + " | camera/impact keys " + bad.length + (bad.length ? ": " + bad.join("; ") : "") + " | captions " + caps + " with stroke " + strokes;
})();
