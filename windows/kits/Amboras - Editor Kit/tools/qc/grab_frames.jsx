// grab11.jsx - save PNG frames of comps: GRAB = [[compName, frame], ...] set before evalFile
var FD = 1001 / 24000, D = "/Volumes/1TB /Action Axis/Amboras/Amboras 2/_review/phase11/ae/";
function find(n) { for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name == n) return it; } return null; }
for (var i = 0; i < GRAB.length; i++) { var c = find(GRAB[i][0]); if (c) c.saveFrameToPng(GRAB[i][1] * FD, new File(D + GRAB[i][0].replace(/[^A-Za-z0-9_]/g, "_") + "_" + GRAB[i][1] + ".png")); }
