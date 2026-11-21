"""Voice levelling: every voice source on the timeline reaches the same loudness. usage:
  python aa_level.py <project> <snapshot.tsv> [--target -14] [--tracks 1,6]
snapshot = AA.snapshot of the sequence. Measures integrated loudness (LUFS) of only the parts of each source that are actually used, so an
inserted testimonial or second recording is matched to the main voice. Default tracks = the audio tracks holding the voice file, else cam 1.
Target = --target, else kit.json "voice_lufs", else -14. Gains are clamped to +/-15 dB.
Writes _axis/level.jsx (var AA_LEVEL) - apply with AA.level() - and _axis/level_report.txt. Use apps closed if you can; it only reads audio.
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import wave

import numpy as np

from aa_common import SR, audio16, load, need, roles, work

TPS = 254016000000
project, snap = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
a = sys.argv[3:]
P = roles(project)
kit = load(os.path.join(P["client_kit"], "kit.json"), {}) if P.get("client_kit") else {}
target = float(a[a.index("--target") + 1]) if "--target" in a else float((kit or {}).get("voice_lufs") or -14)
seq, rows = "", []
for line in open(snap, encoding="utf-8"):
    p = line.rstrip("\n").split("\t")
    if p[0] == "#seq":
        seq = p[1]
    elif p[0] == "A" and len(p) >= 9 and p[6] == "0" and p[8]:
        rows.append({"track": int(p[1]), "in": int(p[4]) / TPS, "out": int(p[5]) / TPS, "media": p[8]})
if "--tracks" in a:
    tracks = [int(x) for x in a[a.index("--tracks") + 1].split(",")]
else:
    want = {os.path.normcase(os.path.abspath(x)) for x in (P["roles"]["voice"] or P["roles"]["cam1"])}
    tracks = sorted({r["track"] for r in rows if os.path.normcase(os.path.abspath(r["media"])) in want})
by_media = {}
for r in rows:
    if r["track"] in tracks:
        by_media.setdefault(r["media"], []).append(r)


def lufs(x):
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, "v.wav")
        with wave.open(p, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(x.tobytes())
        log = subprocess.run([need("ffmpeg"), "-hide_banner", "-nostats", "-i", p, "-af", "ebur128", "-f", "null", "-"],
                             capture_output=True, text=True, errors="replace").stderr
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", log)
    return float(m[-1]) if m else None


gains, report = {}, []
for media, clips in by_media.items():
    src = np.asarray(audio16(project, media))
    used = np.concatenate([src[int(c["in"] * SR):int(c["out"] * SR)] for c in clips]) if clips else np.zeros(0, np.int16)
    if len(used) < SR:
        report.append(f"SKIP {os.path.basename(media)}: under 1 s used")
        continue
    loud = lufs(used)
    if loud is None or loud < -60:
        report.append(f"SKIP {os.path.basename(media)}: no measurable voice")
        continue
    g = max(-15.0, min(15.0, target - loud))
    peak = 20 * np.log10(max(1, int(np.abs(used.astype(np.int32)).max())) / 32768) + g
    gains[media.lower()] = round(g, 2)
    report.append(f"{os.path.basename(media)}: {loud:.1f} LUFS, gain {g:+.1f} dB -> {target:.1f} LUFS, {len(clips)} clips" + (f"  PEAK {peak:+.1f} dBFS after gain: add a limiter" if peak > -1 else ""))
with open(os.path.join(work(project), "level.jsx"), "w", encoding="utf-8") as f:
    f.write("var AA_LEVEL = " + json.dumps({"seq": seq, "tracks": [t - 1 for t in tracks], "gains": gains}) + ";\n")
with open(os.path.join(work(project), "level_report.txt"), "w", encoding="utf-8") as f:
    f.write(f"target {target} LUFS, tracks A{tracks}\n" + "\n".join(report) + "\n")
print(f"target {target} LUFS, tracks {tracks}")
for r in report:
    print("  " + r)
