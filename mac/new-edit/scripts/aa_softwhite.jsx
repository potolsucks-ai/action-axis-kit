// Soft white UI style library (owner's house look, Sonduck hQpIL6xlVSo). Text = AX.sentence / AX.textEvo ONLY.
if (typeof AX == "undefined") $.evalFile(new File(File($.fileName).path + "/aa_ae.jsx"));
var SW = {};
SW.LOG = [];
SW.ACC = "#2F5BEA"; SW.INK = "#1C1E24"; SW.MUTE = "#8B8F9C"; SW.SURF = "#EEEFF2"; SW.SURF2 = "#F3F4F6";
SW.rgb = function (h) { return [parseInt(h.substr(1,2),16)/255, parseInt(h.substr(3,2),16)/255, parseInt(h.substr(5,2),16)/255]; };
SW.rgba = function (h) { var c = SW.rgb(h); c.push(1); return c; };
SW.dims = function (p) { var t = p.propertyValueType;
  if (t == PropertyValueType.TwoD_SPATIAL || t == PropertyValueType.ThreeD_SPATIAL || t == PropertyValueType.OneD) return 1;
  if (t == PropertyValueType.TwoD) return 2; if (t == PropertyValueType.ThreeD) return 3; return 1; };
// editor easing 2026-12-10: 84 / 84 S-curve, moves >= 1.1 s (0.7 s with 10/90 was 'keys too close')
SW.keys = function (p, k, o, i) { if (!SW.FORCE) { o = 84; i = 84; } o = o || 84; i = i || 84; while (p.numKeys) p.removeKey(1);
  if (k.length == 2 && k[1][0] - k[0][0] < 1.8 && !SW.FORCE) k = [k[0], [k[0][0] + 1.8, k[1][1]]]; // moves >= 1.8 s (owner: 1.1 s still too fast)
  for (var n = 0; n < k.length; n++) p.setValueAtTime(k[n][0], k[n][1]);
  var d = SW.dims(p);
  for (var n = 1; n <= p.numKeys; n++) { var a = [], b = []; for (var j = 0; j < d; j++) { a.push(new KeyframeEase(0, i)); b.push(new KeyframeEase(0, o)); }
    try { p.setTemporalEaseAtKey(n, a, b); } catch (e) { SW.LOG.push("ease " + p.name + ": " + e.toString()); } } };
SW.fx = function (l, m) { return l.property("ADBE Effect Parade").addProperty(m); };
SW.setp = function (e, m, v) { try { e.property(m).setValue(v); } catch (x) { SW.LOG.push("fx " + m + ": " + x); } };
SW.tr = function (l, m) { return l.property("ADBE Transform Group").property(m); };
SW.op = function (l) { return SW.tr(l, "ADBE Opacity"); }; SW.sc = function (l) { return SW.tr(l, "ADBE Scale"); }; SW.ps = function (l) { return SW.tr(l, "ADBE Position"); };
SW.comp = function (name, dur, fold) { for (var k = app.project.numItems; k >= 1; k--) if (app.project.item(k).name == name) app.project.item(k).remove();
  var c = app.project.items.addComp(name, 1920, 1080, 1, dur, 25); c.motionBlur = false; if (fold) c.parentFolder = fold; c.openInViewer();
  var bg = c.layers.addSolid(SW.rgb("#E6E7EB"), "BG", 1920, 1080, 1); var r = SW.fx(bg, "ADBE Ramp");
  SW.setp(r, "ADBE Ramp-0001", [960, 470]); SW.setp(r, "ADBE Ramp-0002", SW.rgb("#F7F7F9")); SW.setp(r, "ADBE Ramp-0003", [960, 1500]);
  SW.setp(r, "ADBE Ramp-0004", SW.rgb("#D6D8DE")); SW.setp(r, "ADBE Ramp-0005", 2); return c; };
SW.finish = function (c) { var g = c.layers.addSolid([1,1,1], "Grain", 1920, 1080, 1); g.adjustmentLayer = true;
  var n = SW.fx(g, "ADBE Noise"); SW.setp(n, "ADBE Noise-0001", 1.5); SW.setp(n, "ADBE Noise-0002", 0);
  for (var i = 1; i <= c.numLayers; i++) try { c.layer(i).motionBlur = false; } catch (e) {} c.motionBlur = false; };
