// stills_fontcheck.jsx -- stills of BODY_01/02 into _review/premF + which fonts the body comps' text layers use (counts per PostScript name).
var STILLS_DIR = "premF", STILLS = [];
(function () { var T1 = [1.6, 5.6, 9.6, 14.2, 16.4, 18.4, 19.5], T2 = [1.4, 4.4, 7.4, 10.6, 12.4, 14.2, 17.6]; for (var i = 0; i < T1.length; i++) STILLS.push(["BODY_01_PROMISE_IN", T1[i]]); for (var j = 0; j < T2.length; j++) STILLS.push(["BODY_02_SWIPE_CLICK_IN", T2[j]]); })();
var __s = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/stills.jsx"));
(function () {
    var cnt = {};
    for (var i = 1; i <= app.project.numItems; i++) {
        var c = app.project.item(i); if (!(c instanceof CompItem) || !/^BODY_.*(_UI|_IN|_PLAYER|_PAGE|_FEED)$/.test(c.name)) continue;
        for (var k = 1; k <= c.numLayers; k++) { var L = c.layer(k); if (!(L instanceof TextLayer)) continue; var f = L.property("Source Text").value.font; cnt[f] = (cnt[f] || 0) + 1; }
    }
    var o = []; for (var f2 in cnt) o.push(f2 + "=" + cnt[f2]);
    return String(__s).split(" | ").length + " stills | fonts: " + o.join(", ");
})();
