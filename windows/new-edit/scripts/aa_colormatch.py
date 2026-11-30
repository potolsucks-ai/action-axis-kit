"""REPORT-ONLY camera colour match for multi-cam shoots: how cam2 differs from cam1 and Lumetri starting points.

usage: python aa_colormatch.py <project> [cam1 file] [cam2 file] [--out <dir>] [--frames N]

  cam1/cam2   optional; else _axis/project.json roles cam1/cam2 (first file each), else the two largest video files
  --out <dir> write under <dir> instead of <project>/_axis (read-only run on a real project)
  --frames N  frames sampled per camera, spread over the file (default 8)

Per camera (CPU, small frames): mean luma, contrast (luma std + 5-95 percentile spread), white balance (mean R/G/B
on mid-tones, very dark / bright / strongly coloured pixels ignored), saturation.
Prints cam2-vs-cam1 differences and SUGGESTED Lumetri Basic Correction values for cam2 (Exposure, Contrast,
Temperature, Tint, Saturation). They are APPROXIMATE starting points: the two cameras frame different things,
so judge the final match by eye on skin tones.
Writes side-by-side JPGs (cam1 | cam2, same relative positions - not synced moments) to <out>/qc/colormatch/,
<out>/reports/colormatch.md and <out>/colormatch.json. Never applies anything to footage or Premiere.
Exit code 0 = cameras already close, 1 = a correction is suggested.
"""
import os
import subprocess
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

import numpy as np

from aa_common import SKIP_DIRS, VIDEO_EXT, ffprobe, load, need, save, tc, work

W = 320  # analysis width


def parse_args(argv):
    if len(argv) < 2 or argv[1].startswith("-"):
        sys.exit(__doc__)
    a = {"project": os.path.abspath(argv[1]), "files": [], "out": None, "frames": 8}
    i = 2
    while i < len(argv):
        if argv[i] == "--out" and i + 1 < len(argv):
            a["out"] = os.path.abspath(argv[i + 1]); i += 2
        elif argv[i] == "--frames" and i + 1 < len(argv):
            a["frames"] = max(2, int(argv[i + 1])); i += 2
        elif argv[i].startswith("--"):
            sys.exit(f"unknown argument {argv[i]}\n{__doc__}")
        else:
            a["files"].append(os.path.abspath(argv[i])); i += 1
    return a


def pick_cams(project, given):
    if len(given) >= 2:
        return given[0], given[1], "given on the command line"
    pj = load(os.path.join(project, "_axis", "project.json"), {}) or {}  # read only: no work() here (may be --out run)
    roles = pj.get("roles") or {}
    if roles.get("cam1") and roles.get("cam2"):
        return roles["cam1"][0], roles["cam2"][0], "_axis/project.json roles"
    vids = []
    for root, dirs, names in os.walk(project):
        dirs[:] = [d for d in dirs if d.lower() not in SKIP_DIRS and d.lower() != "proxies" and not d.startswith(".")]
        for n in names:
            if os.path.splitext(n)[1].lower() in VIDEO_EXT:
                p = os.path.join(root, n)
                vids.append((os.path.getsize(p), p))
    vids.sort(reverse=True)
    if len(vids) < 2:
        sys.exit("need two video files (give cam1 and cam2 on the command line)")
    return vids[0][1], vids[1][1], "two largest video files"


def duration(path):
    info = ffprobe(path)
    d = float((info.get("format") or {}).get("duration") or 0)
    if d <= 0:
        sys.exit(f"cannot read duration of {path} - run aa_preflight.py")
    return d


def grab(path, t):
    """One frame at t seconds as float RGB 0..1 (W wide), via a PPM pipe - no PIL needed."""
    cmd = [need("ffmpeg"), "-v", "error", "-ss", f"{t:.3f}", "-i", path, "-frames:v", "1",
           "-vf", f"scale={W}:-2:flags=area,format=rgb24", "-f", "image2pipe", "-vcodec", "ppm", "-"]
    raw = subprocess.run(cmd, capture_output=True, timeout=120).stdout
    if not raw.startswith(b"P6"):
        return None
    # header: P6 <ws> width <ws> height <ws> maxval <single ws> data
    parts, pos = [], 2
    while len(parts) < 3:
        while raw[pos:pos + 1].isspace():
            pos += 1
        end = pos
        while not raw[end:end + 1].isspace():
            end += 1
        parts.append(int(raw[pos:end]))
        pos = end
    pos += 1
    w, h = parts[0], parts[1]
    a = np.frombuffer(raw[pos:pos + w * h * 3], dtype=np.uint8)
    if a.size != w * h * 3:
        return None
    return a.reshape(h, w, 3).astype(np.float32) / 255.0


