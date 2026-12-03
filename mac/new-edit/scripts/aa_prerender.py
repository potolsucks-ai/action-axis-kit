"""Twin graphics tracks (owner rule 2026-12-03): every animation pre-rendered for smooth playback, the Dynamic Link copy kept DISABLED.

usage:
  python aa_prerender.py render <project> <info.json> [<info2.json> ...] [--only "A,B"] [--force]
         renders every comp listed in the info files (one per .aep, written in AE by AX.prerenderInfo) with aerender, Premiere CLOSED:
           full-screen comps -> ProRes 422 LT (.mov, no audio)        on-A-roll overlays -> ProRes 4444 with alpha (.mov, no audio)
         into PROJ/Prerender/. A comp whose .aep is older than its render is skipped (re-render after any AE change: --force / --only).
  python aa_prerender.py jsx <project> [<seq name>]
         writes _axis/prerender.jsx (AA_PRE) -> in Premiere:
           $.evalFile("PROJ/_axis/prerender.jsx"); $.evalFile("S/aa_build.jsx"); AA.prerenderTracks()  then  AA.prerenderCheck()
         Result: each graphics track gets a twin track ABOVE all graphics with the rendered clips (enabled, same start / in / out),
         and the Dynamic Link clips stay where they are, DISABLED (the editor re-enables one to change it in AE).
  python aa_prerender.py status <project>

Kind of a comp: cues.json "kind" (full / overlay) for a cue whose id is the comp name, else AX.prerenderInfo's guess (a full-frame
opaque bottom layer = full). Renders never include audio (a video-track overwrite with audio would land on the A-roll audio).
"""
import glob
import json
import os
import subprocess
import sys
import time

from aa_common import adobe_running, load, need, save, work

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:  # noqa: BLE001
    pass

NOWIN = 0x08000000 if os.name == "nt" else 0


def aerender():
    pats = ["C:/Program Files/Adobe/Adobe After Effects */Support Files/aerender.exe", "/Applications/Adobe After Effects */aerender"]
    hits = sorted(sum((glob.glob(p) for p in pats), []))
    if not hits:
        sys.exit("aerender not found (After Effects not installed?)")
    return hits[-1]


def safe(name):
    return "".join(c if c.isalnum() or c in "-_ " else "_" for c in name).strip() or "comp"


def kinds(project):
    cues = load(os.path.join(work(project), "cues.json")) or []
    cues = cues.get("cues", cues) if isinstance(cues, dict) else cues
    return {str(c.get("id")): ("full" if str(c.get("kind", "")).lower().startswith("full") else "overlay")
            for c in cues if isinstance(c, dict) and c.get("id") is not None}


