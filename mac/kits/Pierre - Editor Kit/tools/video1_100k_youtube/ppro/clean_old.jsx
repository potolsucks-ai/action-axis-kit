// Remove the OLD post-hook graphics from Pieree_EDIT so the new scenes can replace them. Everything removed is logged to data/removed_for_scenes.txt (undo = open _V6.prproj).
// Removes only: my IMPACT*/STEP*/END comps, 'Black Video' clips under them, the user's Nested Sequence 04/05 (rebuilt from my IMPACT11/34) and the wipe clips next to them,
// and my old SFX on A3-A5 (files from _sfx_used). Never touches t < 30 s, A-roll, board (Miro) clips, YouTube B-roll, user AE comps, A14 dialogue, music.
var CLN = {};
CLN.FROM = 30.0;
CLN.LOG = "F:/Adobe PR X Claude/allegory1/_pipeline/data/removed_for_scenes.txt";
CLN.WIN = [[41.7, 42.8], [560.2, 561.3], [589.5, 590.5], [609.8, 610.8]];     // user wipes (rectangles) tied to removed graphics
CLN.seq = function () { for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === "Pieree_EDIT") return app.project.sequences[i]; return null; };
CLN.inWin = function (t) { for (var i = 0; i < CLN.WIN.length; i++) if (t >= CLN.WIN[i][0] && t <= CLN.WIN[i][1]) return true; return false; };
CLN.log = function (lines) { var f = new File(CLN.LOG); f.encoding = "UTF-8"; f.open("a"); f.write(lines.join("\n") + "\n"); f.close(); };
CLN.video = function (vIdx) {
    var s = CLN.seq(), T = s.videoTracks[vIdx], rm = [], k, c, n;
    for (k = T.clips.numItems - 1; k >= 0; k--) {
        c = T.clips[k]; if (c.start.seconds < CLN.FROM) continue;
        n = c.name.split("/")[0];
        var kill = /^(IMPACT|STEP|END_)/.test(n) || n === "Black Video" || /^Nested Sequence 0[45]$/.test(n) || (n.indexOf("Rectangles 2-Color") === 0 && CLN.inWin(c.start.seconds));
        if (kill) { rm.push("V" + (vIdx + 1) + "|" + n + "|" + c.start.seconds.toFixed(3) + "|" + c.end.seconds.toFixed(3)); c.remove(false, false); }
    }
    CLN.log(rm); return "V" + (vIdx + 1) + " removed " + rm.length;
};
CLN.audio = function (aIdx) {
    var s = CLN.seq(), T = s.audioTracks[aIdx], rm = [], k, c, n, mp;
    for (k = T.clips.numItems - 1; k >= 0; k--) {
        c = T.clips[k]; if (c.start.seconds < CLN.FROM) continue;
        n = c.name; mp = ""; try { if (c.projectItem && c.projectItem.type === 1) mp = c.projectItem.getMediaPath().replace(/\\/g, "/"); } catch (e) {}
        var mine = (aIdx >= 2 && aIdx <= 4 && mp.indexOf("/_sfx_used/") >= 0);
        var wipeSfx = (n.indexOf("Rectangles 2-Color") === 0 && CLN.inWin(c.start.seconds));
        if (mine || wipeSfx) { rm.push("A" + (aIdx + 1) + "|" + n + "|" + c.start.seconds.toFixed(3) + "|" + c.end.seconds.toFixed(3)); c.remove(false, false); }
    }
    CLN.log(rm); return "A" + (aIdx + 1) + " removed " + rm.length;
};
