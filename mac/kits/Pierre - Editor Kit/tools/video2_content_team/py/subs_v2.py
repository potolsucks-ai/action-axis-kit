"""subs_v2.py : clean subtitles for Pierre Video 2 as an SRT (-> native Premiere caption track, editable in Premiere).
User 2026-10-15: subtitles everywhere EXCEPT where he is shown in a portrait card / PiP / circle (the stage scenes); the full-frame
A-roll and the scenes laid over it keep subtitles. STEP roadmap cards (stage, no host) are kept clear too. Same look rules as project 1:
short lines (<= 36 chars here, to stay clear of side graphics), no animation, names fixed, profanity masked.
Input: data/edit_words.json (words on the current cut), data/gfx_clips.json (clips on V2/V3). Output: subs/Pierre_V2_subtitles.srt,
data/subs.json, data/subs_report.txt."""
import json, re, os
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"; OUTDIR = "F:/Adobe PR X Claude/allegory1/V 2/subs/"
W = json.load(open(D + "edit_words.json", encoding="utf-8")); CL = json.load(open(D + "gfx_clips.json"))
SEQ_END = 1228.80
OVER = {"H01_SystemOrbit", "H02_Proof", "H03_EverySeat", "S10_AlertFeed", "S12_HonestToggle", "S16_BuriedCard", "S20_Step03Meetings",
        "S22_PhoneScorecard", "S23_MeetingWins", "S26_Step04DailyCalls", "S27B_Q4Strip", "S31_ObservableFeedback", "S36_NameTagCTA"}
FIX = {"hormozy": "Hormozi", "hormosi": "Hormozi", "ramosi": "Hormozi", "hormozis": "Hormozi's", "sharron": "Sharran", "shabasta": "Srivatsaa",
       "srivasta": "Srivatsaa", "layla": "Leila", "lela": "Leila", "fucking": "f***ing", "fuck": "f***", "shit": "sh*t"}

def merge(iv):
    iv = sorted(iv); out = []
    for a, b in iv:
        if out and a <= out[-1][1] + 1e-6: out[-1][1] = max(out[-1][1], b)
        else: out.append([a, b])
    return out
block = merge([(c[1] - 0.04, c[2] + 0.04) for c in CL if c[0] != "Adjustment Layer" and c[0] not in OVER])
allowed, t = [], 0.0
for a, b in block:
    if a - t >= 0.6: allowed.append((t, a))
    t = max(t, b)
if SEQ_END - t >= 0.6: allowed.append((t, SEQ_END))
def iv_of(x):
    for k, (a, b) in enumerate(allowed):
        if a <= x <= b: return k

def clean(w, prev, nxt):
    core = re.sub(r"[^A-Za-z]", "", w).lower()
    if core in FIX: w = re.sub(r"[A-Za-z]+", FIX[core], w, count=1)
    if core == "stack" and nxt and re.sub(r"[^a-z]", "", nxt.lower()) == "bot": w = w.replace("stack", "Slack")   # he says "Slack bot"
    if w.startswith(".com") and prev and prev.lower() == "with": w = "Acquisition" + w                         # word cut at the edit
    return w

words = sorted(W, key=lambda x: x["s"])
subs, cur = [], None
def flush():
    global cur
    if cur and cur["w"]:
        txt = re.sub(r"\s+", " ", " ".join(cur["w"])).strip(); txt = re.sub(r"[,;:]+$", "", txt)
        if txt.endswith(".") and not txt.endswith("..."): txt = txt[:-1]
        subs.append(dict(s=cur["s"], e=cur["e"], k=cur["k"], text=txt))
    cur = None
for n, w in enumerate(words):
    k = iv_of((w["s"] + w["e"]) / 2)
    if k is None: flush(); continue
    word = clean(w["w"], words[n - 1]["w"] if n else "", words[n + 1]["w"] if n + 1 < len(words) else "")
    if cur is not None:
        txt = " ".join(cur["w"])
        if (cur["k"] != k or w["s"] - cur["e"] > 0.6 or len(txt) + 1 + len(word) > 36 or (cur["e"] - cur["s"]) > 3.2
                or (txt[-1:] in ".?!" and len(txt) >= 4) or (txt[-1:] == "," and len(txt) >= 22)):
            flush()
    if cur is None: cur = dict(s=w["s"], e=w["e"], k=k, w=[])
    cur["w"].append(word); cur["e"] = w["e"]
flush()
for sb in subs: sb["s"] = max(allowed[sb["k"]][0] + 0.04, sb["s"] - 0.05)   # lead-in first, so ends can respect the next start
for i, sb in enumerate(subs):
    a, b = allowed[sb["k"]]
    s0 = sb["s"]; e0 = sb["e"] + 0.25
    if i + 1 < len(subs): e0 = min(e0, subs[i + 1]["s"] - 0.04)
    e0 = min(e0, b - 0.04)
    if e0 - s0 < 0.7: e0 = min(b - 0.04, s0 + 0.7, subs[i + 1]["s"] - 0.04 if i + 1 < len(subs) else 1e9)
    sb["s"], sb["e"] = round(s0, 3), round(e0, 3)
subs = [s for s in subs if s["e"] - s["s"] >= 0.4 and s["text"]]
def ts(x):
    ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return "%02d:%02d:%02d,%03d" % (h, m, s, ms)
os.makedirs(OUTDIR, exist_ok=True)
srt = "\r\n".join("%d\r\n%s --> %s\r\n%s\r\n" % (i + 1, ts(s["s"]), ts(s["e"]), s["text"]) for i, s in enumerate(subs))
open(OUTDIR + "Pierre_V2_subtitles.srt", "w", encoding="utf-8-sig", newline="").write(srt)
json.dump(subs, open(D + "subs.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
tc = lambda x: "%d:%05.2f" % (x // 60, x % 60)
rep = ["allowed: %d intervals, %.0f s of %.0f s; subtitles %d, on screen %.0f s; longest %d chars" % (len(allowed), sum(b - a for a, b in allowed), SEQ_END,
       len(subs), sum(s["e"] - s["s"] for s in subs), max(len(s["text"]) for s in subs))]
rep += ["allowed %s-%s" % (tc(a), tc(b)) for a, b in allowed] + ["%s-%s  %s" % (tc(s["s"]), tc(s["e"]), s["text"]) for s in subs]
open(D + "subs_report.txt", "w", encoding="utf-8").write("\n".join(rep))
print(rep[0])
