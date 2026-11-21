"""Phase 1 tight cut from the transcripts: silences, fillers, fumbles, false starts and retakes out (last take wins).
usage: python aa_cut.py <project> [--pace fast|normal]

Reads _axis/project.json, _axis/transcripts/*.json and the overrides in _axis/edits.json:
  {"drop": [{"file": "C0001", "start": 12.3, "end": 15.0, "why": "production talk"}],
   "keep": [{"file": "C0001", "start": 40.0, "end": 44.2, "why": "client wants this line"}]}
(file = stem or full path; times = SOURCE seconds; keep beats any automatic drop.)
Writes _axis/cut.json (segments + drops + flags) and _axis/cut_review.txt - Claude reads the review, fixes with edits.json, re-runs.
Pacing (fast, the default): every cut leaves only 1-2 frames of air plus a little more at a sentence end, and each cut point
sits in the quietest spot near the word edge so no word is clipped.
"""
import difflib
import os
import re
import sys

import numpy as np

from aa_common import SR, audio16, load, norm, roles, save, tc, work

project = os.path.abspath(sys.argv[1])
pace = sys.argv[sys.argv.index("--pace") + 1] if "--pace" in sys.argv else "fast"
P = roles(project)
fps = float(P["seq"].get("fps") or 25)
TR = work(project, "transcripts")
E = load(os.path.join(work(project), "edits.json"), {}) or {}

# air left at a cut (seconds): tail after the last word, head before the next
PACE = {"fast": {"tail": 0.07, "head": 0.04, "sentence": 0.10, "comma": 0.04, "keep_gap": 0.16},
        "normal": {"tail": 0.10, "head": 0.06, "sentence": 0.22, "comma": 0.10, "keep_gap": 0.30}}[pace]
PHRASE_GAP = 0.45  # pause that splits phrases for retake matching
RETAKE_WINDOW = 60.0  # seconds: a restart is looked for this far ahead
FILLERS = {"um", "uh", "umm", "uhh", "uhm", "erm", "er", "ah", "ahh", "hmm", "mm", "mhm", "eh"}
TALK = re.compile(r"\b(let me (start|say that|do that|try) (again|over)|start (again|over)|one more time|from the top|"
                  r"cut (that|this)|edit (that|this) out|take two|(can|could) (i|we) (redo|go again)|sorry|hold on|"
                  r"wait wait|what was i|i messed|i lost (it|my)|is (it|this|that) recording|are we (rolling|recording))", re.I)


def fkey(path):
    return os.path.splitext(os.path.basename(path))[0].lower()


def ranges(kind):
    out = {}
    for r in E.get(kind, []):
        out.setdefault(fkey(str(r["file"])), []).append((float(r["start"]), float(r["end"]), r.get("why", "")))
    return out


DROP_R, KEEP_R = ranges("drop"), ranges("keep")
segments, drops, flags = [], [], []


def rms_curve(a):
    """10 ms RMS in dBFS, so cut points can sit in the quietest spot near a word edge."""
    n = len(a) // 160
    x = a[:n * 160].astype(np.float32).reshape(n, 160)
    return 20 * np.log10(np.sqrt((x ** 2).mean(1)) / 32768 + 1e-9)


def quiet(curve, t0, t1, prefer):
    """time in [t0, t1] with the lowest level (ties broken toward 'prefer')."""
    i0, i1 = max(0, int(t0 * 100)), min(len(curve), int(t1 * 100) + 1)
    if i1 <= i0:
        return prefer
    seg = curve[i0:i1] + np.abs(np.arange(i0, i1) / 100 - prefer) * 20  # 2 dB per 100 ms bias toward the word edge
    return (i0 + int(np.argmin(seg))) / 100


