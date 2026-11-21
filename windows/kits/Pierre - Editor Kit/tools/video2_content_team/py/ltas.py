# ltas.py -- long-term average spectrum (speech frames only) of source ranges, in octave-ish bands, relative to the global LTAS.
# usage: python ltas.py src_a-src_b [src_a-src_b ...]   (seconds in the ORIGINAL source)
import sys, wave
import numpy as np
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"
f = wave.open(D + "src48k.wav"); sr = f.getframerate(); x = np.frombuffer(f.readframes(f.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
N = 4096; H = 1024; win = np.hanning(N).astype(np.float32); fr = np.fft.rfftfreq(N, 1 / sr)
BANDS = [(100, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 3000), (3000, 4000), (4000, 6000), (6000, 8000), (8000, 12000), (12000, 16000)]
def ltas(a, b):
    i0, i1 = int(a * sr), int(b * sr); seg = x[i0:i1]; n = (len(seg) - N) // H
    idx = np.arange(n)[:, None] * H + np.arange(N)[None, :]; S = np.abs(np.fft.rfft(seg[idx] * win, axis=1)) ** 2
    e = S.sum(1); S = S[e > np.percentile(e, 50)]   # louder half = speech
    m = S.mean(0); return np.array([10 * np.log10(m[(fr >= lo) & (fr < hi)].mean() + 1e-20) for lo, hi in BANDS])
G = ltas(0, len(x) / sr)
print("band Hz          " + " ".join("%6s" % ("%dk" % (lo // 1000) if lo >= 1000 else lo) for lo, hi in BANDS))
for arg in sys.argv[1:]:
    a, b = map(float, arg.split("-")); L = ltas(a, b); L = L - G; L = L - L[2]   # normalise at 500-1000 Hz
    print("%-16s " % arg + " ".join("%+6.1f" % v for v in L))
