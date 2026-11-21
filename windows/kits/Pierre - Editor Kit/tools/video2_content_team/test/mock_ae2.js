// Minimal mock of the After Effects scripting DOM to dry-run pipeline scripts in Node (catches JS runtime errors).
// usage: node mock_ae.js <script.jsx> [IMPACT_ONLY names...]
const fs = require("fs"), vm = require("vm");
let calls = 0, comps = [];
function Prop(name) {
    this.name = name; this._p = {}; this.keys = [];
    this.value = name === "Source Text" ? { font: "", fontSize: 0, fillColor: [1, 1, 1], tracking: 0, justification: 0, resetCharStyle() {}, resetParagraphStyle() {} } :
        name === "Opacity" || name === "ADBE Opacity" ? 100 : name === "Scale" || name === "ADBE Scale" ? [100, 100, 100] : name === "Position" || name === "ADBE Position" ? [960, 540] : 0;
    this.propertyValueType = (name === "Position" || name === "ADBE Position") ? 6413 : 0;
}
Prop.prototype.property = function (n) { calls++; const k = String(n); if (!this._p[k]) this._p[k] = new Prop(k); return this._p[k]; };
Prop.prototype.addProperty = function (n) { calls++; const p = new Prop(n); this._p[n + "#" + Object.keys(this._p).length] = p; this._p[1 + Object.keys(this._p).length] = p; return p; };
Prop.prototype.setValue = function (v) { calls++; if (v === undefined) throw new Error("setValue(undefined) on " + this.name); this.value = v; };
Prop.prototype.setValueAtTime = function (t, v) { calls++; if (typeof t !== "number" || isNaN(t)) throw new Error("bad time " + t + " on " + this.name); if (v === undefined) throw new Error("undefined value on " + this.name); this.keys.push([t, v]); };
Object.defineProperty(Prop.prototype, "numKeys", { get() { return this.keys.length; } });
Prop.prototype.setTemporalEaseAtKey = function () { calls++; };
Prop.prototype.nearestKeyIndex = function (t) { const k = this._sorted(); let b = 1, d = 1e9; k.forEach((x, i) => { if (Math.abs(x[0] - t) < d) { d = Math.abs(x[0] - t); b = i + 1; } }); if (!k.length) throw new Error("nearestKeyIndex on no keys " + this.name); return b; };
Prop.prototype.keyInInterpolationType = function () { return 1; };
Prop.prototype.keyOutTemporalEase = function () { return [new KeyframeEase(0, 33)]; };
Prop.prototype.setSpatialAutoBezierAtKey = Prop.prototype.setSpatialContinuousAtKey = function () { calls++; };
Object.defineProperty(Prop.prototype, "isSpatial", { get() { return this.name === "ADBE Position"; } });
Prop.prototype.setInterpolationTypeAtKey = function () { calls++; };
Prop.prototype._sorted = function () { this.keys.sort((a, b) => a[0] - b[0]); return this.keys; };
Prop.prototype.keyTime = function (k) { return this._sorted()[k - 1][0]; };
Prop.prototype.keyValue = function (k) { return this._sorted()[k - 1][1]; };
Prop.prototype.removeKey = function (k) { calls++; this._sorted().splice(k - 1, 1); };
Prop.prototype.setValuesAtTimes = function (T, V) { calls++; if (T.length !== V.length) throw new Error("setValuesAtTimes length"); for (let i = 0; i < T.length; i++) this.setValueAtTime(T[i], V[i]); };
Object.defineProperty(Prop.prototype, "expression", { set(v) { if (typeof v !== "string") throw new Error("expression not string"); this._expr = v; }, get() { return this._expr || ""; } });
function Layer(name, kind) { Prop.call(this, name); this.kind = kind; this.enabled = true; this.threeDLayer = false; this.parent = null; this.Masks = new Prop("Masks"); }
Layer.prototype = Object.create(Prop.prototype);
Layer.prototype.moveToEnd = Layer.prototype.moveBefore = Layer.prototype.moveAfter = Layer.prototype.moveToBeginning = function () { calls++; };
Prop.prototype.valueAtTime = function (t) { return this.value; };
Layer.prototype.duplicate = function () { calls++; return new Layer(this.name + " copy", this.kind); };
Layer.prototype.remove = function () { calls++; };
Layer.prototype.setTrackMatte = function (m, t) { calls++; if (!(m instanceof Layer)) throw new Error("setTrackMatte needs a layer"); };
Layer.prototype.sourceRectAtTime = function () { const st = this._p["Source Text"]; const s = st ? String(st.value.text || st._txt || "xxxxxxxx") : "xxxxxxxx"; return { left: 0, top: -40, width: s.length * 28, height: 60 }; };
function Comp(name, w, h, par, dur, fps) {
    this.name = name; this.width = w; this.height = h; this.duration = dur; this.frameRate = fps; this.layersArr = []; this.id = comps.length + 1;
    const self = this;
    function mk(n, k) { const l = new Layer(n, k); l.containingComp = self; self.layersArr.push(l); return l; }
    this.layers = {
        addText(s) { const l = mk("text", "text"); l.property("Source Text")._txt = s; l.property("Source Text").value.text = s; return l; },
        addShape() { return mk("shape", "shape"); }, addSolid(c, n) { if (!Array.isArray(c)) throw new Error("solid color"); return mk(n, "solid"); },
        addCamera(n) { return mk(n, "camera"); }, addNull(d) { const l = mk("null", "null"); l.nullLayer = true; return l; }, add(item) { if (!item) throw new Error("add(undefined)"); const l = mk(item.name || "footage", "av"); l.source = item; return l; }, addNull() { return mk("null", "null"); }
    };
}
Object.defineProperty(Comp.prototype, "numLayers", { get() { return this.layersArr.length; } });
Comp.prototype.remove = function () {};
Comp.prototype.layer = function (i) { return this.layersArr[i - 1]; };
const items = [];
global.__mockMaster = true;
global.app = { version: "26.0", project: {
    items: { addFolder(n) { const f = new FolderItem(); f.name = n; items.push(f); return f; }, addComp(n, w, h, p, d, f) { if (!(d > 0)) throw new Error("comp duration " + d); const c = new Comp(n, w, h, p, d, f); items.push(c); comps.push(c); return c; } },
    get numItems() { return items.length; }, item(i) { return items[i - 1]; },
    importFile(io) { if (!fs.existsSync(io.file.fsName)) throw new Error("import missing " + io.file.fsName); const it = { name: io.file.fsName.split("/").pop(), width: 1200, height: 1600 }; items.push(it); return it; },
    save() { calls++; }, file: { fsName: "F:\\Adobe PR X Claude\\allegory1\\ae\\Pieree.aep" }, dirty: false } };
{ const m = new Comp('PORTRAIT_MASTER', 400, 500, 1, 1900, 25); items.push(m); comps.push(m); const a = new Comp('AROLL_MASTER', 1920, 1080, 1, 1254.76, 25); items.push(a); comps.push(a); }
global.CompItem = Comp; global.FootageItem = function () {}; global.FolderItem = function () {};
global.File = function (p) { this.fsName = p; this.exists = fs.existsSync(p); this.encoding = ""; this.modified = new Date(); };
File.prototype.open = function () { return true; }; File.prototype.read = function () { return fs.readFileSync(this.fsName, "utf8"); }; File.prototype.close = function () {};
global.ImportOptions = function (f) { this.file = f; };
global.KeyframeEase = function (s, i) { this.speed = s; this.influence = i; };
global.Shape = function () {}; global.ParagraphJustification = { LEFT_JUSTIFY: 1, CENTER_JUSTIFY: 2, RIGHT_JUSTIFY: 3 };
global.PropertyValueType = { ThreeD_SPATIAL: 6413, TwoD_SPATIAL: 6414 }; global.KeyframeInterpolationType = { HOLD: 3, LINEAR: 1, BEZIER: 2 };
global.TrackMatteType = { ALPHA: 1 }; global.BlendingMode = { OVERLAY: 1 }; global.MaskMode = { SUBTRACT: 2, ADD: 1 };
// WT_MOCK
global.$ = { evalFile(f) { return vm.runInThisContext(fs.readFileSync(f.fsName, "utf8"), { filename: f.fsName }); } };
if (process.argv.length > 3) { global.IMPACT_ONLY = process.argv.slice(3); global.SCENES_ONLY = process.argv.slice(3); }
const res = vm.runInThisContext(fs.readFileSync(process.argv[2], "utf8"), { filename: process.argv[2] });
console.log(String(res).slice(0, 3000));
console.log(`--- mock calls: ${calls}, comps: ${comps.map(c => c.name + "(" + c.numLayers + ")").join(", ")}`);
