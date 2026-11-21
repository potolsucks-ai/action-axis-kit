var HOOK_ONLY = ["HOOK_01_PROOF"];
var __r1 = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/build_hook.jsx"));
var STILLS_DIR = "hook4";
new Folder("F:/Adobe PR X Claude/template/_review/hook4").create();
var STILLS = [["HOOK_01_PROOF_IN", 0.15], ["HOOK_01_PROOF_IN", 0.45], ["HOOK_01_PROOF_IN", 0.8], ["HOOK_01_PROOF_IN", 1.2], ["HOOK_01_PROOF_IN", 1.75], ["HOOK_01_PROOF_IN", 2.2], ["HOOK_01_PROOF_IN", 2.8], ["HOOK_01_PROOF_IN", 3.3]];
var __r2 = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/stills.jsx"));
__r1 + " || " + __r2;
