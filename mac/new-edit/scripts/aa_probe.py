"""Scan a project folder and propose camera / audio roles. usage: python aa_probe.py <project>

Writes _axis/project.json (Claude reviews it and fills the intake answers) and prints a summary:
fps, resolution, rotation (vertical clips are excluded), timecode (drop-frame flagged), and how many camera angles it found.
Angles are only a PROPOSAL here - aa_sync.py confirms them by audio.
"""
import os
import re
import sys
from fractions import Fraction

from aa_common import AUDIO_EXT, SKIP_DIRS, VIDEO_EXT, ffprobe, load, save, work

def seq_name(project):
    """Premiere sequence name = the project / video folder name, tidied (no _V numbers, no illegal characters)."""
    n = os.path.basename(os.path.abspath(project).rstrip("/\\"))
    n = re.sub(r"[_ ]?[Vv]\d+$", "", n)
    n = re.sub(r"[\/:*?\"<>|]+", " ", n).strip()
    return n or "Edit"


project = os.path.abspath(sys.argv[1])
files = []
for root, dirs, names in os.walk(project):
    dirs[:] = [d for d in dirs if d.lower() not in SKIP_DIRS and not d.startswith(".")]
    for n in names:
        ext = os.path.splitext(n)[1].lower()
        if ext in VIDEO_EXT or ext in AUDIO_EXT:
            files.append(os.path.join(root, n))

rows = []
for path in sorted(files):
    info = ffprobe(path)
    fmt = info.get("format", {})
    v = next((s for s in info.get("streams", []) if s.get("codec_type") == "video" and s.get("disposition", {}).get("attached_pic") != 1), None)
    a = next((s for s in info.get("streams", []) if s.get("codec_type") == "audio"), None)
    dur = float(fmt.get("duration") or 0)
    row = {"path": path, "name": os.path.basename(path), "duration": round(dur, 3), "kind": "video" if v else "audio",
           "audio_ch": int(a.get("channels", 0)) if a else 0,
           "audio_streams": sum(1 for s in info.get("streams", []) if s.get("codec_type") == "audio")}
    if v:
        rot = 0
        for sd in v.get("side_data_list", []) or []:
            if "rotation" in sd:
                rot = int(float(sd["rotation"]))
        rot = rot or int(float((v.get("tags") or {}).get("rotate", 0)))
        rate = v.get("avg_frame_rate") or "0/0"
        fr = Fraction(rate if rate != "0/0" else (v.get("r_frame_rate") or "0/1"))
        w, h = int(v.get("width", 0)), int(v.get("height", 0))
        tcode = (v.get("tags") or {}).get("timecode") or (fmt.get("tags") or {}).get("timecode") or next(
            ((s.get("tags") or {}).get("timecode") for s in info.get("streams", []) if (s.get("tags") or {}).get("timecode")), None)
        row.update({"width": w, "height": h, "fps": round(float(fr), 4) if fr else 0, "rotation": rot,
                    "vertical": abs(rot) == 90 or h > w, "timecode": tcode, "dropframe": bool(tcode and ";" in tcode),
                    "codec": v.get("codec_name")})
    rows.append(row)

videos = [r for r in rows if r["kind"] == "video" and not r["vertical"] and r["duration"] > 0]
if not videos:  # an all-vertical shoot (phone, 9:16 reel): the vertical clips ARE the A-roll
    videos = [r for r in rows if r["kind"] == "video" and r["duration"] > 0]
audios = [r for r in rows if r["kind"] == "audio" and r["duration"] > 0]
longest = max([r["duration"] for r in videos] or [0])
cams = [r for r in videos if r["duration"] >= 0.3 * longest]

# group camera candidates: one camera per sub-folder when there are several folders, else one camera per file
by_dir = {}
for r in cams:
    by_dir.setdefault(os.path.dirname(r["path"]), []).append(r)
groups = list(by_dir.values()) if len(by_dir) > 1 else [[r] for r in cams]
groups.sort(key=lambda g: (-max(x["height"] for x in g), -sum(x["duration"] for x in g)))  # cam1 = biggest, longest
voice = sorted([r for r in audios if r["duration"] >= 0.3 * longest], key=lambda r: ("enhanc" not in r["name"].lower(), -r["duration"]))

old = load(os.path.join(work(project), "project.json"), {}) or {}
cam1 = groups[0] if groups else []
out = {
    "project": project,
    "files": rows,
    "roles": old.get("roles") or {
        "cam1": [r["path"] for r in sorted(cam1, key=lambda r: r["name"])],
        "cam2": [r["path"] for r in sorted(groups[1], key=lambda r: r["name"])] if len(groups) > 1 else [],
        "voice": [voice[0]["path"]] if voice else [],  # external mic / enhanced voice: becomes the live audio, camera audio muted
    },
    "extra_angles": [[r["path"] for r in g] for g in groups[2:]],
    # the sequence is named after the video / project (editor rule 2026-11-30), never "Main"
    "seq": old.get("seq") or {"name": seq_name(project), "width": None, "height": None, "fps": cam1[0]["fps"] if cam1 else None, "nested": None},
    "language": old.get("language") or "en",
    "reference": old.get("reference"),
    "client_kit": old.get("client_kit"),
}
save(os.path.join(work(project), "project.json"), out)

print(f"project: {project}")
for r in rows:
    if r["kind"] == "video":
        flag = " VERTICAL-excluded" if r["vertical"] else ""
        flag += " DROP-FRAME-TC" if r.get("dropframe") else ""
        print(f"  V {r['name']}: {r['width']}x{r['height']} {r['fps']} fps {r['duration'] / 60:.1f} min tc={r.get('timecode')}{flag}")
    else:
        print(f"  A {r['name']}: {r['duration'] / 60:.1f} min {r['audio_ch']} ch")
print(f"angles found: {len(groups)}  ->  {'2-CAM' if len(groups) >= 2 else '1-CAM'} (confirm with aa_sync.py)")
for k, v in out["roles"].items():
    print(f"  {k}: {[os.path.basename(p) for p in v]}")
if out["extra_angles"]:
    print(f"  extra angles not used: {out['extra_angles']}")
if cam1 and cam1[0]["fps"] >= 47:
    print(f"  NOTE camera is {cam1[0]['fps']} fps - check the client kit for the sequence fps (e.g. Mark = 25)")
print("wrote _axis/project.json")
