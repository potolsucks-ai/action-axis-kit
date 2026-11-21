// run_premium.jsx -- build the premium real-UI scenes, then review stills into _review/prem2.
var PREMIUM_ONLY = ["BODY_01_PROMISE", "BODY_02_SWIPE_CLICK"];
var __r1 = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/build_premium.jsx"));
var STILLS_DIR = "prem2";
new Folder("F:/Adobe PR X Claude/template/_review/" + STILLS_DIR).create();
var STILLS = [];
(function () {
    var T1 = [0.6, 1.8, 9.2, 14.2, 16.0, 18.3, 19.5], T2 = [0.8, 3.0, 4.2, 7.3, 9.8, 11.4, 12.3, 13.4, 15.8, 17.8];
    for (var i = 0; i < T1.length; i++) STILLS.push(["BODY_01_PROMISE_IN", T1[i]]);
    for (var j = 0; j < T2.length; j++) STILLS.push(["BODY_02_SWIPE_CLICK_IN", T2[j]]);
})();
var __r2 = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/stills.jsx"));
__r1 + " || " + String(__r2).split(" | ").length + " stills";