for path in P["roles"]["cam1"]:
    key = fkey(path)
    T = load(os.path.join(TR, os.path.splitext(os.path.basename(path))[0] + ".json"))
    if not T:
        sys.exit(f"no transcript for {path} - run aa_transcribe.py")
    W = T["words"]
    tok = [norm(w[2]) for w in W]
    dead = [None] * len(W)  # reason a word is dropped

    def inside(rs, w):
        mid = (w[0] + w[1]) / 2
        return next((r for r in rs.get(key, []) if r[0] <= mid <= r[1]), None)

    # fillers
    for i, t in enumerate(tok):
        # an empty token is a dash fragment - except symbols Whisper splits off a spoken word ("30 -40 %" = "percent")
        if t in FILLERS or (not t and W[i][2].strip() not in ("%", "$", "&", "+", "#", "@")):
            dead[i] = "filler"
    # stutters / restarts inside a phrase: "the thing is the thing is that" -> first copy out (2-4 word runs)
    for n in (4, 3, 2):
        for i in range(len(tok) - 2 * n + 1):
            a, b = tok[i:i + n], tok[i + n:i + 2 * n]
            if a == b and all(a) and W[i + 2 * n - 1][0] - W[i][0] < 6 and not any(dead[i:i + n]):
                for k in range(i, i + n):
                    dead[k] = f"restart ({' '.join(a)})"
    for i in range(len(tok) - 1):  # single repeated word "I I" - flag only (cutting one word can clip)
        if tok[i] and tok[i] == tok[i + 1] and not dead[i] and tok[i] not in {"that", "had", "very", "really", "no", "so"}:
            flags.append((key, W[i][0], f"double word '{tok[i]} {tok[i]}' - drop the first if it sounds like a stumble"))

    # phrases (by pause or sentence punctuation), for retake matching
    phrases, cur = [], []
    for i, w in enumerate(W):
        if cur and (w[0] - W[cur[-1]][1] > PHRASE_GAP):
            phrases.append(cur)
            cur = []
        cur.append(i)
        if re.search(r"[.?!]\s*$", w[2]):
            phrases.append(cur)
            cur = []
    if cur:
        phrases.append(cur)

    def live(ph):
        return [tok[i] for i in ph if not dead[i]]

    for pi, ph in enumerate(phrases):
        a = live(ph)
        if len(a) < 2:
            continue
        t0 = W[ph[0]][0]
        for pj in range(pi + 1, len(phrases)):
            b = live(phrases[pj])
            if W[phrases[pj][0]][0] - t0 > RETAKE_WINDOW:
                break
            k = 3 if len(a) >= 3 else 2
            if len(b) < k or a[:k] != b[:k]:
                continue
            m = min(len(a), len(b))
            ratio = difflib.SequenceMatcher(None, a[:m], b[:m]).ratio()
            if ratio < 0.6:
                continue
            span = W[phrases[pj][0]][0] - t0
            between = phrases[pi:pj]
            why = f"retake: '{' '.join(a[:8])}' said again at {tc(W[phrases[pj][0]][0])}"
            if pj - pi == 1 or span <= 25:
                for q in between:
                    for i in q:
                        dead[i] = dead[i] or why
            else:
                flags.append((key, t0, why + f" ({span:.0f} s later) - check which take is better"))
            break

    # false starts: a short phrase cut off mid-thought (no punctuation) that the next phrase replaces
    for pi in range(len(phrases) - 1):
        a, b = live(phrases[pi]), live(phrases[pi + 1])
        last = W[phrases[pi][-1]][2]
        if 1 <= len(a) <= 3 and b and not re.search(r"[.?!,]\s*$", last) and a[0] == b[0] and not dead[phrases[pi][0]]:
            for i in phrases[pi]:
                dead[i] = dead[i] or f"false start '{' '.join(a)}'"

    # production talk -> flag only (Claude decides with the context)
    text = " ".join(w[2].strip() for w in W)
    for m in TALK.finditer(text):
        idx = len(text[:m.start()].split())
        if idx < len(W):
            flags.append((key, W[idx][0], f"production talk? '{m.group(0)}': ...{text[max(0, m.start() - 70):m.end() + 50]}..."))

    # overrides
    for i, w in enumerate(W):
        r = inside(DROP_R, w)
        if r:
            dead[i] = f"edits.json drop: {r[2]}"
        if inside(KEEP_R, w):
            dead[i] = None

    # record drops (merged runs)
    i = 0
    while i < len(W):
        if dead[i]:
            j = i
            while j + 1 < len(W) and dead[j + 1] == dead[i]:
                j += 1
            drops.append({"file": key, "start": W[i][0], "end": W[j][1], "reason": dead[i], "text": " ".join(w[2].strip() for w in W[i:j + 1])})
            i = j + 1
        else:
            i += 1

    # build segments from kept words, cutting every pause longer than the pacing allows
    curve = rms_curve(np.asarray(audio16(project, path)))
    keep = [i for i in range(len(W)) if not dead[i]]
    seg = None
    for i in keep:
        w = W[i]
        if seg is None:
            seg = {"file": path, "words": [i]}
            continue
        p = seg["words"][-1]
        gap = w[0] - W[p][1]
        pw = W[p][2].strip()
        air = PACE["tail"] + PACE["head"] + (PACE["sentence"] if re.search(r"[.?!]$", pw) else PACE["comma"] if pw.endswith(",") else 0)
        contiguous = i == p + 1
        # keep the natural pause unless cutting it saves at least 3 frames (a jump cut that gains nothing is just a jump)
        if contiguous and (gap <= PACE["keep_gap"] or gap - air < 3 / fps):
            seg["words"].append(i)
            continue
        segments.append(seg)
        seg = {"file": path, "words": [i]}
    if seg:
        segments.append(seg)

    for s in [s for s in segments if s["file"] == path and "in" not in s]:
        first, last = W[s["words"][0]], W[s["words"][-1]]
        extra = PACE["sentence"] if re.search(r"[.?!]\s*$", last[2]) else PACE["comma"] if last[2].strip().endswith(",") else 0
        nxt = next((W[k][0] for k in range(s["words"][-1] + 1, len(W))), last[1] + 1.0)
        prv = W[s["words"][0] - 1][1] if s["words"][0] > 0 else 0.0
        t_out = quiet(curve, last[1] + 0.02, min(last[1] + PACE["tail"] + extra + 0.10, nxt - 0.02), last[1] + PACE["tail"] + extra)
        t_in = quiet(curve, max(first[0] - PACE["head"] - 0.08, prv + 0.02), first[0] - 0.01, first[0] - PACE["head"])
        s["in"] = round(np.floor(max(0.0, t_in) * fps) / fps, 4)
        s["out"] = round(np.ceil(t_out * fps) / fps, 4)
        s["text"] = " ".join(W[k][2].strip() for k in s["words"])

