"""Footage pre-flight BEFORE any cutting: the problems the editor should know about in the first minute.

usage: python aa_preflight.py <project> [--out <dir>] [--no-decode] [--jobs N]

  --out <dir>    write preflight.json + reports/preflight.md under <dir> instead of <project>/_axis (read-only run)
  --no-decode    skip the decode check of the last 5 s of every file (faster on huge 4K files)
  --jobs N       files checked in parallel (default 4; CPU only, safe while Premiere is open)

Checks every video / audio file (walked like aa_probe.py: SKIP_DIRS and Proxies folders are skipped):
  - VFR video: r_frame_rate vs avg_frame_rate + frame-time jitter of the first 30 s of packets (phone footage
    drifts out of sync in Premiere) -> exact ffmpeg command that writes a new CFR copy (never overwrites)
  - unreadable / corrupt / truncated: ffprobe errors, no streams, duration 0 or missing, container vs stream
    duration mismatch > 1 s, decode errors in the last 5 s
  - audio (first 120 s): camera file with no audio, very low level, silent, clipped, mono/stereo, sample rate
  - across files: fps mismatch between cameras, resolution mismatch, drop-frame timecode, rotated / vertical clips
Writes <out>/preflight.json and <out>/reports/preflight.md. Never touches the footage.
Exit code 0 = clean (INFO notes only), 1 = HIGH or MED issues found.
"""
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from fractions import Fraction

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

from aa_common import AUDIO_EXT, SKIP_DIRS, VIDEO_EXT, ffprobe, need, save, tc, work

STD_RATES = [(24000, 1001), (24, 1), (25, 1), (30000, 1001), (30, 1), (48, 1), (50, 1), (60000, 1001), (60, 1),
             (100, 1), (120000, 1001), (120, 1)]
TIMEOUT = 600


# ---------------------------------------------------------------- args
def parse_args(argv):
    if len(argv) < 2 or argv[1].startswith("-"):
        sys.exit(__doc__)
    a = {"project": os.path.abspath(argv[1]), "out": None, "decode": True, "jobs": 4}
    i = 2
    while i < len(argv):
        if argv[i] == "--out" and i + 1 < len(argv):
            a["out"] = os.path.abspath(argv[i + 1]); i += 2
        elif argv[i] == "--no-decode":
            a["decode"] = False; i += 1
        elif argv[i] == "--jobs" and i + 1 < len(argv):
            a["jobs"] = max(1, int(argv[i + 1])); i += 2
        else:
            sys.exit(f"unknown argument {argv[i]}\n{__doc__}")
    return a


def run(cmd, timeout=TIMEOUT):
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
        return p.returncode, p.stdout, p.stderr
    except subprocess.TimeoutExpired:
        return -1, "", "TIMEOUT"


def footage(project):
    files = []
    for root, dirs, names in os.walk(project):
        dirs[:] = [d for d in dirs if d.lower() not in SKIP_DIRS and d.lower() != "proxies" and not d.startswith(".")]
        for n in names:
            ext = os.path.splitext(n)[1].lower()
            if ext in VIDEO_EXT or ext in AUDIO_EXT:
                files.append(os.path.join(root, n))
    return sorted(files)


def frac(s):
    try:
        f = Fraction(s or "0/1")
        return f if f > 0 else None
    except (ValueError, ZeroDivisionError):
        return None


def nearest_rate(fps):
    n, d = min(STD_RATES, key=lambda r: abs(r[0] / r[1] - fps))
    return f"{n}/{d}" if d != 1 else str(n), round(n / d, 3)


def q(p):
    return f'"{p}"'


