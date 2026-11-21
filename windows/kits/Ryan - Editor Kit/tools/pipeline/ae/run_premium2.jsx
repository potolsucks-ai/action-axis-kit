// run_premium2.jsx -- build premium scenes (global P2 = list, or all), write their SFX cues (data/premium_sfx_<tag>.json), review stills (6 per scene) to _review/<P2DIR>.
var PREMIUM_ONLY = (typeof P2 !== "undefined") ? P2 : null;
var __r1 = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/build_premium2.jsx"));
var __c = UI.writeCues("F:/Adobe PR X Claude/template/_pipeline/data/premium_sfx_" + (typeof P2TAG !== "undefined" ? P2TAG : "all") + ".json");
var STILLS_DIR = (typeof P2DIR !== "undefined") ? P2DIR : "prem3";
new Folder("F:/Adobe PR X Claude/template/_review/" + STILLS_DIR).create();
var STILLS = [];
(function () {
    var f = new File("F:/Adobe PR X Claude/template/_pipeline/data/body_scenes.json"); f.open("r"); var J = eval("(" + f.read() + ")"); f.close();
    for (var i = 0; i < J.length; i++) {
        var ok = !PREMIUM_ONLY; if (PREMIUM_ONLY) for (var k = 0; k < PREMIUM_ONLY.length; k++) if (PREMIUM_ONLY[k] === J[i][0]) ok = true;
        if (!ok) continue; var d = J[i][2] - J[i][1];
        var fr = [0.08, 0.25, 0.42, 0.6, 0.78, 0.97]; for (var j = 0; j < fr.length; j++) STILLS.push([J[i][0] + "_IN", Math.round(d * fr[j] * 25) / 25]);
    }
})();
var __r2 = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/stills.jsx"));
__r1 + " || " + __c + " || " + String(__r2).split(" | ").length + " stills";
