// chain.jsx - loads the whole Main script library in order (each MCP call starts fresh)
var __D = "/Volumes/1TB /Action Axis/Amboras/Amboras 2/PR/Scripts/";
var __L = ["scr_lib", "scr_main_place", "scr_r1_build", "scr_r2_main", "scr_r3_build", "scr_ab_build", "scr_notes2", "scr_notes3", "scr_notes4", "scr_notes5", "scr_a1_callouts"];
for (var __i = 0; __i < __L.length; __i++) $.evalFile(new File(__D + __L[__i] + ".jsx"));
