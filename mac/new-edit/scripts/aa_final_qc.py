"""Phase 5 render QC: scan a review render for bad frames and bad audio. usage: python aa_final_qc.py <project> <render.mp4>

Finds: black frames, flash frames (two picture changes 1-2 frames apart), frozen picture > 3 s, audio clipping (true peak > -1 dBTP),
audio drop-outs (> 0.6 s of digital silence where speech should be), and the overall loudness (LUFS).
Writes _axis/final_qc.txt. Exit code 0 = clean.
"""
import os
import re
import subprocess
import sys

from aa_common import ffprobe, need, tc, work

project, render = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
info = ffprobe(render)
v = next(s for s in info["streams"] if s["codec_type"] == "video")
num, den = (v.get("avg_frame_rate") or "25/1").split("/")
fps = float(num) / float(den or 1)
ff = need("ffmpeg")


def run(args):
    p = subprocess.run([ff, "-hide_banner", "-nostats", *args], capture_output=True, text=True, encoding="utf-8", errors="replace")
    return p.stderr


issues = []
log = run(["-i", render, "-vf", "blackdetect=d=0.03:pix_th=0.08,freezedetect=n=0.002:d=3,scdet=threshold=12", "-an", "-f", "null", "-"])
for m in re.finditer(r"black_start:([\d.]+) black_end:([\d.]+)", log):
    a, b = float(m.group(1)), float(m.group(2))
    issues.append((a, "BLACK", f"{(b - a) * fps:.0f} black frame(s)"))
for m in re.finditer(r"freeze_start: ([\d.]+)", log):
    issues.append((float(m.group(1)), "FROZEN", "picture frozen > 3 s (fine for a held graphic, bad on the host)"))
cuts = [float(x) for x in re.findall(r"lavfi\.scd\.time: ([\d.]+)", log)]
for a, b in zip(cuts, cuts[1:]):
    if 0 < (b - a) * fps <= 2.5:
        issues.append((a, "FLASH", f"picture changes twice in {(b - a) * fps:.0f} frame(s) - flash frame / stray clip"))

alog = run(["-i", render, "-vn", "-af", "ebur128=peak=true,silencedetect=n=-70dB:d=0.6", "-f", "null", "-"])
lufs = re.findall(r"I:\s+(-?[\d.]+) LUFS", alog)
peak = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", alog)
for m in re.finditer(r"silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)", alog):
    issues.append((float(m.group(1)), "DROPOUT", f"{float(m.group(2)) - float(m.group(1)):.2f} s of digital silence"))
summary = f"loudness {lufs[-1] if lufs else '?'} LUFS integrated, true peak {peak[-1] if peak else '?'} dBTP"
if peak and float(peak[-1]) > -1.0:
    issues.append((0.0, "PEAK", f"true peak {peak[-1]} dBTP > -1 - lower the loudest clip or add a limiter"))

issues.sort()
with open(os.path.join(work(project), "final_qc.txt"), "w", encoding="utf-8") as f:
    f.write(f"{os.path.basename(render)} | {fps:.3f} fps | {summary} | {len(issues)} issues\n\n")
    for t, kind, note in issues:
        f.write(f"{tc(t, fps)}  {kind:8s} {note}\n")
print(f"final QC: {len(issues)} issues, {summary} -> _axis/final_qc.txt")
sys.exit(1 if issues else 0)
