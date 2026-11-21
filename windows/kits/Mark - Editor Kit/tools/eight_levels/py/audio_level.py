"""audio_level.py <wav> : loudness check of the CURRENT edit (data/a1_now.json pieces cut from a source-length wav).
Prints speech RMS spread per 2 s window and EBU R128 integrated / LRA of the edit; writes data/edit_check.wav (stereo)."""
import json, subprocess, sys, numpy as np
D = r"F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/data/"
A = json.load(open(D + "a1_now.json"))
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-ac", "2", "-ar", "48000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32).reshape(-1, 2)
y = np.concatenate([x[int(round(a[2] * 48000)):int(round(a[2] * 48000)) + int(round((a[1] - a[0]) * 48000))] for a in A if not a[3]])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "48000", "-ac", "2", "-i", "-", D + "edit_check.wav"], input=y.tobytes())
m = y.mean(1); w = 96000; v = []
for i in range(0, len(m) - w, w):
    f = m[i:i + w].reshape(-1, 480); r = np.sqrt((f ** 2).mean(1)); sp = r[r > 10 ** (-45 / 20)]
    if len(sp) > 40: v.append(20 * np.log10(np.sqrt((sp ** 2).mean())))
v = np.array(v)
r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", D + "edit_check.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
I = [l.split()[1] for l in r.splitlines() if l.strip().startswith("I:")][-1]; LRA = [l.split()[1] for l in r.splitlines() if l.strip().startswith("LRA:")][-1]
TP = [l.split()[1] for l in r.splitlines() if l.strip().startswith("Peak:")][-1]
print("speech RMS / 2 s: p5 %.1f p50 %.1f p95 %.1f spread %.1f dB | I %s LUFS LRA %s LU TP %s dBTP" % (np.percentile(v, 5), np.median(v), np.percentile(v, 95), np.percentile(v, 95) - np.percentile(v, 5), I, LRA, TP))
