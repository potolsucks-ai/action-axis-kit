"""Music per section, always under the voice. usage:
  python aa_music.py <project> <music folder> [--query "..."] [--level -26] [--every 150] [--fade 1.5] [--track N]
Sections = the start of the video + every roadmap / section cue in _axis/cues.json ("device": "roadmap" or "section": true), else
one every --every seconds snapped to an A-roll cut (cut_words.json joins). Viewz: a new track at almost every talking point.
Tracks are chosen BY EAR: earshot ranks the folder against the mood (--query, else the client's music line from project.json
viewz_rules.music / kit.json "music", else "light background music under a talking voice"); the best distinct tracks go to the
sections in order (never the same track twice in a row; loops a track when a section is longer than it).
Writes _axis/music.jsx (var AA_AUDIO) -> in Premiere: $.evalFile("PROJ/_axis/music.jsx"); AA.placeAudio()
Level default -26 dB clip gain under a -14 LUFS voice (music never fights the voice); 1.5 s fades in/out at every change.
After placing: export QC (aa_video_qc) checks "music too loud under the voice" - lower --level if it flags.
"""
import json
import os
import subprocess
import sys

from aa_common import load, need, tc, work
from aa_ears import rank

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:  # noqa: BLE001
    pass

AUD = (".wav", ".mp3", ".aif", ".aiff", ".m4a", ".flac")
a = sys.argv[1:]
if len(a) < 2:
    sys.exit(__doc__)
project, folder = os.path.abspath(a[0]), os.path.abspath(a[1])
opt = lambda k, d: type(d)(a[a.index(k) + 1]) if k in a else d  # noqa: E731
level, every, fade = opt("--level", -26.0), opt("--every", 150.0), opt("--fade", 1.5)
P = load(os.path.join(work(project), "project.json"), {}) or {}
kit = load(os.path.join(P["client_kit"], "kit.json"), {}) if P.get("client_kit") else {}
query = opt("--query", "") or (P.get("viewz_rules") or {}).get("music") or (kit or {}).get("music") or "light background music under a talking voice"
W = load(os.path.join(work(project), "cut_words.json")) or {}
words, joins = W.get("words") or [], sorted(W.get("joins") or [])
if not words:
    sys.exit("no _axis/cut_words.json - run after the A-roll is built")
end = words[-1][1] + 1.0
cues = (load(os.path.join(work(project), "cues.json")) or [])
cues = cues.get("cues", cues) if isinstance(cues, dict) else cues
starts = sorted({0.0} | {float(c.get("start", 0)) for c in cues if isinstance(c, dict)
                         and ("roadmap" in str(c.get("device", "")).lower() or c.get("section"))})
if len(starts) < 2:
    t = every
    while t < end - 30:
        starts.append(min(joins, key=lambda j: abs(j - t)) if joins else t)
        t += every
    starts = sorted(set(starts))
starts = [s for s in starts if s < end - 10]
files = [os.path.join(r, f) for r, _, fs in os.walk(folder) for f in sorted(fs) if f.lower().endswith(AUD)]
if not files:
    sys.exit(f"no music files in {folder}")
ranked = rank(query, [folder], top=max(len(starts) * 2, 8))
order = [x["path"] for x in ranked] if ranked else files
how = f"ranked by ear for \"{query}\"" if ranked else "name order (earshot not available)"


def dur(p):
    r = subprocess.run([need("ffprobe"), "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 0.0


items, prev = [], None
for i, s in enumerate(starts):
    e = starts[i + 1] if i + 1 < len(starts) else end
    pick = next((p for p in order if p != prev), order[0])
    order.append(order.pop(order.index(pick)))  # rotate: each track used once before any repeats
    prev = pick
    d, t = dur(pick) or (e - s), s
    while t < e - 0.5:  # loop the track when the section is longer than it
        seg = min(d, e - t)
        items.append({"file": pick.replace("\\", "/"), "at": round(t, 3), "len": round(seg, 3), "db": level,
                      "fadeIn": fade if t == s else 0.0, "fadeOut": fade if t + seg >= e - 0.01 else 0.0})
        t += seg
seq = (P.get("seq") or {}).get("name") or ""
data = {"seq": seq, "track": opt("--track", -1), "bin": "_MUSIC", "items": items}
with open(os.path.join(work(project), "music.jsx"), "w", encoding="utf-8") as f:
    f.write("// written by aa_music.py - track -1 = first empty audio track after the voice/SFX\n$.global.AA_AUDIO = " + json.dumps(data, indent=1) + ";\n")
print(f"{len(starts)} sections, {len(items)} music clips, {how}, level {level} dB, fades {fade} s -> _axis/music.jsx; then AA.placeAudio()")
for it in items[:30]:
    print(f"  {tc(it['at'])}  {os.path.basename(it['file'])}  ({it['len']:.0f} s)")