SW.shape = function (c, name, kind, w, h, r, fill, stroke, sw, pos) {
  var l = c.layers.addShape(); l.name = name; var g = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"); g.name = name;
  var v = g.property("ADBE Vectors Group");
  if (kind == "ellipse") v.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([w, h]);
  else { var rc = v.addProperty("ADBE Vector Shape - Rect"); rc.property("ADBE Vector Rect Size").setValue([w, h]); rc.property("ADBE Vector Rect Roundness").setValue(r); }
  if (stroke) { var s = v.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Color").setValue(SW.rgb(stroke));
    s.property("ADBE Vector Stroke Width").setValue(sw); s.property("ADBE Vector Stroke Line Cap").setValue(2); }
  if (fill) v.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(SW.rgb(fill));
  SW.ps(l).setValue(pos); return l; };
SW.vec = function (l) { return l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group"); };
SW.trim = function (l) { return SW.vec(l).addProperty("ADBE Vector Filter - Trim"); };
SW.taper = function (l) { try { var t = SW.vec(l).property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Taper");
  t.property("ADBE Vector Taper Start Length").setValue(100); t.property("ADBE Vector Taper End Length").setValue(100); } catch (e) { SW.LOG.push("taper " + e.toString()); } };
// anchor a shape (content centred on 0,0) at its bottom / left edge so it grows from there
SW.anchorBottom = function (l, h, bottomPos) { SW.tr(l, "ADBE Anchor Point").setValue([0, h / 2]); SW.ps(l).setValue(bottomPos); };
SW.anchorLeft = function (l, w, leftPos) { SW.tr(l, "ADBE Anchor Point").setValue([-w / 2, 0]); SW.ps(l).setValue(leftPos); };
// layer styles = menu commands (comp must be in the viewer)
SW.styles = function (c, l, list) { var ID = { dropShadow: 9000, innerShadow: 9001, outerGlow: 9002, innerGlow: 9003, bevelEmboss: 9004, gradientFill: 9007 };
  var vw = c.openInViewer(); try { if (vw) vw.setActive(); } catch (e) {} // without setActive the menu commands are silently ignored
  for (var i = 1; i <= c.numLayers; i++) c.layer(i).selected = false; l.selected = true;
  for (var j = 0; j < list.length; j++) app.executeCommand(ID[list[j]]); l.selected = false; return l.property("ADBE Layer Styles"); };
SW.sv = function (ls, m, v) { try { ls.property(m.split("/")[0] + "/enabled").property(m).setValue(v); } catch (e) { SW.LOG.push("sv " + m + ": " + e.toString()); } };
// raised soft surface: light-grey gradient, white bevel edge all round, faint soft shadow
SW.soft = function (c, l, o) { o = o || {}; var ls = SW.styles(c, l, ["gradientFill", "bevelEmboss", "dropShadow"]);
  SW.sv(ls, "gradientFill/mode2", 1); SW.sv(ls, "gradientFill/opacity", o.grad === undefined ? 9 : o.grad); SW.sv(ls, "gradientFill/angle", 90); SW.sv(ls, "gradientFill/reverse", 1);
  SW.sv(ls, "bevelEmboss/bevelStyle", 2); SW.sv(ls, "bevelEmboss/strengthRatio", 120); SW.sv(ls, "bevelEmboss/blur", o.bevel || 6); SW.sv(ls, "bevelEmboss/softness", 4);
  SW.sv(ls, "bevelEmboss/localLightingAngle", 110); SW.sv(ls, "bevelEmboss/localLightingAltitude", 35);
  SW.sv(ls, "bevelEmboss/highlightColor", [1,1,1,1]); SW.sv(ls, "bevelEmboss/highlightOpacity", 100);
  SW.sv(ls, "bevelEmboss/shadowColor", [1,1,1,1]); SW.sv(ls, "bevelEmboss/shadowMode", 11); SW.sv(ls, "bevelEmboss/shadowOpacity", o.accent ? 45 : 85);
  SW.sv(ls, "dropShadow/color", SW.rgba(o.accent ? "#2A3E8C" : "#7D8293")); SW.sv(ls, "dropShadow/opacity", o.sop || 16); SW.sv(ls, "dropShadow/localLightingAngle", 100);
  SW.sv(ls, "dropShadow/distance", o.dist || 14); SW.sv(ls, "dropShadow/blur", o.size || 36); return ls; };
// inset well ("hole" in the background): fill opacity 0, inner bevel shadow top-left, inner shadow, white inner glow
SW.inset = function (c, l, o) { o = o || {}; var ls = SW.styles(c, l, ["bevelEmboss", "innerShadow", "innerGlow"]);
  try { ls.property("ADBE Blend Options Group").property("ADBE Adv Blend Group").property("ADBE Layer Fill Opacity2").setValue(0); } catch (e) { SW.LOG.push("fillop " + e.toString()); }
  SW.sv(ls, "bevelEmboss/bevelStyle", 2); SW.sv(ls, "bevelEmboss/strengthRatio", 100); SW.sv(ls, "bevelEmboss/blur", o.bevel || 5); SW.sv(ls, "bevelEmboss/softness", 3);
  SW.sv(ls, "bevelEmboss/localLightingAngle", -60); SW.sv(ls, "bevelEmboss/localLightingAltitude", 30);
  SW.sv(ls, "bevelEmboss/highlightColor", [1,1,1,1]); SW.sv(ls, "bevelEmboss/highlightOpacity", 100);
  SW.sv(ls, "bevelEmboss/shadowColor", SW.rgba("#8E93A3")); SW.sv(ls, "bevelEmboss/shadowOpacity", 40);
  SW.sv(ls, "innerShadow/color", SW.rgba("#6E7384")); SW.sv(ls, "innerShadow/opacity", 18); SW.sv(ls, "innerShadow/localLightingAngle", 120);
  SW.sv(ls, "innerShadow/distance", 4); SW.sv(ls, "innerShadow/blur", o.ish || 10);
  SW.sv(ls, "innerGlow/color", [1,1,1,1]); SW.sv(ls, "innerGlow/opacity", 50); SW.sv(ls, "innerGlow/blur", 4); return ls; };
// TEXT: one layer per sentence, TextEvo by words (AX.sentence). Static UI labels may stay static (visible from frame 0).
SW.say = function (c, s, o) { o.dur = Math.max(o.dur || 1.5, 1.5); o.font = o.font || "InterDisplay-Medium"; o.color = o.color ? SW.rgb(o.color) : SW.rgb(SW.INK);
  if (o.accentHex) { o.accent = {}; for (var k in o.accentHex) o.accent[k] = SW.rgb(o.accentHex[k]); }
  var L = AX.sentence(c, s, o); L.motionBlur = false; return L; };
SW.label = function (c, s, o) { var l = c.layers.addText(s); var p = l.property("Source Text"), d = p.value; d.resetCharStyle();
  d.font = o.font || "InterDisplay-Medium"; d.fontSize = o.size || 22; d.fillColor = SW.rgb(o.color || SW.MUTE); d.applyFill = true; d.applyStroke = false;
  d.tracking = o.track || 0; d.justification = ParagraphJustification.CENTER_JUSTIFY; p.setValue(d);
  var r = l.sourceRectAtTime(0, false); SW.tr(l, "ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2]); SW.ps(l).setValue([o.x, o.y]); return l; };
SW.stills = function (c, tag, times) { for (var i = 0; i < times.length; i++) c.saveFrameToPng(times[i], new File((SW.STILLS || Folder.temp.fsName + "/") + tag + "_" + times[i] + ".png")); };
SW.fold = function () { for (var k = 1; k <= app.project.numItems; k++) if (app.project.item(k).name == "SOFT WHITE") return app.project.item(k); return app.project.items.addFolder("SOFT WHITE"); };
// axis labels in ONE layer (centres `gap` px apart), spaced with measured spaces
SW.axis = function (c, words, cx, y, gap, o) { o = o || {};
  var t = SW.label(c, words[0], { x: 0, y: 0, size: o.size || 24, color: o.color }), w = t.sourceRectAtTime(0, false).width;
  var p = t.property("Source Text"), d = p.value; d.text = "0 0"; p.setValue(d); var a = t.sourceRectAtTime(0, false).width;
  d.text = "00"; p.setValue(d); var sp = a - t.sourceRectAtTime(0, false).width; t.remove();
  var n = Math.max(1, Math.round((gap - w) / sp)), pad = ""; for (var i = 0; i < n; i++) pad += " ";
  return SW.label(c, words.join(pad), { x: cx, y: y, size: o.size || 24, color: o.color }); };
// a row of labels at given centres as ONE TextEvo layer (words arrive one after another over `speak` s)
SW.row = function (c, words, centres, y, o) {
  var font = o.font || "InterDisplay-Medium", size = o.size || 30;
  function wOf(s) { var t = SW.label(c, s, { x: 0, y: 0, size: size, font: font }), w = t.sourceRectAtTime(0, false).width; t.remove(); return w; }
  var ws = []; for (var i = 0; i < words.length; i++) ws.push(wOf(words[i])); var sp = wOf("0 0") - wOf("00");
  var s = words[0]; for (var i = 1; i < words.length; i++) { var gap = (centres[i] - ws[i] / 2) - (centres[i - 1] + ws[i - 1] / 2), n = Math.max(1, Math.round(gap / sp)), pad = ""; for (var k = 0; k < n; k++) pad += " "; s += pad + words[i]; }
  o.x = centres[0] - ws[0] / 2; o.y = y; o.just = "left"; o.width = 1900; o.font = font; o.size = size; return SW.say(c, s, o); };
