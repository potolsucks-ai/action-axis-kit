// rebuild every comp at 25 fps: disclaimer (build_hook.jsx), P&L/roadmap/cash-vs-P&L (build_hook2.jsx), the banger hook 0-29.32 (build_banger.jsx), body (build_body.jsx)
var HOOK_ONLY = ["HOOK_04_DISCLAIMER"];
var __a = $.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/build_hook.jsx"));
HOOK_ONLY = ["HOOK_06_PNL", "HOOK_07_ROADMAP", "HOOK_08_CAPTION"];
var __h = $.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/build_hook2.jsx"));
HOOK_ONLY = undefined; BODY_ONLY = undefined; BANGER_ONLY = undefined;
var __g = $.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/build_banger.jsx"));
var __b = $.evalFile(new File("F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/ae/build_body.jsx"));
"HOOK: " + __a + " || HOOK2: " + __h + " || BANGER: " + __g + " || BODY: " + __b;
