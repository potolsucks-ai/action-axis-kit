"""Turn the approved cut into a Premiere build plan. usage: python aa_plan.py <project>

Reads _axis/project.json (seq size/fps/nested, roles), _axis/cut.json (hook + segments), _axis/sync.json.
Writes _axis/plan.jsx (var AA_PLAN = {...}) for aa_build.jsx. All times are Premiere ticks (254016000000 per second).
Track layout:  V1 = cam1 (every cut) | V2 = cam2 SWITCHED in on cuts (enabled, whole sentences) |
               V3 = cam2 full copy, every cut, DISABLED (un-switched backup the editor can pull from) |
               audio: cam1 first, then the voice file (external mic / enhanced: the live audio, camera tracks muted), then cam2 (disabled).
"""
import csv
import json
import os
import re
import sys

from aa_common import load, roles, timeline, work

TPS = 254016000000
project = os.path.abspath(sys.argv[1])
P = roles(project)
seq = P["seq"]
for k in ("width", "height", "fps"):
    if not seq.get(k):
        sys.exit(f"project.json seq.{k} is empty - answer the intake (4K / 1080p) first")
if seq.get("nested") is None:
    sys.exit("project.json seq.nested is empty - ask the editor whether the footage will be swapped later")
cut = load(os.path.join(work(project), "cut.json"))
sync = load(os.path.join(work(project), "sync.json"), {}) or {}
fps = float(cut["fps"])
if abs(fps - float(seq["fps"])) > 0.001:
    sys.exit(f"cut.json fps {fps} != project.json seq.fps {seq['fps']} - re-run aa_cut.py")

base = round(fps * 1.001)
ntsc = abs(fps - base * 1000 / 1001) < 0.005 and abs(fps - round(fps)) > 0.005
tpf = TPS * 1001 // (base * 1000) if ntsc else round(TPS / fps)
info = {r["path"]: r for r in P["files"]}

media, idx = [], {}


def m(path, role):
    if path not in idx:
        r = info.get(path, {})
        idx[path] = len(media)
        w, h = r.get("width", 0), r.get("height", 0)
        if abs(int(r.get("rotation") or 0)) == 90:  # phone footage: Premiere shows the rotated frame, so scale from that
            w, h = h, w
        media.append({"path": path.replace("\\", "/"), "role": role, "w": w, "h": h, "video": r.get("kind") == "video",
                      "fps": r.get("fps") or fps, "a": max(1, r.get("audio_streams", 1)) if r.get("audio_streams", 1) else 0})
    return idx[path]


for p in P["roles"]["cam1"]:
    m(p, "cam1")
for p in P["roles"]["voice"]:
    m(p, "voice")
for p in P["roles"]["cam2"]:
    m(p, "cam2")

a_cam1 = max(media[idx[p]]["a"] for p in P["roles"]["cam1"])
a_voice = max([media[idx[p]]["a"] for p in P["roles"]["voice"]] or [0])
a_cam2 = max([media[idx[p]]["a"] for p in P["roles"]["cam2"]] or [0])
tracks = {"cam1": [0, 0], "voice": [-1, a_cam1], "cam2": [2, a_cam1 + a_voice]}  # [video track, first audio track]
scratch_a = a_cam1 + a_voice + a_cam2  # V2 switch clips drop their linked audio here; AA.finish() MUTES it (all audio is kept)
# a voice file that also has video (OBS / screen recording): its picture lands on a scratch track, never on V1; AA.finish() disables it (kept)
scratch_v = 3 if P["roles"]["cam2"] else 1
voice_video = any(media[idx[p]]["video"] for p in P["roles"]["voice"])


def ticks(t, src_fps):
    return str(int(round((t + 0.5 / src_fps) * TPS)))  # half a source frame: Premiere floors to the frame we mean


def mapped(role, master, t0, t1):
    """file of this role that covers master [t0, t1], and its in-time."""
    for p in P["roles"][role]:
        s = sync.get(p)
        if not s or not s.get("ok") or s["master"] != master:
            continue
        a, b = s["a"], s["b"]
        f0, f1 = a + b * t0, a + b * t1
        if f0 >= 0 and f1 <= info.get(p, {}).get("duration", 0):
            return p, f0
    return None, None


clips = timeline(cut)