# order = cam1 file order, then time; no overlaps; drop slivers
segments = [s for s in segments if "in" in s]
order = {p: k for k, p in enumerate(P["roles"]["cam1"])}
segments.sort(key=lambda s: (order[s["file"]], s["in"]))
clean = []
for s in segments:
    if clean and clean[-1]["file"] == s["file"] and s["in"] < clean[-1]["out"]:
        s["in"] = clean[-1]["out"]
    if (s["out"] - s["in"]) * fps >= 2:
        clean.append({k: s[k] for k in ("file", "in", "out", "text")})

old = load(os.path.join(work(project), "cut.json"), {}) or {}
cut = {"fps": fps, "pace": pace, "hook": old.get("hook", []), "segments": clean, "drops": drops,
       "flags": [{"file": f, "t": t, "note": n} for f, t, n in flags]}
save(os.path.join(work(project), "cut.json"), cut)

src_total = sum(len(np.asarray(audio16(project, p))) / SR for p in P["roles"]["cam1"])
out_total = sum(round((s["out"] - s["in"]) * fps) for s in clean) / fps
with open(os.path.join(work(project), "cut_review.txt"), "w", encoding="utf-8") as f:
    f.write(f"pace {pace} | source {tc(src_total)} -> cut {tc(out_total)} | {len(clean)} segments | {len(drops)} drops | {len(flags)} flags\n\n")
    f.write("== FLAGS (decide each: add a drop or keep to _axis/edits.json)\n")
    for fl in sorted(cut["flags"], key=lambda x: (x["file"], x["t"])):
        f.write(f"{fl['file']} {tc(fl['t'])} ({fl['t']:.2f})  {fl['note']}\n")
    f.write("\n== DROPS\n")
    for d in drops:
        f.write(f"{d['file']} {tc(d['start'])} ({d['start']:.2f}-{d['end']:.2f})  [{d['reason']}]  {d['text'][:140]}\n")
print(f"cut: {tc(src_total)} -> {tc(out_total)}, {len(clean)} segments, {len(drops)} drops, {len(flags)} flags -> _axis/cut_review.txt")
