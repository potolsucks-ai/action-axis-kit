"""audio_rider.py -> audio/dialogue_leveled.wav: the whole source recording, phrase-levelled (user 2026-10-24: "sometimes it's low, sometimes
it's high"). Same length / sample positions as the camera audio, so the A-roll cut can point at it with the same in-points.
1. gain rider: 10 ms RMS; speech = frames above GATE. Local speech level = energy mean of speech frames within +-WIN; gain = TARGET - level,
   clamped to [-GMAX_CUT, +GMAX_BOOST]; frames without speech take the gain of the nearest speech (no boosting silence); smoothed (SMOOTH s).
2. ffmpeg: high-pass 70 Hz, gentle compressor (2:1 over -20 dB), true-peak limiter, final gain so the CURRENT edit sits at -14 LUFS.
Check with py/audio_level.py <wav> (uses data/a1_now.json = the edit as it is now)."""
import json, subprocess, numpy as np
R = r"F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/"
SRC = R + "Footage/2026-10-23 16-53-13.mp4"
GATE, WIN, TARGET, GMAX_BOOST, GMAX_CUT, SMOOTH = -45.0, 0.4, -26.0, 12.0, 10.0, 0.35
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-vn", "-ac", "2", "-ar", "48000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32).reshape(-1, 2)
m = x.mean(1); n = len(m) // 480
e = (m[:n * 480].reshape(n, 480) ** 2).mean(1)                    # 10 ms energy
db = 10 * np.log10(e + 1e-12); sp = db > GATE
k = int(WIN * 100); cs_e = np.concatenate([[0], np.cumsum(np.where(sp, e, 0))]); cs_n = np.concatenate([[0], np.cumsum(sp)])
lo = np.clip(np.arange(n) - k, 0, n); hi = np.clip(np.arange(n) + k + 1, 0, n)
cnt = cs_n[hi] - cs_n[lo]; lvl = 10 * np.log10((cs_e[hi] - cs_e[lo]) / np.maximum(cnt, 1) + 1e-12)
g = np.where(cnt >= 8, np.clip(TARGET - lvl, -GMAX_CUT, GMAX_BOOST), np.nan)
idx = np.where(~np.isnan(g))[0]                                  # no speech nearby: hold the nearest speech gain
g = np.interp(np.arange(n), idx, g[idx])
s = SMOOTH * 100; t = np.arange(-3 * s, 3 * s + 1); ker = np.exp(-0.5 * (t / s) ** 2); ker /= ker.sum()
g = np.convolve(np.pad(g, len(t) // 2, mode="edge"), ker, mode="valid")[:n]
gs = np.interp(np.arange(len(m)) / 480.0, np.arange(n) + 0.5, 10 ** (g / 20)).astype(np.float32)
y = x * gs[:, None]
print("rider gain dB: p5 %.1f p50 %.1f p95 %.1f" % tuple(np.percentile(g, [5, 50, 95])))
tmp = R + "audio/_rider.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "48000", "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", tmp], input=y.tobytes())
# measure the current edit through the chain at 0 dB makeup, then set the final gain for -14 LUFS
A = json.load(open(R + "_pipeline/data/a1_now.json"))
def edit_lufs(wav):
    z = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-f", "f32le", "-"], capture_output=True).stdout, np.float32).reshape(-1, 2)
    ed = np.concatenate([z[int(round(a[2] * 48000)):int(round(a[2] * 48000)) + int(round((a[1] - a[0]) * 48000))] for a in A if not a[3]])
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", "48000", "-ac", "2", "-i", "-", "-af", "ebur128", "-f", "null", "-"], input=ed.tobytes(), capture_output=True).stderr.decode()
    return float([l.split()[1] for l in r.splitlines() if l.strip().startswith("I:")][-1])
CH = "highpass=f=70,acompressor=threshold=-20dB:ratio=2:attack=10:release=180:makeup=1"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", CH, "-c:a", "pcm_f32le", R + "audio/_comp.wav"])
gain = -14.0 - edit_lufs(R + "audio/_comp.wav")
print("final gain %+.1f dB" % gain)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", R + "audio/_comp.wav", "-af", "volume=%.2fdB,alimiter=limit=0.84:attack=5:release=60:level=disabled:latency=1" % gain,
                "-ar", "48000", "-c:a", "pcm_s24le", R + "audio/dialogue_leveled.wav"])
print("wrote audio/dialogue_leveled.wav")
