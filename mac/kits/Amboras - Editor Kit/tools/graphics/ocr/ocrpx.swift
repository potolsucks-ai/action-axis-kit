import Vision; import AppKit
for p in CommandLine.arguments.dropFirst() {
  guard let img = NSImage(contentsOfFile:p), let cg = img.cgImage(forProposedRect:nil,context:nil,hints:nil) else {continue}
  let r = VNRecognizeTextRequest(); r.recognitionLevel = .accurate
  try? VNImageRequestHandler(cgImage:cg).perform([r])
  var out:[String]=[]
  for o in r.results ?? [] { if let t=o.topCandidates(1).first { let b=o.boundingBox; out.append(String(format:"%@@%.0f,%.0f,%.0f,%.0f",t.string,b.minX*3840,(1-b.maxY)*2160,b.maxX*3840,(1-b.minY)*2160)) } }
  print((p as NSString).lastPathComponent + "\t" + out.joined(separator:" | "))
}
