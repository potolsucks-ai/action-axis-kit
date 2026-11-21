// ae_cleanup.jsx - Phase 7 request "clean up the unnecessary files in After Effects ... look for any duplicate or unused
// compositions that aren't tied to the main edit and clear them out". Backup first: _Backups/..._Phase7_pre_cleanup.aep.
// KEEP = every comp a Premiere project item links to (the 15 on Main's timeline + 8 linked bin items, so no Premiere item
// goes offline), plus everything they reach through layer sources and comp("...") expressions. Every other comp is removed,
// then folders left empty. Footage is not touched. Run with $.global.CLEAN_DRY = true for a list only.
var LINKED = ["HK00_Hook_Master", "HK19_DipToBlack", "BD_PIP_Matte", "BD_R1_MuseBrief", "BD_R1_Overlays", "BD_R2_Overlays", "BD_R3_Overlays",
    "OT_Outro", "CTA_LinkedComp03", "FX_Snap_03962_Homepage", "FX_Snap_05237_Card", "FX_Snap_05785_StartExploring", "FX_Snap_07696_Popup",
    "FX_Snap_09091_PDP", "FX_Snap_10021_PDPTour", "FS_MuseTeam", "FS_AdoptEarly", "FX_SnapA1_03970_HomeSections", "FX_SnapA1_05237_Card",
    "FX_SnapA1_05785_StartExploring", "FX_SnapA1_07696_Popup", "FX_SnapA1_09097_PDPSections", "FX_SnapA1_10020_PDP"];
var DRY = $.global.CLEAN_DRY === true;
var LOGP = "/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/ae_cleanup_log.txt";
var R = [];
function inArchive(it) { for (var f = it.parentFolder; f && f != app.project.rootFolder; f = f.parentFolder) if (f.name == "_Archive" || f.name == "FullScreen_old") return true; return false; }
try {
    var comps = [], byName = {};
    for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem) { comps.push(it); (byName[it.name] = byName[it.name] || []).push(it); } }
    var keep = {}, queue = [];
    function mark(c) { if (!keep[c.id]) { keep[c.id] = true; queue.push(c); } }
    for (var k = 0; k < LINKED.length; k++) {
        var cand = byName[LINKED[k]] || [], live = [];
        for (var q = 0; q < cand.length; q++) if (!inArchive(cand[q])) live.push(cand[q]);
        if (live.length != 1) R.push("LINKED " + LINKED[k] + " live copies " + live.length + " (keeping all " + cand.length + ")");
        var use = live.length ? live : cand; for (var q2 = 0; q2 < use.length; q2++) mark(use[q2]);
    }
    function scanExpr(g, out) {
        for (var i = 1; i <= g.numProperties; i++) {
            var p = g.property(i); if (!p) continue;
            if (p.propertyType == PropertyType.PROPERTY) { if (p.canSetExpression && p.expression) { var re = /comp\(\s*"([^"]+)"\s*\)/g, m; while ((m = re.exec(p.expression))) out.push(m[1]); } }
            else scanExpr(p, out);
        }
    }
    while (queue.length) {
        var c = queue.shift();
        for (var j = 1; j <= c.numLayers; j++) {
            var L = c.layer(j);
            if (L.source instanceof CompItem) mark(L.source);
            var names = []; scanExpr(L, names);
            for (var e = 0; e < names.length; e++) { var hits = byName[names[e]] || []; for (var h = 0; h < hits.length; h++) mark(hits[h]); }
        }
    }
    var drop = [];
    for (var d = 0; d < comps.length; d++) if (!keep[comps[d].id]) drop.push(comps[d]);
    var nk = 0; for (var x in keep) nk++;
    R.push("comps " + comps.length + " keep " + nk + " remove " + drop.length + (DRY ? " (dry run)" : ""));
    var byFolder = {};
    for (var d2 = 0; d2 < drop.length; d2++) { var fn = drop[d2].parentFolder.name; byFolder[fn] = (byFolder[fn] || 0) + 1; }
    for (var fk in byFolder) R.push("  " + fk + ": " + byFolder[fk]);
    if (DRY) for (var d3 = 0; d3 < drop.length; d3++) { var pf = drop[d3].parentFolder.name; if (pf == "BD Precomps" || pf == "04_Outro" || pf == "_Archive" || pf == "A1_CTA_LinkedComp03.aep" || pf == "Cards v3") R.push("    - " + pf + " / " + drop[d3].name + " (used in " + drop[d3].usedIn.length + ")"); }
    if (!DRY) {
        app.beginUndoGroup("AE cleanup");
        for (var r = 0; r < drop.length; r++) drop[r].remove();
        var removedF = 0, again = true;
        while (again) {
            again = false;
            for (var i2 = app.project.numItems; i2 >= 1; i2--) { var f2 = app.project.item(i2); if (f2 instanceof FolderItem && f2.numItems == 0) { f2.remove(); removedF++; again = true; } }
        }
        app.endUndoGroup();
        R.push("removed " + drop.length + " comps, " + removedF + " empty folders");
        var left = 0; for (var i3 = 1; i3 <= app.project.numItems; i3++) if (app.project.item(i3) instanceof CompItem) left++;
        R.push("comps left " + left);
        app.project.save(); R.push("saved");
    }
} catch (err) { R.push("ERR " + err.toString() + " line " + err.line); }
var f = new File(LOGP); f.open("w"); f.write(R.join("\n")); f.close();
