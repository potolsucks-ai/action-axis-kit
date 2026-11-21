(function () {
    var o = [];
    for (var k = 1; k <= app.project.numItems; k++) {
        var c = app.project.item(k); if (!(c instanceof CompItem) || c.name !== "BODY_14_R2_DIP") continue;
        for (var i = 1; i <= c.numLayers; i++) {
            var l = c.layer(i); if (l.name.indexOf("PEN") !== 0) continue;
            var s = [];
            try { s.push("opa " + l.property("Opacity").value); } catch (e) { s.push("opaERR"); }
            try { s.push("pos " + l.property("Position").value.join(",")); } catch (e) { s.push("posERR " + e.message); }
            try { s.push("parent " + (l.parent ? l.parent.name : "-")); } catch (e) { s.push("parERR"); }
            try { var cs = l.property("Contents").property(1).property("Contents"); var v = cs.property(1).property("Path").value.vertices; s.push("v0 " + String(v[0]) + " v5 " + String(v[5]) + " n " + v.length); } catch (e) { s.push("pathERR " + e.message); }
            try { var tr = l.property("Contents").property(1).property("Contents").property("ADBE Vector Filter - Trim").property("End"); s.push("endKeys " + tr.numKeys + " k1 " + tr.keyTime(1) + "=" + tr.keyValue(1) + " k2 " + tr.keyTime(2) + "=" + tr.keyValue(2)); } catch (e) { s.push("trimERR " + e.message); }
            o.push(l.name + " #" + i + " " + s.join(" | "));
        }
    }
    return o.join(" || ") || "no PEN layers";
})();
