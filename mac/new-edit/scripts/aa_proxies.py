"""Proxies: Claude NEVER makes them (owner rule 2026-12-03) - `encode` refuses; aa_gates.py proxies tells the editor. Kept: plan / status.
usage:
  python aa_proxies.py plan   <project>            list every video and its quarter-resolution proxy -> _axis/proxies.json
  python aa_proxies.py encode <project> [--jobs N] [--gpu]  encode the missing proxies (CPU low priority, safe while Premiere is open;
                                                   --gpu = NVDEC+NVENC, ~10x faster, run with Premiere CLOSED)
  python aa_proxies.py status <project>            done / total, and writes _axis/proxies_attach.jsx once anything is done
Then in Premiere: $.evalFile("PROJ/_axis/proxies_attach.jsx"); $.evalFile("S/aa_build.jsx"); AA.attachProxies()  -> AA.save()

Order (editor's choice, option B): transcribe -> cut -> cut QC with Premiere CLOSED (GPU), THEN start `encode` in the background the
moment Premiere opens for the build, and keep working (build, mockups). Attach when status says done (or attach what is done
and again later). The editor presses Toggle Proxies in the Program Monitor; exports always use the full-quality footage.

Each proxy matches its clip exactly - frame rate (passthrough timestamps), audio channel count and sample rate, rotation, duration,
timecode - because Premiere refuses to attach a proxy whose frame rate or audio channels differ. Size = a QUARTER of the
displayed resolution (4K -> 960x540, 1080p -> 480x270, vertical 1080x1920 -> 270x480), H.264 ultrafast / fastdecode, small AAC.
Proxies go to PROJ/Proxies/ (footage folders are never written to). Existing, complete proxies are skipped.
"""
import concurrent.futures
import json
import os
import subprocess
import sys
import time
from fractions import Fraction

from aa_common import SKIP_DIRS, VIDEO_EXT, ffprobe, load, need, save, work

SKIP = set(SKIP_DIRS) | {"proxies", "proxy"}
GPU = "--gpu" in sys.argv  # NVENC/NVDEC proxies (fast; Premiere must be closed - 8 GB VRAM)

_print = print


def print(*a, **k):  # noqa: A001 - a background encode must never die because its output pipe closed
    try:
        _print(*a, **k)
    except (OSError, ValueError):
        pass


def videos(project):
    out = []
    for root, dirs, names in os.walk(project):
        dirs[:] = [d for d in dirs if d.lower() not in SKIP and not d.startswith(".")]
        for n in sorted(names):
            if os.path.splitext(n)[1].lower() in VIDEO_EXT and not n.lower().endswith("_proxy" + os.path.splitext(n)[1].lower()):
                out.append(os.path.join(root, n))
    return out


def even(x):
    return max(2, int(round(x / 2.0)) * 2)


def plan(project):
    rows, used = [], set()
    for path in videos(project):
        info = ffprobe(path)
        v = next((s for s in info.get("streams", []) if s.get("codec_type") == "video" and s.get("disposition", {}).get("attached_pic") != 1), None)
        if not v:
            continue
        a = next((s for s in info.get("streams", []) if s.get("codec_type") == "audio"), None)
        rot = 0
        for sd in v.get("side_data_list", []) or []:
            if "rotation" in sd:
                rot = int(float(sd["rotation"]))
        rot = rot or int(float((v.get("tags") or {}).get("rotate", 0)))
        w, h = int(v.get("width", 0)), int(v.get("height", 0))
        if abs(rot) % 180 == 90:
            w, h = h, w  # displayed size
        rate = v.get("avg_frame_rate") or "0/0"
        fps = float(Fraction(rate if rate != "0/0" else (v.get("r_frame_rate") or "0/1")))
        stem = os.path.splitext(os.path.basename(path))[0]
        name = stem
        k = 2
        while name.lower() in used:  # same file name in two folders
            name = f"{stem}_{k}"; k += 1
        used.add(name.lower())
        rows.append({"src": path.replace("\\", "/"), "proxy": os.path.join(project, "Proxies", name + "_Proxy.mp4").replace("\\", "/"),
                     "w": even(w / 4), "h": even(h / 4), "src_w": w, "src_h": h, "fps": round(fps, 5), "rotation": rot,
                     "audio_ch": int(a.get("channels", 0)) if a else 0, "audio_sr": int(a.get("sample_rate", 48000)) if a else 0,
                     "duration": float((info.get("format") or {}).get("duration") or 0),
                     "timecode": ((v.get("tags") or {}).get("timecode") or ((info.get("format") or {}).get("tags") or {}).get("timecode"))})
    save(os.path.join(work(project), "proxies.json"), {"proxies": rows})
    tot = sum(r["duration"] for r in rows)
    print(f"{len(rows)} videos, {tot / 60:.1f} min of footage -> quarter-resolution proxies in {os.path.join(project, 'Proxies')}")
    for r in rows[:30]:
        print(f"  {os.path.basename(r['src'])}  {r['src_w']}x{r['src_h']} @{r['fps']:g} -> {r['w']}x{r['h']}  audio {r['audio_ch']} ch")
    return rows