def stats(frames):
    px = np.concatenate([f.reshape(-1, 3) for f in frames])
    y = px @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    mx, mn = px.max(1), px.min(1)
    sat = (mx - mn) / np.maximum(mx, 1e-4)
    mid = (y > 0.15) & (y < 0.85) & (sat < 0.6)  # mid-tones, not strongly coloured objects
    if mid.sum() < 500:
        mid = (y > 0.05) & (y < 0.95)
    r, g, b = (float(px[mid, i].mean()) for i in range(3))
    p5, p50, p95 = (float(x) for x in np.percentile(y, [5, 50, 95]))
    return {"mean_luma": float(y.mean()), "median_luma": p50, "luma_std": float(y.std()), "p5": p5, "p95": p95,
            "spread": p95 - p5, "mid_rgb": [r, g, b], "warmth": float(np.log2(r / max(b, 1e-4))),  # + = warmer
            "tint": float(np.log2(((r + b) / 2) / max(g, 1e-4))),  # + = magenta, - = green
            "saturation": float(sat[y > 0.05].mean()), "mid_pixels_pct": round(100 * float(mid.mean()), 1)}


def suggest(s1, s2):
    lin = lambda v: max(v, 1e-3) ** 2.2  # display gamma -> linear light, so Exposure is in stops
    exposure = float(np.clip(np.log2(lin(s1["median_luma"]) / lin(s2["median_luma"])), -3, 3))
    contrast = float(np.clip((s1["spread"] / max(s2["spread"], 1e-3) - 1) * 100, -100, 100))
    temperature = float(np.clip((s1["warmth"] - s2["warmth"]) * 100, -100, 100))  # Lumetri: + = warmer
    tint = float(np.clip((s1["tint"] - s2["tint"]) * 100, -100, 100))  # Lumetri: + = magenta
    saturation = float(np.clip(100 * s1["saturation"] / max(s2["saturation"], 1e-3), 0, 200))
    return {"Exposure": round(exposure, 1), "Contrast": int(round(contrast / 5) * 5),
            "Temperature": int(round(temperature)), "Tint": int(round(tint)), "Saturation": int(round(saturation / 5) * 5)}


def side_by_side(c1, t1, c2, t2, dst):
    fc = "[0:v]scale=-2:360,setsar=1[a];[1:v]scale=-2:360,setsar=1[b];[a][b]hstack=inputs=2"
    cmd = [need("ffmpeg"), "-v", "error", "-y", "-ss", f"{t1:.3f}", "-i", c1, "-ss", f"{t2:.3f}", "-i", c2,
           "-filter_complex", fc, "-frames:v", "1", "-q:v", "3", dst]
    return subprocess.run(cmd, capture_output=True, timeout=180).returncode == 0


