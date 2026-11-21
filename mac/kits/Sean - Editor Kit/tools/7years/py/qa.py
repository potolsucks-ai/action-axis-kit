"""qa.py - Phase 2 A-roll QA on the timeline as Premiere has it (data/timeline.json from SV.export()).

  python qa.py audio        -> data/qa_edit16k.f32 (edited audio rebuilt from the timeline) + checks 1-3 -> data/qa_report.txt
  python qa.py transcribe   -> data/qa_edit.json (fresh small.en transcript of the EDITED audio)
  python qa.py text         -> checks 4-5 appended to data/qa_text.txt

Checks
  1 timeline continuity: every V1 clip starts where the previous one ends (no black/silent frames)
  2 silences > MAXSIL inside the edit (10 ms envelope, gated audio -> digital silence is unambiguous)
  3 cut edges: sound energy in the last/first 20 ms at a cut = a word clipped or a pop
  4 doubles: a phrase repeated right after itself (leftover retake) in the fresh transcript
  5 script coverage/order: every script line (hook verbatim + each lesson's sub-hook) found, in order
"""
import sys, json, re, math, numpy as np
D = r"F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/data/"
SR = 16000; THR = -52.0; MAXSIL = 0.30

def load_tl():
    if "plan" in sys.argv:   # simulate from the cut list (before placing in Premiere)
        return [[k["edit_in"], k["edit_in"] + k["frames"] / 25, k["src_in"]] for k in json.load(open(D + "keep.json"))]
    return json.load(open(D + "timeline.json"))["aroll"]