def complete(r):
    p = r["proxy"]
    if not os.path.exists(p) or os.path.getsize(p) < 1024:
        return False
    if os.path.getmtime(p) < os.path.getmtime(r["src"]):
        return False
    d = float((ffprobe(p).get("format") or {}).get("duration") or 0)
    return abs(d - r["duration"]) < max(0.5, r["duration"] * 0.01)


def low_priority():
    if os.name == "nt":
        return {"creationflags": getattr(subprocess, "BELOW_NORMAL_PRIORITY_CLASS", 0x4000)}
    return {"preexec_fn": lambda: os.nice(10)}


def encode_one(r, ff, log):
    if complete(r):
        return r["src"], "skip (done)"
    os.makedirs(os.path.dirname(r["proxy"]), exist_ok=True)
    tmp = r["proxy"][:-4] + ".part.mp4"
    g = max(1, int(round(r["fps"] or 25)))
    nvdec = False
    if GPU:  # NVDEC can't decode H.264 4:2:2 / 10-bit (Sony XAVC) on RTX 20/30/40 -> CPU decode + NVENC encode for those
        v0 = next((x for x in (ffprobe(r["src"]).get("streams") or []) if x.get("codec_type") == "video"), {})
        pf = str(v0.get("pix_fmt") or "")
        nvdec = not (v0.get("codec_name") == "h264" and ("422" in pf or "444" in pf or "10" in pf))
    if GPU and not nvdec:
        cmd = [ff, "-v", "error", "-nostdin", "-y", "-threads", "0", "-i", r["src"], "-map", "0:v:0", "-map", "0:a?", "-map_metadata", "0",
               "-vf", f"scale={r['w']}:{r['h']}:flags=fast_bilinear,format=yuv420p", "-fps_mode", "passthrough",
               "-c:v", "h264_nvenc", "-preset", "p1", "-rc", "vbr", "-cq", "30", "-b:v", "0", "-g", str(g), "-bf", "0",
               "-metadata:s:v:0", "rotate=0"]
    elif GPU:  # NVDEC decode + CUDA scale + NVENC (editor 2026-11-30: "why is proxy not being done on gpu?") - run with Premiere CLOSED
        cmd = [ff, "-v", "error", "-nostdin", "-y", "-hwaccel", "cuda", "-hwaccel_output_format", "cuda", "-i", r["src"],
               "-map", "0:v:0", "-map", "0:a?", "-map_metadata", "0",
               "-vf", f"scale_cuda={r['w']}:{r['h']}:format=yuv420p", "-fps_mode", "passthrough",
               "-c:v", "h264_nvenc", "-preset", "p1", "-tune", "ll", "-rc", "vbr", "-cq", "30", "-b:v", "0", "-g", str(g), "-bf", "0",
               "-metadata:s:v:0", "rotate=0"]
    else:
        cmd = [ff, "-v", "error", "-nostdin", "-y", "-i", r["src"], "-map", "0:v:0", "-map", "0:a?", "-map_metadata", "0",
           "-vf", f"scale={r['w']}:{r['h']}:flags=fast_bilinear,format=yuv420p", "-fps_mode", "passthrough",
           "-c:v", "libx264", "-preset", "ultrafast", "-tune", "fastdecode", "-crf", "30", "-g", str(g),
           "-metadata:s:v:0", "rotate=0"]
    if r["audio_ch"]:
        cmd += ["-c:a", "aac", "-b:a", "96k", "-ac", str(r["audio_ch"]), "-ar", str(r["audio_sr"] or 48000)]
    if r.get("timecode"):
        cmd += ["-timecode", r["timecode"]]
    cmd += ["-movflags", "+faststart", tmp]
    t0 = time.time()
    p = subprocess.run(cmd, capture_output=True, text=True, errors="replace", **low_priority())
    if p.returncode or not os.path.exists(tmp):
        msg = (p.stderr or "").strip().splitlines()[-1:] or ["?"]
        with open(log, "a", encoding="utf-8") as f:
            f.write(f"FAIL {r['src']}: {msg[0]}\n")
        try:
            os.remove(tmp)
        except OSError:
            pass
        return r["src"], "FAIL " + msg[0]
    os.replace(tmp, r["proxy"])
    with open(log, "a", encoding="utf-8") as f:
        f.write(f"ok   {r['src']} -> {r['proxy']} ({time.time() - t0:.0f} s)\n")
    return r["src"], f"ok ({time.time() - t0:.0f} s)"


