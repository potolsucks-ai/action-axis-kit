// 2026-10-17 client brief retheme (Plex Mono / brand palette / red-pen marks). HOOK_01_THESIS is NOT rebuilt (user: "don't touch HOOK_01_THESIS").
var HOOK_ONLY = ["HOOK_04_DISCLAIMER"];
var __a = $.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/build_hook.jsx"));
HOOK_ONLY = ["HOOK_06_PNL", "HOOK_07_ROADMAP", "HOOK_08_CAPTION"];
var __h = $.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/build_hook2.jsx"));
HOOK_ONLY = undefined; BODY_ONLY = undefined;
var BANGER_ONLY = ["HOOK_02_PROFIT", "HOOK_03_NAMETAG", "HOOK_05_TITLE"];
var __g = $.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/build_banger.jsx"));
BANGER_ONLY = undefined;
var __b = $.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/build_body.jsx"));
app.project.save();
"SANS " + CF.SANS + " || HOOK: " + __a + " || HOOK2: " + __h + " || BANGER: " + __g + " || BODY: " + __b + " || LOG " + CF.LOG.slice(0, 6).join("; ");
