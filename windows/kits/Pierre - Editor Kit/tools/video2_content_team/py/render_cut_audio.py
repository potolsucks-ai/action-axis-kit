"""render_cut_audio.py <out.wav> [xfade_frames=3] : offline render of data/cut.json from the processed dialogue (same source the
Premiere edit uses), constant-power crossfades centred on every cut (like Premiere's Constant Power, centred). For QA only."""
import sys, json, subprocess, numpy as np
ROOT = "F:/Adobe PR X Claude/allegory1/V 2/"
D = ROOT + "_pipeline/data/"
SR = 48000; FPS = 25
out = sys.argv[1]; XF = int(sys.argv[2]) if len(sys.argv) > 2 else 3
C = json.load(open(D + "cut.json", encoding="utf-8")); P = C["pieces"]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", ROOT + "footage/2026-10-05 21-44-30_dialogue_v2.mov", "-map", "0:a:0", "-ac", "1", "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32)
N = int(round(C["frames"] / FPS * SR)) + SR; y = np.zeros(N, np.float32)
hx = lambda f: int(f / FPS * SR / 2)   # half crossfade in samples (per cut: p["xf"] frames, else XF)
for k, p in enumerate(P):
    a, b = int(round(p["src_in"] * SR)), int(round(p["src_out"] * SR)); t = int(round(p["edit_in"] / FPS * SR))
    pre = hx(p.get("xf", XF)) if k > 0 else 0; post = hx(P[k + 1].get("xf", XF)) if k < len(P) - 1 else 0
    seg = x[max(0, a - pre): b + post].copy(); g = np.ones(len(seg), np.float32)
    if pre: r = np.linspace(0, 1, 2 * pre, endpoint=False); g[:2 * pre] = np.sin(r * np.pi / 2)
    if post: r = np.linspace(0, 1, 2 * post, endpoint=False); g[-2 * post:] = np.cos(r * np.pi / 2)
    y[t - pre: t - pre + len(seg)] += seg * g
y = y[: int(round(C["frames"] / FPS * SR))]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", out], input=y.tobytes())
print("rendered %.2f s, %d pieces, xfade %d frames -> %s" % (len(y) / SR, len(P), XF, out))
