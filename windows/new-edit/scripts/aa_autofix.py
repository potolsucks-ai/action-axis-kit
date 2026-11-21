"""AUDIO-ACCURATE CUT - automatic edge check + fix, no human review. usage: python aa_autofix.py <project> [--rounds 6]

Runs after aa_tighten.py (and after any hook change). CPU only, seconds. Loops check -> fix -> check on _axis/cut.json
until clean (max --rounds):
  HOT IN / HOT OUT  audio within 20 ms of a cut is above room tone + 12 dB on both sides = cutting through sound
                    -> move the edge OUTWARD to the nearest quiet 10 ms (max 0.3 s, never into a dropped word)
  CLIPPED WORD      a kept word (aligned edges) is not fully inside its clip with its head / tail air -> extend
  MISSING WORD      a kept word is in no clip at all -> restore it as its own clip
  LONG PAUSE        a silence >= 0.25 s inside a clip, or across a join (tail + next head) -> cut it down to
                    tail + head, never closer to a word than the tighten pads
If something cannot be fixed it stays as the SAFE version (a word is never removed to win a pause) and is listed.
Frame-accurate: checks use the clip lengths the timeline will really have (aa_common.timeline, outward rounding).
Writes _axis/autofix_report.txt. Exit 0 = clean, 1 = items left (see report).
"""
import os
import shutil
import sys

import numpy as np

from aa_common import env_db10, fit_to_sound, load, noise_floor, save, soft_end, timeline, transcript_words, work

project = os.path.abspath(sys.argv[1])
ROUNDS = int(sys.argv[sys.argv.index("--rounds") + 1]) if "--rounds" in sys.argv else 6
W = work(project)
cut = load(os.path.join(W, "cut.json"))
if not cut:
    sys.exit("no _axis/cut.json - run aa_cut.py + aa_tighten.py first")
fps = cut["fps"]
T = cut.get("tighten") or {}
HEAD, TAIL, SOFT_TAIL = T.get("head", 0.04), T.get("tail", 0.08), T.get("soft_tail", 0.12)
THR = T.get("thr", -40.0)   # speech threshold tighten used: "hot" = real speech, not breath / room noise
HOT_DB, QUIET_DB, PAUSE, REACH = 12.0, 6.0, 0.25, 0.30
base = load(os.path.join(W, "cut_pre_tighten.json")) or cut      # aa_cut content decisions (Whisper midpoints)
shutil.copy(os.path.join(W, "cut.json"), os.path.join(W, "cut_pre_autofix.json"))

files = []
for s_ in cut.get("segments", []) + (cut.get("hook") or []):
    if s_["file"] not in files:
        files.append(s_["file"])   # keeps aa_cut's file order (segments are sorted by it, then by source time)
A = {}
for f in files:
    db = env_db10(project, f)
    stem = os.path.splitext(os.path.basename(f))[0]
    T_ = load(os.path.join(W, "transcripts", stem + ".json")) or {"words": []}
    aw, ok = transcript_words(project, f)
    fit_to_sound(aw, db, THR)
    bs = [s for s in base["segments"] if s["file"] == f]
    kept_flags = [any(s["in"] <= (wh[0] + wh[1]) / 2 <= s["out"] for s in bs) for wh in T_["words"]]
    real = [(w, k) for w, k in zip(aw, kept_flags) if w[2].strip() not in ("-", "")]
    A[f] = {"db": db, "floor": noise_floor(db), "x": 0.0 if ok else 0.03,
            "kept": [w for w, k in real if k], "dropped": [(w[0], w[1]) for w, k in real if not k]}


def hot(f):
    return max(A[f]["floor"] + HOT_DB, THR)


def is_hot(f, t):
    """a cut at t would run through speech (loud on both sides) - never trim to such a point."""
    return lvl(f, t - 0.02, t) > hot(f) and lvl(f, t, t + 0.02) > hot(f)


def lvl(f, t0, t1):
    db = A[f]["db"]
    i0, i1 = max(0, int(t0 * 100)), min(len(db), int(t1 * 100))
    return float(db[i0:i1].max()) if i1 > i0 else -120.0


def in_dropped(f, t):
    return any(d0 - 0.01 < t < d1 + 0.01 for d0, d1 in A[f]["dropped"])


