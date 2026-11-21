// Premiere-side: run an AE .jsx file via BridgeTalk and return its result string (synchronous, bounded).
function aeRun(path, timeoutSec) {
    timeoutSec = timeoutSec || 45;
    var bt = new BridgeTalk();
    bt.target = "aftereffects";   // newest installed AE (26.5 since 2026-10-15)
    bt.body = '$.evalFile(new File("' + path.replace(/\\/g, "/") + '"));';
    var res = null;
    bt.onResult = function (r) { res = String(r.body); };
    bt.onError = function (e) { res = "BT_ERROR: " + e.body; };
    bt.onTimeout = function () { res = "BT_TIMEOUT"; };
    bt.send(timeoutSec);
    var w = 0;
    while (res === null && w < timeoutSec * 1000) { BridgeTalk.pump(); $.sleep(50); w += 50; }
    return res === null ? "NO_RESULT_AFTER_" + w + "ms" : res;
}
// Premiere-side, non-blocking: send an AE .jsx via BridgeTalk and return at once. AE writes the script's result to outPath
// (first line "RUNNING <time>", replaced by the result when done). Poll the file from outside (avoids the MCP heartbeat stall).
function aeAsync(path, outPath) {
    var p = path.replace(/\\/g, "/"), o = outPath.replace(/\\/g, "/");
    var of = new File(o); if (of.exists) of.remove();
    var bt = new BridgeTalk();
    bt.target = "aftereffects";   // newest installed AE (26.5 since 2026-10-15)
    bt.body = 'var __o = new File("' + o + '"); __o.encoding = "UTF-8"; __o.open("w"); __o.write("RUNNING " + (new Date()).toString()); __o.close();' +
        'var __r; try { __r = String($.evalFile(new File("' + p + '"))); } catch (__e) { __r = "AE_EVAL_ERROR " + __e.toString() + " line " + __e.line; }' +
        '__o.open("w"); __o.write("DONE " + (new Date()).toString() + " | " + __r); __o.close(); "sent-ok";';
    bt.onError = function (e) { var f = new File(o); f.open("w"); f.write("BT_ERROR " + e.body); f.close(); };
    bt.send(5);
    BridgeTalk.pump();
    return "sent " + p + " -> " + o;
}
