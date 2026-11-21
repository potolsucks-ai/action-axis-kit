var __c = $.evalFile(new File("F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/ae/cleanup_stale.jsx"));
var ONLY = ["01_Hook_Sub_Title_PLACEHOLDER"];
(function () { var f = new File("F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/data/gfx_spec.json"); f.encoding = "UTF-8"; f.open("r"); var S = eval("(" + f.read() + ")"); f.close();
  ONLY = []; for (var i = 0; i < S.cues.length; i++) if (S.cues[i].type === "caption") ONLY.push(S.cues[i].name); })();
var __b = $.evalFile(new File("F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/ae/build_all.jsx"));
__c + " | " + __b;