def audio():
    src = np.fromfile(D + "src16k.f32", np.float32)
    tl = load_tl(); out = []; rep = []
    # 1 continuity
    gaps = []
    for k in range(1, len(tl)):
        d = tl[k][0] - tl[k - 1][1]
        if abs(d) > 0.001: gaps.append((k, round(tl[k - 1][1], 3), round(d, 3)))
    rep.append("1 CONTINUITY: %d clips, %d gaps/overlaps %s" % (len(tl), len(gaps), gaps[:20]))
    for st, en, si in tl:
        n = int(round((en - st) * SR)); a = int(round(si * SR)); out.append(src[a:a + n])
    x = np.concatenate(out); x.tofile(D + "qa_edit16k.f32")
    n = len(x) // 160
    db = 20 * np.log10(np.sqrt(np.mean(x[:n * 160].reshape(n, 160) ** 2, axis=1) + 1e-12))
    # 2 silences
    sil, k = [], 0
    while k < n:
        if db[k] <= THR:
            j = k
            while j < n and db[j] <= THR: j += 1
            if (j - k) / 100 > MAXSIL and k > 0 and j < n: sil.append((round(k / 100, 2), round((j - k) / 100, 2)))
            k = j
        else: k += 1
    rep.append("2 SILENCES > %.2fs: %d %s" % (MAXSIL, len(sil), ["%d:%05.2f (%.2fs)" % (s // 60, s % 60, d) for s, d in sil[:60]]))
    # 3 cut edges (20 ms each side of every cut)
    hot = []
    for c in range(1, len(tl)):
        t = tl[c][0]; i = int(round(t * SR)); w = int(0.02 * SR)
        pre = 20 * np.log10(np.sqrt(np.mean(x[max(0, i - w):i] ** 2) + 1e-12)); post = 20 * np.log10(np.sqrt(np.mean(x[i:i + w] ** 2) + 1e-12))
        if pre > THR or post > THR: hot.append((c, "%d:%05.2f" % (t // 60, t % 60), round(float(pre), 1), round(float(post), 1)))
    rep.append("3 CUT EDGES with sound (pre/post dB): %d %s" % (len(hot), hot[:80]))
    rep.append("edit length %.2f s" % (len(x) / SR))
    open(D + "qa_report.txt", "w", encoding="utf-8").write("\n".join(rep) + "\n")
    json.dump(dict(sil=sil, hot=hot, gaps=gaps), open(D + "qa_issues.json", "w"))
    print("\n".join(rep))

def transcribe():
    from faster_whisper import WhisperModel
    x = np.fromfile(D + "qa_edit16k.f32", np.float32)
    m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=6)
    segs, _ = m.transcribe(x, language="en", beam_size=5, word_timestamps=True, condition_on_previous_text=False,
                           vad_filter=True, initial_prompt="Um, so, uh, like, trading advice.")
    out = [dict(start=s.start, end=s.end, text=s.text.strip(), words=[dict(w=w.word.strip(), s=w.start, e=w.end) for w in s.words]) for s in segs]
    json.dump(dict(segments=out), open(D + "qa_edit.json", "w", encoding="utf-8"), indent=0)
    print("segments", len(out))

def norm(w): return re.sub(r"[^a-z0-9%$']", "", w.lower())

SCRIPT = [
    "This is seven years of brutal trading advice that I wish somebody had told me when I first started",
    "Today I make around $10,000 per week",
    "dozens of the traders that I coach make $10,000 or more every single month",
    "The brutal reality is that 98% of people who try trading never make it",
    "I learned most of these lessons by losing a lot of money first",
    "I'm going to go through all nine from picking a strategy to how much to risk",
    "how to get through the first two years that are going to test you harder than anything else",
    "Lesson one is that every single trading strategy works",
    "Lesson two is there is no such thing as trying trading",
    "lesson number three which is going to be one of the most underrated things",
    "first link in the description",
    "lesson number four is that trading will test something that most people don't even know they have a problem with",
    "number five is that nobody knows where the market is going including myself",
    "it only takes one tweet",
    "Lesson number six is to stop trying to make as much money as you possibly can",
    "Lesson number seven is for those of you guys who are already trading",
    "Lesson number eight is that you should be trading with a company's money instead of your own",
    "spend six to $10,000 on resets",
    "you need to be disciplined",
    "98% of people fail",
]

def text():
    segs = json.load(open(D + "qa_edit.json", encoding="utf-8"))["segments"]
    W = [(norm(w["w"]), w["s"]) for s in segs for w in s["words"] if norm(w["w"])]
    toks = [w for w, _ in W]
    rep = []
    # 4 doubles: n-gram (n>=3) immediately repeated, or n>=5 repeated within 12 s
    dbl = []
    for n in (6, 5, 4, 3):
        for i in range(len(toks) - 2 * n):
            if toks[i:i + n] == toks[i + n:i + 2 * n] and not any(abs(W[i][1] - d[1]) < 3 for d in dbl):
                dbl.append(("x2", W[i][1], " ".join(toks[i:i + n])))
    for i in range(len(toks) - 6):
        g = toks[i:i + 6]
        for j in range(i + 6, min(len(toks) - 6, i + 60)):
            if W[j][1] - W[i][1] > 12: break
            if toks[j:j + 6] == g and not any(abs(W[i][1] - d[1]) < 3 for d in dbl):
                dbl.append(("near", W[i][1], " ".join(g))); break
    dbl.sort(key=lambda d: d[1])
    rep.append("4 DOUBLES: %d" % len(dbl))
    for kind, t, s in dbl: rep.append("   %s %d:%05.2f  %s" % (kind, t // 60, t % 60, s))
    # 5 script coverage in order (fuzzy: >= 75% of the line's words found in a window, in order)
    rep.append("5 SCRIPT LINES (in order):")
    pos = 0; miss = 0
    for line in SCRIPT:
        lt = [norm(x) for x in line.replace("$10,000", "$10000").split() if norm(x)]
        best = (0, None)
        for i in range(pos, len(toks)):
            if toks[i] != lt[0] and toks[i] not in lt[:3]: continue
            j, hit = i, 0
            for w in lt:
                for k in range(j, min(j + 4, len(toks))):
                    if toks[k] == w or (len(w) > 3 and toks[k].startswith(w[:4])): hit += 1; j = k + 1; break
            sc = hit / len(lt)
            if sc > best[0]: best = (sc, i)
            if sc >= 0.95: break
        ok = best[0] >= 0.7
        if ok: pos = best[1]
        else: miss += 1
        rep.append("   %s %.0f%% %s  %s" % ("OK  " if ok else "MISS", best[0] * 100, ("%d:%05.2f" % (W[best[1]][1] // 60, W[best[1]][1] % 60)) if best[1] is not None else "-", line))
    rep.append("   missing/out of order: %d" % miss)
    open(D + "qa_text.txt", "w", encoding="utf-8").write("\n".join(rep) + "\n")
    print("\n".join(rep))

if __name__ == "__main__":
    {"audio": audio, "transcribe": transcribe, "text": text}[sys.argv[1]]()
