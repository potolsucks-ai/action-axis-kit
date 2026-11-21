// AE side: build scenes from spec.json; optional list in out/only.json; then write out/build.txt
var J_SPEC = "F:/Adobe PR X Claude/Joanna/_work/gfx/spec.json";
var J_ONLY = null;
(function () { var f = new File("F:/Adobe PR X Claude/Joanna/_work/gfx/out/only.json"); if (f.exists) { f.open("r"); J_ONLY = eval("(" + f.read() + ")"); f.close(); } })();
var res = $.evalFile(new File("F:/Adobe PR X Claude/Joanna/_work/gfx/ae/build_spec.jsx"));
var fo = new File("F:/Adobe PR X Claude/Joanna/_work/gfx/out/build.txt"); fo.open("w"); fo.write("DONE | " + res); fo.close();
