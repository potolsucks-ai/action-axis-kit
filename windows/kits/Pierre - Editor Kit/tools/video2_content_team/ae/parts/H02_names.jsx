    // user 2026-10-15: "when it says the names, show their pictures with their subscriber counts" -> creator chips: photo, name, YouTube
    // subscriber count (editable TXT_Subs*; counts looked up 2026-10-15: Alex 4.6M (Kabo, Oct 10), Leila 1.7M (vidIQ / YouTube), Sharran 214K
    // (channel page)). Photos from ae/assets/people/<name>.jpg; initials until the files exist.
    var NAMES = [["Alex Hormozi", 0, T(80), "4.6M", "alex"], ["Leila Hormozi", 44, T(82), "1.7M", "leila"], ["Sharran Srivatsaa", 88, T(85), "214K", "sharran"]], np = [];
    for (var m = 0; m < 3; m++) {
        var CW = 400, CH = 76, cxl = 1290 + NAMES[m][1], cy = 826 + m * 84;
        var nn = L.camNull(c, "NAME_" + (m + 1), cxl + CW / 2, cy); var parts = [];
        var pb = box(c, "CARD_Name" + m, CW, CH, 38, W, 0, 0, { parent: nn, fo: 97, shadow: [12, 36, 45] }); parts.push(pb);
        var ring = L.ellipse(c, "FX_NameRing" + m, 60, null, -CW / 2 + 42, 0, { parent: nn, stroke: BUR, sw: 3, strokeRef: "Accent" }); parts.push(ring);
        parts = parts.concat(U.photo(c, "Creator" + m, "F:/Adobe PR X Claude/allegory1/V 2/ae/assets/people/" + NAMES[m][4] + ".jpg", -CW / 2 + 42, 0, 52, { parent: nn, letter: NAMES[m][0].charAt(0), fallback: L.hex("2d2d2d") }));
        parts.push(tx(c, "TXT_Name" + m, NAMES[m][0], 24, INK, -CW / 2 + 86, -2, { parent: nn, track: -20 }));
        var yt = L.rrect(c, "FX_YT" + m, 26, 18, 5, L.hex("ff0033"), -CW / 2 + 99, 20, { parent: nn }); parts.push(yt);
        parts.push(L.path(c, "FX_YTPlay" + m, [[-CW / 2 + 95, 15], [-CW / 2 + 104, 20], [-CW / 2 + 95, 25]], { closed: true, fill: W, trim: false, parent: nn }));
        var subs = tx(c, "TXT_Subs" + m, NAMES[m][3] + " subscribers", 16, L.hex("6b6560"), -CW / 2 + 120, 26, { parent: nn, font: L.F.med, track: 0 }); parts.push(subs);
        var tN = NAMES[m][2];
        K.gate(parts, tN); for (var q = 0; q < parts.length; q++) L.appear(parts[q], tN + (q > 2 ? 0.08 : 0), {});
        L.K(L.scl(nn), [[tN, [70, 70]], [tN + 0.35, [100, 100]]], "out"); L.K(L.pos(nn), [[tN, [cxl + CW / 2 + 60, cy]], [tN + 0.35, [cxl + CW / 2, cy]]], "out");
        np = np.concat(parts);
    }
