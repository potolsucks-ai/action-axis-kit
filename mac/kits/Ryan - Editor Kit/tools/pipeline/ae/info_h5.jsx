(function () {
    var o = ["aep " + app.project.file.fsName + " dirty " + app.project.dirty];
    for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i);
        if (it instanceof CompItem && it.name.indexOf("HOOK_05") === 0) { var L = []; for (var k = 1; k <= it.numLayers; k++) L.push(it.layer(k).name); o.push(it.name + " " + it.width + "x" + it.height + " " + it.duration.toFixed(2) + " L" + it.numLayers + ": " + L.join(",")); } }
    return o.join("\n");
})();
