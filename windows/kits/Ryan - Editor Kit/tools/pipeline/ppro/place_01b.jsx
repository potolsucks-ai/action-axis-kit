// place_01b.jsx -- Save As Template_V9, import BODY_01B_DELIVER (Dynamic Link) and put it on V2 in the gap 77.88-85.32 (only if that gap is empty).
$.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ppro/place_ae.jsx"));
(function () {
    var p = "F:\\Adobe PR X Claude\\template\\Template_V9.prproj";
    if (new File(p).exists) return "V9 exists - stop";
    var V2 = PA.seq().videoTracks[1];
    for (var k = 0; k < V2.clips.numItems; k++) { var c = V2.clips[k]; if (c.start.seconds < 85.31 && c.end.seconds > 77.89) return "V2 gap not empty: " + c.name; }
    app.project.saveAs(p);
    var a = PA.importComps(["BODY_01B_DELIVER"]), b = PA.place([["BODY_01B_DELIVER", 77.88, 85.32]], 1);
    return app.project.path + " | " + a + " | " + b + " | " + PA.list(1).split(" ; ").slice(6, 10).join(" ; ");
})();
