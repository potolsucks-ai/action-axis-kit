// EXAMPLE of a one-off hand-timed scene (Video 1). Copy it, rename the comp, change the times and words.
// B05b v3: built for the editor's slot on V4 (117.050, 9.61 s). Times = seconds from comp start, from the words there.
// Paths: no drive letters. Scripts load from the folder this file sits in (or RICHARD_SCRIPTS if you set it first);
// check frames go to RICHARD_FRAMES if set, else to <this folder>/../frames.
var SD = (typeof RICHARD_SCRIPTS != "undefined") ? RICHARD_SCRIPTS : (new File($.fileName)).parent.fsName.replace(/\\/g, "/") + "/";
$.evalFile(SD + "smooth-lib.jsx"); $.evalFile(SD + "richard_lib.jsx"); $.evalFile(SD + "richard_templates.jsx");
function BUILD_B05B() {
    var dur = Math.round(9.61 * FPS) / FPS;
    var o = { tag: "Either way", title: "Show up or not",
        left: { kicker: "You show up", icon: "court", t: 0.70 }, right: { kicker: "You don't", icon: "x", t: 1.23 },
        tLines: 1.75, tResult: 3.60, tOrder: 5.10, tLets: 6.05, tSued: 7.50, tSuedEnd: 8.45,
        line: "So, whether you show up or not, a creditor is likely to get a judgment. That judgment is a court order that lets the creditor collect what they sued for." };
    var c = T_flow("B05b_TP1_Flow_either_way_v3", dur, o);
    snap(c, [0.07, 0.6, 1.4, 2.2, 3.0, 4.0, 5.6, 6.6, 8.0, 9.4], ((typeof RICHARD_FRAMES != "undefined") ? RICHARD_FRAMES : (new Folder(SD + "../frames")).fsName.replace(/\\/g, "/")));
    app.project.save();
    log(new Date().toString() + " B05b v3 built, fonts " + fontCheck(c).join(","));
    return c.name + " " + c.duration.toFixed(3) + "s fonts:" + fontCheck(c).join(",");
}
