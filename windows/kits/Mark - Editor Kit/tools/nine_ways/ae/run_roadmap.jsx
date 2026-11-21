// 2026-10-19: cumulative roadmap (ways covered stay sharp). Rebuild the 9 roadmap comps in place (same lengths), stills -> _review/roadmap/
var BODY_ONLY = ["B01_ROADMAP", "B07_ROADMAP", "B12_ROADMAP", "B17_ROADMAP", "B20_ROADMAP", "B25_ROADMAP", "B29_ROADMAP", "B32_ROADMAP", "B37_ROADMAP"];
var __rr = String($.evalFile(new File("F:/Adobe PR X Claude/9 ways/_pipeline/ae/build_body.jsx"))).substr(0, 500);
app.project.save();
var STILLS_DIR = "roadmap", STILLS = [];
for (var __i = 0; __i < BODY_ONLY.length; __i++) for (var __k = 1; __k <= app.project.numItems; __k++) { var __c = app.project.item(__k); if (__c instanceof CompItem && __c.name === BODY_ONLY[__i]) STILLS.push([__c.name, Math.max(0, __c.duration - 0.45)]); }
new Folder("F:/Adobe PR X Claude/9 ways/_review/roadmap").create();
__rr + " || " + $.evalFile(new File("F:/Adobe PR X Claude/9 ways/_pipeline/ae/stills.jsx"));
