// run_body.jsx -- GPU renderer check, build the body comps, then review stills (3 per scene) into _review/body1 (or global STILLS_DIR).
var __g = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/gpu_info.jsx"));
var __r1 = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/build_body.jsx"));
var STILLS_DIR = "body2";   // body1 = first build (font fallback), body2 = Inter 18pt rebuild
new Folder("F:/Adobe PR X Claude/template/_review/" + STILLS_DIR).create();
var STILLS = (function () {
    var f = new File("F:/Adobe PR X Claude/template/_pipeline/data/body_scenes.json"); f.open("r"); var J = eval("(" + f.read() + ")"); f.close();
    var o = [], only = (typeof BODY_ONLY !== "undefined" && BODY_ONLY) ? BODY_ONLY : null;
    for (var i = 0; i < J.length; i++) {
        if (only) { var ok = false; for (var k = 0; k < only.length; k++) if (only[k] === J[i][0]) ok = true; if (!ok) continue; }
        var d = J[i][2] - J[i][1];
        o.push([J[i][0] + "_IN", Math.round(d * 0.35 * 25) / 25], [J[i][0] + "_IN", Math.round(d * 0.7 * 25) / 25], [J[i][0] + "_IN", Math.round((d - 0.6) * 25) / 25]);
    }
    return o;
})();
var __r2 = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/stills.jsx"));
__g + " || " + __r1 + " || " + String(__r2).split(" | ").length + " stills";
