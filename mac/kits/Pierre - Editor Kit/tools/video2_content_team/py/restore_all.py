# restore_all.py -- top-end restoration ("match EQ") of every muffled stretch used AFTER the hook, on the processed dialogue
# (dialogue_v2.mov audio, source time). Writes footage/..._dialogue_v3.mov (video stream copied, new 24-bit PCM). The v2 file is
# only read. Source ranges used by the hook (edit < 97.40 s) are never touched (guard).
import json, subprocess, sys, os, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import restore_lib as R
V2 = "F:/Adobe PR X Claude/allegory1/V 2/"; D = V2 + "_pipeline/data/"
SRC = V2 + "footage/2026-10-05 21-44-30_dialogue_v2.mov"; DST = V2 + "footage/2026-10-05 21-44-30_dialogue_v5.mov"   # (v3: peaks clipped, v4: +3 dB downmix error -- both unused)
TMPW = D + "dialogue_v5_audio.wav"
HOOK_END = 97.40; SR = 48000
if os.path.exists(DST): sys.exit("v3 already exists -- not overwriting")
p = subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-map", "0:a:0", "-af", "pan=mono|c0=c0", "-f", "f32le", "-"], capture_output=True)   # LEFT channel only (L = R); -ac 1 would sum (+3 dB)
x = np.frombuffer(p.stdout, np.float32).copy(); print("audio %.1f s" % (len(x) / SR))
TL = json.load(open(D + "timeline_actual.json", encoding="utf-8"))["v"]   # [start, end, srcIn, srcOut, ...]
hook_src = [(v[2], v[3]) for v in TL if v[0] < HOOK_END]
eps = json.load(open(D + "alt_takes.json", encoding="utf-8"))
# muffled edit ranges after the hook (padded), split per timeline clip into source ranges
regions = []
for e in eps:
    if e["te"] < HOOK_END: continue
    a, b = max(HOOK_END, e["ts"] - 0.15), e["te"] + 0.15
    for v in TL:
        lo, hi = max(a, v[0]), min(b, v[1])
        if hi - lo < 0.25: continue
        regions.append([v[2] + (lo - v[0]), v[2] + (hi - v[0]), e["ts"]])
regions.sort()
# good reference: speech of every after-hook clip, minus the muffled regions
def ltas_ranges(rs):
    acc = None; n = 0
    for a, b in rs:
        seg = x[int(a * SR):int(b * SR)].astype(np.float64)
        if len(seg) < R.N * 2: continue
        P = np.abs(R.stft(seg)) ** 2; e = P[:, (R.FR >= 100) & (R.FR < 2000)].sum(1); P = P[e > np.percentile(e, 50)]
        acc = P.sum(0) if acc is None else acc + P.sum(0); n += len(P)
    return acc / max(n, 1)
clean = []
for v in TL:
    if v[0] < HOOK_END: continue
    cur = [(v[2], v[3])]
    for a, b, _ in regions:
        nxt = []
        for c0, c1 in cur:
            if b <= c0 or a >= c1: nxt.append((c0, c1)); continue
            if a > c0: nxt.append((c0, a))
            if b < c1: nxt.append((b, c1))
        cur = nxt
    clean += cur
GOOD = ltas_ranges(clean); print("reference from %.0f s of clean speech" % sum(b - a for a, b in clean))
def tilt(L): return 10 * np.log10(L[(R.FR >= 4000) & (R.FR < 9000)].mean() / L[(R.FR >= 400) & (R.FR < 1200)].mean())
def limit(z, lim):   # look-ahead peak limiter: min-filter the needed gain over 2 ms, then average over 2 ms (never above the need)
    Wn = 97; need = np.minimum(1.0, lim / np.maximum(np.abs(z), 1e-9))
    pad = np.r_[np.ones(Wn // 2), need, np.ones(Wn // 2)]
    mn = np.lib.stride_tricks.sliding_window_view(pad, Wn).min(axis=1)
    pad2 = np.r_[np.ones(Wn // 2), mn, np.ones(Wn // 2)]
    gr = np.lib.stride_tricks.sliding_window_view(pad2, Wn).mean(axis=1)
    return z * np.minimum(gr, need * 1.0 + (gr < need) * 0 + 0) if False else z * np.minimum(gr, need)
log = []; y = x.copy()
for a, b, ts in regions:
    if any(not (b <= h0 or a >= h1) for h0, h1 in hook_src): log.append((ts, a, b, "SKIP: source also used by the hook")); continue
    pad = 0.6; i0, i1 = int((a - pad) * SR), int((b + pad) * SR)
    seg = y[i0:i1].astype(np.float64); sa, sb = int(pad * SR), len(seg) - int(pad * SR)
    before = tilt(R.ltas(seg[sa:sb])) - tilt(GOOD)
    if before > -4: log.append((ts, a, b, "skip: only %.1f dB dull" % before)); continue
    out, g = R.match(seg, sa, sb, GOOD, maxb=18.0)
    after = tilt(R.ltas(out[sa:sb])) - tilt(GOOD)
    if after > 1.5:   # overshoot guard (short stretches): scale the lift so it lands near 0 dB
        g = g * max(0.2, -before / (after - before)); out = R.apply(seg, g, sa, sb)
    out = limit(out, 0.89)
    after = tilt(R.ltas(out[sa:sb])) - tilt(GOOD)
    y[i0:i1] = out.astype(np.float32)
    log.append((ts, a, b, "restored %+.1f -> %+.1f dB (max lift %.0f dB, peak %.2f)" % (before, after, g.max(), np.abs(out).max())))
def tc(s): f2 = round(s * 25); return "%02d:%02d:%02d:%02d" % (f2 // 90000, (f2 // 1500) % 60, (f2 // 25) % 60, f2 % 25)
for ts, a, b, m in log: print("%s  src %8.2f-%8.2f  %s" % (tc(ts), a, b, m))
print("changed samples: %d (%.1f s)" % (int((y != x).sum()), (y != x).sum() / SR))
# write 24-bit stereo wav, then mux with the copied video stream
st = np.clip(y, -1, 1)
pcm = np.round(st.astype(np.float64) * 8388608).clip(-8388608, 8388607).astype(np.int32)   # exact inverse of s24 -> float
b3 = np.empty((len(pcm), 3), np.uint8); b3[:, 0] = pcm & 255; b3[:, 1] = (pcm >> 8) & 255; b3[:, 2] = (pcm >> 16) & 255
fr = np.repeat(b3, 2, axis=0).reshape(-1)   # L = R
import wave
w = wave.open(TMPW, "wb"); w.setnchannels(2); w.setsampwidth(3); w.setframerate(SR); w.writeframes(fr.tobytes()); w.close()
r = subprocess.run(["ffmpeg", "-v", "error", "-n", "-i", SRC, "-i", TMPW, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "pcm_s24le", DST], capture_output=True, text=True)
print("mux:", r.returncode, r.stderr[-300:]); json.dump([list(l) for l in log], open(D + "restore_log.json", "w"), indent=0)
