"""Index Botanica SFX: duration, onset (first sample > -36 dBFS), peak time, peak dBFS, RMS. Writes data/sfx_index.json"""
import os, json, subprocess, numpy as np

ROOT = r"D:/Botanica v4 520+ SFX, Presets, and a Smart Extension to Create Faster/Botanica v4 520+ SFX, Presets, and a Smart Extension to Create Faster/Botanica V4/Botanica V4"
CAT = {  # Botanica folder -> shotcraft category
    "Impact & Hit": "impact", "Risers": "riser", "Whoosh": "transition", "Botanical": "transition", "Button": "ui",
    "Countdown & List": "counter", "Typing": "text", "Sparkle": "light", "Glitch & Flicker": "scifi", "Transform": "mech",
    "Granular": "data", "Granular Combo": "data", "Power Down & Up": "riser", "Musical": "riser", "Music Transtion": "transition", "Foley": "mech",
}
out = []
for dp, dn, fn in os.walk(ROOT):
    folder = os.path.basename(dp)
    key = next((k for k in CAT if folder.startswith(k)), None)
    if not key: continue
    for f in sorted(fn):
        if not f.lower().endswith(".wav"): continue
        p = os.path.join(dp, f).replace("\\", "/")
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], capture_output=True).stdout
        x = np.frombuffer(raw, dtype=np.float32)
        if len(x) == 0: continue
        a = np.abs(x); pk = int(a.argmax()); thr = 10 ** (-36 / 20)
        on = int(np.argmax(a > thr)) if (a > thr).any() else 0
        out.append(dict(cat=CAT[key], folder=folder.split(" ")[0] if key != "Impact & Hit" else "Impact", file=p, name=f[:-4],
                        dur=round(len(x) / 48000, 3), onset=round(on / 48000, 3), peak=round(pk / 48000, 3),
                        peak_db=round(float(20 * np.log10(a[pk] + 1e-9)), 1), rms_db=round(float(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)), 1)))
json.dump(out, open(r"F:/Adobe PR X Claude/allegory1/_pipeline/data/sfx_index.json", "w", encoding="utf-8"), indent=0)
from collections import Counter
print(len(out), "files", Counter(o["cat"] for o in out))
for c in ["impact", "riser", "transition", "ui", "counter", "light"]:
    xs = [o for o in out if o["cat"] == c][:4]
    for o in xs: print(f"  {c:10s} {o['name'][:38]:38s} dur {o['dur']:5.2f} onset {o['onset']:.3f} peak {o['peak']:.3f} pk {o['peak_db']} rms {o['rms_db']}")
