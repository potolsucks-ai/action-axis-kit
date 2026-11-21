    // user 2026-10-15: "when it says 7 figure we need a counter": $0 -> $1,000,000+ rolls from "multiple" to "figure" (7 figures = $1,000,000+)
    var t7a = T(61), t7b = T(63) + 0.35;
    var n7 = tx(c, "TXT_Seven", "$1,000,000+", 66, W, -204, 22, { parent: t1.n, font: SERIF, track: -10 });
    n7.property("Source Text").expression = "var t0 = " + t7a.toFixed(3) + ", t1 = " + t7b.toFixed(3) + ";\n" +
        "var v = Math.round(easeOut(time, t0, t1, 0, 1000000) / 1000) * 1000; if (time >= t1) v = 1000000;\n" +
        "var s = String(v).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ','); '$' + s + (time >= t1 ? '+' : '')";
    show(n7, t7a, {});
    var fig = tx(c, "TXT_Figures", "7 figures+", 30, ROSE, -204, 68, { parent: t1.n, font: SERIF_I, track: 0 }); show(fig, T(63), { dx: -12 });
