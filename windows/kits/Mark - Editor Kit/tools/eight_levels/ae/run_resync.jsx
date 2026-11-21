// user 2026-10-24: re-cued + no in-animation; rebuild every ENABLED comp in place (same names / lengths)
var BODY_ONLY = ["B01_L1", "B04_PROVING", "B05_L1_WORTH", "B07_TO_L2", "B08_L2", "B09_L2_LOOK", "B10_L2_WORTH", "B11_PYRAMID1", "B12_L3", "B13_90", "B16_FIRM", "B19_L3_WORTH", "B20_BOOK", "B21_L4", "B25_L4_WORTH", "B27_L5", "B28_DONTSELL", "B30_SYSTEMS", "B31_COSTS", "B32_L5_WORTH", "B34_L6", "B35_PROFIT", "B37_L6_WORTH", "B39_L7", "B40_MULTI", "B42_L7_WORTH", "B43_L8", "B44_TOP", "B46_L8_WORTH", "B47_OUTRO"];
var HOOK_ONLY = ["HOOK_01_OPEN", "HOOK_02_LADDER", "HOOK_03_NAMETAG", "HOOK_04_ROADMAP", "HOOK_05_DISCLAIMER", "HOOK_06_CTA"];
var __r1 = $.evalFile(new File("F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/ae/build_hook.jsx"));
var __r2 = $.evalFile(new File("F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/ae/build_body.jsx"));
__r1 + " || " + __r2;