# ---------------------------------------------------------------- per-file checks
def frame_jitter(path, seconds=30):
    """Frame-time deltas of the first `seconds` of video packets (no decoding, fast)."""
    rc, out, err = run([need("ffprobe"), "-v", "error", "-select_streams", "v:0", "-read_intervals", f"%+{seconds}",
                        "-show_entries", "packet=pts_time,dts_time", "-of", "csv=p=0", path], 180)
    ts = []
    for line in out.splitlines():
        parts = [x for x in line.strip().split(",") if x and x != "N/A"]
        if parts:
            try:
                ts.append(float(parts[0]))
            except ValueError:
                pass
    if len(ts) < 10:
        return None
    ts.sort()  # packets come in decode order (B-frames): sort by pts
    d = [b - a for a, b in zip(ts, ts[1:]) if b - a > 0]
    if len(d) < 5:
        return None
    ds = sorted(d)
    med = ds[len(ds) // 2]
    off = [x for x in d if abs(x - med) > 0.10 * med]  # > 10 % off the nominal frame time
    return {"frames": len(ts), "median_ms": round(med * 1000, 3), "min_ms": round(ds[0] * 1000, 3),
            "max_ms": round(ds[-1] * 1000, 3), "jitter_pct": round(100 * len(off) / len(d), 2),
            "fps_from_pts": round(1 / med, 3) if med else 0}


def audio_levels(path, seconds=120):
    rc, out, err = run([need("ffmpeg"), "-hide_banner", "-nostats", "-v", "info", "-t", str(seconds), "-i", path,
                        "-map", "0:a:0", "-vn", "-af", "volumedetect,ebur128=framelog=verbose", "-f", "null", "-"], 300)
    r = {}
    for key, pat in (("mean_db", r"mean_volume:\s*(-?[\d.]+|-inf) dB"), ("max_db", r"max_volume:\s*(-?[\d.]+|-inf) dB"),
                     ("n_samples", r"n_samples:\s*(\d+)"), ("hist_0db", r"histogram_0db:\s*(\d+)"),
                     ("lufs", r"I:\s*(-?[\d.]+|-inf) LUFS")):
        m = re.findall(pat, err)
        if m:
            v = m[-1]
            r[key] = -120.0 if v == "-inf" else float(v)
    if "n_samples" in r:
        r["n_samples"] = int(r["n_samples"])
    if "hist_0db" in r:
        r["hist_0db"] = int(r["hist_0db"])
    else:
        r["hist_0db"] = 0
    if rc == -1:
        r["error"] = "timeout"
    return r


def check_file(path, decode=True):
    name = os.path.basename(path)
    row = {"path": path, "name": name, "size_mb": round(os.path.getsize(path) / 1e6, 1), "issues": []}

    def issue(sev, what, todo):
        row["issues"].append({"file": name, "severity": sev, "issue": what, "what_to_do": todo})

    # ---- readability
    try:
        info = ffprobe(path)
    except ValueError:  # unparseable output
        info = {}
    rc, out, err = run([need("ffprobe"), "-v", "error", "-show_entries", "stream=index", "-of", "csv=p=0", path], 180)
    errs = [ln for ln in err.splitlines() if ln.strip()]
    streams = info.get("streams") or []
    fmt = info.get("format") or {}
    row["probe_errors"] = errs[:5]
    if not streams:
        row["kind"] = "unreadable"
        issue("HIGH", f"unreadable - ffprobe finds no streams ({(errs or ['no error text'])[0][:140]})",
              "file is corrupt or truncated (copy interrupted / card pulled early). Re-copy it from the card or camera; "
              "if that copy is also broken try a recovery tool (e.g. untrunc with a good clip from the same camera).")
        return row
    if errs:
        issue("MED", f"ffprobe reports errors: {errs[0][:160]}",
              "the container is damaged somewhere. Re-copy from the card if possible; check the clip plays to the end.")

    v = next((s for s in streams if s.get("codec_type") == "video" and (s.get("disposition") or {}).get("attached_pic") != 1), None)
    auds = [s for s in streams if s.get("codec_type") == "audio"]
    a = auds[0] if auds else None
    dur = float(fmt.get("duration") or 0)
    row.update({"kind": "video" if v else "audio", "duration": round(dur, 3), "container": fmt.get("format_name"),
                "audio_streams": len(auds)})
    if dur <= 0:
        issue("HIGH", "duration is 0 / missing", "file is truncated or still being written. Re-copy it from the source.")

    def sdur(s):
        if s is None:
            return None
        if s.get("duration"):
            return float(s["duration"])
        t = (s.get("tags") or {}).get("DURATION")  # mkv
        if t:
            h, m, sec = t.split(":")
            return int(h) * 3600 + int(m) * 60 + float(sec)
        return None

    for label, s in (("video", v), ("audio", a)):
        d = sdur(s)
        if d is not None and dur > 0 and abs(d - dur) > 1.0:
            issue("MED", f"{label} stream is {d:.1f} s but the container says {dur:.1f} s ({d - dur:+.1f} s)",
                  "truncated or damaged file, or a stream stops early. Check the end of the clip plays; "
                  "re-copy from the card if it is cut short.")

    # ---- video
    if v:
        rot = 0
        for sd in v.get("side_data_list", []) or []:
            if "rotation" in sd:
                rot = int(float(sd["rotation"]))
        rot = rot or int(float((v.get("tags") or {}).get("rotate", 0)))
        w, h = int(v.get("width", 0)), int(v.get("height", 0))
        rfr, afr = frac(v.get("r_frame_rate")), frac(v.get("avg_frame_rate"))
        fps = float(afr or rfr or 0)
        tcode = (v.get("tags") or {}).get("timecode") or (fmt.get("tags") or {}).get("timecode") or next(
            ((s.get("tags") or {}).get("timecode") for s in streams if (s.get("tags") or {}).get("timecode")), None)
        tags = {k.lower(): str(val) for k, val in (fmt.get("tags") or {}).items()}
        phone = any(k.startswith("com.apple.quicktime") or k.startswith("com.android") for k in tags) or \
            "android" in tags.get("encoder", "").lower()
        vertical = abs(rot) in (90, 270) or (h > w and rot == 0)
        row.update({"codec": v.get("codec_name"), "width": w, "height": h, "rotation": rot, "vertical": vertical,
                    "r_frame_rate": v.get("r_frame_rate"), "avg_frame_rate": v.get("avg_frame_rate"),
                    "fps": round(fps, 3), "timecode": tcode, "dropframe": bool(tcode and ";" in tcode),
                    "phone": phone, "pix_fmt": v.get("pix_fmt"),
                    "color": "/".join(str(v.get(k) or "?") for k in ("color_primaries", "color_transfer"))})
        jit = frame_jitter(path)
        row["frame_times"] = jit
        rate_gap = abs(float(rfr) - float(afr)) / float(afr) if rfr and afr else 0
        vfr = False
        if jit and jit["jitter_pct"] >= 1.0 and (jit["max_ms"] - jit["min_ms"]) > 0.25 * jit["median_ms"]:
            vfr = True
        row["vfr"] = vfr
        row["fps_nominal"] = nearest_rate(fps)[1] if vfr and fps else round(fps, 3)
        if vfr:
            rs, rv = nearest_rate(fps or (jit["fps_from_pts"] if jit else 30))
            stem, _ = os.path.splitext(path)
            cmd = (f'ffmpeg -n -i {q(path)} -map 0:v:0 -map 0:a? -fps_mode cfr -r {rs} -c:v libx264 -crf 16 '
                   f'-preset medium -pix_fmt yuv420p -c:a aac -b:a 320k -ar 48000 {q(stem + "_CFR.mp4")}')
            issue("HIGH", f"VARIABLE frame rate: {jit['jitter_pct']}% of frame times are >10% off nominal in the first 30 s "
                          f"(frame time {jit['min_ms']}-{jit['max_ms']} ms, avg {fps:.3f} fps, r_frame_rate {v.get('r_frame_rate')})"
                          + (" - phone footage" if phone else ""),
                  f"VFR drifts out of sync in Premiere. Convert to constant {rv} fps BEFORE cutting and edit the copy "
                  f"(new file, original untouched): {cmd}")
            row["cfr_command"] = cmd
        elif rate_gap > 0.01:
            issue("INFO", f"r_frame_rate {v.get('r_frame_rate')} differs from avg_frame_rate {v.get('avg_frame_rate')} "
                          "but frame times are steady" + (" (phone)" if phone else ""),
                  "probably fine (container rounding). If audio drifts later in Premiere, convert to CFR.")
        elif not jit and dur > 0:
            issue("INFO", "could not read frame timestamps to check for VFR", "check sync by eye at the end of the clip.")
        if vertical:
            issue("INFO", f"vertical / rotated clip ({w}x{h}, rotation {rot})",
                  "aa_probe excludes vertical clips from the camera angles; use as B-roll or a vertical edit.")
        if row["dropframe"]:
            issue("INFO", f"drop-frame timecode {tcode}", "normal for 29.97/59.94 cameras; keep the sequence timecode display DF to match.")
        if row["color"].split("/")[-1] in ("arib-std-b67", "smpte2084"):
            issue("INFO", f"HDR clip ({row['color']})", "set the sequence colour space / tone-map, or it will look washed out or clipped.")
        if not a:
            issue("MED", "video file has NO audio stream",
                  "you cannot sync this camera by audio. Find the matching external audio / other camera, or sync by eye (clap / visual cue).")

    # ---- audio
    if a:
        row.update({"audio_codec": a.get("codec_name"), "channels": int(a.get("channels") or 0),
                    "sample_rate": int(a.get("sample_rate") or 0), "channel_layout": a.get("channel_layout")})
        lv = audio_levels(path)
        row["audio_levels_first_120s"] = lv
        mean, peak, lufs = lv.get("mean_db"), lv.get("max_db"), lv.get("lufs")
        if peak is not None and peak <= -80:
            issue("HIGH", f"audio is silent in the first 120 s (peak {peak} dB)",
                  "mic was off / unplugged or a dead channel. Use the other camera's or the external recorder's audio.")
        elif mean is not None and mean < -45:
            issue("MED", f"very LOW audio level: mean {mean} dB, peak {peak} dB, {lufs} LUFS (first 120 s)",
                  "gain was too low - raising it will bring up hiss. Prefer another audio source if one exists; "
                  "otherwise normalise + denoise (aa_level.py / Enhance Speech).")
        n, h0 = lv.get("n_samples") or 0, lv.get("hist_0db", 0)
        if peak is not None and peak >= -0.1 and n and h0 > max(50, n * 1e-4):
            pct = 100 * h0 / n
            issue("HIGH" if pct > 0.1 else "MED", f"CLIPPED audio: {h0} samples ({pct:.3f}%) at 0 dBFS in the first 120 s",
                  "distorted peaks cannot be repaired cleanly. Use a safety / other track if recorded; "
                  "otherwise try a declipper (iZotope RX De-clip, Audition DeClipper).")
        if row["channels"] == 1:
            issue("INFO", "mono audio", "fine for voice; in Premiere it lands as a mono clip (pan centre).")
        if len(auds) > 1:
            issue("INFO", f"{len(auds)} audio streams", "check which stream / channel holds the lav vs the camera mic.")
        if row["sample_rate"] and row["sample_rate"] not in (48000,):
            issue("INFO", f"audio sample rate {row['sample_rate']} Hz (not 48 kHz)", "Premiere conforms it; fine unless sync drifts.")
        if lv.get("error"):
            issue("INFO", "audio level check timed out", "check levels by ear.")

    # ---- tail decode
    if decode and dur > 0:
        rc, out, err = run([need("ffmpeg"), "-hide_banner", "-nostats", "-v", "error", "-sseof", "-5", "-i", path,
                            "-map", "0:v:0?", "-map", "0:a:0?", "-f", "null", "-"], 300)
        # null-muxer timestamp complaints come from VFR timing, not from damaged data - VFR is reported separately
        bad = [ln for ln in err.splitlines() if ln.strip() and not re.search(r"monoton\w* .*dts|non monotonous DTS", ln, re.I)]
        row["tail_decode"] = "ok" if rc == 0 and not bad else ("timeout" if rc == -1 else "errors")
        if rc == -1:
            issue("INFO", "decode check of the last 5 s timed out", "scrub to the end of the clip in Premiere.")
        elif bad or rc != 0:
            issue("HIGH", f"decode errors in the last 5 s: {(bad or ['exit code %d' % rc])[0][:160]}",
                  "the end of the file is damaged / truncated. Re-copy from the card; if the end is still broken, "
                  "cut before it and tell the client the last seconds are lost.")
    return row


# ---------------------------------------------------------------- cross-file checks
def cross_checks(rows):
    issues = []
    cams = [r for r in rows if r.get("kind") == "video" and not r.get("vertical") and r.get("duration", 0) > 0]
    if len(cams) > 1:
        longest = max(r["duration"] for r in cams)
        main = [r for r in cams if r["duration"] >= 0.3 * longest] or cams
        by_fps = {}
        for r in main:
            by_fps.setdefault(round(r.get("fps_nominal", r["fps"]), 2), []).append(r["name"])
        if len(by_fps) > 1:
            desc = "; ".join(f"{k} fps: {', '.join(v[:6])}{' ...' if len(v) > 6 else ''}" for k, v in sorted(by_fps.items()))
            issues.append({"file": "(all cameras)", "severity": "MED", "issue": f"frame-rate MISMATCH between camera files - {desc}",
                           "what_to_do": "pick ONE sequence fps (client kit, or the main camera's). Other cameras get "
                                         "frame-blended / dropped frames: set Interpret Footage or Time Interpolation = Frame "
                                         "Sampling, and expect 1-frame sync jitter on the off-rate camera."})
        by_res = {}
        for r in main:
            by_res.setdefault(f"{r['width']}x{r['height']}", []).append(r["name"])
        if len(by_res) > 1:
            desc = "; ".join(f"{k}: {', '.join(v[:6])}{' ...' if len(v) > 6 else ''}" for k, v in sorted(by_res.items()))
            issues.append({"file": "(all cameras)", "severity": "INFO", "issue": f"resolution differs between cameras - {desc}",
                           "what_to_do": "build the sequence at the main camera size; scale the others to fit (Set to Frame Size)."})
    srs = {r["sample_rate"] for r in rows if r.get("sample_rate")}
    if len(srs) > 1:
        issues.append({"file": "(all files)", "severity": "INFO", "issue": f"mixed audio sample rates: {sorted(srs)}",
                       "what_to_do": "Premiere conforms them; nothing to do unless an external recorder drifts."})
    return issues


# ---------------------------------------------------------------- main
def main():
    args = parse_args(sys.argv)
    project = args["project"]
    if not os.path.isdir(project):
        sys.exit(f"not a folder: {project}")
    out_dir = args["out"] or work(project)
    rep_dir = os.path.join(out_dir, "reports")
    os.makedirs(rep_dir, exist_ok=True)
    need("ffmpeg"); need("ffprobe")

    files = footage(project)
    if not files:
        sys.exit(f"no video/audio files found in {project}")
    print(f"preflight: {len(files)} files in {project} (CPU, {args['jobs']} at a time)")
    with ThreadPoolExecutor(max_workers=args["jobs"]) as ex:
        rows = list(ex.map(lambda p: check_file(p, args["decode"]), files))

    issues = [i for r in rows for i in r["issues"]] + cross_checks(rows)
    order = {"HIGH": 0, "MED": 1, "INFO": 2}
    issues.sort(key=lambda i: (order[i["severity"]], i["file"]))
    counts = {s: sum(1 for i in issues if i["severity"] == s) for s in order}
    save(os.path.join(out_dir, "preflight.json"), {"project": project, "counts": counts, "issues": issues, "files": rows})

    # ---- editor-facing markdown
    md = [f"# Footage pre-flight", "", f"Project: `{project}`  ", f"Files checked: {len(rows)}  ",
          f"**{counts['HIGH']} HIGH, {counts['MED']} MED, {counts['INFO']} INFO**", ""]
    for sev in ("HIGH", "MED", "INFO"):
        sel = [i for i in issues if i["severity"] == sev]
        if sel:
            md += [f"## {sev}", ""]
            for i in sel:
                md += [f"- **{i['file']}** - {i['issue']}  ", f"  What to do: {i['what_to_do']}"]
            md.append("")
    md += ["## Files", "", "| file | type | size | fps | dur | audio |", "|---|---|---|---|---|---|"]
    for r in rows:
        if r.get("kind") == "video":
            t = f"{r['width']}x{r['height']} {r.get('codec')}" + (" VFR" if r.get("vfr") else "") + (" vertical" if r.get("vertical") else "")
            f = r.get("fps")
        else:
            t, f = r.get("kind"), ""
        au = f"{r.get('channels', 0)} ch {r.get('sample_rate', '')} Hz" if r.get("channels") else "none"
        md.append(f"| {r['name']} | {t} | {r['size_mb']} MB | {f} | {tc(r.get('duration') or 0)} | {au} |")
    with open(os.path.join(rep_dir, "preflight.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(md) + "\n")

    # ---- console summary
    for r in rows:
        if r.get("kind") == "video":
            print(f"  V {r['name']}: {r['width']}x{r['height']} {r['fps']} fps {tc(r['duration'])}"
                  f"{' VFR' if r.get('vfr') else ''}{' no-audio' if not r.get('channels') else ''}")
        elif r.get("kind") == "audio":
            print(f"  A {r['name']}: {tc(r['duration'])} {r.get('channels', 0)} ch {r.get('sample_rate', '')} Hz")
        else:
            print(f"  ! {r['name']}: UNREADABLE")
    print(f"issues: {counts['HIGH']} HIGH, {counts['MED']} MED, {counts['INFO']} INFO")
    for i in issues:
        if i["severity"] != "INFO":
            print(f"  [{i['severity']}] {i['file']}: {i['issue']}")
    print(f"wrote {os.path.join(out_dir, 'preflight.json')}")
    print(f"wrote {os.path.join(rep_dir, 'preflight.md')}")
    sys.exit(1 if counts["HIGH"] or counts["MED"] else 0)


if __name__ == "__main__":
    main()
