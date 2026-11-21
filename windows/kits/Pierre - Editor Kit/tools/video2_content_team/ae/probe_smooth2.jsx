(function () {
    var o = [];
    for (var i = 1; i <= app.project.numItems; i++) {
        var c = app.project.item(i); if (!(c instanceof CompItem) || !/^(S17|S22|S25_|S28|S32_)/.test(c.name)) continue;
        var rigL = 0, mb = 0, sample = "";
        for (var j = 1; j <= c.numLayers; j++) { var l = c.layer(j); if (/^(CAM_Shake|ZOOM_)/.test(l.name)) rigL++; if (l.motionBlur) mb++;
            if (!sample) { var p = l.property("ADBE Transform Group").property("ADBE Position"); if (p.numKeys >= 2 && l.name.indexOf("TXT_") === 0) { var e1 = p.keyOutTemporalEase(1)[0], e2 = p.keyInTemporalEase(2)[0]; sample = l.name + " out " + e1.influence.toFixed(0) + "% / in " + e2.influence.toFixed(0) + "% type " + p.keyOutInterpolationType(1); } } }
        o.push(c.name + ": rig layers " + rigL + ", motion-blur layers " + mb + ", comp MB " + c.motionBlur + " | " + sample);
    }
    return o.join(" || ");
})();
