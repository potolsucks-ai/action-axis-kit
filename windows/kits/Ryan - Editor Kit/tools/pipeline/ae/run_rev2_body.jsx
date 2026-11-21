// run_all_premium.jsx -- rebuild every premium body comp: 01-02 (build_premium.jsx, cues -> premium_sfx_P1.json) and 01B + 03-17
// (build_premium2.jsx, cues -> premium_sfx_ALL.json), stills to _review/premF. AE keeps globals between runs, so reset them first.
UI = undefined; P2 = null; P2TAG = "ALL"; P2DIR = "rev2_body";
var __a = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/run_premium1.jsx"));
UI.CUES = []; PREMIUM_ONLY = null; P2 = null;
var __b = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/run_premium2.jsx"));
__a + " ## " + __b;
