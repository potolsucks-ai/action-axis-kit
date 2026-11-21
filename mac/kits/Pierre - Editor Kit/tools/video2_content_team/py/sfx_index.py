"""sfx_index.py : index the Botanica V4 library -> data/sfx_index.json: per file category, duration, peak time (loudest 10 ms),
RMS / peak dBFS and the time the sound first reaches -20 dB below its peak (onset)."""
import os, json, subprocess, numpy as np
B = "D:/Botanica v4 520+ SFX, Presets, and a Smart Extension to Create Faster/Botanica v4 520+ SFX, Presets, and a Smart Extension to Create Faster/Botanica V4/Botanica V4"
OUT = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/sfx_index.json"
SR = 24000
res = []
for root, _, files in os.walk(B):
    for f in files:
        if not f.lower().endswith((".wav", ".mp3", ".aif", ".aiff")): continue
        p = os.path.join(root, f).replace("\\", "/")
        try:
            raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
            x = np.frombuffer(raw, dtype=np.float32)
            if len(x) < 10: continue
            w = 240; n = len(x) // w
            env = np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(axis=1) + 1e-12)
            pk = int(env.argmax()); pdb = 20 * np.log10(env[pk])
            on = int(np.argmax(env > env[pk] * 0.1))
            act = env[env > env[pk] * 0.05]
            res.append(dict(path=p, cat=os.path.relpath(root, B).replace("\\", "/"), name=f, dur=round(len(x) / SR, 3), peak_t=round(pk * w / SR, 3),
                            onset_t=round(on * w / SR, 3), peak_db=round(float(pdb), 1), rms_db=round(float(20 * np.log10(np.sqrt((act ** 2).mean()) + 1e-12)), 1)))
        except Exception as e:
            print("ERR", p, e)
json.dump(res, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
from collections import Counter
print(len(res), Counter(r["cat"] for r in res))
