"""subs.py : small white subtitles ONLY while the host is alone on full camera (client note 2026-10-12).
Allowed time = V3 A-roll clips at full frame (scale ~50, not the board circle, not the user's linked comps)
               minus every enabled clip on V4..V13 (wipes, B-roll, black video, scenes, overlays, the user's IMPACT comps),
               except cards the user moved to the TOP of the frame (Premiere position y < 0.35), and minus the user's hook (t < 30 s).
Text = data/words_now.json (WhisperX words mapped to the current cut) with name fixes. Output data/subs.json + data/subs_report.txt."""
import json, re
D = "F:/Adobe PR X Claude/allegory1/_pipeline/data/"
W = json.load(open(D + "words_now.json", encoding="utf-8"))
FIX = {"hormozy": "Hormozi", "hormosi": "Hormozi", "ramosi": "Hormozi", "sharron": "Sharran", "shabasta": "Srivatsaa", "patti": "Paddy",
       "ghazi": "Gadzhi", "tacky": "Taki", "underwear": "unaware", "fucking": "f***ing", "fuck": "f***", "shit": "sh*t"}
SEQ_END = 1827.76
CAM_TRACK, SUBS_TRACK = 12, 13   # V12 holds the full-frame camera copies, V13 the subtitles themselves

clips = []
for ln in open(D + "timeline_rev_now.txt", encoding="utf-8"):
    p = ln.rstrip("\n").split("|")
    if len(p) < 7: continue
    clips.append(dict(trk=int(p[0]), name=p[1], s=float(p[2]), e=float(p[3]), off=p[4] == "1", sc=p[5], pos=p[6]))

def merge(iv):
    iv = sorted(iv); out = []
    for a, b in iv:
        if out and a <= out[-1][1] + 1e-6: out[-1][1] = max(out[-1][1], b)
        else: out.append([a, b])
    return out

# host on full camera: V3 camera clips at scale 50 (circle = 21; user's AE comps on V3 are not camera files)
iscam = lambda c: re.match(r"C017\d", c["name"]) and c["sc"] not in ("kf", "") and abs(float(c["sc"]) - 50) < 3
full = [(c["s"], c["e"]) for c in clips if c["trk"] in (3, CAM_TRACK) and not c["off"] and iscam(c)]   # V3 full frame + the full-frame camera copies (list 2 #22 #25)
full = merge(full)
block = []
for c in clips:
    if c["trk"] < 4 or c["off"] or c["trk"] == SUBS_TRACK: continue
    if c["trk"] == CAM_TRACK and iscam(c): continue
    top = False
    if c["trk"] == 6 and c["pos"] not in ("", "kf"):
        try: top = float(c["pos"].split(",")[1]) < 0.35
        except ValueError: pass
    if top: continue
    block.append((c["s"] - 0.04, c["e"] + 0.04))
block = merge(block + [(0, 30.0)])

def subtract(A, Bv):
    out = []
    for a, b in A:
        cur = [(a, b)]
        for x, y in Bv:
            nxt = []
            for p, q in cur:
                if y <= p or x >= q: nxt.append((p, q)); continue
                if x > p: nxt.append((p, x))
                if y < q: nxt.append((y, q))
            cur = nxt
        out += cur
    return [(a, b) for a, b in out if b - a >= 0.6]
allowed = subtract(full, block)

def iv_of(t):
    for k, (a, b) in enumerate(allowed):
        if a <= t <= b: return k
    return None

def clean(w):
    core = re.sub(r"[^A-Za-z]", "", w).lower()
    if core in FIX:
        w = re.sub(r"[A-Za-z]+", FIX[core], w, count=1)
    return w

subs, cur = [], None
def flush():
    global cur
    if cur and cur["w"]:
        txt = " ".join(cur["w"]).strip()
        txt = re.sub(r"[,.;:]+$", "", txt)
        subs.append(dict(s=cur["s"], e=cur["e"], k=cur["k"], text=txt))
    cur = None

for w in W:
    if w["s"] < 30: continue
    k = iv_of((w["s"] + w["e"]) / 2)
    if k is None: flush(); continue
    word = clean(w["w"])
    if cur is not None:
        txt = " ".join(cur["w"])
        if (cur["k"] != k or w["s"] - cur["e"] > 0.6 or len(txt) + 1 + len(word) > 42 or (cur["e"] - cur["s"]) > 3.4
                or (txt[-1:] in ".?!" and len(txt) >= 4) or (txt[-1:] == "," and len(txt) >= 26)):
            flush()
    if cur is None: cur = dict(s=w["s"], e=w["e"], k=k, w=[])
    cur["w"].append(word); cur["e"] = w["e"]
flush()

# timing: lead 0.05 s, hold 0.25 s after the last word, never overlap the next one, stay inside the allowed interval, min 0.7 s on screen
for i, sb in enumerate(subs):
    a, b = allowed[sb["k"]]
    s0 = max(a + 0.04, sb["s"] - 0.05)
    e0 = sb["e"] + 0.25
    if i + 1 < len(subs): e0 = min(e0, subs[i + 1]["s"] - 0.06)
    e0 = min(e0, b - 0.04)
    if e0 - s0 < 0.7: e0 = min(b - 0.04, s0 + 0.7, subs[i + 1]["s"] - 0.06 if i + 1 < len(subs) else 1e9)
    sb["s"], sb["e"] = round(s0, 3), round(e0, 3)
subs = [s for s in subs if s["e"] - s["s"] >= 0.45 and s["text"]]
json.dump(subs, open(D + "subs.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
tot_allowed = sum(b - a for a, b in allowed); tot_sub = sum(s["e"] - s["s"] for s in subs)
tc = lambda x: "%d:%05.2f" % (x // 60, x % 60)
rep = ["allowed (host alone, full camera): %d intervals, %.0f s; subtitles: %d, on screen %.0f s; longest %d chars" % (len(allowed), tot_allowed, len(subs), tot_sub, max(len(s["text"]) for s in subs))]
rep += ["%s-%s  %s" % (tc(s["s"]), tc(s["e"]), s["text"]) for s in subs]
open(D + "subs_report.txt", "w", encoding="utf-8").write("\n".join(rep))
print(rep[0]); print("\n".join(rep[1:12])); print("..."); print("\n".join(rep[-5:]))
