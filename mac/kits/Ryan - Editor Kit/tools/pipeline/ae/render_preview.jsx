// render_preview.jsx -- render the given _IN comps (global PREVIEW = ["BODY_01_PROMISE_IN", ...]) to H.264 MP4 in _review/preview/ (silent; audio is muxed after).
(function () {
    var L = (typeof PREVIEW !== "undefined") ? PREVIEW : [], RQ = app.project.renderQueue, out = [], dir = "F:/Adobe PR X Claude/template/_review/preview/";
    new Folder(dir).create();
    for (var k = RQ.numItems; k >= 1; k--) if (RQ.item(k).status !== RQItemStatus.DONE) RQ.item(k).remove();
    for (var i = 0; i < L.length; i++) {
        var c = null; for (var j = 1; j <= app.project.numItems; j++) { var it = app.project.item(j); if (it instanceof CompItem && it.name === L[i]) c = it; }
        if (!c) { out.push("missing " + L[i]); continue; }
        var rq = RQ.items.add(c), om = rq.outputModule(1), tpl = null, T = om.templates;
        for (var t = 0; t < T.length; t++) if (/H\.264/.test(T[t]) && /Match/.test(T[t])) { tpl = T[t]; break; }
        if (!tpl) for (var t2 = 0; t2 < T.length; t2++) if (/H\.264/.test(T[t2])) { tpl = T[t2]; break; }
        if (tpl) om.applyTemplate(tpl); else out.push("no H.264 template");
        om.file = new File(dir + L[i] + ".mp4"); out.push(L[i] + " -> " + (tpl || "default"));
    }
    RQ.render();
    return out.join(" | ") + " | rendered";
})();
