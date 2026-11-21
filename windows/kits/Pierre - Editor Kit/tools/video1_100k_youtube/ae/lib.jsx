// allegory1 AE helper library. Loaded by every pipeline script via $.evalFile.
// Never touches the global JSON object (another installed script replaced it with a broken copy).
var A1 = A1 || {};
(function (A) {
    A.ser = function ser(v) {
        if (v === null || v === undefined) return "null";
        var t = typeof v;
        if (t === "number") return isFinite(v) ? String(v) : "null";
        if (t === "boolean") return String(v);
        if (t === "string") return '"' + v.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t") + '"';
        if (v instanceof Array) { var a = []; for (var i = 0; i < v.length; i++) a.push(ser(v[i])); return "[" + a.join(",") + "]"; }
        var p = []; for (var k in v) { if (v.hasOwnProperty(k) && typeof v[k] !== "function") p.push('"' + k + '":' + ser(v[k])); }
        return "{" + p.join(",") + "}";
    };
    A.items = function () {
        var r = [];
        for (var i = 1; i <= app.project.numItems; i++) {
            var it = app.project.item(i);
            var o = { i: i, id: it.id, name: it.name, type: it.typeName };
            if (it instanceof CompItem) { o.w = it.width; o.h = it.height; o.fps = it.frameRate; o.dur = it.duration; o.layers = it.numLayers; }
            r.push(o);
        }
        return r;
    };
    A.compsNamed = function (name) {
        var r = [];
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.name === name) r.push(it); }
        return r;
    };
    A.hex = function (h) { h = h.replace("#", ""); return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255]; };
    A.projInfo = function () {
        return { file: app.project.file ? app.project.file.fsName : null, dirty: app.project.dirty, numItems: app.project.numItems };
    };
})(A1);
