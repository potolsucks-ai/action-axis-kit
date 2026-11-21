"""new_video.py - set up the Mark Edler pipeline for a new video.

Usage (from the kit folder):
    python tools\\new_video.py tools\\video.json            # copy + rewrite paths
    python tools\\new_video.py tools\\video.json --dry-run  # only show what would change

video.json (copy tools\\video.example.json):
    {
      "project_root": "F:/Adobe PR X Claude/<Video folder>",   # the video's project folder (forward slashes)
      "aep_name": "<Video>.aep",                               # the After Effects project (in <root>/AE/ or <root>/ae/, by engine)
      "source": "eight_levels",                                # engine to copy: eight_levels (default, newest), nine_ways or cashflow
      "footage": "A-roll.mp4"                                  # optional: the camera file name inside <root>/Footage/
    }

What it does:
  1. Copies tools/<source>/py, ae, ppro into <project_root>/_pipeline/ (never overwrites an existing _pipeline: it stops instead),
     creates _pipeline/data, _review, sfx, ae, Footage if missing, and copies the SFX pick json into <root>/sfx/.
  2. Rewrites the hard-coded project root of the source video in every copied file to <project_root>, and the .aep name.
  3. Lists every file that still mentions the source video's content (scene names, strategy names, hook text): those are
     examples to rewrite for the new video, not reusable as they are.
The sequence must be called "Main" (25 fps), as in 9 Ways and 8 Levels; otherwise also change the "Main" strings.
Folder layout follows the engine: eight_levels uses <root>/PR, <root>/AE (capital), nine_ways and cashflow use <root>/ae.
"""
import json, os, re, shutil, sys

KIT = os.path.dirname(os.path.abspath(__file__))
SRC = {
    "eight_levels": dict(root="F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/", aep="AE/8 Levels.aep",
                         footage="2026-10-23 16-53-13.mp4",
                         content=[r"8 Levels", r"HOOK_0\d", r"B\d\d", r"[Ll]evel \d", r"EBITDA", r"SDE", r"Exit Ready"]),
    "nine_ways": dict(root="F:/Adobe PR X Claude/9 ways/", aep="ae/9 ways.aep", footage="A-roll.mp4",
                      content=[r"9 [Ww]ays", r"HOOK_0\d", r"\bB\d\d_", r"Strategy", r"QSBS", r"C-corp"]),
    "cashflow": dict(root="F:/Adobe PR X Claude/If you dont know cash flow/", aep="ae/Cashflow.aep", footage=None,
                     content=[r"Cashflow", r"HOOK_0\d", r"BODY_\d\d", r"Reason \d", r"dumpster", r"scuba"]),
}


def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    cfg = json.load(open(sys.argv[1], encoding="utf-8"))
    dry = "--dry-run" in sys.argv
    src = cfg.get("source", "eight_levels")
    S = SRC[src]
    root = cfg["project_root"].replace("\\", "/").rstrip("/") + "/"
    aep = cfg["aep_name"]
    dst = root + "_pipeline/"
    if os.path.exists(dst) and not dry:
        sys.exit("STOP: %s already exists. Move it away first (this script never overwrites a pipeline)." % dst)

    old_fwd = S["root"]                                   # F:/Adobe PR X Claude/9 ways/
    old_bs2 = old_fwd.replace("/", "\\\\")                # F:\\Adobe PR X Claude\\9 ways\\  (as written inside .jsx strings)
    old_bs1 = old_fwd.replace("/", "\\")                  # F:\Adobe ... single backslashes (broken inside a JS string) -> forward slashes
    new_fwd = root
    new_bs2 = root.replace("/", "\\\\")
    aep_dir = S["aep"].rsplit("/", 1)[0] + "/"            # "AE/" or "ae/"
    foot_old, foot_new = S.get("footage"), cfg.get("footage")
    changed, mentions = [], []
    for sub in ("py", "ae", "ppro"):
        sdir = os.path.join(KIT, src, sub)
        for name in sorted(os.listdir(sdir)):
            txt = open(os.path.join(sdir, name), encoding="utf-8", errors="surrogateescape").read()
            new = txt.replace(old_bs2, new_bs2).replace(old_bs1, new_fwd).replace(old_fwd, new_fwd)
            new = new.replace(S["aep"], aep_dir + aep)
            new = new.replace(S["aep"].replace("/", "\\\\"), (aep_dir + aep).replace("/", "\\\\"))   # aep inside a \\-escaped path
            if foot_old and foot_new: new = new.replace(foot_old, foot_new)
            n = txt.count(old_fwd) + txt.count(old_bs2) + txt.count(old_bs1)
            if n: changed.append("%s/%s (%d paths)" % (sub, name, n))
            hits = sorted({m.group(0) for p in S["content"] for m in re.finditer(p, new)})
            if hits: mentions.append("%s/%s: %s" % (sub, name, ", ".join(hits[:6])))
            if not dry:
                os.makedirs(dst + sub, exist_ok=True)
                open(dst + sub + "/" + name, "w", encoding="utf-8", errors="surrogateescape", newline="").write(new)
    if not dry:
        for d in ("_pipeline/data", "_review", "sfx", aep_dir.rstrip("/"), "Footage", "PR" if aep_dir == "AE/" else "_pipeline", "audio"):
            os.makedirs(root + d, exist_ok=True)
        pick = os.path.join(KIT, src, "sfx", "sfx_brief_pick.json")
        if not os.path.exists(root + "sfx/sfx_brief_pick.json"):
            shutil.copy(pick, root + "sfx/sfx_brief_pick.json")
    print(("DRY RUN - nothing written. " if dry else "") + "Engine: %s -> %s" % (src, dst))
    print("\nRewrote the project root in %d files:" % len(changed))
    for c in changed: print("  " + c)
    print("\nStill about the source video (rewrite these for the new one; scene / spec / SFX-plan files are examples):")
    for m in mentions: print("  " + m)
    if foot_old and not foot_new:
        print("\nNOTE: the scripts still read the camera file 'Footage/%s'. Add \"footage\" to video.json, or rename your file." % foot_old)
    print("\nAlso check by hand: sequence name \"Main\", the AE BridgeTalk target \"aftereffects-26.0\" in ppro/aerun.jsx,")
    print("the SFX source paths inside sfx/sfx_brief_pick.json (the prepared .wav files must be copied into <root>/sfx/ from the last project).")


if __name__ == "__main__":
    main()
