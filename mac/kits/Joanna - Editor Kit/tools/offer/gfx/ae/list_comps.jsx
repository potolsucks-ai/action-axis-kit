(function () { var o = [app.project.file ? app.project.file.fsName : "unsaved"];
  for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && /^(U|I)\d\d/.test(it.name)) o.push(it.name + ":" + it.numLayers + "L:" + it.duration.toFixed(2)); }
  var f = new File("F:/Adobe PR X Claude/Joanna/_work/gfx/out/list.txt"); f.open("w"); f.write(o.join("\n")); f.close(); })();
