$.evalFile(new File("F:/Adobe PR X Claude/Joanna/_work/gfx/ae/lib_j.jsx"));
(function () {
    app.beginUndoGroup("test kit");
    var c = J.comp("TEST_kit", 4);
    var R = J.root(c);
    J.line(c, [["HOW", 0.1], ["TO", 0.2], ["BUILD", 0.3], ["AN", 0.4], ["OFFER", 0.5]], 1920, 300, { size: 112, parent: R });
    J.line(c, [["SO", 0.6, "blue"], ["GOOD", 0.7, "blue"], ["CLIENTS", 0.8], ["FEEL", 0.9], ["STUPID", 1.0, "red"]], 1920, 460, { size: 112, parent: R });
    var p1 = J.pill(c, "SAME OFFER", 900, 800, { t: 1.1, parent: R });
    var p2 = J.pill(c, "LEADS", 1500, 800, { t: 1.2, parent: R, fill: J.C.blue });
    J.logoCircle(c, J.ROOTDIR + "assets/logos/canva_white.png", 2300, 820, 300, { t: 1.3, parent: R });
    J.logoCircle(c, J.ROOTDIR + "assets/logos/shopify_white.png", 2700, 820, 300, { t: 1.4, parent: R });
    J.count(c, 0, 70000, 1.5, 1.0, 1920, 1300, { parent: R, t: 1.5 });
    for (var i = 1; i <= 5; i++) J.badge(c, i, 600 + i * 440, 1750, 1.0, { parent: R });
    J.string(c, [[700, 1900], [1500, 1650], [2300, 1900], [3100, 1650]], 0.2, 2.0, { parent: R });
    app.endUndoGroup();
    c.openInViewer();
    c.saveFrameToPng(3.0, new File("F:/Adobe PR X Claude/Joanna/_work/gfx/stills/test_kit.png"));
    return "ok " + c.numLayers + " layers";
})();
