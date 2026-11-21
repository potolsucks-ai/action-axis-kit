"""Forced alignment of the cam1 transcripts: exact word edges from the AUDIO (about 20 ms), not Whisper's guess.
usage: python aa_align.py <project> [--force]          (GPU phase - Premiere and AE closed)

Whisper's word times drift 100-300 ms: word ends come early (soft endings s / t / th get clipped) and words get
stretched over pauses (silences stay in). This re-aligns every transcript word to the audio with torchaudio's
MMS forced aligner and adds to each _axis/transcripts/<stem>.json:
    "aligned":    [[start, end] or null, ...]   one entry per word in "words" (null = keep Whisper's time)
    "aligned_ok": true / false                  false = alignment unavailable -> aa_tighten pads wider
Numbers and symbols are aligned as wildcards. A word whose aligned centre lands > 0.6 s from Whisper's is rejected
(null) as an alignment slip. English projects only; other languages are marked aligned_ok false.
"""
import os
import re
import sys

from aa_common import SR, audio16, load, roles, save, set_cache_env, work

set_cache_env()
import numpy as np  # noqa: E402

project = os.path.abspath(sys.argv[1])
force = "--force" in sys.argv
P = roles(project)
lang = (P.get("language") or "en").lower()
TR = work(project, "transcripts")
CHUNK_MAX, CHUNK_GAP, PAD = 20.0, 0.8, 0.3   # seconds: chunk length cap, pause that starts a new chunk, audio margin
MAX_SLIP = 0.6

stems = [os.path.splitext(os.path.basename(p))[0] for p in P["roles"]["cam1"]]
todo = []
for st in stems:
    T = load(os.path.join(TR, st + ".json"))
    if not T:
        sys.exit(f"no transcript for {st} - run aa_transcribe.py first")
    if "aligned_ok" in T and not force:
        print("already aligned", st, "(--force to redo)")
        continue
    todo.append((st, T))


def mark_all(ok_flag, why):
    for st, T in todo:
        T["aligned"], T["aligned_ok"] = [None] * len(T["words"]), ok_flag
        save(os.path.join(TR, st + ".json"), T)
    print(why)


if not todo:
    sys.exit(0)
if lang not in ("en", "auto"):
    mark_all(False, f"language '{lang}' - forced alignment is English only; aa_tighten will pad wider")
    sys.exit(0)

try:
    import torch
    from torchaudio.pipelines import MMS_FA
    dev = "cuda" if torch.cuda.is_available() else "cpu"
    model = MMS_FA.get_model(with_star=True).to(dev).eval()
    tokenizer, aligner = MMS_FA.get_tokenizer(), MMS_FA.get_aligner()
    VOCAB = set(MMS_FA.get_dict())
except Exception as e:  # noqa: BLE001
    mark_all(False, f"aligner unavailable ({e.__class__.__name__}: {e}) - aa_tighten will pad wider")
    sys.exit(0)


def token(word):
    w = re.sub(r"[^a-z']", "", word.lower().replace("’", "'")).strip("'")
    w = "".join(ch for ch in w if ch in VOCAB)
    return w or "*"   # numbers / symbols -> wildcard


for st, T in todo:
    words = T["words"]
    a = np.asarray(audio16(project, T["file"])).astype(np.float32) / 32768.0
    out = [None] * len(words)
    # chunks of consecutive words, split at long pauses or every ~20 s
    chunks, cur = [], []
    for i, w in enumerate(words):
        if cur and (w[0] - words[cur[-1]][1] > CHUNK_GAP or w[1] - words[cur[0]][0] > CHUNK_MAX):
            chunks.append(cur)
            cur = []
        cur.append(i)
    if cur:
        chunks.append(cur)
    good = bad = 0
    for ch in chunks:
        t0 = max(0.0, words[ch[0]][0] - PAD)
        t1 = min(len(a) / SR, words[ch[-1]][1] + PAD)
        clip = a[int(t0 * SR):int(t1 * SR)]
        toks = [token(words[i][2]) for i in ch]
        if len(clip) < SR * 0.1 or all(t == "*" for t in toks):
            bad += len(ch)
            continue
        try:
            with torch.inference_mode():
                em, _ = model(torch.from_numpy(clip).unsqueeze(0).to(dev))
            spans = aligner(em[0].float().cpu(), tokenizer(toks))
            sec = len(clip) / SR / em.size(1)
            for i, sp in zip(ch, spans):
                if not sp or toks[ch.index(i)] == "*":
                    bad += 1
                    continue
                s, e = t0 + sp[0].start * sec, t0 + sp[-1].end * sec
                if abs((s + e) / 2 - (words[i][0] + words[i][1]) / 2) > MAX_SLIP or e <= s:
                    bad += 1
                    continue
                out[i] = [round(s, 3), round(e, 3)]
                good += 1
        except Exception as e:  # noqa: BLE001 - a chunk that will not align keeps Whisper times
            print(f"  {st}: chunk at {t0:.1f}s not aligned ({e.__class__.__name__})", flush=True)
            bad += len(ch)
    T["aligned"] = out
    T["aligned_ok"] = good > 0.6 * max(1, len(words))
    save(os.path.join(TR, st + ".json"), T)
    print(f"aligned {st}: {good}/{len(words)} words ({bad} kept Whisper times) ok={T['aligned_ok']}", flush=True)
print("alignment done -> _axis/transcripts")
