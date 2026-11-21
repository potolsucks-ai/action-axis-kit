// 2026-10-19: back to the first colour theme (amber accent, red pen). Rebuild every hook + body comp in place, save, stills -> _review/recolor/
var __ro = [];
function __run(p) { try { return String($.evalFile(new File(p))).substr(0, 500); } catch (e) { return "ERR " + p + " " + e.toString() + " line " + e.line; } }
__ro.push("H: " + __run("F:/Adobe PR X Claude/9 ways/_pipeline/ae/build_hook.jsx"));
__ro.push("B: " + __run("F:/Adobe PR X Claude/9 ways/_pipeline/ae/build_body.jsx"));
try { app.project.save(); __ro.push("saved"); } catch (e) { __ro.push("save ERR " + e); }
var STILLS_DIR = "recolor";
var STILLS = [["HOOK_01_OPEN", 3.4], ["HOOK_02_RULES", 10.4], ["HOOK_03_ADVICE", 5.5], ["HOOK_04_NAMETAG", 7.9], ["HOOK_05_ROADMAP", 9.25]];
for (var __k = 1; __k <= app.project.numItems; __k++) { var __c = app.project.item(__k); if (__c instanceof CompItem && /^B\d\d_/.test(__c.name)) STILLS.push([__c.name, Math.max(0, __c.duration - 0.45)]); }
new Folder("F:/Adobe PR X Claude/9 ways/_review/recolor").create();
__ro.push("S: " + __run("F:/Adobe PR X Claude/9 ways/_pipeline/ae/stills.jsx").split("|").length);
__ro.join(" || ");
