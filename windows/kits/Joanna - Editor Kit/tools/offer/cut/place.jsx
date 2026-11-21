// Place clips from a batch JSON file onto a sequence (overwrite). Returns a JSON summary.
// Globals expected: BATCH_PATH, SEQ_ID
function findItem(bin, id) {
    for (var i = 0; i < bin.children.numItems; i++) {
        var c = bin.children[i];
        if (c.nodeId === id) return c;
        if (c.type === 2) { var r = findItem(c, id); if (r) return r; }
    }
    return null;
}
function getSeq(id) {
    for (var i = 0; i < app.project.sequences.numSequences; i++)
        if (app.project.sequences[i].sequenceID === id) return app.project.sequences[i];
    return null;
}
var f = new File(BATCH_PATH); f.open('r'); var batch = JSON.parse(f.read()); f.close();
var seq = getSeq(SEQ_ID);
var placed = 0, errs = [];
var cache = {};
for (var k = 0; k < batch.length; k++) {
    var b = batch[k];
    try {
        var item = cache[b.projectItemId] || (cache[b.projectItemId] = findItem(app.project.rootItem, b.projectItemId));
        item.setInPoint(b.sourceInPoint, 4);
        item.setOutPoint(b.sourceOutPoint, 4);
        seq.videoTracks[b.trackIndex].overwriteClip(item, b.time);
        placed++;
    } catch (e) { errs.push(k + ': ' + e); }
}
for (var id in cache) { try { cache[id].clearInPoint(4); cache[id].clearOutPoint(4); } catch (e) {} }
return JSON.stringify({placed: placed, total: batch.length, errors: errs.slice(0, 5),
    v: [seq.videoTracks[0].clips.numItems, seq.videoTracks[1].clips.numItems, seq.videoTracks[2].clips.numItems],
    a: [seq.audioTracks[0].clips.numItems, seq.audioTracks[1].clips.numItems, seq.audioTracks[2].clips.numItems]});
