# restore_pass3.py (copy of pass 2 on v6 -> v7, threshold 4.5 dB, + the 20:00:24 spot) -- second, finer pass on v5: every episode still flagged after the hook whose top end is >= 5 dB below the
# speech within 8 s around it (in the edit) is matched to THAT local reference. Source ranges used by the hook are never touched.
# Writes footage/..._dialogue_v6.mov (v5 is only read).
import json, subprocess, sys, os, wave, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import restore_lib as R
V2 = "F:/Adobe PR X Claude/allegory1/V 2/"; D = V2 + "_pipeline/data/"
SRC = V2 + "footage/2026-10-05 21-44-30_dialogue_v6.mov"; DST = V2 + "footage/2026-10-05 21-44-30_dialogue_v7.mov"; TMPW = D + "dialogue_v7_audio.wav"
HOOK_END = 97.40; SR = 48000
if os.path.exists(DST): sys.exit("v7 exists -- not overwriting")
p = subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-map", "0:a:0", "-af", "pan=mono|c0=c0", "-f", "f32le", "-"], capture_output=True)
x = np.frombuffer(p.stdout, np.float32).copy(); y = x.copy()
ed = np.load(D + "_edit_v6_48k.npy").astype(np.float64)
TL = json.load(open(D + "timeline_actual.json"))["a"]; hook_src = [(si, si + te - ts) for ts, te, si in TL if ts < HOOK_END]
eps = json.load(open(D + "muffle_episodes_v6.json"))["episodes"] + [{"ts": 1200.92, "te": 1201.80, "text": "is helpful, I (forced: word-level 11 dB dull)"}]
def tilt(L): return 10 * np.log10(L[(R.FR >= 4000) & (R.FR < 9000)].mean() / L[(R.FR >= 400) & (R.FR < 1200)].mean())
def limit(z, lim=0.89):
    Wn = 97; need = np.minimum(1.0, lim / np.maximum(np.abs(z), 1e-9))
    mn = np.lib.stride_tricks.sliding_window_view(np.r_[np.ones(Wn // 2), need, np.ones(Wn // 2)], Wn).min(axis=1)
    gr = np.lib.stride_tricks.sliding_window_view(np.r_[np.ones(Wn // 2), mn, np.ones(Wn // 2)], Wn).mean(axis=1)
    return z * np.minimum(gr, need)
def tc(s): f2 = round(s * 25); return "%02d:%02d:%02d" % (f2 // 1500, (f2 // 25) % 60, f2 % 25)
log = []
for e in eps:
    if e["ts"] < HOOK_END: continue
    a, b = int((e["ts"] - 0.1) * SR), int((e["te"] + 0.1) * SR)
    if b - a < R.N * 3: continue
    around = np.concatenate([ed[max(0, a - 8 * SR):a - int(0.2 * SR)], ed[b + int(0.2 * SR):b + 8 * SR]]); GOODL = R.ltas(around)
    d = tilt(R.ltas(ed[a:b])) - tilt(GOODL)
    if d > -4.5: continue
    for ts, te, si in TL:   # per timeline clip -> source range
        lo, hi = max(e["ts"] - 0.1, ts), min(e["te"] + 0.1, te)
        if hi - lo < 0.2: continue
        sa_s, sb_s = si + lo - ts, si + hi - ts
        if any(not (sb_s <= h0 or sa_s >= h1) for h0, h1 in hook_src): log.append("%s SKIP hook source" % tc(e["ts"])); continue
        pad = 0.6; i0, i1 = int((sa_s - pad) * SR), int((sb_s + pad) * SR)
        seg = y[i0:i1].astype(np.float64); sa, sb = int(pad * SR), len(seg) - int(pad * SR)
        before = tilt(R.ltas(seg[sa:sb])) - tilt(GOODL)
        if before > -3.5: continue
        out, g = R.match(seg, sa, sb, GOODL, maxb=20.0)
        after = tilt(R.ltas(out[sa:sb])) - tilt(GOODL)
        if after > 1.5: g = g * max(0.2, -before / (after - before)); out = R.apply(seg, g, sa, sb); after = tilt(R.ltas(out[sa:sb])) - tilt(GOODL)
        out = limit(out); y[i0:i1] = out.astype(np.float32)
        log.append("%s src %8.2f-%8.2f  %+5.1f -> %+5.1f dB (lift %.0f)  %s" % (tc(e["ts"]), sa_s, sb_s, before, after, g.max(), e["text"][:50]))
print("\n".join(log)); print("changed %.1f s" % ((y != x).sum() / SR))
pcm = np.round(np.clip(y, -1, 1).astype(np.float64) * 8388608).clip(-8388608, 8388607).astype(np.int32)
b3 = np.empty((len(pcm), 3), np.uint8); b3[:, 0] = pcm & 255; b3[:, 1] = (pcm >> 8) & 255; b3[:, 2] = (pcm >> 16) & 255
w = wave.open(TMPW, "wb"); w.setnchannels(2); w.setsampwidth(3); w.setframerate(SR); w.writeframes(np.repeat(b3, 2, axis=0).reshape(-1).tobytes()); w.close()
r = subprocess.run(["ffmpeg", "-v", "error", "-n", "-i", SRC, "-i", TMPW, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "pcm_s24le", DST], capture_output=True, text=True)
print("mux:", r.returncode, r.stderr[-300:])
