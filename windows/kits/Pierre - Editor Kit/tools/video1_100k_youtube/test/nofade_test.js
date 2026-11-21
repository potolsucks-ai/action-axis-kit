// unit test of A1.stepifyProp on typical key patterns (fade-in, mid-scene pill hand-over, scene-end fade-out)
const fs = require("fs"), vm = require("vm");
global.KeyframeInterpolationType = { HOLD: 3, LINEAR: 1 };
function P(keys) { this.k = keys.slice(); this.interp = []; }
P.prototype = { get numKeys() { return this.k.length; }, keyTime(i) { return this.k[i - 1][0]; }, keyValue(i) { return this.k[i - 1][1]; },
  removeKey(i) { this.k.splice(i - 1, 1); }, setValuesAtTimes(T, V) { for (let i = 0; i < T.length; i++) this.k.push([T[i], V[i]]); this.k.sort((a, b) => a[0] - b[0]); },
  setInterpolationTypeAtKey(i, a, b) { this.interp[i - 1] = b; } };
vm.runInThisContext(fs.readFileSync("../ae/nofade_lib.jsx", "utf8"));
function valueAt(p, t) { let v = p.k[0][1]; for (const [kt, kv] of p.k) if (kt <= t + 1e-9) v = kv; return v; }   // HOLD semantics
const cases = {
  fadeIn: [[2.0, 0], [2.208, 100]],
  pill: [[3.0, 0], [3.14, 100], [6.0, 100], [6.12, 0]],
  sceneEnd: [[0, 100], [9.83, 100], [9.99, 0]],
};
const dur = 10.05;
for (const [name, keys] of Object.entries(cases)) {
  const p = new P(keys); const n = A1.stepifyProp(p, dur);
  const probes = name === "fadeIn" ? [1.99, 2.0005, 2.002, 2.1] : name === "pill" ? [2.99, 3.002, 5.99, 6.002, 6.2] : [9.8, 9.9, 9.989, 9.995];
  console.log(name, "ramps", n, probes.map(t => t + "=" + valueAt(p, t)).join(" "), "| idempotent:", A1.stepifyProp(p, dur));
}
