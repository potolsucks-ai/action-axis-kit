"""What did the EDITOR change on the timeline since our last pass? usage:
  python aa_diff.py <project> <new_snapshot.tsv>            compare with _axis/snapshots/ours_last.tsv, write _axis/editor_changes.txt
  python aa_diff.py <project> <new_snapshot.tsv> --accept   after OUR pass: this snapshot becomes ours_last.tsv
  python aa_diff.py <project> <new_snapshot.tsv> --words    re-map the transcript through the editor's actual V1 clips
                                                            -> _axis/cut_words.json/.txt on the CURRENT timeline clock
Snapshots come from AA.snapshot(path, seq) in aa_build.jsx. Rule: the editor's timeline is the truth. Never move, re-trim,
re-place or delete what they changed; place new graphics from where words are NOW (--words), matched by source, not old times.
"""
import os
import re
import shutil
import sys

from aa_common import between_aligned, load, norm, roles, save, tc, transcript_words, work

TPS = 254016000000
project, new = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
snapdir = work(project, "snapshots")
base = os.path.join(snapdir, "ours_last.tsv")


def read(path):
    fps, rows = 25.0, []
    for line in open(path, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if p[0] == "#seq":
            fps = TPS / float(p[2])
            continue
        if len(p) >= 9:
            rows.append({"kind": p[0], "track": int(p[1]), "start": int(p[2]) / TPS, "end": int(p[3]) / TPS, "in": int(p[4]) / TPS,
                         "out": int(p[5]) / TPS, "off": p[6] == "1", "name": p[7], "media": p[8]})
    return fps, rows


if "--accept" in sys.argv:
    shutil.copyfile(new, base)
    print("accepted as ours_last.tsv")
    sys.exit(0)

fps, now = read(new)

if "--words" in sys.argv:
    P = roles(project)
    cams = {os.path.normcase(os.path.abspath(p)) for p in P["roles"]["cam1"]}
    v1 = sorted([r for r in now if r["kind"] == "V" and r["track"] == 1 and os.path.normcase(os.path.abspath(r["media"])) in cams],
                key=lambda r: r["start"])
    words, src = [], {}
    for r in v1:
        if r["media"] not in src:   # forced-aligned edges: Whisper's own starts are 0.15-0.2 s off, often 0.5 s (2026-12-20)
            src[r["media"]] = between_aligned(transcript_words(project, r["media"])[0])
        for w in src[r["media"]]:
            mid = (w[0] + w[1]) / 2
            if r["in"] <= mid < r["out"]:
                s0 = r["start"] + max(w[0], r["in"]) - r["in"]
                words.append([round(s0, 3), round(r["start"] + min(w[1], r["out"]) - r["in"], 3), w[2], w[3]])
    words.sort(key=lambda w: w[0])
    joins = [round(r["start"], 4) for r in v1[1:]]
    save(os.path.join(work(project), "cut_words.json"), {"fps": fps, "words": words, "joins": joins, "from": os.path.basename(new)})
    with open(os.path.join(work(project), "cut_words.txt"), "w", encoding="utf-8") as f:
        line, t0 = [], 0.0
        for i, w in enumerate(words):
            if not line:
                t0 = w[0]
            line.append(w[2].strip())
            if re.search(r"[.?!]$", w[2].strip()) or len(line) >= 16:
                f.write(f"{tc(t0, fps)}  {' '.join(line)}\n")
                line = []
        if line:
            f.write(f"{tc(t0, fps)}  {' '.join(line)}\n")
    print(f"cut_words re-mapped through the editor's timeline: {len(v1)} V1 clips, {len(words)} words")
    sys.exit(0)

if not os.path.exists(base):
    print("no ours_last.tsv yet - nothing to compare (run with --accept after this pass)")
    sys.exit(0)
_, old = read(base)


def key(r):
    return (r["kind"], r["track"], r["media"].lower(), round(r["in"] * fps))


oldk = {key(r): r for r in old}
newk = {key(r): r for r in now}
lines = []
for k, r in newk.items():
    o = oldk.get(k)
    lab = f"{r['kind']}{r['track']} {r['name'][:40]}"
    if not o:
        lines.append(f"ADDED    {lab} @ {tc(r['start'], fps)} ({r['end'] - r['start']:.2f} s)")
    elif abs(o["start"] - r["start"]) > 0.5 / fps:
        lines.append(f"MOVED    {lab} {tc(o['start'], fps)} -> {tc(r['start'], fps)}")
    elif abs((o["end"] - o["start"]) - (r["end"] - r["start"])) > 0.5 / fps:
        lines.append(f"TRIMMED  {lab} @ {tc(r['start'], fps)} {o['end'] - o['start']:.2f} -> {r['end'] - r['start']:.2f} s")
    elif o["off"] != r["off"]:
        lines.append(f"{'DISABLED' if r['off'] else 'ENABLED '} {lab} @ {tc(r['start'], fps)}")
for k, o in oldk.items():
    if k not in newk:
        lines.append(f"REMOVED  {o['kind']}{o['track']} {o['name'][:40]} (was @ {tc(o['start'], fps)})")
with open(os.path.join(work(project), "editor_changes.txt"), "w", encoding="utf-8") as f:
    f.write(f"{len(lines)} editor changes since our last pass\n" + "\n".join(lines) + "\n")
print(f"{len(lines)} editor changes -> _axis/editor_changes.txt" + (" (keep them all; re-map with --words before placing)" if lines else ""))
