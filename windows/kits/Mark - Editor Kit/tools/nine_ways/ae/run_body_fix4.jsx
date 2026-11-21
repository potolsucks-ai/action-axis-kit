// 2026-10-19 user notes on V7: B08 labels off the shapes, B10 builds with the sentence, B24 split (problem) + B44 (fix), B43 CTA; B03/B31 = same flow label rule.
var BODY_ONLY = ["B03_ENTITY_MAP", "B08_FLOW", "B10_ARMS", "B24_CCORP", "B44_CCORP_FIX", "B31_VALUATION", "B43_CTA"];
var __rr = String($.evalFile(new File("F:/Adobe PR X Claude/9 ways/_pipeline/ae/build_body.jsx"))).substr(0, 500);
app.project.save();
var STILLS_DIR = "body4", STILLS = [];
for (var __i = 0; __i < BODY_ONLY.length; __i++) for (var __k = 1; __k <= app.project.numItems; __k++) { var __c = app.project.item(__k); if (__c instanceof CompItem && __c.name === BODY_ONLY[__i]) { STILLS.push([__c.name, Math.min(5, __c.duration / 2)]); STILLS.push([__c.name, Math.max(0, __c.duration - 0.45)]); } }
new Folder("F:/Adobe PR X Claude/9 ways/_review/body4").create();
__rr + " || " + $.evalFile(new File("F:/Adobe PR X Claude/9 ways/_pipeline/ae/stills.jsx"));
