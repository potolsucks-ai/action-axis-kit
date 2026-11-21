// run the whole hook build; font check first (missing Plex Mono = silent fallback)
var __f = []; var __n = ["IBMPlexMono-Bold", "IBMPlexMono-SmBld", "IBMPlexMono-Medm", "IBMPlexMono", "IBMPlexMono-Light"];
for (var __i = 0; __i < __n.length; __i++) { var __r = app.fonts.getFontsByPostScriptName(__n[__i]); var __ok = false; for (var __k = 0; __r && __k < __r.length; __k++) if (!__r[__k].isSubstitute) __ok = true; if (!__ok) __f.push(__n[__i]); }
(__f.length ? "MISSING FONTS " + __f.join(",") + " | " : "fonts ok | ") + $.evalFile(new File("F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/ae/build_hook.jsx"));
