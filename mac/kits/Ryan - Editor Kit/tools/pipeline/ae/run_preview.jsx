// run_preview.jsx -- rebuild BODY_02 (premium), then render both pilot scenes to _review/preview/*.mp4.
var PREMIUM_ONLY = ["BODY_02_SWIPE_CLICK"];
var __r1 = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/build_premium.jsx"));
var PREVIEW = ["BODY_01_PROMISE_IN", "BODY_02_SWIPE_CLICK_IN"];
var __r2 = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/render_preview.jsx"));
__r1 + " || " + __r2;
