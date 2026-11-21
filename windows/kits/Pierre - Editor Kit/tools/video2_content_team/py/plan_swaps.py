# plan_swaps.py -- exact swap plan for the clean retakes AFTER the hook (edit time >= HOOK_END).
# For each muffled sentence with a clean same-wording retake: word-align the retake, pick cut points in the pauses around the
# sentence in the edit, and the matching in/out in the source (same lead/trail pause, never including other speech).
# Rejects retakes with profanity, internal hesitations > 0.9 s, or source already used elsewhere in the edit.
import json, re, difflib
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"
HOOK_END = 97.40
W = json.load(open(D + "words.json", encoding="utf-8"))
for l in open(D + "paper_edit.txt", encoding="utf-8"):
    l = l.split("#", 1)[0].strip()
    if l.startswith("@FIX"): _, i, a, b = l.split(); W[int(i)]["s"] = float(a); W[int(i)]["e"] = float(b)
EW = json.load(open(D + "edit_words.json", encoding="utf-8"))
TL = json.load(open(D + "timeline_actual.json", encoding="utf-8"))["v"]
RT = json.load(open(D + "retakes.json", encoding="utf-8"))
def norm(s): return re.sub(r"[^a-z0-9' ]", "", s.lower().replace("-", " ")).strip()
toks = [norm(w["w"]) for w in W]
PROF = re.compile(r"fuck|shit|damn|bitch")
used = [(v[2], v[3]) for v in TL]   # source ranges used by the edit
swaps, rej = [], []
for r in RT:
    if r["ts"] < HOOK_END: continue
    ok = [c for c in r["retakes"] if c["mic"] is not None and c["mic"] > -4 and c["sim"] >= 0.85]
    if not ok: continue
    c = ok[0]
    ei = [k for k, w in enumerate(EW) if r["ts"] - 0.005 <= w["s"] <= r["te"]]
    sent = [EW[k] for k in ei]; q = [norm(w["w"]) for w in sent]
    # candidate window in the source, widened by 6 words each side, then align
    k0 = next(k for k, w in enumerate(W) if w["s"] >= c["s"] - 0.01); lo, hi = max(0, k0 - 6), min(len(W), k0 + len(q) + 8)
    sm = difflib.SequenceMatcher(None, q, toks[lo:hi], autojunk=False); blocks = [b for b in sm.get_matching_blocks() if b.size]
    if not blocks: rej.append((r["ts"], "no alignment")); continue
    a_q, a_s = blocks[0].a, lo + blocks[0].b; z = blocks[-1]; b_q, b_s = z.a + z.size - 1, lo + z.b + z.size - 1
    if a_q != 0 or b_q != len(q) - 1: rej.append((r["ts"], "retake does not cover the whole sentence (%d-%d of %d)" % (a_q, b_q, len(q)))); continue
    rw = W[a_s:b_s + 1]; text = " ".join(w["w"] for w in rw)
    if PROF.search(text.lower()): rej.append((r["ts"], "profanity in retake: " + text)); continue
    gaps = [rw[j + 1]["s"] - rw[j]["e"] for j in range(len(rw) - 1)]
    if gaps and max(gaps) > 0.9: rej.append((r["ts"], "hesitation %.2f s in retake: %s" % (max(gaps), text))); continue
    rs, re_ = rw[0]["s"], rw[-1]["e"]
    if any(not (re_ < a - 0.05 or rs > b + 0.05) for a, b in used): rej.append((r["ts"], "retake source already used in the edit")); continue
    # edit cut points: middle of the pause before the first word / after the last word (capped)
    i_first, i_last = ei[0], ei[-1]
    prev_e = EW[i_first - 1]["e"] if i_first > 0 else sent[0]["s"] - 0.3
    next_s = EW[i_last + 1]["s"] if i_last + 1 < len(EW) else sent[-1]["e"] + 0.3
    lead = min(0.25, max(0.04, (sent[0]["s"] - prev_e) / 2)); trail = min(0.30, max(0.04, (next_s - sent[-1]["e"]) / 2))
    # the source must have that much silence around the retake
    sp = W[a_s - 1]["e"] if a_s > 0 else rs - 1; sn = W[b_s + 1]["s"] if b_s + 1 < len(W) else re_ + 1
    lead = min(lead, max(0.04, (rs - sp) * 0.8)); trail = min(trail, max(0.04, (sn - re_) * 0.8))
    cutA, cutB = sent[0]["s"] - lead, sent[-1]["e"] + trail
    swaps.append({"edit_in": round(cutA, 3), "edit_out": round(cutB, 3), "src_in": round(rs - lead, 3), "src_out": round(re_ + trail, 3),
                  "old": " ".join(w["w"] for w in sent), "new": text, "old_idx": [w["i"] for w in sent], "new_idx": list(range(a_s, b_s + 1)),
                  "delta": round((re_ + trail - rs + lead) - (cutB - cutA), 3), "mic": c["mic"]})
json.dump(swaps, open(D + "swaps.json", "w"), indent=1)
def tc(s): f2 = round(s * 25); return "%02d:%02d:%02d:%02d" % (f2 // 90000, (f2 // 1500) % 60, (f2 // 25) % 60, f2 % 25)
for s in swaps:
    print("%s-%s  src %8.2f-%8.2f  d%+.2fs  mic %+.1f\n   OLD %s\n   NEW %s" % (tc(s["edit_in"]), tc(s["edit_out"]), s["src_in"], s["src_out"], s["delta"], s["mic"], s["old"][:150], s["new"][:150]))
print("\nswaps %d, total shift %+.2f s" % (len(swaps), sum(s["delta"] for s in swaps)))
for t, why in rej: print("REJECT %s  %s" % (tc(t), why[:160]))
