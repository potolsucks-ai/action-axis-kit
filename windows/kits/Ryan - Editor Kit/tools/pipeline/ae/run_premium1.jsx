// run_premium1.jsx -- rebuild BODY_01 + BODY_02 (build_premium.jsx) and write their SFX cues to data/premium_sfx_P1.json.
var PREMIUM_ONLY = ["BODY_01_PROMISE", "BODY_02_SWIPE_CLICK"];
var __r1 = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/build_premium.jsx"));
__r1 + " || " + UI.writeCues("F:/Adobe PR X Claude/template/_pipeline/data/premium_sfx_P1.json");
