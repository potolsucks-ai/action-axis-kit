"""swap_audio.py <new audio or video file> [tag] -> audio/nest_audio_<tag>.wav, lined up sample-exact with the "Main nest".
Use it when a better version of the dialogue arrives (a separate mic recording, an Adobe Podcast / Enhance Speech export, a re-mix...).
It finds where the new file sits on the nest by cross-correlating against audio/nest_original.wav in windows across the whole file
(handles a file that covers the whole nest, or only one of the two recordings), fits offset + drift, resamples if the clock drifts,
and fills any part of the nest the new file does not cover from the current version (audio/nest_audio_v1_fixed.wav).
Then relink in Premiere: run ppro/swap_audio.jsx with SWAP_TO = the printed path (every cut sequence updates through the nest)."""
import sys, os, subprocess, numpy as np
from scipy.signal import fftconvolve
ROOT = r"F:/Adobe PR X Claude/8 Levels/"
NEW = sys.argv[1]; TAG = sys.argv[2] if len(sys.argv) > 2 else os.path.splitext(os.path.basename(NEW))[0].replace(" ", "_")
FILL = ROOT + "audio/nest_audio_v1_fixed.wav"
SR, LO = 48000, 2000            # full rate for output, 2 kHz envelope for the search
def rd(p, sr, ch=1):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vn", "-ac", str(ch), "-ar", str(sr), "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32); return x.reshape(-1, ch) if ch > 1 else x
def env(x):   # rectified, 2 kHz -> 200 Hz envelope (robust to EQ / denoise / level differences between versions)
    n = len(x) // 10; e = np.abs(x[:n * 10]).reshape(n, 10).mean(1); return (e - e.mean()) / (e.std() + 1e-9)
ref, new = env(rd(ROOT + "audio/nest_original.wav", LO)), env(rd(NEW, LO))
ER = LO / 10
# offsets of 20 s windows of the new file inside the nest
pts = []
W = int(20 * ER)
for s in range(0, len(new) - W, int(60 * ER)):
    w = new[s:s + W]
    if w.std() < 0.3: continue
    c = fftconvolve(ref, w[::-1], mode="valid"); k = int(np.argmax(c)); score = c[k] / W
    if score > 0.5: pts.append((s / ER, k / ER, score))
if len(pts) < 2: sys.exit("could not find the new file on the nest (%d matching windows)" % len(pts))
t_new, t_nest, sc = map(np.array, zip(*pts))
off = t_nest - t_new; med = np.median(off); ok = np.abs(off - med) < 0.5      # drop windows that matched elsewhere
a, b = np.polyfit(t_new[ok], t_nest[ok], 1)                                     # nest = a * new + b
print("windows %d/%d  offset %.4f s  clock ratio %.7f  (drift %.1f ms per 10 min)" % (ok.sum(), len(pts), b, a, (a - 1) * 600000))
# refine the start offset sample-exact at 48 kHz around the first good window
x = rd(NEW, SR, 2); o = rd(ROOT + "audio/nest_original.wav", SR)
if abs(a - 1) > 2e-6:   # resample the new file onto the nest clock
    n2 = int(round(len(x) * a)); x = np.stack([np.interp(np.linspace(0, len(x) - 1, n2), np.arange(len(x)), x[:, c]) for c in range(2)], 1).astype(np.float32)
s0 = int(t_new[ok][0] * a * SR); g = int(round((a * t_new[ok][0] + b) * SR)); L = 4 * SR; R = int(0.05 * SR)
seg = x[s0:s0 + L].mean(1); win = o[max(0, g - R):g + L + R]
c = fftconvolve(win, seg[::-1], mode="valid"); start = max(0, g - R) + int(np.argmax(np.abs(c))) - s0
out = rd(FILL, SR, 2).copy()
i0, i1 = max(0, start), min(len(out), start + len(x))
out[i0:i1] = x[i0 - start:i1 - start]
print("new audio covers nest %.3f-%.3f s of %.3f s; the rest is filled from %s" % (i0 / SR, i1 / SR, len(out) / SR, os.path.basename(FILL)))
dst = ROOT + "audio/nest_audio_" + TAG + ".wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", dst], input=out.astype(np.float32).tobytes(), check=True)
print("wrote", dst, "-> in Premiere run ppro/swap_audio.jsx with SWAP_TO set to this path")
