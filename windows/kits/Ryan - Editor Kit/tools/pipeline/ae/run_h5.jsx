var HOOK_ONLY = ["HOOK_05_CAMERA"];
var __r1 = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/build_hook.jsx"));
var STILLS_DIR = "hook5";
new Folder("F:/Adobe PR X Claude/template/_review/hook5").create();
var STILLS = [["HOOK_05_CAMERA_IN", 0.6], ["HOOK_05_CAMERA_IN", 2.9], ["HOOK_05_CAMERA_IN", 3.88], ["HOOK_05_CAMERA_IN", 5.2]];
var __r2 = $.evalFile(new File("F:/Adobe PR X Claude/template/_pipeline/ae/stills.jsx"));
__r1 + " || " + __r2;
