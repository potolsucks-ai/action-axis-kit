var o = [], N = ["IBMPlexMono-Bold", "IBMPlexMono-SemiBold", "IBMPlexMono-Medium", "IBMPlexMono-Regular", "IBMPlexMono-Light"];
for (var i = 0; i < N.length; i++) { var r = app.fonts.getFontsByPostScriptName(N[i]), s = []; for (var k = 0; r && k < r.length; k++) s.push(r[k].familyName + "/" + r[k].styleName + (r[k].isSubstitute ? "(SUB)" : "") + " " + String(r[k].location).split("\\").pop()); o.push(N[i] + ": " + s.join(", ")); }
var all = app.fonts.allFonts, fam = []; for (var a = 0; a < all.length; a++) { var g = all[a]; if (g[0].familyName.indexOf("Plex") >= 0) { var st = []; for (var b = 0; b < g.length; b++) st.push(g[b].styleName + "=" + g[b].postScriptName); fam.push(g[0].familyName + "[" + st.join(";") + "]"); } }
o.join(" | ") + " || " + fam.join(" ");
