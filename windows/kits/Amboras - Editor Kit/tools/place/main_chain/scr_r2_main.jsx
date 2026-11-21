// scr_r2_main.jsx - Round 2 in Main: screen work on Main V2-V23 (3158-11957, built by scr_r2_build.jsx), zooms baked
// into each clip (MP.bake), webcam PiP (V24), A-roll punch-ins, beat markers. R2M.run is the original nest placement
// (kept for reference); R2M.bake is the current route.
// Needs scr_lib.jsx and scr_main_place.jsx loaded first.
var R2M = {};
R2M.CARD = [960, 1250, 2.0];            // B24/B26 Dr. Squatch product card
R2M.RES17 = [1067, 1460, 1.8];          // B17 five-product confirmation
R2M.CHAT = [1200, 1110, 1.6];           // empty-chat layout (B14-B16): prompt box mid-left, dropped images and typing
R2M.REFS = [1067, 920, 1.8];            // B30 reference image card in his sent message
R2M.MUSE = [1600, 1180, 1.45];          // B14 Muse brief (same framing as B08)

// Every prompt, paste, typing run and image/screenshot drop zooms in, starting on the cut where it appears.
// Timing matches the Dots reference (_review/phase2/dots_reference.md): push-in = 24 f symmetric S-curve (scale
// 1 -> ~1.65), zoom-out = 12 f ease; "s" eases into the next key, "h" holds.
R2M.views = function () {
    var Z = MP.Z1, P = MP.PROMPT;
    return [[3158, R2M.MUSE, "h"], [3214, Z, "s"], [3238, R2M.CHAT, "h"], [3752, R2M.RES17, "h"], [3901, Z, "h"],
            [3966, Z, "s"], [3990, P, "h"], [4523, P, "s"], [4535, Z, "h"],   // review: stay in through the run, out on 03:08:23
            [5016, R2M.CARD, "h"], [5115, Z, "h"], [5223, R2M.CARD, "h"], [5290, Z, "s"], [5314, P, "h"],
            [5640, P, "s"], [5652, Z, "h"], [5790, Z, "s"], [5814, P, "h"], [6077, P, "s"], [6089, Z, "h"],
            [6755, Z, "s"], [6779, P, "h"], [6916, P, "s"], [6928, R2M.REFS, "h"], [7100, Z, "h"],
            [7700, Z, "s"], [7724, P, "h"], [8057, P, "s"], [8069, Z, "h"],
            [8443, Z, "s"], [8467, P, "h"], [8703, Z, "h"], [9097, Z, "s"], [9121, P, "h"], [9586, P, "s"], [9598, Z, "h"],
            [10061, Z, "s"], [10085, [1920, 1415, 1.45], "h"], [10104, Z, "h"],   // "review section" push-in (review 06:59:22)
            [10250, Z, "s"], [10274, P, "h"], [10405, Z, "h"], [11546, Z, "s"], [11570, P, "h"], [11771, P, "s"], [11783, Z, "h"]];
};
R2M.SCREEN = [[3158, 5115], [5223, 6189], [6293, 8069], [8296, 10917], [11252, 11957]];
R2M.FLIP = [[11783, 11957]];          // "on the right": PiP bottom-left (4330-4535 back to bottom-right: the zoom stays on the chat there)
R2M.PUNCH = [5173, 6231, 8106, 8210, 11051, 11179, 11989, 12097, 12190];
R2M.MARKERS = [
    [3158, "B14", "Brief into Amboras"], [3279, "B15", "Inside Amboras, images drop"], [3365, "B16", "Context prompt (typed), send 3747"],
    [3752, "B17", "Five products, prices / pounds"], [3901, "B18", "Squatch homepage, screenshot snap"], [4005, "B19", "Layout prompt (pasted, line reveal)"],
    [4271, "B20", "Send"], [4330, "B21", "Run progressing (PiP left)"], [4535, "B22", "First pass + side by side"],
    [4737, "B23", "Rounded vs sharp"], [5016, "B24", "Title / price / button / card"], [5115, "B25", "A-roll: prompt it further"],
    [5223, "B26", "Card prompt (pasted), send"], [5653, "B27", "Start Exploring prompt, queued"], [6089, "B28", "Publish (no full-preview footage, C6)"],
    [6293, "B29", "Fixes landed"], [6554, "B30", "Proportions prompt + refs"], [7100, "B31", "Result"], [7246, "B32", "Squatch popup (autofill email blurred)"],
    [7629, "B33", "Popup prompt (typed)"], [8069, "B34", "A-roll: email list (claim C8)"], [8296, "B35", "Stone Face popup"],
    [8443, "B36", "Campaign images prompt"], [8703, "B37", "Hero result"], [8992, "B38", "PDP prompt (pasted), send"],
    [9598, "B39", "Squatch PDP tour"], [10104, "B40", "PDP result, subscribe click"], [10405, "B41", "Scent picker"],
    [10917, "B42", "A-roll: bundles analysis"], [11252, "B43", "Sticky prompt (typed), send"], [11783, "B44", "Sticky result (PiP left)"],
    [11957, "B45", "A-roll recap"]];

R2M.run = function () {
    var out = [], main = SC.seqByName("Main");
    var nc = MP.placeNest("SCR_R2", 3158, 11957);
    out.push("nest " + SC.fr(nc.start) + "-" + SC.fr(nc.end));
    MP.zoom(nc, R2M.views());
    out.push("pip " + MP.pip(R2M.SCREEN, R2M.FLIP));
    out.push("punch " + MP.punch(R2M.PUNCH));
    for (var i = 0; i < R2M.MARKERS.length; i++) SC.marker(main, R2M.MARKERS[i][0], R2M.MARKERS[i][1], R2M.MARKERS[i][2]);
    out.push("markers " + R2M.MARKERS.length);
    out.push("V1 " + main.videoTracks[0].clips.numItems + " A1 " + main.audioTracks[0].clips.numItems + " A2 " + main.audioTracks[1].clips.numItems + " A3 " + main.audioTracks[2].clips.numItems);
    return out.join(" | ");
};

// current route: zooms on every screen clip of V2-V23 in the Round 2 range (screen work is built on Main by R2.run)
R2M.bake = function () { return MP.bake(R2M.views(), 1, SC.LAST, 3158, 11957); };
R2M.unbake = function () { return MP.unbake(R2M.views(), 1, SC.LAST, 3158, 11957); };
