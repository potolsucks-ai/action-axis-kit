import Vision; import AppKit
let p = CommandLine.arguments[1]; let key = CommandLine.arguments.dropFirst(2)
let img = NSImage(contentsOfFile:p)!; let cg = img.cgImage(forProposedRect:nil,context:nil,hints:nil)!
let W = Double(cg.width), H = Double(cg.height)
let r = VNRecognizeTextRequest(); r.recognitionLevel = .accurate; r.usesLanguageCorrection = false
try! VNImageRequestHandler(cgImage:cg).perform([r])
for o in r.results ?? [] { guard let c = o.topCandidates(1).first else {continue}
  if !key.contains(where:{ c.string.contains($0) }) {continue}
  let s = c.string; var out:[String] = []
  s.enumerateSubstrings(in: s.startIndex..<s.endIndex, options:.byWords) { w, rg, _, _ in
    if let b = try? c.boundingBox(for: rg)?.boundingBox { out.append(String(format:"%@:%.0f-%.0f", w!, b.minX*W, b.maxX*W)) } }
  let b = o.boundingBox
  print(String(format:"[y %.0f-%.0f] ", (1-b.maxY)*H, (1-b.minY)*H) + out.joined(separator:" "))
}
