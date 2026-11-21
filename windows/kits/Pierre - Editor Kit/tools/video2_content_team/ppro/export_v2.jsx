// export_v2.jsx -- script exports of the EDIT sequence (never through dialogs). Premiere's script thread is busy while
// exportAsMediaDirect encodes, so the MCP call may time out: poll the output file from outside.
var EXP = {};
EXP.PR = "F:/New folder (2)/Adobe Premiere Pro 2026/";
EXP.WAV = EXP.PR + "MediaIO/systempresets/3F3F3F3F_57415645/Waveform Audio 48kHz 16-bit.epr";
EXP.H264_LOW = EXP.PR + "CEP/extensions/com.adobe.frameio.v4/assets/epr/Match Source - Adaptive Low Bitrate.epr";
EXP.seq = function (name) { for (var i = 0; i < app.project.sequences.numSequences; i++) if (app.project.sequences[i].name === name) return app.project.sequences[i]; return null; };
// whole sequence (workAreaType 0 = entire sequence)
EXP.run = function (seqName, outPath, preset) {
    var s = EXP.seq(seqName); if (!s) return "no seq " + seqName;
    var f = new File(outPath); if (f.exists) return "EXISTS " + outPath;
    if (!new File(preset).exists) return "no preset " + preset;
    var r = s.exportAsMediaDirect(outPath.replace(/\//g, "\\"), preset.replace(/\//g, "\\"), 0);
    return "export -> " + r + " | " + outPath + " exists " + new File(outPath).exists;
};
