// 2026-10-16 notes: HOOK_06 calculation, then every body comp on the current timeline (PiP lipsync, BODY_05 overlap, BODY_08 note, BODY_15 longer)
var HOOK_ONLY = ["HOOK_06_PNL"];
var __h = $.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/build_hook2.jsx"));
HOOK_ONLY = undefined; BODY_ONLY = undefined;
var __b = $.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/build_body.jsx"));
app.project.save();
"HOOK2: " + __h + " || BODY: " + __b;
