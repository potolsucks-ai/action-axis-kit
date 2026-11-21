# restore_lib.py -- "match EQ" restoration of muffled dialogue: measure the long-term spectrum of the muffled stretch and of nearby
# good speech, build a smooth per-frequency gain (boost above ~1.5 kHz up to MAXB dB, gentle cut of the boxy 150-600 Hz),
# apply it in the STFT domain with ramped edges. Pure numpy; never writes over any input file.
import numpy as np
N = 2048; H = 512; SR = 48000
WIN = np.sqrt(np.hanning(N + 1)[:-1]).astype(np.float64)   # sqrt-Hann analysis+synthesis (COLA at 75 % overlap after norm)
FR = np.fft.rfftfreq(N, 1 / SR)

def stft(x):
    n = 1 + (len(x) - N) // H; idx = np.arange(n)[:, None] * H + np.arange(N)[None, :]
    return np.fft.rfft(x[idx] * WIN, axis=1)

def istft(S, length):
    fr = np.fft.irfft(S, n=N, axis=1) * WIN; y = np.zeros(length); w = np.zeros(length)
    for i in range(fr.shape[0]): y[i * H:i * H + N] += fr[i]; w[i * H:i * H + N] += WIN ** 2
    w[w < 1e-8] = 1; return y / w

def ltas(x):   # mean power spectrum of the louder half of the frames (= speech)
    P = np.abs(stft(x)) ** 2; e = P[:, (FR >= 100) & (FR < 2000)].sum(1); return P[e > np.percentile(e, 50)].mean(0)   # frames picked on the voice band (EQ-independent)

def smooth_oct(db, frac=3):   # 1/frac-octave smoothing of a dB curve
    out = np.copy(db)
    for k in range(1, len(FR)):
        f0 = FR[k]; lo, hi = f0 * 2 ** (-0.5 / frac), f0 * 2 ** (0.5 / frac); m = (FR >= lo) & (FR <= hi); out[k] = db[m].mean()
    return out

def gain_curve(bad, good, maxb=18.0, maxcut=5.0):
    d = 10 * np.log10(good + 1e-20) - 10 * np.log10(bad + 1e-20)
    ref = (FR >= 400) & (FR < 1200); d = d - d[ref].mean()   # keep the voice body where it is
    d = smooth_oct(d, 3)
    g = np.zeros_like(d)
    hi = FR >= 1200; ramp = np.clip((FR - 1200) / 800, 0, 1)
    g[hi] = np.clip(d[hi], 0, maxb) * ramp[hi]
    lo = (FR >= 120) & (FR < 380); g[lo] = np.clip(d[lo], -maxcut, 0)
    g[FR > 14000] = np.minimum(g[FR > 14000], 6)   # don't lift the very top (hiss)
    return g

def apply(x, g_db, a, b, ramp=0.06):
    """x: mono float array (a whole stretch). Apply gain g_db between samples a..b with `ramp` s fades. Returns new array."""
    S = stft(x); n = S.shape[0]; t = (np.arange(n) * H + N / 2)
    r = ramp * SR; w = np.clip(np.minimum((t - a) / r, (b - t) / r) + 0.5, 0, 1)   # 0 outside, 1 inside, linear ramps
    G = 10 ** (np.outer(w, g_db) / 20); return istft(S * G, len(x))

def match(x, a, b, good, maxb=18.0, passes=2):
    """two-pass match EQ of x[a:b] towards the spectrum `good` (ltas). Returns (y, total gain curve)."""
    gt = np.zeros(len(FR)); y = x
    for _ in range(passes):
        g = gain_curve(ltas(y[a:b]), good, maxb=maxb); g = np.clip(gt + g, -5, maxb) - gt
        y = apply(y, g, a, b); gt = gt + g
    return y, gt