def quiet_out(f, t, direction):
    """nearest 10 ms frame from t (direction -1 = earlier, +1 = later) at room tone + QUIET_DB; None if none in REACH
    or the way is blocked by a dropped word."""
    db, q = A[f]["db"], min(A[f]["floor"] + QUIET_DB + 6, THR - 3)
    i = int(t * 100)
    for k in range(int(REACH * 100)):
        j = i + direction * k
        if j < 0 or j >= len(db) or in_dropped(f, j / 100):
            return None
        if db[j] <= q:
            return j / 100 + (0.01 if direction > 0 else 0.0)
    return None


def sound_edge(f, t, direction):
    """from a word edge, follow continuous sound (same level quiet_out() stops at) up to REACH: trims never cut into it."""
    db, q = A[f]["db"], min(A[f]["floor"] + QUIET_DB + 6, THR - 3)
    i = int(t * 100)
    for k in range(int(REACH * 100)):
        j = i + direction * k
        if j < 0 or j >= len(db) or db[j] <= q:
            return j / 100 + (0.01 if direction > 0 else 0.0)
    return t + direction * REACH


def pads(f, w):
    x = A[f]["x"]
    return HEAD + x, (SOFT_TAIL if soft_end(w[2]) else TAIL) + x


def merge(segs):
    """sort body clips (file order, source time) and join overlaps the fixes created - no audio is ever doubled."""
    segs.sort(key=lambda s: (files.index(s["file"]), s["in"]))
    out = []
    for s in segs:
        if out and out[-1]["file"] == s["file"] and s["in"] <= out[-1]["out"] + 0.005:
            out[-1]["out"] = max(out[-1]["out"], s["out"])
            out[-1]["text"] = (out[-1].get("text", "") + " " + s.get("text", "")).strip()
        else:
            out.append(s)
    segs[:] = out


