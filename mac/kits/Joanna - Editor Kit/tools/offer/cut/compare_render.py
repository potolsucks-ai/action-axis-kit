"""Compare Premiere's exported Main audio with the verified plan render (qc_tight.wav), window by window."""
import subprocess, numpy as np, soundfile as sf
D = r"F:\Adobe PR X Claude\Joanna\_work\cut"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", D + r"\premiere_main.wav", "-ac", "1", "-ar", "16000", D + r"\premiere_16k.wav"], check=True)
p, sr = sf.read(D + r"\premiere_16k.wav", dtype="float32")
q, _ = sf.read(D + r"\qc_tight.wav", dtype="float32")
print(f"premiere {len(p)/sr:.3f} s   plan {len(q)/sr:.3f} s   diff {(len(p)-len(q))/sr*1000:.0f} ms")
W = 10*sr; bad = []
for k in range(0, min(len(p), len(q)) - W, W):
    a, b = p[k:k+W], q[k:k+W]
    if np.abs(b).max() < 0.01: continue
    n = 1 << int(np.ceil(np.log2(2*W)))
    c = np.fft.irfft(np.fft.rfft(a, n)*np.conj(np.fft.rfft(b, n)), n)
    lag = int(np.argmax(c)); lag = lag - n if lag > n//2 else lag
    corr = c.max()/(np.linalg.norm(a)*np.linalg.norm(b) + 1e-9)
    if abs(lag) > 16 or corr < 0.9: bad.append((k/sr, lag/sr*1000, round(float(corr), 3)))
print(f"windows checked: {(min(len(p), len(q)) - W)//W}, mismatched: {len(bad)}")
for b in bad[:30]: print("  @%7.1f s  lag %6.1f ms  corr %.3f" % b)
