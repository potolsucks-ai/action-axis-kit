// AE side: build the illustration scenes from spec_illus.json, then save a still of each (separate step), result -> out/illus.txt
var J_SPEC = "F:/Adobe PR X Claude/Joanna/_work/gfx/spec_illus.json";
var J_ONLY = null;
var res = $.evalFile(new File("F:/Adobe PR X Claude/Joanna/_work/gfx/ae/build_spec.jsx"));
var f = new File("F:/Adobe PR X Claude/Joanna/_work/gfx/out/illus.txt"); f.open("w"); f.write("DONE | " + res); f.close();