def check_and_fix():
    fixes, left = [], []
    for part in ("segments", "hook"):
        segs = cut.get(part) or []
        # 1) kept words: clipped -> extend, missing -> restore (body only: the hook is a re-used excerpt)
        if part == "segments":
            for f in files:
                own = [s for s in segs if s["file"] == f]
                for w in A[f]["kept"]:
                    h, t = pads(f, w)
                    hit = [s for s in own if s["in"] < w[1] and s["out"] > w[0]]
                    if not hit:
                        if lvl(f, w[0], w[1]) > hot(f):
                            a = w[0] - h
                            b = w[1] + t
                            while a < w[0] and in_dropped(f, a): a += 0.01
                            while b > w[1] and in_dropped(f, b): b -= 0.01
                            s = {"file": f, "in": round(a, 4), "out": round(b, 4), "text": w[2].strip()}
                            segs.append(s); own.append(s)
                            fixes.append(f"MISSING WORD '{w[2].strip()}' {w[0]:.2f}s restored")
                        continue
                    s = hit[0]
                    a, b = min(s["in"], w[0] - h), max(s["out"], w[1] + t)
                    while a < s["in"] and in_dropped(f, a): a += 0.01
                    while b > s["out"] and in_dropped(f, b): b -= 0.01
                    if a < s["in"] - 0.005 or b > s["out"] + 0.005:
                        fixes.append(f"CLIPPED WORD '{w[2].strip()}' {w[0]:.2f}s: {s['in']:.2f}-{s['out']:.2f} -> {a:.2f}-{b:.2f}")
                        s["in"], s["out"] = round(a, 4), round(b, 4)
                    if w[0] < s["in"] - 0.01 or w[1] > s["out"] + 0.01:
                        left.append(f"CLIPPED WORD '{w[2].strip()}' {w[0]:.2f}s - blocked by a dropped word next to it")
        if part == "segments":
            merge(segs)
        # 2) hot edges: measured on the REAL clip length (outward frame rounding)
        for s in segs:
            f = s["file"]
            fl = A[f]["floor"]
            n = int(np.ceil((s["out"] - s["in"]) * fps - 0.02))
            out_eff = s["in"] + n / fps
            if lvl(f, s["in"] - 0.02, s["in"]) > hot(f) and lvl(f, s["in"], s["in"] + 0.02) > hot(f):
                q = quiet_out(f, s["in"], -1)
                if q is not None:
                    fixes.append(f"HOT IN {s['in']:.2f}s -> {q:.2f}s"); s["in"] = round(q, 4)
                else:
                    left.append(f"HOT IN {s['in']:.2f}s ({os.path.basename(f)}) - no quiet point within {REACH}s (crossfade covers it)")
            if lvl(f, out_eff - 0.02, out_eff) > hot(f) and lvl(f, out_eff, out_eff + 0.02) > hot(f):
                q = quiet_out(f, out_eff, +1)
                if q is not None:
                    fixes.append(f"HOT OUT {out_eff:.2f}s -> {q:.2f}s"); s["out"] = round(q, 4)
                else:
                    left.append(f"HOT OUT {out_eff:.2f}s ({os.path.basename(f)}) - no quiet point within {REACH}s (crossfade covers it)")
        # 3) long pauses inside a clip -> split (keeps tail + head of air)
        if part == "segments":
            new = []
            for s in segs:
                f = s["file"]
                db, sil = A[f]["db"], max(-40.0, A[f]["floor"] + QUIET_DB)
                kw = [w for w in A[f]["kept"] if s["in"] <= (w[0] + w[1]) / 2 <= s["out"]]
                i0, i1 = int(s["in"] * 100), min(int(s["out"] * 100), len(db))   # clip can end past the audio's last 10 ms
                runs, j = [], i0
                while j < i1:
                    if db[j] < sil:
                        k = j
                        while k < i1 and db[k] < sil: k += 1
                        runs.append((j / 100, k / 100)); j = k
                    else:
                        j += 1
                cur = dict(s)
                for r0, r1 in runs:
                    if r1 - r0 < PAUSE:
                        continue
                    before = [w for w in kw if w[1] <= r0 + 0.05]
                    after = [w for w in kw if w[0] >= r1 - 0.05]
                    if not before or not after:
                        continue   # leading / trailing air of the clip: the join check handles it
                    wb, wa = before[-1], after[0]
                    if any(w[0] < r1 and w[1] > r0 for w in kw):
                        continue   # a word sits inside the "silence" (very soft speech) - leave it
                    cut_a = max(r0, wb[1]) + pads(f, wb)[1]
                    cut_b = min(r1, wa[0]) - pads(f, wa)[0]
                    if cut_b - cut_a < 0.10:
                        continue
                    new.append(dict(cur, out=round(cut_a, 4)))
                    cur = dict(cur, **{"in": round(cut_b, 4)})
                    fixes.append(f"LONG PAUSE {r1 - r0:.2f}s at {r0:.2f}s ({os.path.basename(f)}) split")
                new.append(cur)
            segs[:] = new
            # 4) pause across a join: trailing air of one clip + leading air of the next
            for s0, s1 in zip(segs, segs[1:]):
                for s, side in ((s0, "out"), (s1, "in")):
                    f = s["file"]
                    if A[f]["x"]:
                        continue   # unaligned: Whisper edges are not safe to trim to
                    kw = [w for w in A[f]["kept"] if s["in"] <= (w[0] + w[1]) / 2 <= s["out"]]
                    if not kw:
                        continue
                    if side == "out":
                        lim = max(kw[-1][1] + pads(f, kw[-1])[1], sound_edge(f, kw[-1][1], +1))
                        if s["out"] - lim > 0.03 and not is_hot(f, lim):
                            fixes.append(f"LONG PAUSE trailing air {s['out'] - lim:.2f}s trimmed at {s['out']:.2f}s")
                            s["out"] = round(lim, 4)
                    else:
                        lim = min(kw[0][0] - pads(f, kw[0])[0], sound_edge(f, kw[0][0], -1))
                        if lim - s["in"] > 0.03 and not is_hot(f, lim):
                            fixes.append(f"LONG PAUSE leading air {lim - s['in']:.2f}s trimmed at {s['in']:.2f}s")
                            s["in"] = round(lim, 4)
    return fixes, left


log, left = [], []
for rnd in range(1, ROUNDS + 1):
    fixes, left = check_and_fix()
    log.append(f"round {rnd}: {len(fixes)} fixes, {len(left)} left")
    log += ["  " + x for x in fixes]
    if not fixes:
        break
merge(cut["segments"])
save(os.path.join(W, "cut.json"), cut)
clips = timeline(cut)
total = sum(c["frames"] for c in clips) / fps
with open(os.path.join(W, "autofix_report.txt"), "w", encoding="utf-8") as fh:
    fh.write(f"autofix: {len(clips)} clips, {total:.2f}s | {len(left)} items left\n\n" + "\n".join(log) + "\n\nLEFT (safe side kept):\n"
             + "\n".join("  " + x for x in sorted(set(left))) + "\n")
print(log[-1] if log else "nothing to check")
print(f"cut {total:.2f}s, {len(clips)} clips, {len(set(left))} items left -> _axis/autofix_report.txt")
sys.exit(1 if left else 0)
