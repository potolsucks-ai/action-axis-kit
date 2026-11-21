// run_rev3.jsx -- client notes 2026-10-23 (Ryan.pdf): rebuild HOOK_02 + the body scenes the notes touch, stills to _review/rev3.
HOOK_ONLY = ["HOOK_02_WHO"];
var __h = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/build_hook.jsx"));
HOOK_ONLY = null;
UI = undefined; PREMIUM_ONLY = null;
var __a = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/run_premium1.jsx"));
UI.CUES = []; P2 = ["BODY_04_5P_RAIL", "BODY_07_PLAN_BULLETS", "BODY_10_ALBUM", "BODY_12_COURSE", "BODY_14_OUTRO", "BODY_15_FUNNEL", "BODY_16_RECAP", "BODY_17_CTA"]; P2TAG = "REV3"; P2DIR = "rev3";
var __b = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/run_premium2.jsx"));
__h + " ## " + __a + " ## " + __b;
