// Build Richard comps from cues_data.jsx. Usage (BridgeTalk or File > Scripts): $.evalFile(this); BUILD(["H01_..", ...]) or BUILD("all")
// Paths: no drive letters. Scripts load from the folder this file sits in (or RICHARD_SCRIPTS if you set it first);
// check frames go to RICHARD_FRAMES if set, else to <this folder>/../frames.
var SD = (typeof RICHARD_SCRIPTS != "undefined") ? RICHARD_SCRIPTS : (new File($.fileName)).parent.fsName.replace(/\\/g, "/") + "/";
$.evalFile(SD + "smooth-lib.jsx"); $.evalFile(SD + "richard_lib.jsx"); $.evalFile(SD + "richard_templates.jsx"); $.evalFile(SD + "cues_data.jsx");
var FRAMES = (typeof RICHARD_FRAMES != "undefined") ? RICHARD_FRAMES : (new Folder(SD + "../frames")).fsName.replace(/\\/g, "/");
function colorFix(v) {
    var map = { navy: C.navy, ink: C.ink, red: C.red, amber: C.amber, paper: C.paper };
    if (v instanceof Array) { for (var i = 0; i < v.length; i++) v[i] = colorFix(v[i]); return v; }
    if (v && typeof v == "object") { for (var k in v) { if ((k == "bg" || k == "color") && map[v[k]]) v[k] = map[v[k]]; else v[k] = colorFix(v[k]); } return v; }
    return v;
}
function lastReveal(p) { var m = 0; function walk(v, k) { if (v instanceof Array) { for (var i = 0; i < v.length; i++) walk(v[i], k); } else if (v && typeof v == "object") { for (var kk in v) walk(v[kk], kk); } else if (typeof v == "number" && (k == "t" || k == "tv" || k == "t1" || k == "tRight" || k == "t2" || k == "tTitle")) m = Math.max(m, v); } walk(p, null); return m; }
function BUILD(ids) {
    var t0 = new Date().getTime(), done = [];
    app.beginUndoGroup("Richard build");
    for (var i = 0; i < CUES.length; i++) {
        var q = CUES[i]; if (ids != "all") { var hit = false; for (var j = 0; j < ids.length; j++) if (ids[j] == q.id) hit = true; if (!hit) continue; }
        try {
            var p = colorFix(q.p), c = null, d = q.dur;
            if (q.tpl == "tiles") c = T_tiles(q.id, d, p);
            else if (q.tpl == "doc") c = T_doc(q.id, d, p);
            else if (q.tpl == "bars") c = T_bars(q.id, d, p);
            else if (q.tpl == "timeline") c = T_timeline(q.id, d, p);
            else if (q.tpl == "list") c = T_list(q.id, d, p);
            else if (q.tpl == "vs") c = T_vs(q.id, d, p);
            else if (q.tpl == "opener") c = T_opener(q.id, d, p);
            else if (q.tpl == "lower") c = T_lower(q.id, d, p);
            else if (q.tpl == "cred") c = T_cred(q.id, d, p);
            else if (q.tpl == "lowtitle") c = T_lowtitle(q.id, d, p);
            else if (q.tpl == "chips") c = T_chips(q.id, d, p);
            var miss = fontCheck(c);
            var lr = Math.min(lastReveal(p) + 1.1, d - 2 * F);
            snap(c, [2 * F, Math.min(d * 0.45, lr), lr], FRAMES);
            done.push(q.id + (miss.length ? " FONTS:" + miss.join(",") : ""));
        } catch (e) { done.push(q.id + " ERROR line " + e.line + ": " + e.toString()); }
    }
    app.endUndoGroup();
    app.project.save();
    log(new Date().toString() + " BUILD " + done.length + " in " + Math.round((new Date().getTime() - t0) / 1000) + "s: " + done.join(" | "));
    return done.join(" | ");
}
