// Relink the nest's dialogue to another version. Set SWAP_TO first, e.g.
//   var SWAP_TO = "F:\\Adobe PR X Claude\\8 Levels\\audio\\nest_audio_podcast.wav"; $.evalFile(".../ppro/swap_audio.jsx");
// The nest ("Main nest") holds one clip of the item NEST_AUDIO on A2 from 0 s; the original camera audio on A1 is disabled.
// All cut sequences use the nest, so they all pick up the new audio. Without SWAP_TO it only reports what is linked now.
(function () {
    function find(it) {
        for (var i = 0; i < it.children.numItems; i++) {
            var c = it.children[i];
            if (c.name === "NEST_AUDIO" && c.type === 1) return c;
            if (c.type === 2) { var r = find(c); if (r) return r; }
        }
        return null;
    }
    var p = find(app.project.rootItem);
    if (!p) return "NEST_AUDIO item not found";
    var was = p.getMediaPath();
    if (typeof SWAP_TO === "undefined" || !SWAP_TO) return "NEST_AUDIO -> " + was;
    if (!new File(SWAP_TO).exists) return "missing " + SWAP_TO;
    if (!p.canChangeMediaPath()) return "Premiere will not relink NEST_AUDIO";
    var ok = p.changeMediaPath(SWAP_TO, true);
    return (ok ? "relinked " : "relink FAILED ") + was + " -> " + p.getMediaPath();
})();
