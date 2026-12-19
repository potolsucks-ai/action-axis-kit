"""Phase 2 A-roll QC by ear-proxy: rebuild the cut's audio exactly as the timeline will play it, re-transcribe it on the GPU,
and look for anything that should not be there. usage: python aa_qa.py <project>

Checks: repeated lines (double takes), restarts, fillers left, words clipped at a join, mushy words at a join,
and MISSING words (planned words Whisper cannot hear in the cut AND whose aligned edges touch a clip edge).
Writes _axis/qa_report.txt (each issue with OUTPUT time + SOURCE file/time + a ready edits.json line),
_axis/cut_words.json / cut_words.txt (the final words on the SEQUENCE clock - used for hook, animation and SFX timing).
Exit code 0 = clean. Loop: fix with edits.json -> aa_cut.py -> aa_qa.py until clean.
"""
import os
import re
import sys

from aa_common import SR, audio16, cuda_dlls, load, norm, roles, save, set_cache_env, tc, timeline, transcript_words, work
from aa_common import between_aligned  # noqa: E402

set_cache_env()
cuda_dlls()
import numpy as np  # noqa: E402
from faster_whisper import BatchedInferencePipeline, WhisperModel  # noqa: E402

project = os.path.abspath(sys.argv[1])
P = roles(project)
cut = load(os.path.join(work(project), "cut.json"))
if not cut:
    sys.exit("no _axis/cut.json - run aa_cut.py")
fps = cut["fps"]
clips = timeline(cut)
FILLERS = {"um", "uh", "umm", "uhh", "uhm", "erm", "er", "ah", "hmm", "mm", "mhm"}

parts, joins = [], []
for c in clips:
    a = np.asarray(audio16(project, c["file"]))
    i0 = int(round(c["in"] * SR))
    n = int(round(c["frames"] / fps * SR))
    seg = a[i0:i0 + n]
    if len(seg) < n:
        seg = np.concatenate([seg, np.zeros(n - len(seg), np.int16)])
    parts.append(seg)
    if c["start_f"]:
        joins.append(c["start_f"] / fps)
audio = np.concatenate(parts).astype(np.float32) / 32768.0 if parts else np.zeros(SR, np.float32)


def to_src(t):
    """output seconds -> (file stem, source seconds)"""
    f = t * fps
    for c in clips:
        if c["start_f"] <= f < c["start_f"] + c["frames"]:
            return os.path.splitext(os.path.basename(c["file"]))[0], c["in"] + (f - c["start_f"]) / fps
    return "?", 0.0


try:
    import torch
    cuda = torch.cuda.is_available()
except ImportError:
    cuda = False
lang = P.get("language") or "en"
model = WhisperModel("large-v3", device="cuda" if cuda else "cpu", compute_type="int8_float16" if cuda else "int8")
segs, _ = BatchedInferencePipeline(model).transcribe(
    audio, language=None if lang == "auto" else lang, batch_size=8 if cuda else 2, word_timestamps=True,
    # newer faster_whisper batched mode needs VAD or clip_timestamps for audio > 30 s; loose VAD keeps fillers
    vad_filter=True, vad_parameters={"threshold": 0.3, "min_silence_duration_ms": 100, "speech_pad_ms": 200},
    initial_prompt="Umm, so, uh, I- I was like, you know, hmm." if lang == "en" else None, condition_on_previous_text=False)
words = [[round(w.start, 3), round(w.end, 3), w.word, round(w.probability, 3)] for s in segs for w in (s.words or [])]
words.sort(key=lambda w: w[0])
tok = [norm(w[2]) for w in words]

issues = []


def add(t, kind, note, span=None):
    f, st = to_src(t)
    s0, s1 = span or (st, st + 1.0)
    issues.append((t, kind, note, f, st, s0, s1))


# 1) repeated 5-word runs within 90 s = a double take that survived
seen = {}
for i in range(len(tok) - 5):
    g = tuple(tok[i:i + 5])
    if not all(g):
        continue
    if g in seen and words[i][0] - words[seen[g]][0] < 90 and i - seen[g] >= 5:
        j = seen[g]
        f, st = to_src(words[j][0])
        add(words[j][0], "REPEAT", f"'{' '.join(g)}' again at {tc(words[i][0])} - drop the weaker take",
            (st, to_src(words[min(i, len(words) - 1)][0])[1]))
    seen.setdefault(g, i)

# 2) sentence restarts: two sentences opening with the same 3 words within 30 s
starts = [i for i, w in enumerate(words)
          if i == 0 or re.search(r"[.?!]\s*$", words[i - 1][2]) or w[0] - words[i - 1][1] > 0.5]
for ai, a in enumerate(starts):
    for c2 in starts[ai + 1:]:
        if words[c2][0] - words[a][0] > 30:
            break
        if tok[a:a + 3] == tok[c2:c2 + 3] and all(tok[a:a + 3]):
            add(words[a][0], "RESTART", f"'{' '.join(tok[a:a + 6])}...' restarts at {tc(words[c2][0])}")
            break

# 3) fillers left
for i, t in enumerate(tok):
    if t in FILLERS:
        add(words[i][0], "FILLER", f"'{words[i][2].strip()}' left in", (to_src(words[i][0])[1] - 0.02, to_src(words[i][1])[1] + 0.02))

