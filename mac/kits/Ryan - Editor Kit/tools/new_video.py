"""new_video.py - set up the Ryan (Template video) pipeline for a new video.

Usage (from the kit folder):
    python tools\\new_video.py tools\\video.json            # copy + rewrite paths
    python tools\\new_video.py tools\\video.json --dry-run  # only show what would change

video.json (copy tools\\video.example.json):
    {
      "project_root": "F:/Adobe PR X Claude/<Video folder>",   # the video's project folder (forward slashes)
      "aep_name": "<Video>.aep"                                # the After Effects project, at the project root
    }

What it does:
  1. Copies tools/pipeline/{ae,ppro,py} into <project_root>/_pipeline/ (it stops instead of overwriting an existing _pipeline),
     creates _pipeline/data, _review, _backup, sfx, assets, Footage if missing, and copies sfx_info.json into <root>/sfx/.
  2. Rewrites the Template project root (F:/Adobe PR X Claude/template/, also the backslash forms) to <project_root> in every
     copied file, and "Template.aep" to the new AE project name.
  3. Lists every file that still mentions the Template video's content (scene names, hook text, sequence/versions): those parts are
     examples to rewrite for the new video, not reusable as they are.
The sequence must be called "Main" (25 fps) and there must be exactly one camera .mp4 in Footage/; otherwise also change the strings the
report lists. The AE BridgeTalk target "aftereffects-26.0" (ppro/aerun.jsx) and the AE path in ae/ae_run.ps1 assume After Effects 2026.
"""
import json, os, re, shutil, sys

KIT = os.path.dirname(os.path.abspath(__file__))
SRC_ROOT = "F:/Adobe PR X Claude/template/"
SRC_AEP = "Template.aep"
CONTENT = [r"HOOK_0\d\w*", r"BODY_\d\d\w*", r"Template_V\d+", r"Days Of Forever", r"\b5P\b", r"course_thumb", r"300\+"]


def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    cfg = json.load(open(sys.argv[1], encoding="utf-8"))
    dry = "--dry-run" in sys.argv
    root = cfg["project_root"].replace("\\", "/").rstrip("/") + "/"
    aep = cfg["aep_name"]
    dst = root + "_pipeline/"
    if os.path.exists(dst) and not dry:
        sys.exit("STOP: %s already exists. Move it away first (this script never overwrites a pipeline)." % dst)

    olds = [SRC_ROOT, SRC_ROOT.replace("/", "\\\\"), SRC_ROOT.replace("/", "\\")]   # forward, JS-escaped backslash, plain backslash
    news = [root, root.replace("/", "\\\\"), root.replace("/", "\\")]
    changed, mentions = [], []
    for sub in ("py", "ae", "ppro"):
        sdir = os.path.join(KIT, "pipeline", sub)
        for name in sorted(os.listdir(sdir)):
            txt = open(os.path.join(sdir, name), encoding="utf-8", errors="surrogateescape").read()
            new, n = txt, 0
            for o, w in zip(olds, news):
                n += new.count(o); new = new.replace(o, w)
            new = new.replace(SRC_AEP, aep)
            if n: changed.append("%s/%s (%d paths)" % (sub, name, n))
            hits = sorted({m.group(0) for p in CONTENT for m in re.finditer(p, new)})
            if hits: mentions.append("%s/%s: %s" % (sub, name, ", ".join(hits[:6]) + (" ..." if len(hits) > 6 else "")))
            if not dry:
                os.makedirs(dst + sub, exist_ok=True)
                open(dst + sub + "/" + name, "w", encoding="utf-8", errors="surrogateescape", newline="").write(new)
    if not dry:
        for d in ("_pipeline/data", "_review", "_backup", "sfx", "assets", "Footage"):
            os.makedirs(root + d, exist_ok=True)
        if not os.path.exists(root + "sfx/sfx_info.json"):
            shutil.copy(os.path.join(KIT, "pipeline", "sfx_info.json"), root + "sfx/sfx_info.json")
    print(("DRY RUN - nothing written. " if dry else "") + "Pipeline -> %s" % dst)
    print("\nRewrote the project root in %d files:" % len(changed))
    for c in changed: print("  " + c)
    print("\nStill about the Template video (rewrite these for the new one; scene builders, run wrappers and cue plans are examples):")
    for m in mentions: print("  " + m)
    print("\nAlso by hand: copy the SFX .wav files listed in sfx/sfx_info.json into <root>/sfx/ (from the last Ryan project);")
    print("check the AfterFX.exe path in ae/ae_run.ps1 and the BridgeTalk target in ppro/aerun.jsx; install Inter; set cut.py thresholds")
    print("(HI / LO) from the new recording's own noise floor and speech level.")


if __name__ == "__main__":
    main()
