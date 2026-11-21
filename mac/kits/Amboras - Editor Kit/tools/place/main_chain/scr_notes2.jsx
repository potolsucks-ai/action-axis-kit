// scr_notes2.jsx - review note 08:18:05-08:24:01 "show exact screen record here": the recap line plays over the real
// recordings, each on its word (word onsets: _review/data/main_words.json), with the webcam PiP and a slow push on each:
//   "brand brief" 11957 Muse brief (M 05:24.3) | "homepage" 11990 our homepage (B 27:20) | "product page" 12008 our PDP
//   (B 36:40.29) | "card spacing" 12030 the white rounded cards (B 13:12) | "imagery" 12057 the populated hero (B 27:40)
//   | "buying options" 12075 Starter Pack buy panel with the scent picker (B 44:36) | A-roll from 12097 (unchanged).
// Needs scr_lib.jsx, scr_main_place.jsx, scr_r3_build.jsx (R3.pip). Usage: N2.run(); N2.bake()
var N2 = {};
N2.A = 11957; N2.B = 12097;
N2.run = function () {
    SC.assets();
    var s = SC.seqByName("Main"), out = [];
    SC.put(s, SC.T.rec, SC.still("M_0524_09"), 11957, 11990, null);
    SC.play(s, 11990, 12008, 1640.0);
    SC.hold(s, 12008, 12030, 2200.97);
    SC.put(s, SC.T.rec, SC.still("B_1312_00"), 12030, 12057, null);
    SC.play(s, 12057, 12075, 1660.0);
    SC.play(s, 12075, 12097, 2676.0);
    out.push(R3.pip(s, [[N2.A, N2.B]]));
    SC.marker(s, 11957, "N2", "Recap over the real recordings (review 08:18)");
    return out.join(" | ");
};
N2.views = function () {
    var p = function (v, k) { return [v[0], v[1], v[2] * k]; };
    var MB = [1600, 1180, 1.45], Z = MP.Z1, CARDS = [2680, 1120, 1.5], HERO = [2460, 760, 1.45], BUY = [2560, 1160, 1.5];
    return [[11957, MB, "s"], [11989, p(MB, 1.05), "h"], [11990, Z, "s"], [12007, p(Z, 1.04), "h"],
            [12008, Z, "s"], [12029, p(Z, 1.04), "h"], [12030, CARDS, "s"], [12056, p(CARDS, 1.05), "h"],
            [12057, HERO, "s"], [12074, p(HERO, 1.04), "h"], [12075, BUY, "s"], [12096, p(BUY, 1.04), "h"], [12097, Z, "h"]];
};
N2.bake = function () { return MP.bake(N2.views(), 1, SC.LAST, N2.A, N2.B); };
N2.unbake = function () { return MP.unbake(N2.views(), 1, SC.LAST, N2.A, N2.B); };
