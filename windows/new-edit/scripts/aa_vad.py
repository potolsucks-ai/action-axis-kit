"""aa_vad.py <media> [--out vad.json] [--min-gap 0.18] [--pad-head 0.03] [--pad-tail 0.06]

Silero VAD speech islands for one audio/video file: a second opinion next to aa_tighten's RMS envelope.
Prints + saves [[start, end], ...] (seconds). Gaps >= --min-gap are listed as cut-able pauses.
Runs on CPU (tiny model), safe while Premiere / AE are open."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from aa_common import SR, set_cache_env, need
set_cache_env()
import subprocess
import numpy as np
import torch
from silero_vad import load_silero_vad, get_speech_timestamps

a = sys.argv[1:]
media = a[0]
opt = lambda k, d: float(a[a.index(k) + 1]) if k in a else d
min_gap, head, tail = opt("--min-gap", 0.18), opt("--pad-head", 0.03), opt("--pad-tail", 0.06)
out = a[a.index("--out") + 1] if "--out" in a else None

raw = subprocess.run([need("ffmpeg"), "-v", "error", "-i", media, "-vn", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
wav = torch.from_numpy(np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0)
dur = len(wav) / SR
ts = get_speech_timestamps(wav, load_silero_vad(), sampling_rate=SR, return_seconds=True,
                           min_silence_duration_ms=int(min_gap * 1000), speech_pad_ms=0, threshold=0.5)
isl = []
for t in ts:
    s, e = max(0.0, t["start"] - head), min(dur, t["end"] + tail)
    if isl and s <= isl[-1][1]:
        isl[-1][1] = e
    else:
        isl.append([round(s, 3), round(e, 3)])
gaps = [(isl[i][1], isl[i + 1][0]) for i in range(len(isl) - 1)]
print(f"{os.path.basename(media)}: {dur:.1f}s, {len(isl)} speech islands, speech {sum(e - s for s, e in isl):.1f}s, "
      f"{len(gaps)} pauses >= {min_gap}s (total {sum(b - a_ for a_, b in gaps):.1f}s)")
if out:
    json.dump({"duration": dur, "islands": isl}, open(out, "w"))
    print("saved", out)
