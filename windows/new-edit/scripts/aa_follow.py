"""Graphics, SFX and other tracks follow an A-roll change (insert, removal, trim). usage:
  python aa_follow.py <project> <before.tsv> <after.tsv>
before/after = AA.snapshot files taken before and after the A-roll changed.

Every clip that is not the A-roll itself gets a new time by SOURCE: the footage playing under its start in <before> is found again
in <after>, so inserted clips and removed pieces shift only what comes after them.
Clips the editor already moved are left alone; so are clips they removed.
Writes _axis/follow.jsx (var AA_FOLLOW, run with AA.follow) and _axis/follow_review.txt (every move, and anything to look at).
Nothing moves until AA.follow runs. Then: AA.snapshot, aa_diff.py --accept, aa_diff.py --words.
"""
import json
import os
import sys

from aa_common import tc, work

TPS = 254016000000
project, before, after = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), os.path.abspath(sys.argv[3])


def read(path):
    seq, tpf, rows = "", 10160640000, []
    for line in open(path, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if p[0] == "#seq":
            seq, tpf = p[1], int(p[2])
        elif len(p) >= 9:
            rows.append({"kind": p[0], "track": int(p[1]), "start": int(p[2]), "end": int(p[3]), "in": int(p[4]), "out": int(p[5]),
                         "name": p[7], "media": p[8].lower()})
    return seq, tpf, rows


seq, tpf, old = read(before)
_, _, new = read(after)
fps = TPS / tpf
v_old = sorted([r for r in old if r["kind"] == "V" and r["track"] == 1], key=lambda r: r["start"])
v_new = sorted([r for r in new if r["kind"] == "V" and r["track"] == 1], key=lambda r: r["start"])
base_media = {r["media"] for r in v_old if r["media"]}


def is_base(r):
    return (r["kind"] == "V" and r["track"] == 1) or (r["kind"] == "A" and r["media"] in base_media)


def keyed(rows):
    seen, out = {}, {}
    for r in sorted([x for x in rows if not is_base(x)], key=lambda x: x["start"]):
        k = (r["kind"], r["track"], r["name"], round(r["in"] / tpf))
        n = seen.get(k, 0)
        seen[k] = n + 1
        out[k + (n,)] = r
    return out


def remap(t):
    """new sequence time of old sequence time t; note says when the footage under it was cut away."""
    a = next((r for r in v_old if r["start"] <= t < r["end"]), None) or next((r for r in v_old if r["start"] > t), None)
    if a is None:  # after the last A-roll clip: keep the distance to the end of the A-roll
        return t + ((v_new[-1]["end"] if v_new else 0) - (v_old[-1]["end"] if v_old else 0)), ""
    src = a["in"] + max(0, t - a["start"])
    same = [r for r in v_new if r["media"] == a["media"]]
    hit = next((r for r in same if r["in"] <= src < r["out"]), None)
    if hit:
        return hit["start"] + src - hit["in"], ""
    if not same:
        return t, "A-roll source no longer on V1"
    near = min(same, key=lambda r: min(abs(r["in"] - src), abs(r["out"] - src)))
    return (near["start"] if src < near["in"] else near["end"] - tpf), "the words under it were cut - check it"


o, n = keyed(old), keyed(new)
moves, kept, gone, notes = [], 0, 0, []
for k, r in o.items():
    now = n.get(k)
    if now is None:
        gone += 1
        continue
    if abs(now["start"] - r["start"]) >= tpf / 2:
        kept += 1
        continue
    t, note = remap(r["start"])
    delta = int(round((t - r["start"]) / tpf)) * tpf
    if delta:
        moves.append({"kind": r["kind"], "track": r["track"], "name": r["name"], "start": str(r["start"]), "delta": str(delta), "dur": r["end"] - r["start"]})
    if note:
        notes.append(f"{r['kind']}{r['track']} {r['name']} @ {tc(r['start'] / TPS, fps)}: {note}")

# would two moved clips land on top of each other?
final = {}
for m in moves:
    final.setdefault((m["kind"], m["track"]), []).append((int(m["start"]) + int(m["delta"]), m["dur"], m["name"]))
for k, r in n.items():
    if not any(m["kind"] == k[0] and m["track"] == k[1] and m["name"] == k[2] and int(m["start"]) == r["start"] for m in moves):
        final.setdefault((k[0], k[1]), []).append((r["start"], r["end"] - r["start"], r["name"]))
for (kind, track), items in final.items():
    items.sort()
    for a, b in zip(items, items[1:]):
        if a[0] + a[1] > b[0] + tpf / 2:
            notes.append(f"{kind}{track}: {a[2]} would overlap {b[2]} at {tc(b[0] / TPS, fps)} - trim one")

# order so no clip lands on one that has not moved yet: earlier-moving clips front to back, later-moving clips back to front
moves.sort(key=lambda m: (int(m["delta"]) > 0, int(m["start"]) if int(m["delta"]) < 0 else -int(m["start"])))
for m in moves:
    m.pop("dur")
with open(os.path.join(work(project), "follow.jsx"), "w", encoding="utf-8") as f:
    f.write("var AA_FOLLOW = " + json.dumps({"seq": seq, "tpf": str(tpf), "moves": moves}) + ";\n")
with open(os.path.join(work(project), "follow_review.txt"), "w", encoding="utf-8") as f:
    f.write(f"{len(moves)} clips to move, {kept} already moved by the editor (left alone), {gone} removed by the editor, {len(notes)} to look at\n\n")
    f.write("\n".join(notes) + "\n\n")
    for m in moves:
        f.write(f"{m['kind']}{m['track']} {m['name']}: {tc(int(m['start']) / TPS, fps)} {int(m['delta']) / TPS:+.3f} s\n")
print(f"{len(moves)} clips to move, {kept} left as the editor moved them, {gone} removed by the editor, {len(notes)} to look at -> _axis/follow_review.txt")