def main():
    args = parse_args(sys.argv)
    project = args["project"]
    out_dir = args["out"] or work(project)
    qc_dir, rep_dir = os.path.join(out_dir, "qc", "colormatch"), os.path.join(out_dir, "reports")
    os.makedirs(qc_dir, exist_ok=True); os.makedirs(rep_dir, exist_ok=True)
    cam1, cam2, how = pick_cams(project, args["files"])
    for p in (cam1, cam2):
        if not os.path.isfile(p):
            sys.exit(f"not found: {p}")
    n = args["frames"]
    d1, d2 = duration(cam1), duration(cam2)
    t1 = [d1 * (i + 0.5) / n for i in range(n)]
    t2 = [d2 * (i + 0.5) / n for i in range(n)]
    f1 = [f for f in (grab(cam1, t) for t in t1) if f is not None]
    f2 = [f for f in (grab(cam2, t) for t in t2) if f is not None]
    if len(f1) < 2 or len(f2) < 2:
        sys.exit("could not read enough frames - run aa_preflight.py on these files")
    s1, s2 = stats(f1), stats(f2)
    sug = suggest(s1, s2)

    for old in os.listdir(qc_dir):
        if old.startswith("cm_") and old.endswith(".jpg"):
            os.remove(os.path.join(qc_dir, old))
    jpgs = []
    for i, (a, b) in enumerate(zip(t1, t2)):
        dst = os.path.join(qc_dir, f"cm_{i + 1:02d}.jpg")
        if side_by_side(cam1, a, cam2, b, dst):
            jpgs.append(dst)

    d_luma = 100 * (s2["mean_luma"] - s1["mean_luma"])
    d_spread = 100 * (s2["spread"] - s1["spread"])
    d_warm = s2["warmth"] - s1["warmth"]
    d_tint = s2["tint"] - s1["tint"]
    sat_ratio = s2["saturation"] / max(s1["saturation"], 1e-3)
    notes = []
    if abs(sug["Exposure"]) >= 0.2:
        notes.append(f"cam2 is {'DARKER' if sug['Exposure'] > 0 else 'BRIGHTER'} ({d_luma:+.1f} luma points)")
    if abs(sug["Contrast"]) >= 10:
        notes.append(f"cam2 has {'LESS' if sug['Contrast'] > 0 else 'MORE'} contrast (spread {d_spread:+.1f} points)")
    if abs(sug["Temperature"]) >= 8:
        notes.append(f"cam2 is {'WARMER' if d_warm > 0 else 'COOLER'} (R/B {2 ** d_warm:.2f}x cam1)")
    if abs(sug["Tint"]) >= 8:
        notes.append(f"cam2 is more {'MAGENTA' if d_tint > 0 else 'GREEN'}")
    if abs(sug["Saturation"] - 100) >= 10:
        notes.append(f"cam2 is {'LESS' if sat_ratio < 1 else 'MORE'} saturated ({sat_ratio:.2f}x)")
    close = not notes

    def fmt(s):
        r, g, b = s["mid_rgb"]
        return (f"luma {100 * s['mean_luma']:.1f} (median {100 * s['median_luma']:.1f}), std {100 * s['luma_std']:.1f}, "
                f"5-95% {100 * s['p5']:.0f}-{100 * s['p95']:.0f}, mid RGB {255 * r:.0f}/{255 * g:.0f}/{255 * b:.0f}, "
                f"sat {s['saturation']:.3f}")

    lum = (f"Exposure {sug['Exposure']:+.1f}, Contrast {sug['Contrast']:+d}, Temperature {sug['Temperature']:+d}, "
           f"Tint {sug['Tint']:+d}, Saturation {sug['Saturation']}")
    save(os.path.join(out_dir, "colormatch.json"), {"cam1": cam1, "cam2": cam2, "picked_by": how, "frames": len(f1),
                                                    "cam1_stats": s1, "cam2_stats": s2, "lumetri_cam2_suggested": sug,
                                                    "differences": notes, "close": close, "jpgs": jpgs})
    md = ["# Camera colour match (report only)", "",
          f"cam1: `{cam1}`  ", f"cam2: `{cam2}`  ", f"picked by: {how}; {len(f1)}/{len(f2)} frames at the same relative "
          "positions (not synced moments)", "",
          "## Measured", "", f"- cam1: {fmt(s1)}", f"- cam2: {fmt(s2)}", "",
          "## cam2 vs cam1", ""] + ([f"- {x}" for x in notes] or ["- cameras already close - no correction needed"]) + [
          "", "## Suggested Lumetri > Basic Correction on cam2 (starting points, APPROXIMATE)", "",
          "| Exposure | Contrast | Temperature | Tint | Saturation |", "|---|---|---|---|---|",
          f"| {sug['Exposure']:+.1f} | {sug['Contrast']:+d} | {sug['Temperature']:+d} | {sug['Tint']:+d} | {sug['Saturation']} |", "",
          "Apply on an adjustment / the cam2 clips, then fine-tune by eye on skin tones with the side-by-sides. "
          "Different framing (wide vs close) moves these numbers, so treat them as direction + rough size only. "
          "Nothing was applied to footage or Premiere.", "", "## Side-by-sides (cam1 | cam2)", ""] + [
          f"- `{p}`" for p in jpgs]
    with open(os.path.join(rep_dir, "colormatch.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(md) + "\n")

    print(f"colormatch ({how})")
    print(f"  cam1 {os.path.basename(cam1)} [{tc(d1)}]: {fmt(s1)}")
    print(f"  cam2 {os.path.basename(cam2)} [{tc(d2)}]: {fmt(s2)}")
    print("  " + ("; ".join(notes) if notes else "cameras already close"))
    print(f"  suggested Lumetri on cam2 (approx starting point): {lum}")
    print(f"wrote {len(jpgs)} side-by-sides to {qc_dir}")
    print(f"wrote {os.path.join(rep_dir, 'colormatch.md')}")
    sys.exit(0 if close else 1)


if __name__ == "__main__":
    main()
