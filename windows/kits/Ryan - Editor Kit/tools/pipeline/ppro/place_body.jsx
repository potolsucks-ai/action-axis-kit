// place_body.jsx -- import the BODY_* comps (Dynamic Link) and place them on V2 of Main at the windows in data/body_scenes.json.
$.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ppro/place_ae.jsx"));
(function () {
    var f = new File("F:/Adobe PR X Claude/template/_pipeline/data/body_scenes.json"); f.open("r"); var J = eval("(" + f.read() + ")"); f.close();
    var names = [], list = [];
    for (var i = 0; i < J.length; i++) { names.push(J[i][0]); list.push([J[i][0], J[i][1], J[i][2]]); }
    var V2 = PA.seq().videoTracks[1];
    for (var k = 0; k < V2.clips.numItems; k++) if (V2.clips[k].end.seconds > 48.33) return "V2 already has items after 48.32 - stop: " + PA.list(1);
    return PA.importComps(names) + " || " + PA.place(list, 1);
})();
