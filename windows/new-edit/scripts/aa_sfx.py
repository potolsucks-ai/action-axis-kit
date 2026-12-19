"""SFX picked BY EAR for every graphic, following the client's SFX rules. usage:
  python aa_sfx.py <project> <sfx folder> [--level -18] [--max-per-min 10]
For each cue in _axis/cues.json (start = the move) it picks a sound type from the cue's motion and the CLIENT's rules:
  project.json viewz_rules.sfx / no_whoosh (Viewz client style guide) or kit.json "sfx" - e.g. Luke = small UI ticks only,
  Markets XYZ = soft clicks, Kieran = pen and paper, Ant = Shopify sale ding on revenue. Default: soft whoosh on a move,
  soft hit on a landing, clean metallic click on a card. NEVER pops, never Deep_Mini_Whoosh_2, never loud.
earshot ranks the folder once per sound type; cues get the best files in rotation (no two neighbours share a file).
Sparse on purpose: at most --max-per-min SFX per minute (keeps the strongest cues: hook first, full-screen scenes, numbers).
Writes _axis/sfx.jsx (var AA_AUDIO) -> in Premiere: $.evalFile("PROJ/_axis/sfx.jsx"); AA.placeAudio(); then AA.sfxCheck().
"""
import json
import os
import re
import sys

from aa_common import load, tc, work
from aa_ears import rank

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:  # noqa: BLE001
    pass

AUD = (".wav", ".mp3", ".aif", ".aiff", ".m4a", ".flac")
BANNED = re.compile(r"deep[_ ,-]*mini[_ ,-]*whoosh[_ ,(-]*2\b|\bpop\b|pops?_|bubble", re.I)
a = sys.argv[1:]
if len(a) < 2:
    sys.exit(__doc__)
project, folder = os.path.abspath(a[0]), os.path.abspath(a[1])
level = float(a[a.index("--level") + 1]) if "--level" in a else -18.0
per_min = float(a[a.index("--max-per-min") + 1]) if "--max-per-min" in a else 10.0
P = load(os.path.join(work(project), "project.json"), {}) or {}
R = P.get("viewz_rules") or {}
kit = load(os.path.join(P["client_kit"], "kit.json"), {}) if P.get("client_kit") else {}
rule = " ".join(str(x) for x in (R.get("sfx"), (kit or {}).get("sfx")) if x).lower()
no_whoosh = bool(R.get("no_whoosh")) or "no whoosh" in rule or "no risers, whooshes" in rule


def sound_for(c):
    """(type key, earshot query) for a cue, honouring the client's rules."""
    txt = " ".join(str(c.get(k, "")) for k in ("device", "entrance", "visual", "idea", "kind")).lower()
    if "ui tick" in rule or "ui ticks only" in rule:
        return "tick", "a small soft user interface tick"
    if re.search(r"\b(pen|marker|pencil)\b", rule) and "paper" in rule:
        return ("cap", "a marker cap click") if "cap" in rule and re.search(r"card|label|box|tag", txt) else ("pen", "a pen or marker writing on paper, soft")
    if "shopify" in rule and re.search(r"revenue|sale|\$|dashboard|order", txt):
        return "ding", "a short cash register sale notification ding"
    if "soft click" in rule or "clicks" in rule:
        return "click", "a soft mouse or app click"
    if re.search(r"card|label|box|pill|tag|stamp|lower third", txt):
        return "click", "a clean soft metallic click"
    if not no_whoosh and re.search(r"slide|swipe|fly|push|whip|camera|zoom|scene|full", txt):
        return "whoosh", "a soft short whoosh transition"
    return "hit", "a soft subtle impact hit, not loud"


files = [os.path.join(r, f) for r, _, fs in os.walk(folder) for f in sorted(fs) if f.lower().endswith(AUD) and not BANNED.search(f)]
if not files:
    sys.exit(f"no usable SFX in {folder} (pops and Deep_Mini_Whoosh_2 are always excluded)")
cues = load(os.path.join(work(project), "cues.json")) or []
cues = cues.get("cues", cues) if isinstance(cues, dict) else cues
cues = sorted([c for c in cues if isinstance(c, dict) and "start" in c], key=lambda c: float(c["start"]))
# sparse: keep at most per_min per minute, strongest first (hook, full-screen, numbers)
def weight(c):
    w = 3 if float(c["start"]) < 60 else 0
    w += 2 if str(c.get("kind", "")).lower() in ("full", "scene", "fullscreen") else 0
    w += 1 if re.search(r"\d", str(c.get("line", ""))) else 0
    return w
keep = []
for m in range(int(max([float(c["start"]) for c in cues] + [0]) // 60) + 1):
    inmin = [c for c in cues if m * 60 <= float(c["start"]) < (m + 1) * 60]
    keep += sorted(inmin, key=weight, reverse=True)[:int(per_min)]
keep = sorted(keep, key=lambda c: float(c["start"]))
pools, items, last = {}, [], None
for c in keep:
    key, q = sound_for(c)
    if key not in pools:
        r = rank(q, files if len(files) < 400 else [folder], top=12)
        pools[key] = [x["path"] for x in r if not BANNED.search(x["name"])] if r else [f for f in files if key[:4] in f.lower()] or files[:12]
    pool = pools[key]
    pick = next((p for p in pool if p != last), pool[0])
    pool.append(pool.pop(pool.index(pick)))
    last = pick
    items.append({"file": pick.replace("\\", "/"), "at": round(float(c["start"]), 3), "len": 0, "db": level, "fadeIn": 0, "fadeOut": 0,
                  "cue": c.get("id", "")})
data = {"seq": (P.get("seq") or {}).get("name") or "", "track": -1, "bin": "_SFX", "items": items}
with open(os.path.join(work(project), "sfx.jsx"), "w", encoding="utf-8") as f:
    f.write("// written by aa_sfx.py\n$.global.AA_AUDIO = " + json.dumps(data, indent=1) + ";\n")
print(f"{len(items)} SFX for {len(cues)} cues (max {per_min:g}/min), rules: {rule or 'house default'}{' (no whooshes)' if no_whoosh else ''} -> _axis/sfx.jsx; then AA.placeAudio() + AA.sfxCheck()")
for it in items[:30]:
    print(f"  {tc(it['at'])}  {it['cue']}  {os.path.basename(it['file'])}")
