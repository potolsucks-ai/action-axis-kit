"""Score Mixkit candidates against the reference's own SFX (from the demucs no_vocals stem): time-frequency template match."""
import json, subprocess, os, glob, numpy as np, soundfile as sf
SR = 22050
STUDY = r"F:\Adobe PR X Claude\Joanna\_study\audio"
CAND = r"F:\Adobe PR X Claude\Joanna\assets\sfx\cand"
ref, _ = sf.read(STUDY + r"\sep\htdemucs\ref\no_vocals.wav", dtype="float32")
if ref.ndim > 1: ref = ref.mean(1)
REFSR = 44100
def mel_fb(n_fft=1024, n_mels=32, sr=SR):
    f = np.linspace(0, sr/2, n_fft//2 + 1); m = lambda x: 2595*np.log10(1 + x/700); mi = lambda y: 700*(10**(y/2595) - 1)
    pts = mi(np.linspace(m(60), m(sr/2), n_mels + 2)); fb = np.zeros((n_mels, len(f)))
    for i in range(n_mels):
        l, c, r = pts[i], pts[i+1], pts[i+2]
        fb[i] = np.clip(np.minimum((f - l)/(c - l), (r - f)/(r - c)), 0, None)
    return fb
FB = mel_fb()
def feat(x, sr, dur):
    if sr != SR: x = np.interp(np.arange(0, len(x)*SR/sr)/SR*sr, np.arange(len(x)), x)
    n = int(dur*SR); x = np.pad(x[:n], (0, max(0, n - len(x))))
    hop = 512; frames = [x[i:i+1024]*np.hanning(1024) for i in range(0, n - 1024, hop)]
    S = np.abs(np.fft.rfft(np.array(frames), axis=1))**2
    M = 10*np.log10(FB @ S.T + 1e-10)
    M = M - M.max(); M = np.maximum(M, -60)
    return M
def onset_trim(x, sr):
    e = np.abs(x); thr = e.max()*0.05; k = int(np.argmax(e > thr)); return x[max(0, k - int(0.01*sr)):]
rows = json.load(open(STUDY + r"\sfx_class.json"))
wh = [r for r in rows if 0.3 <= r[1] <= 0.5 and 1150 <= r[3] <= 1900 and -29 <= r[4] <= -23]
st = [r for r in rows if r[4] >= -15 and r[3] <= 800]
def ref_template(sel, dur):
    Ms = []
    for r in sel:
        seg = ref[int(r[0]*REFSR):int((r[0] + dur + 0.1)*REFSR)]
        Ms.append(feat(onset_trim(seg, REFSR), REFSR, dur))
    return np.mean(Ms, 0), len(Ms)
TW, nw = ref_template(wh, 0.6); TS, ns = ref_template(st, 1.6)
print("ref whooshes", nw, "ref stingers", ns)
def load(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    return np.frombuffer(r.stdout, np.float32)
def score(T, M): a, b = T - T.mean(), M - M.mean(); return float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()))
res = {}
for kind, T, dur, sub in (("whoosh", TW, 0.6, "w"), ("stinger", TS, 1.6, "h")):
    out = []
    for p in glob.glob(os.path.join(CAND, sub, "*.mp3")):
        x = load(p)
        if len(x) < 2000: continue
        x = onset_trim(x, SR); L = len(x)/SR
        out.append((score(T, feat(x, SR, dur)), round(L, 2), os.path.basename(p)))
    out.sort(reverse=True); res[kind] = out[:8]
    print(kind); [print("   %.3f  %5.2fs  %s" % o) for o in out[:8]]
json.dump(res, open(r"F:\Adobe PR X Claude\Joanna\assets\sfx\match.json", "w"), indent=1)
