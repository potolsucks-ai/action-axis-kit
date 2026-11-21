// bd_r3_overlays.jsx - Round 3 (B46-B54) A-roll / screen overlays, the outro graphics (O1-O4) and the CTA copy.
// Screen work itself is native in Premiere (PR/Scripts/scr_r3_build.jsx). Comps run on Main time (m() converts):
//   02_Body_Overlays/BD_R3_Overlays  Main 12237-15245 (Dots chip, agent-computer card, B49 pills, B52-B53 numbered pills)
//   04_Outro/OT_Outro                Main 15245-16279 (O1 full-screen recap, O2 / O3 pills, O4 adopt-early line)
//   05_CTA/CTA_LinkedComp03          exact copy of Amboras 1 "Amboras Linked Comp 03" without its A1 A-roll layer;
//                                    duration 85 -> 92 f so its own exit (keys to 3.837 s) completes instead of popping off
$.evalFile(new File("/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/bd_lib.jsx"));

var OUT = new File("/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/Scripts/bd_r3_overlays_log.txt");
OUT.encoding = "UTF-8"; OUT.lineFeed = "Unix"; OUT.open("w");
function log(s) { OUT.writeln(s); }

try {
    app.beginUndoGroup("BD R3 overlays + outro + CTA");
    var pr = app.project, arc = HK.folder("_Archive"), i;
    for (i = pr.numItems; i >= 1; i--) {
        var it = pr.item(i);
        if (it instanceof CompItem && /^(BD_R3_Overlays|OT_Outro|OT_O1_Recap|CTA_LinkedComp03)$/.test(it.name) && it.parentFolder !== arc) it.parentFolder = arc;
    }
    var F_BODY = HK.folder("02_Body_Overlays"); BD.F_PRE = HK.folder("BD Precomps", F_BODY);
    var F_OUT = HK.folder("04_Outro"), F_CTA = HK.folder("05_CTA");
    var F_AS = HK.folder("Assets"), F_SCR = HK.folder("Screens", F_AS), F_LOGO = HK.folder("Logos", F_AS);
    var I = {
        dots: HK.img("Logos/Open Ai dots.png", F_LOGO),
        dash: HK.img("Screens/B_0005_dashboard_crop.png", F_SCR),
        brief: HK.img("Screens/muse_brief_block.png", F_SCR),
        home: HK.img("Screens/stoneface_home.png", F_SCR),
        pdp: HK.img("Screens/stoneface_pdp.png", F_SCR)
    };
    function rise(c, L, f, endF, m) { HK.riseIn(L, m(f), 14, 31); HK.fadeOutTo(L, m(endF), 4); HK.span(L, m(f), m(endF)); return L; }

    // ---------- CTA: exact copy of the Amboras 1 comp (text + pill shape only) ----------
    // importing the .aep adds a folder "A1_CTA_LinkedComp03.aep" (comp + C3081); it is kept, archived, as the source
    var ctaSrc = null, imps = [], AEP = "A1_CTA_LinkedComp03.aep";
    function scan() { imps = []; for (var q = 1; q <= pr.numItems; q++) if (pr.item(q) instanceof FolderItem && pr.item(q).name == AEP) imps.push(pr.item(q)); }
    scan();
    if (!imps.length) { pr.importFile(new ImportOptions(new File(HK.ROOT + "Assets/CTA/" + AEP))); scan(); }
    for (i = 0; i < imps.length; i++) imps[i].parentFolder = arc;
    for (i = 1; i <= pr.numItems; i++) if (pr.item(i) instanceof CompItem && pr.item(i).name == "Amboras Linked Comp 03" && pr.item(i).parentFolder === imps[0]) ctaSrc = pr.item(i);
    var cta = ctaSrc.duplicate(); cta.name = "CTA_LinkedComp03"; cta.parentFolder = F_CTA;
    for (i = cta.numLayers; i >= 1; i--) if (cta.layer(i).source && cta.layer(i).source.name == "C3081.MP4") cta.layer(i).remove();
    cta.duration = 92 * cta.frameDuration;
    for (i = 1; i <= cta.numLayers; i++) cta.layer(i).outPoint = cta.duration;
    log("CTA layers " + cta.numLayers + " dur " + Math.round(cta.duration / cta.frameDuration) + " f");

    // ---------- BD_R3_Overlays (Main 12237-15245) ----------
    var R0 = 12237; function m(f) { return f - R0; }
    var c = HK.comp("BD_R3_Overlays", HK.W, HK.H, 15245 - R0, F_BODY);
    var dotsCard = HK.card("CARD_OpenAIDots", I.dots, 760, { fold: BD.F_PRE, frames: 20000 });
    var compCard = HK.card("CARD_DotsComputer", I.dash, 900, { bar: "Dots: its own computer", fold: BD.F_PRE, frames: 20000 });
    // B47 "it involves open AI dots" / B48 "agents run their own computers ... work on Amboras"
    rise(c, HK.place(c, dotsCard, [3060, 640], null, "OpenAI Dots"), 12440, 12505, m);
    rise(c, HK.place(c, compCard, [3000, 700], null, "Dots computer (Amboras dashboard)"), 12513, 12691, m);
    // B49 (he turns to camera): what the A/B section does
    BD.pill(c, "PILL_CreateWithAI", "Create with AI", [3080, 560], m(12874), m(12947));
    BD.pill(c, "PILL_SplitTest", "Split test", [3080, 760], m(12889), m(12947));
    BD.pill(c, "PILL_ControlTraffic", "Control traffic", [3080, 960], m(12910), m(12947));
    // B50 "use dots" ... "I'm logged into Amboras via the dot in its own computer"
    rise(c, HK.place(c, dotsCard, [3060, 640], null, "OpenAI Dots 2"), 12965, 13100, m);
    rise(c, HK.place(c, compCard, [3000, 700], null, "Dots computer 2"), 13104, 13197, m);
    // B52 the three suggestions on their words (beside the red boxes, clear of the PiP), held through B53
    var np = { size: 64 };
    BD.pill(c, "PILL_N1_Sticky", "1  Sticky add to cart", [3390, 420], m(13599), m(14277), np);
    BD.pill(c, "PILL_N2_Benefit", "2  Benefit summary", [3390, 600], m(13684), m(14277), np);
    BD.pill(c, "PILL_N3_Delivery", "3  Delivery & returns", [3390, 780], m(13809), m(14277), np);
    log("BD_R3 layers " + c.numLayers + " | " + SM.audit(c));

    // ---------- OT_O1_Recap: full-screen off-white recap (Main 15245-15533, hard cut out) ----------
    var O0 = 15245; function o(f) { return f - O0; }
    var r = HK.comp("OT_O1_Recap", HK.W, HK.H, 15533 - O0, F_OUT);
    var bg = r.layers.addSolid(hex("#F2EFEA"), "BG off-white", HK.W, HK.H, 1, r.duration); bg.motionBlur = false;
    var words = [["In", 15254], ["one", 15260], ["sitting,", 15264], ["AI", 15288], ["agents", 15296]], TL = [], tw = 0, gap = 44;
    for (i = 0; i < words.length; i++) { var t = HK.text(r, words[i][0], "Inter-Bold", 150, HK.C.ink, -40); TL.push(t); tw += HK.textW(t) + (i ? gap : 0); }
    var x = HK.W / 2 - tw / 2;
    for (i = 0; i < TL.length; i++) { var w = HK.textW(TL[i]); P(TL[i]).setValue([x + w / 2, 400]); x += w + gap; HK.dropIn(TL[i], o(words[i][1])); }
    var cards = [["CARD_O1_Brand", I.brief, "A brand", 15323, 950], ["CARD_O1_Store", I.home, "A store", 15338, 1100], ["CARD_O1_ABTests", I.pdp, "A/B tests", 15456, 1100]];
    var cx = [700, 1920, 3140];                                // equal heights (~850 px), 120 px gutters
    for (i = 0; i < 3; i++) {
        var cc = HK.card(cards[i][0], cards[i][1], cards[i][4], { fold: F_OUT, frames: 20000 });
        var L = HK.place(r, cc, [cx[i], 1110], null, cards[i][2]);
        HK.settleIn(L, o(cards[i][3]), 23, 88);
        var lb = HK.text(r, cards[i][2], "Inter-Bold", 84, HK.C.ink, -30);
        P(lb).setValue([cx[i], 1690]); HK.dropIn(lb, o(cards[i][3] + 4));
    }
    var fin = HK.text(r, "Without lifting a finger.", "Inter-Bold", 110, HK.C.orange, -30);
    P(fin).setValue([HK.W / 2, 1940]); HK.dropIn(fin, o(15501));
    var ul = HK.shape(r, "finger underline"); A(ul).setValue([0, 0]); P(ul).setValue([0, 0]);
    var uw = HK.textW(fin);
    HK.path(ul, [[HK.W / 2 - uw / 2, 2008], [HK.W / 2 + uw / 2, 2008]], false, HK.C.orange, 12, 2);
    HK.drawOn(ul, o(15513), o(15525)); ul.motionBlur = true;
    SM.drift(r, 1.5); SM.blurComp(r);
    log("OT_O1 layers " + r.numLayers + " | " + SM.audit(r));

    // ---------- OT_Outro (Main 15245-16279) ----------
    var oc = HK.comp("OT_Outro", HK.W, HK.H, 16279 - O0, F_OUT);
    var rl = oc.layers.add(r); rl.name = "O1 recap (full screen)"; HK.span(rl, 0, o(15533));
    // O2 two beneficiaries
    BD.pill(oc, "PILL_BrandOwners", "Brand owners", [3080, 620], o(15595), o(15735));
    BD.pill(oc, "PILL_Consumers", "Consumers", [3080, 820], o(15627), o(15735));
    // O3 built for AI vs older foundations (no competitor names or logos)
    BD.pill(oc, "PILL_BuiltForAI", "Built for AI", [3080, 620], o(15826), o(16015));
    BD.pill(oc, "PILL_OlderFoundations", "Older foundations", [3080, 820], o(15915), o(16015),
            { fill: HK.C.white, text: HK.C.grey, stroke: HK.C.border, sw: 3 });
    // O4 adopt early: a line, the orange early dot, then the grey crowd
    var base = HK.shape(oc, "O4 card"); HK.rect(base, 1300, 380, 48, HK.C.white, HK.C.border, 3); P(base).setValue([3120, 680]);
    rise(oc, base, 16060, 16279, o);
    var ln = HK.shape(oc, "O4 line"); A(ln).setValue([0, 0]); P(ln).setValue([0, 0]);
    HK.path(ln, [[2560, 760], [3680, 760]], false, HK.C.border, 8, 2);
    HK.drawOn(ln, o(16063), o(16075)); HK.fadeOutTo(ln, o(16279), 4); HK.span(ln, o(16063), o(16279)); ln.motionBlur = true;
    function dot(name, d, col, pos, f) {
        var L = HK.shape(oc, name); HK.ellipse(L, d, col); P(L).setValue(pos);
        HK.settleIn(L, o(f), 12, 88); HK.fadeOutTo(L, o(16279), 4); HK.span(L, o(f), o(16279)); return L;
    }
    dot("Adopt early dot", 60, HK.C.orange, [2700, 760], 16072);
    var ae = HK.text(oc, "Adopt early", "Inter-Bold", 72, HK.C.orange, -30); P(ae).setValue([2700, 620]);
    HK.dropIn(ae, o(16072)); HK.fadeOutTo(ae, o(16279), 4); HK.span(ae, o(16072), o(16279));
    for (i = 0; i < 3; i++) dot("Everyone else dot " + (i + 1), 46, HK.C.grey, [3380 + i * 80, 760], 16169 + i * 2);
    var ee = HK.text(oc, "Everyone else", "Inter-Bold", 72, HK.C.grey, -30); P(ee).setValue([3460, 620]);
    HK.dropIn(ee, o(16169)); HK.fadeOutTo(ee, o(16279), 4); HK.span(ee, o(16169), o(16279));
    SM.textOnTop(oc); SM.blurComp(oc);
    log("OT_Outro layers " + oc.numLayers + " | " + SM.audit(oc));

    app.endUndoGroup();
    pr.save();
    log("saved " + pr.file.fsName);
} catch (e) {
    log("ERR line " + e.line + ": " + e.toString());
}
OUT.close();
