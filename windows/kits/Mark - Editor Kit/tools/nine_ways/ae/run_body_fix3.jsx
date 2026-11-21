// 2026-10-19: B14/B24/B38 start where their content starts; new host captions B41/B42 before B14/B24. Rebuild, save, stills -> _review/body3/
var BODY_ONLY = ["B14_ASSET_STOCK", "B24_CCORP", "B38_WRITEOFFS", "B41_BUYSIDE", "B42_TWICE"];
var __rr = String($.evalFile(new File("F:/Adobe PR X Claude/9 ways/_pipeline/ae/build_body.jsx"))).substr(0, 400);
app.project.save();
var STILLS_DIR = "body3", STILLS = [];
for (var __i = 0; __i < BODY_ONLY.length; __i++) for (var __k = 1; __k <= app.project.numItems; __k++) { var __c = app.project.item(__k); if (__c instanceof CompItem && __c.name === BODY_ONLY[__i]) { STILLS.push([__c.name, 1.5]); STILLS.push([__c.name, Math.max(0, __c.duration - 0.45)]); } }
new Folder("F:/Adobe PR X Claude/9 ways/_review/body3").create();
__rr + " || " + $.evalFile(new File("F:/Adobe PR X Claude/9 ways/_pipeline/ae/stills.jsx"));
