// audit_linked.jsx - note 21 "did you actually use the smooth animation script across all the cards? check that they all
// share that same motion curve". SM.audit (house curve: speed 0, out 25 % / in 90 %) on every comp Premiere's Main uses,
// walking all their precomps. Wipe bands are per-frame linear by design (measured reference wipe) and listed separately.
$.evalFile(new File("~/.claude/skills/smooth-motion/smooth_kit.jsx"));
var LINKED = ["HK00_Hook_Master", "HK19_DipToBlack", "BD_R1_Overlays", "BD_R2_Overlays", "BD_R3_Overlays", "OT_Outro", "CTA_LinkedComp03",
    "FS_MuseTeam", "FS_AdoptEarly", "FX_SnapA1_03970_HomeSections", "FX_SnapA1_05237_Card", "FX_SnapA1_05785_StartExploring",
    "FX_SnapA1_07696_Popup", "FX_SnapA1_09097_PDPSections", "FX_SnapA1_10020_PDP", "FS_MuseTeam_scene", "FS_AdoptEarly_scene"];
var r = [];
function find(n) { for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name == n && it.parentFolder.name != "_Archive") return it; } return null; }
for (var i = 0; i < LINKED.length; i++) {
    var c = find(LINKED[i]); if (!c) { r.push(LINKED[i] + " MISSING"); continue; }
    try { r.push("== " + LINKED[i] + "\n" + SM.audit(c)); } catch (e) { r.push(LINKED[i] + " ERR " + e.toString()); }
}
var f = new File("/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/audit_linked_log.txt"); f.open("w"); f.write(r.join("\n")); f.close();