def pick_switches():
    """Which timeline clips show cam 2 on V2. Switch only ON A CUT at a sentence start, whole sentences, 2-9 s per run,
    after >= 7 s on cam 1, ~30 % cam 2 overall; direct-to-camera lines (CTA, link, subscribe...) and the first sentence
    stay on cam 1. project.json "angles": {"share", "front_only": [regex], "side_cues": [regex]} adds per-project rules."""
    A = P.get("angles") or {}
    share, front_min, side_min, side_max = A.get("share", 0.3), A.get("front_min", 7.0), 2.0, 9.0
    front_only = [re.compile(p, re.I) for p in A.get("front_only", []) + [
        r"link (is )?(in|below)", r"description", r"subscribe", r"comment below", r"book a call", r"download", r"click",
        r"free (guide|training|call)", r"sign up", r"dm me", r"look at (the|this) camera"]]
    side_cues = [re.compile(p, re.I) for p in A.get("side_cues", [])]
    sents, cur = [], []
    for i, c in enumerate(clips):
        cur.append(i)
        if re.search(r"[.?!]\s*$", c["text"].strip()) or i == len(clips) - 1:
            sents.append(cur)
            cur = []

    def dur(ix):
        return sum(clips[i]["frames"] for i in ix) / fps

    def txt(ix):
        return " ".join(clips[i]["text"] for i in ix)

    side, front_run, side_t, total, k = set(), 0.0, 0.0, 0.0, 0
    while k < len(sents):
        ix = sents[k]
        t, d = txt(ix), dur(ix)
        total += d
        fo = any(p.search(t) for p in front_only)
        cue = any(p.search(t) for p in side_cues)
        if k > 0 and not fo and (cue or (front_run >= front_min and side_t < share * total)):
            run = list(ix)
            if dur(run) < side_min + 1.5 and k + 1 < len(sents) and not any(p.search(txt(sents[k + 1])) for p in front_only) \
                    and dur(run + sents[k + 1]) <= side_max:
                run += sents[k + 1]
                k += 1
                total += dur(sents[k])
            if side_min <= dur(run) <= side_max + (3 if cue else 0):
                side.update(run)
                side_t += dur(run)
                front_run = 0.0
                k += 1
                continue
        front_run += d
        k += 1
    return side


switch = pick_switches() if P["roles"]["cam2"] else set()
items, missing = [], {"cam2": 0, "voice": 0}
csv_rows = []
for n, c in enumerate(clips):
    at, dur = str(c["start_f"] * tpf), str(c["frames"] * tpf)
    seq0, seq1 = c["start_f"] / fps, (c["start_f"] + c["frames"]) / fps
    v3 = [seq0, seq1, c["in"], c["out"]]
    mi = idx[c["file"]]
    items.append({"m": mi, "role": "cam1", "in": ticks(c["in"], media[mi]["fps"]), "dur": dur, "at": at,
                  "v": tracks["cam1"][0], "a": tracks["cam1"][1]})
    for role in ("voice", "cam2"):
        if not P["roles"][role]:
            continue
        p, t = mapped(role, c["file"], c["in"], c["out"])
        if p is None:
            missing[role] += 1
            continue
        mj = idx[p]
        items.append({"m": mj, "role": role, "in": ticks(t, media[mj]["fps"]), "dur": dur, "at": at,
                      "v": scratch_v if role == "voice" and media[mj]["video"] else tracks[role][0], "a": tracks[role][1]})
        if role == "cam2":
            v3 = [seq0, seq1, t, t + c["frames"] / fps]
            if n in switch:  # the switched angle on V2 (enabled); its linked audio lands on a scratch track, kept MUTED
                items.append({"m": mj, "role": "cam2sw", "in": ticks(t, media[mj]["fps"]), "dur": dur, "at": at,
                              "v": 1, "a": scratch_a})
    csv_rows.append([seq0, seq1] + v3)

plan = {"seq": {"name": seq.get("name") or os.path.basename(os.path.abspath(project)), "inner": "A-ROLL", "nested": bool(seq["nested"]), "w": int(seq["width"]),
                "h": int(seq["height"]), "fps": fps, "tpf": str(tpf)},
        "bin": "_AXIS footage", "media": media, "items": items,
        "tracks": {"video": scratch_v + (1 if voice_video else 0), "scratch_video": [scratch_v] if voice_video else [],
                   "audio": a_cam1 + a_voice + 2 * a_cam2,
                   "cam1_audio": list(range(a_cam1)), "voice_audio": list(range(a_cam1, a_cam1 + a_voice)),
                   "cam2_audio": list(range(a_cam1 + a_voice, scratch_a)),
                   "scratch_audio": list(range(scratch_a, scratch_a + a_cam2))},
        "count": {r: sum(1 for i in items if i["role"] == r) for r in ("cam1", "cam2", "cam2sw", "voice")}}
with open(os.path.join(work(project), "plan.jsx"), "w", encoding="utf-8") as f:
    f.write("var AA_PLAN = " + json.dumps(plan) + ";\n")
# per clip: V1 start,end | V3 start,end | V3 source in,out  (read by aa_cues.py; no Premiere dump needed)
with open(os.path.join(work(project), "v1v3_clips.csv"), "w", newline="", encoding="utf-8") as f:
    csv.writer(f).writerows([[round(x, 4) for x in r] for r in csv_rows])
if switch:
    side = sum(clips[i]["frames"] for i in switch) / fps
    print(f"angles: cam 2 on V2 for {len(switch)} clips, {side:.0f} s ({100 * side / max(1e-9, sum(c['frames'] for c in clips) / fps):.0f} %)")
end = sum(c["frames"] for c in clips) / fps
print(f"plan: {plan['count']} clips, {end / 60:.2f} min, seq {seq['width']}x{seq['height']} @ {fps}"
      f"{' NESTED (A-ROLL inside ' + plan['seq']['name'] + ')' if seq['nested'] else ''}")
for role, n in missing.items():
    if n:
        print(f"WARNING {n} {role} pieces not covered by any synced {role} file (sync score / file length) - they stay cam1 only")
print("wrote _axis/plan.jsx")
