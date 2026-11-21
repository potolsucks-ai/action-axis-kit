// font_info.jsx -- which Inter PostScript names AE can see (after the 2026-10-21 per-user install of the Inter 18pt statics).
(function () {
    var L = ["Inter-SemiBold", "Inter-Regular", "Inter18pt-SemiBold", "Inter18pt-Regular", "Inter18pt-Medium", "Inter18pt-Bold"], o = [];
    for (var i = 0; i < L.length; i++) { var r = []; try { r = app.fonts.getFontsByPostScriptName(L[i]); } catch (e) { r = null; } o.push(L[i] + "=" + (r === null ? "err" : r.length + (r.length && r[0].isSubstitute ? "(substitute)" : ""))); }
    var fam = []; try { var A = app.fonts.allFonts; for (var j = 0; j < A.length; j++) { var g = A[j]; if (g.length && /^Inter/.test(g[0].familyName)) fam.push(g[0].familyName + ":" + g[0].postScriptName); } } catch (e2) { fam.push("allFonts err " + e2); }
    return o.join(" ") + " || " + fam.slice(0, 6).join(", ");
})();
