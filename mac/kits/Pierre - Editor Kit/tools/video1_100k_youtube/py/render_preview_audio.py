"""Sample-exact 48 kHz render of the trimmed dialogue (camera mic) with 4-frame equal-power crossfades at every cut.
usage: render_preview_audio.py <keep.json> <dir_with_C017x_48k.wav> <out.wav>"""
import sys, json, wave, numpy as np

keep, wd, out = sys.argv[1], sys.argv[2], sys.argv[3]
SR, FPS = 48000, 25
OFF = {"C0170": 0.0, "C0171": 1133.76, "C0172": 4950.0}
src = {}
for k in OFF:
    w = wave.open(f"{wd}/{k}_48k.wav"); n = w.getnframes(); ch = w.getnchannels()
    src[k] = np.frombuffer(w.readframes(n), dtype=np.int16).reshape(-1, ch).astype(np.float32)
items = json.load(open(keep, encoding="utf-8"))["items"]
total = sum(it["frames"] for it in items) * SR // FPS
y = np.zeros((total + SR, 2), np.float32)
xf = 4 * SR // FPS  # 4 frames
pos = 0
for it in items:
    n = it["frames"] * SR // FPS
    if it["type"] == "keep":
        x = src[it["clip"]]; a = int(round((it["seq_in"] / FPS - OFF[it["clip"]]) * SR))
        # take xf/2 extra handle on both sides so the crossfade is centred on the cut
        h = xf // 2
        a0 = max(0, a - h); seg = x[a0:a + n + h].copy()
        L = len(seg); t = np.linspace(0, np.pi / 2, min(xf, L // 2))
        seg[:len(t)] *= np.sin(t)[:, None]; seg[-len(t):] *= np.cos(t)[:, None]
        s0 = pos - (a - a0)
        y[max(0, s0):s0 + L] += seg[max(0, -s0):]
    pos += n
y = y[:total]
w = wave.open(out, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes()); w.close()
print("ok", out, round(total / SR, 2), "s")
