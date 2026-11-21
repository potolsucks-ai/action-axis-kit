import Vision; import AppKit
for p in CommandLine.arguments.dropFirst() {
  guard let img = NSImage(contentsOfFile:p), let cg = img.cgImage(forProposedRect:nil,context:nil,hints:nil) else {continue}
  let r = VNRecognizeTextRequest(); r.recognitionLevel = .accurate
  try? VNImageRequestHandler(cgImage:cg).perform([r])
  var out:[String]=[]
  for o in r.results ?? [] { if let t=o.topCandidates(1).first { let b=o.boundingBox; out.append(String(format:"%@@%.2f,%.2f,%.2f,%.2f",t.string,b.minX,1-b.maxY,b.width,b.height)) } }
  print((p as NSString).lastPathComponent + "\t" + out.joined(separator:" | "))
}
