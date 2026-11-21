"""subs_v3_build.py : lines from the re-transcribed words (data/subs_v3_words.json) -> subs/Pierre_V2_subtitles_0214.srt.
No gaps: inside each stretch the first line starts at the stretch start, every line ends where the next begins, the last ends at the
stretch end. Lines <= 36 chars, break on sentence ends / commas / pauses. Names fixed, profanity masked. Also reports words that the
first version (source-mapped) did not have."""
import json, re, difflib
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"; OUT = "F:/Adobe PR X Claude/allegory1/V 2/subs/"
J = json.load(open(D + "subs_v3_words_extra.json", encoding="utf-8")); R, W = J["R"], J["words"]
# guard: a stretch where the new transcript is far shorter than the source-mapped words (hallucination) falls back to those words
OLD = sorted(json.load(open(D + "edit_words.json", encoding="utf-8")), key=lambda x: x["s"])
for k, (a, b) in enumerate(R):
    o = [w for w in OLD if a - 0.1 <= (w["s"] + w["e"]) / 2 <= b + 0.1]; n = [w for w in W if w["k"] == k]
    if len(n) < 0.7 * len(o):
        print("stretch %d (%.1f-%.1f): transcript %d words vs %d -> using the source-mapped words" % (k, a, b, len(n), len(o)))
        W = [w for w in W if w["k"] != k] + [dict(w=x["w"], s=x["s"], e=x["e"], k=k) for x in o]
W = sorted(W, key=lambda x: x["s"])
# punctuation + capitals: where a new word matches the aligned source-mapped word, take that word's surface form
_n = lambda t: re.sub(r"[^a-z0-9']", "", t.lower())
for k, (a, b) in enumerate(R):
    o = [w for w in OLD if a - 0.1 <= (w["s"] + w["e"]) / 2 <= b + 0.1]; n = [w for w in W if w["k"] == k]
    sm = difflib.SequenceMatcher(None, [_n(x["w"]) for x in o], [_n(x["w"]) for x in n], autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            for d in range(i2 - i1): n[j1 + d]["w"] = o[i1 + d]["w"]
FIX = {"hormozy": "Hormozi", "hormosi": "Hormozi", "ramosi": "Hormozi", "sharon": "Sharran", "sharron": "Sharran", "srivasta": "Srivatsaa",
       "shrivatsa": "Srivatsaa", "layla": "Leila", "lela": "Leila", "fucking": "f***ing", "fuck": "f***", "shit": "sh*t", "fucked": "f***ed"}
CAPS = {"i": "I", "i'm": "I'm", "i've": "I've", "i'll": "I'll", "i'd": "I'd", "saturday": "Saturday", "monday": "Monday", "enzo": "Enzo",
        "alex": "Alex", "youtube": "YouTube", "claude": "Claude", "q4": "Q4"}
def clean(w, nxt=""):
    core = re.sub(r"[^A-Za-z]", "", w).lower()
    if core in FIX: w = re.sub(r"[A-Za-z]+", FIX[core], w, count=1)
    key = re.sub(r"[^a-z0-9']", "", w.lower())
    if key in CAPS: w = re.sub(re.escape(re.sub(r"[^A-Za-z0-9']", "", w)), CAPS[key], w, count=1)
    if key == "contacts": w = w.lower().replace("contacts", "context")   # "no context" (misheard)
    if key == "stack" and re.sub(r"[^a-z]", "", nxt.lower()) == "bot": w = w.replace("stack", "Slack")
    return w
lines = []
for k, (a, b) in enumerate(R):
    ws = [w for w in W if w["k"] == k]; cur = None
    def flush():
        global cur
        if cur: lines.append(cur)
        cur = None
    for j, w in enumerate(ws):
        word = clean(w["w"], ws[j + 1]["w"] if j + 1 < len(ws) else "")
        if cur:
            txt = " ".join(cur["w"])
            if (len(txt) + 1 + len(word) > 36 or w["s"] - cur["e"] > 0.7 or cur["e"] - cur["s"] > 3.2
                    or (txt[-1:] in ".?!" and len(txt) >= 4) or (txt[-1:] == "," and len(txt) >= 22)):
                lines.append(cur); cur = None
        if not cur: cur = dict(k=k, s=w["s"], e=w["e"], w=[])
        cur["w"].append(word); cur["e"] = w["e"]
    if cur: lines.append(cur)
# no gaps
for i, l in enumerate(lines):
    a, b = R[l["k"]]
    first = i == 0 or lines[i - 1]["k"] != l["k"]; last = i + 1 == len(lines) or lines[i + 1]["k"] != l["k"]
    l["S"] = a if first else max(a, l["s"] - 0.05)
for i, l in enumerate(lines):
    b = R[l["k"]][1]; last = i + 1 == len(lines) or lines[i + 1]["k"] != l["k"]
    l["E"] = b if last else lines[i + 1]["S"]
    t = re.sub(r"\s+", " ", " ".join(l["w"])).strip(); t = re.sub(r"[,;:]+$", "", t)
    if t.endswith(".") and not t.endswith("..."): t = t[:-1]
    l["text"] = t
lines = [l for l in lines if l["text"] and l["E"] - l["S"] > 0.05]
def ts(x):
    ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return "%02d:%02d:%02d,%03d" % (h, m, s, ms)
srt = "\r\n".join("%d\r\n%s --> %s\r\n%s\r\n" % (i + 1, ts(l["S"]), ts(l["E"]), l["text"]) for i, l in enumerate(lines))
open(OUT + "Pierre_V2_subtitles_0214.srt", "w", encoding="utf-8-sig", newline="").write(srt)
json.dump([dict(s=l["S"], e=l["E"], text=l["text"]) for l in lines], open(D + "subs_0214_lines.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
# compare with the first version's words in the same stretches
old = json.load(open(D + "edit_words.json", encoding="utf-8"))
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
added = 0; ex = []
for k, (a, b) in enumerate(R):
    o = [norm(w["w"]) for w in sorted(old, key=lambda x: x["s"]) if a - 0.1 <= (w["s"] + w["e"]) / 2 <= b + 0.1]
    n = [norm(w["w"]) for w in W if w["k"] == k]
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, o, n).get_opcodes():
        if op in ("insert", "replace"): added += j2 - j1; ex.append(" ".join(n[j1:j2]))
gaps = sum(1 for x, y in zip(lines, lines[1:]) if x["k"] == y["k"] and y["S"] - x["E"] > 0.001)
print("lines %d, stretches %d, gaps inside stretches %d, words new vs v1: %d" % (len(lines), len(R), gaps, added))
print("examples of recovered/changed words:", ex[:25])
