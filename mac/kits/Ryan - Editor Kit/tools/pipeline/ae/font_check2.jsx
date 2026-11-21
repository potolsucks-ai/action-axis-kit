// font_check2.jsx -- are the newly installed fonts real (not substitutes) in AE? Lists the family -> PostScript names AE reports.
(function () {
    var want = ["Inter-SemiBold", "Inter-Regular", "Inter-Medium", "Inter-Bold"], o = [];
    for (var i = 0; i < want.length; i++) { var r = app.fonts.getFontsByPostScriptName(want[i]); o.push(want[i] + "=" + (r.length ? (r[0].isSubstitute ? "SUBSTITUTE" : "ok") : "none")); }
    var fam = /^(Inter|Inter Display|Geist|Manrope|DM Sans|Plus Jakarta Sans)$/, seen = {}, A = app.fonts.allFonts;
    for (var j = 0; j < A.length; j++) { var g = A[j]; if (!g.length) continue; var f = g[0].familyName; if (fam.test(f) && !seen[f]) { seen[f] = []; for (var k = 0; k < g.length; k++) if (!g[k].isSubstitute) seen[f].push(g[k].postScriptName); } }
    for (var n in seen) o.push(n + ": " + seen[n].length + " styles (" + seen[n].slice(0, 3).join(", ") + ")");
    return o.join(" | ");
})();
