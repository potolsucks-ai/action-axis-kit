"""Sync every non-master file (cam2, external mic / enhanced voice, extra angles) to cam1 by audio. usage: python aa_sync.py <project>

1) coarse: 1 kHz loudness envelopes, full-length FFT cross-correlation against each cam1 file (GPU when available)
2) fine: raw 16 kHz cross-correlation in short windows near the start and the end of the overlap -> offset + clock drift
Writes _axis/sync.json: {file: {master, a, b, score, ok}} with  t_file = a + b * t_master  (b = 1 + drift).
score < 8 = no real match (that file is not the same take, or has no usable audio).
"""
import os
import sys

import numpy as np

from aa_common import SR, audio16, roles, save, work

project = os.path.abspath(sys.argv[1])
P = roles(project)
masters = P["roles"]["cam1"]
others = P["roles"]["cam2"] + P["roles"]["voice"] + [p for g in P.get("extra_angles", []) for p in g]
if not others:
    save(os.path.join(work(project), "sync.json"), {})
    print("1-CAM: nothing to sync")
    sys.exit(0)

try:
    import torch
    dev = "cuda" if torch.cuda.is_available() else None
except ImportError:
    dev = None


def env(a):
    """1 kHz envelope with the slow level removed (so a quiet camera mic still matches a hot lav)."""
    n = len(a) // 16
    e = np.abs(a[:n * 16].astype(np.float32)).reshape(n, 16).mean(1)
    e = np.log1p(e)
    k = 1000
    c = np.cumsum(np.concatenate([[0], e]))
    lo = (c[np.minimum(np.arange(n) + k, n)] - c[np.maximum(np.arange(n) - k, 0)]) / (np.minimum(np.arange(n) + k, n) - np.maximum(np.arange(n) - k, 0))
    e = e - lo
    return (e - e.mean()) / (e.std() + 1e-9)


def xcorr(a, b):
    """r[k] = sum a[n+k] * b[n]; returns (lag k of the peak, peak/std score). k > 0: a is later than b."""
    n = 1 << int(np.ceil(np.log2(len(a) + len(b))))
    if dev:
        ta, tb = torch.tensor(a, device=dev), torch.tensor(b, device=dev)
        r = torch.fft.irfft(torch.fft.rfft(ta, n) * torch.conj(torch.fft.rfft(tb, n)), n).cpu().numpy()
    else:
        r = np.fft.irfft(np.fft.rfft(a, n) * np.conj(np.fft.rfft(b, n)), n)
    k = int(np.argmax(r))
    score = float(r[k] / (r.std() + 1e-9))
    return (k if k < n // 2 else k - n), score


def fine(am, ao, tm, off, win=8.0, search=0.08):
    """Refine the offset around master time tm (seconds) on raw 16 kHz audio. returns refined offset or None."""
    i0 = int(tm * SR)
    j0 = int((tm + off - search) * SR)
    w, s = int(win * SR), int(search * SR)
    if i0 < 0 or j0 < 0 or i0 + w > len(am) or j0 + w + 2 * s > len(ao):
        return None
    a = am[i0:i0 + w].astype(np.float32)
    b = ao[j0:j0 + w + 2 * s].astype(np.float32)
    if a.std() < 30 or b.std() < 30:
        return None
    k, sc = xcorr(b, a)  # b[n+k] ~ a[n]
    if sc < 6 or not (0 <= k <= 2 * s):
        return None
    return (j0 + k) / SR - tm


menv = {m: env(np.asarray(audio16(project, m))) for m in masters}
mraw = {m: np.asarray(audio16(project, m)) for m in masters}
out = {}
for f in others:
    raw = np.asarray(audio16(project, f))
    e = env(raw)
    best = None
    for m in masters:
        k, sc = xcorr(menv[m], e)  # menv[m][n+k] ~ e[n]  ->  t_master = t_file + k/1000
        if best is None or sc > best[2]:
            best = (m, -k / 1000.0, sc)
    m, off, sc = best
    row = {"master": m, "a": off, "b": 1.0, "score": round(sc, 1), "ok": sc >= 8}
    if row["ok"]:
        dm = len(mraw[m]) / SR
        t0, t1 = max(0.0, -off), min(dm, len(raw) / SR - off)  # overlap in master time
        pts = []
        for frac in (0.05, 0.25, 0.5, 0.75, 0.95):
            tm = t0 + (t1 - t0) * frac
            o = fine(mraw[m], raw, tm, off)
            if o is not None:
                pts.append((tm, o))
        if len(pts) >= 2:
            x = np.array([p[0] for p in pts])
            y = np.array([p[1] for p in pts])
            slope, icpt = np.polyfit(x, y, 1)
            resid = np.abs(y - (icpt + slope * x)).max()
            row.update({"a": float(icpt), "b": float(1 + slope), "drift_ppm": round(slope * 1e6, 2),
                        "fit_ms": round(resid * 1000, 2), "overlap": [round(t0, 2), round(t1, 2)]})
        elif pts:
            row["a"] = float(pts[0][1])
    out[f] = row
    print(f"{os.path.basename(f)} -> {os.path.basename(m)}: offset {row['a']:+.4f} s, drift {row.get('drift_ppm', 0)} ppm, "
          f"score {row['score']} {'OK' if row['ok'] else 'NO MATCH'}")

save(os.path.join(work(project), "sync.json"), out)
bad = [os.path.basename(f) for f, r in out.items() if not r["ok"]]
if bad:
    print("NO MATCH for:", bad, "- not the same take, or no usable audio. Check roles in _axis/project.json.")
print("wrote _axis/sync.json")