def write_attach(project, rows):
    done = [r for r in rows if complete(r)]
    q = lambda s: json.dumps(s)  # noqa: E731  (valid ExtendScript string literal)
    body = ",\n".join(f"  [{q(r['src'])}, {q(r['proxy'])}]" for r in done)
    with open(os.path.join(work(project), "proxies_attach.jsx"), "w", encoding="utf-8") as f:
        f.write("// written by aa_proxies.py - [source media path, proxy path] for every finished proxy\n$.global.AA_PROXIES = [\n" + body + "\n];\n")
    return len(done)


def encode(project, jobs):
    ff = need("ffmpeg")
    P = load(os.path.join(work(project), "project.json"), {}) or {}
    if P.get("proxies") is False:
        sys.exit("project.json \"proxies\": false (rush job) - no proxies")
    rows = (load(os.path.join(work(project), "proxies.json")) or {}).get("proxies") or plan(project)
    log = os.path.join(work(project), "proxies.log")
    todo = [r for r in rows if not complete(r)]
    print(f"{len(rows) - len(todo)} already done, encoding {len(todo)} (jobs={jobs}, low priority)", flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=jobs) as ex:
        for src, res in ex.map(lambda r: encode_one(r, ff, log), todo):
            print(f"  {os.path.basename(src)}: {res}", flush=True)
            write_attach(project, rows)  # attachable as soon as each one lands
    n = write_attach(project, rows)
    print(f"PROXIES DONE: {n}/{len(rows)} -> attach in Premiere: $.evalFile(\"{work(project).replace(os.sep, '/')}/proxies_attach.jsx\"); AA.attachProxies()")


def status(project):
    rows = (load(os.path.join(work(project), "proxies.json")) or {}).get("proxies") or []
    n = write_attach(project, rows) if rows else 0
    print(f"proxies: {n}/{len(rows)} done" + (" - ALL DONE" if rows and n == len(rows) else ""))
    return 0 if rows and n == len(rows) else 1


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("plan", "encode", "status"):
        sys.exit(__doc__)
    cmd, proj = sys.argv[1], os.path.abspath(sys.argv[2])
    if cmd == "plan":
        plan(proj)
    elif cmd == "encode":
        sys.exit("REFUSED: Claude never makes proxies (owner rule 2026-12-03, ground rule 24.1). Run aa_gates.py proxies PROJ and "
                 "tell the editor: Project panel > right-click > Proxy > Create Proxies.")
        # default: 2-4 parallel jobs by CPU cores (each ffmpeg is multi-threaded and low priority, so Premiere stays smooth)
        auto = max(2, min(4, (os.cpu_count() or 8) // 4))
        encode(proj, int(sys.argv[sys.argv.index("--jobs") + 1]) if "--jobs" in sys.argv else auto)
    else:
        sys.exit(status(proj))
