"""fmt_transcript.py : merge faster-whisper words with WhisperX-aligned times -> data/words.json, and write the readable
source transcript V 2/_transcript_source_TC.md (25 fps TC, one numbered line per segment, pauses and untranscribed voiced audio).
  python fmt_transcript.py            build words.json + transcript
  python fmt_transcript.py words L12 L13   print word indices/times of lines (for the paper edit)"""
import sys, json, re, numpy as np
ROOT = "F:/Adobe PR X Claude/allegory1/V 2/"
D = ROOT + "_pipeline/data/"
FPS = 25


def tc(s):
    f = int(round(s * FPS)); h, f = divmod(f, 3600 * FPS); m, f = divmod(f, 60 * FPS); sec, f = divmod(f, FPS)
    return "%02d:%02d:%02d:%02d" % (h, m, sec, f)


def norm(w): return re.sub(r"[^a-z0-9%$']", "", w.lower())


def build():
    S = json.load(open(D + "src_fw.json", encoding="utf-8"))
    X = json.load(open(D + "src_wx.json", encoding="utf-8")) if __import__("os").path.exists(D + "src_wx.json") else None
    wx = X["words"] if X else []
    # walk the aligned word stream in parallel with the fw words (same text, same order)
    W, j, nwx = [], 0, 0
    for si, sg in enumerate(S):
        for w in sg["words"]:
            rec = dict(w=w["w"], s=w["s"], e=w["e"], p=w["p"], seg=si, t="fw")
            # find the matching aligned word near j
            for k in range(j, min(j + 4, len(wx))):
                if norm(wx[k]["w"]) == norm(w["w"]):
                    a = wx[k]
                    if a.get("s") is not None and a.get("e") is not None and abs(a["s"] - w["s"]) < 0.6 and a["e"] > a["s"]:
                        rec.update(s=a["s"], e=a["e"], t="wx"); nwx += 1
                    j = k + 1; break
            W.append(rec)
    for i in range(1, len(W)):   # keep monotonic
        if W[i]["s"] < W[i - 1]["s"]: W[i]["s"] = W[i - 1]["e"]
        if W[i]["e"] <= W[i]["s"]: W[i]["e"] = W[i]["s"] + 0.05
    for i, w in enumerate(W): w["i"] = i
    json.dump(W, open(D + "words.json", "w", encoding="utf-8"), ensure_ascii=False)
    db = np.load(D + "src_env_db.npy"); thr = json.load(open(D + "src_pauses.json"))["thr"]
    def voiced(a, b):
        a, b = int(a * 100), int(b * 100)
        return float((db[a:b] > thr).sum()) / 100.0 if b > a else 0.0
    L, out = [], []
    # lines: split segments at sentence ends, at pauses > 0.6 s and at 28 words, so takes can be picked line by line
    lines, li = {}, 0
    for k, w in enumerate(W):
        if k and (w["seg"] != W[k - 1]["seg"] or w["s"] - W[k - 1]["e"] > 0.6 or re.search(r"[.?!]$", W[k - 1]["w"]) or len(lines.get(li, [])) >= 28):
            li += 1
        lines.setdefault(li, []).append(w)
    prev_e = 0.0; n = 0
    for si in sorted(lines):
        ws = lines[si]; s0, e0 = ws[0]["s"], ws[-1]["e"]
        gap = s0 - prev_e
        if gap > 0.7:
            v = voiced(prev_e + 0.1, s0 - 0.1)
            out.append("        ~ pause %.1f s%s" % (gap, ("   ? %.1f s voiced, untranscribed" % v) if v > 0.4 else ""))
        n += 1; L.append(dict(line=n, seg=si, s=s0, e=e0, words=[w["i"] for w in ws]))
        txt = " ".join(w["w"] for w in ws)
        low = [w["w"] for w in ws if w["p"] < 0.4]
        out.append("L%03d [%s - %s] %s%s" % (n, tc(s0), tc(e0), txt, ("   {low conf: %s}" % ", ".join(low[:6])) if low else ""))
        prev_e = e0
    json.dump(L, open(D + "lines.json", "w", encoding="utf-8"), ensure_ascii=False)
    hdr = ["# Source transcript — Pierre Video 2 A-roll `footage/2026-10-05 21-44-30.mp4` (38:26)",
           "Word-level: faster-whisper large-v3 (CPU int8) + WhisperX wav2vec2 alignment (%d/%d words aligned). TC = source time at 25 fps." % (nwx, len(W)),
           "`~ pause` = silence between lines; `? voiced, untranscribed` = speech-like audio Whisper did not write (false starts, fillers).", ""]
    open(ROOT + "_transcript_source_TC.md", "w", encoding="utf-8").write("\n".join(hdr + out) + "\n")
    print("words %d (aligned %d), lines %d" % (len(W), nwx, n))


def words(args):
    W = json.load(open(D + "words.json", encoding="utf-8")); L = json.load(open(D + "lines.json", encoding="utf-8"))
    for a in args:
        l = L[int(a.lstrip("L")) - 1]
        print("L%03d [%s]" % (l["line"], tc(l["s"])))
        print("   " + "  ".join("%d:%s@%.2f" % (k, W[i]["w"], W[i]["s"]) for k, i in enumerate(l["words"])))


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "words": words(sys.argv[2:])
    else: build()