# 4) joins: clipped (a word straddles the join) or mushy (low-confidence word right at the join)
# With forced alignment the clip test runs on the SOURCE word edges (exact); Whisper's re-listen times smear across
# every tight join, so they are only used when the project is unaligned.
AW = {}
for c in clips:
    if c["file"] not in AW:
        AW[c["file"]] = transcript_words(project, c["file"])
for k, c in enumerate(clips):
    aw, ok = AW[c["file"]]
    if not ok:
        continue
    for w in aw:
        if not w[4]:
            continue
        for edge, side in ((c["in"], "in"), (c["out"], "out")):
            if (side == "in" and k == 0) or (side == "out" and k == len(clips) - 1):
                continue
            if w[0] + 0.02 < edge < w[1] - 0.02:
                t = c["start_f"] / fps + (edge - c["in"])
                f_, _ = to_src(t)
                issues.append((t, "CLIPPED", f"'{w[2].strip()}' is cut at the clip {side}-point - run aa_autofix.py",
                               f_, edge, w[0] - 0.05, w[1] + 0.10))
aligned_all = all(v[1] for v in AW.values())
for j in joins:
    for i, w in enumerate(words):
        if not aligned_all and w[0] < j - 0.03 and w[1] > j + 0.03 and (j - w[0] > 0.06 and w[1] - j > 0.06):
            add(j, "CLIPPED?", f"'{w[2].strip()}' runs across the join at {tc(j)} - check by ear, move the cut", None)
        elif abs(w[0] - j) < 0.25 and w[3] < 0.35:
            add(j, "MUSH?", f"low-confidence '{w[2].strip()}' ({w[3]}) at the join {tc(j)}", None)
        if w[0] > j + 0.5:
            break

# 5) MISSING: words the cut should contain (source transcript inside each clip) that the re-transcription lost
import difflib  # noqa: E402
exp = []   # (token, file stem, aligned start, aligned end, output time, clip)
for c in clips:
    aw = between_aligned(transcript_words(project, c["file"])[0])
    stem = os.path.splitext(os.path.basename(c["file"]))[0]
    for w in aw:
        mid = (w[0] + w[1]) / 2
        if c["in"] <= mid <= c["out"] and norm(w[2]):
            exp.append((norm(w[2]), stem, w[0], w[1], c["start_f"] / fps + (mid - c["in"]), c))
sm = difflib.SequenceMatcher(None, [e[0] for e in exp], tok, autojunk=False)
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op != "delete" or i2 - i1 > 3:
        continue
    for e in exp[i1:i2]:
        if e[0] in FILLERS or len(e[0]) < 3:
            continue
        c = e[5]
        if e[2] - c["in"] < 0.03 or c["out"] - e[3] < 0.03:   # the word touches a clip edge -> really clipped
            issues.append((e[4], "MISSING", f"'{e[0]}' not heard in the cut and sits on a clip edge - extend the clip (keep)",
                           e[1], e[2], e[2] - 0.10, e[3] + 0.20))

# The graphics are timed from cut_words: give every word heard in the cut its forced-aligned source edges. Whisper's own
# starts are 0.15-0.2 s off, often 0.5 s, which put graphics early / late although they were "on the word" (2026-12-20).
fixed = 0
for op, i1, i2, j1, j2 in sm.get_opcodes():
    for e, w in zip(exp[i1:i2], words[j1:j2]) if op == "equal" else ():
        c = e[5]
        a0, a1 = (c["start_f"] / fps + min(max(x, c["in"]), c["out"]) - c["in"] for x in (e[2], e[3]))
        if abs(a0 - w[0]) < 1.2 and a1 > a0:
            w[0], w[1] = round(a0, 3), round(a1, 3)
            fixed += 1
words.sort(key=lambda w: w[0])
print(f"word times: {fixed}/{len(words)} on the audio")

issues.sort()
save(os.path.join(work(project), "cut_words.json"), {"fps": fps, "words": words, "joins": joins})
with open(os.path.join(work(project), "cut_words.txt"), "w", encoding="utf-8") as f:
    line, t0 = [], 0.0
    for i, w in enumerate(words):
        if not line:
            t0 = w[0]
        line.append(w[2].strip())
        if re.search(r"[.?!]$", w[2].strip()) or len(line) >= 16 or (i + 1 < len(words) and words[i + 1][0] - w[1] > 0.6):
            f.write(f"{tc(t0, fps)}  {' '.join(line)}\n")
            line = []
    if line:
        f.write(f"{tc(t0, fps)}  {' '.join(line)}\n")
with open(os.path.join(work(project), "qa_report.txt"), "w", encoding="utf-8") as f:
    f.write(f"cut {tc(len(audio) / SR)} | {len(clips)} clips | {len(joins)} joins | {len(issues)} issues\n\n")
    for t, kind, note, fs, st, s0, s1 in issues:
        f.write(f"{tc(t, fps)}  {kind:9s} {note}\n    source {fs} {st:.2f}   edits.json: "
                f"{{\"file\": \"{fs}\", \"start\": {s0:.2f}, \"end\": {s1:.2f}, \"why\": \"{kind.lower().strip('?')}\"}}\n")
print(f"QA: {len(issues)} issues ({', '.join(sorted({i[1] for i in issues})) or 'clean'}) -> _axis/qa_report.txt")
sys.exit(1 if issues else 0)