def render(project, info_paths, only, force):
    if adobe_running(("premiere",)):
        sys.exit("STOP: Premiere is open - close it first (AA.quit), the GPU is needed for the renders (8 GB)")
    info = []
    for ip in info_paths:   # one info file per .aep (AX.prerenderInfo in each project)
        info += load(ip) or []
    if not info:
        sys.exit("no comps in the info files - run AX.prerenderInfo([...comp names...], path) in AE first")
    K, ae, ff = kinds(project), aerender(), need("ffmpeg")
    out_dir = os.path.join(project, "Prerender")
    os.makedirs(out_dir, exist_ok=True)
    log = os.path.join(work(project), "prerender.log")
    state = load(os.path.join(work(project), "prerender.json"), {}) or {}
    ok, bad, skipped = 0, [], 0
    for c in info:
        name, aep = c["name"], c["aep"]
        if only and name not in only:
            continue
        kind = K.get(name) or c.get("kind") or "overlay"
        dst = os.path.join(out_dir, safe(name) + ".mov")
        if not force and os.path.exists(dst) and os.path.getmtime(dst) > os.path.getmtime(aep):
            state[name] = {"file": dst.replace("\\", "/"), "kind": kind}
            skipped += 1
            continue
        tmp = os.path.join(out_dir, safe(name) + "__ae.mov")
        tmpl = "High Quality with Alpha" if kind == "overlay" else "High Quality"
        s0 = int(c.get("startFrame", 0))
        s1 = s0 + max(1, int(round(c["duration"] * c["fps"]))) - 1
        cmd = [ae, "-project", aep, "-comp", name, "-RStemplate", "Best Settings", "-OMtemplate", tmpl, "-output", tmp,
               "-s", str(s0), "-e", str(s1)]
        t0 = time.time()
        with open(log, "a", encoding="utf-8") as lf:
            lf.write(f"\n=== {name} ({kind}) {' '.join(cmd)}\n")
            r = subprocess.run(cmd, stdout=lf, stderr=subprocess.STDOUT, timeout=max(300, c["duration"] * 120), creationflags=NOWIN)
        if r.returncode != 0 or not os.path.exists(tmp):
            bad.append(f"{name}: aerender exit {r.returncode} (see _axis/prerender.log)")
            continue
        # strip audio always; full screen -> ProRes 422 LT (light), overlay -> keep the 4444 alpha stream as is
        v = ["-c:v", "prores_ks", "-profile:v", "1", "-pix_fmt", "yuv422p10le"] if kind == "full" else ["-c:v", "copy"]
        r2 = subprocess.run([ff, "-y", "-v", "error", "-i", tmp, "-map", "0:v:0", *v, "-an", dst], capture_output=True, text=True,
                            creationflags=NOWIN)
        if r2.returncode != 0:
            bad.append(f"{name}: ffmpeg {r2.stderr[-200:]}")
            continue
        try:
            os.remove(tmp)
        except OSError:
            pass
        state[name] = {"file": dst.replace("\\", "/"), "kind": kind, "rendered": time.strftime("%Y-%m-%d %H:%M")}
        ok += 1
        print(f"  {name}: {kind} -> {os.path.basename(dst)} ({time.time() - t0:.0f} s)")
    save(os.path.join(work(project), "prerender.json"), state)
    print(f"rendered {ok}, up to date {skipped}, failed {len(bad)}" + "".join(f"\n  FAILED {b}" for b in bad))
    print("NEXT: aa_prerender.py jsx PROJ, open Premiere, AA.prerenderTracks() + AA.prerenderCheck()")
    return 1 if bad else 0


def jsx(project, seq):
    state = load(os.path.join(work(project), "prerender.json"), {}) or {}
    if not state:
        sys.exit("nothing rendered yet - aa_prerender.py render first")
    P = load(os.path.join(work(project), "project.json"), {}) or {}
    seq = seq or (P.get("seq") or {}).get("name") or ""
    items = [{"comp": k, "file": v["file"], "kind": v["kind"]} for k, v in sorted(state.items()) if os.path.exists(v["file"])]
    with open(os.path.join(work(project), "prerender.jsx"), "w", encoding="utf-8") as f:
        f.write("// written by aa_prerender.py\n$.global.AA_PRE = " + json.dumps({"seq": seq, "bin": "_PRERENDER", "items": items}, indent=1) + ";\n")
    print(f"{len(items)} renders -> _axis/prerender.jsx (sequence '{seq}')")
    return 0


def status(project):
    state = load(os.path.join(work(project), "prerender.json"), {}) or {}
    g = load(os.path.join(work(project), "gates.json"), {}) or {}
    print(f"{len(state)} comps rendered; twin tracks: {'DONE' if (g.get('prerender') or {}).get('done') else 'not yet'}")
    for k, v in sorted(state.items()):
        print(f"  {k}: {v['kind']}  {v['file']}{'' if os.path.exists(v['file']) else '  (MISSING)'}")
    return 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) < 2:
        sys.exit(__doc__)
    cmd, proj = a[0], os.path.abspath(a[1])
    if cmd == "render" and len(a) >= 3:
        only = set(x.strip() for x in a[a.index("--only") + 1].split(",")) if "--only" in a else None
        infos = [os.path.abspath(x) for i, x in enumerate(a[2:], 2) if not x.startswith("--") and a[i - 1] != "--only"]
        sys.exit(render(proj, infos, only, "--force" in a))
    if cmd == "jsx":
        sys.exit(jsx(proj, a[2] if len(a) > 2 and not a[2].startswith("--") else ""))
    if cmd == "status":
        sys.exit(status(proj))
    if cmd == "done":   # called by Claude after AA.prerenderCheck() said TWIN TRACKS OK
        g = load(os.path.join(work(proj), "gates.json"), {}) or {}
        g.setdefault("prerender", {}).update(done=True, at=time.strftime("%Y-%m-%d %H:%M"))
        save(os.path.join(work(proj), "gates.json"), g)
        print("prerender gate PASSED")
        sys.exit(0)
    sys.exit(__doc__)
