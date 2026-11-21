"""Copy the Offer engine (tools/offer) into a new Joanna project as <project>/_work and rewrite the hard-coded project root.

Usage:  python tools/new_video.py "F:/Adobe PR X Claude/<Video>" [--dry-run]

The scripts were written for "How to Make an Offer" (project root F:/Adobe PR X Claude/Joanna). This rewrites that root (both slash styles)
to the new project and lists the files that still describe the Offer video's content (keep list, scenes, steps, words) - those must be
rewritten for the new recording before they are run.
"""
import os, re, shutil, sys

OLD = ["F:/Adobe PR X Claude/Joanna", r"F:\Adobe PR X Claude\Joanna", r"F:\\Adobe PR X Claude\\Joanna"]
CONTENT = ["cut/keeps.py", "gfx/body.py", "gfx/redesign.py", "gfx/illus_scenes.py", "gfx/ui_scenes.py", "gfx/captions.py",
           "gfx/gen_spec3.py", "gfx/post3.py", "cut/place_sfx2.jsx", "illus/illus2.py"]


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    if not args:
        sys.exit(__doc__)
    proj = os.path.abspath(args[0]).replace("\\", "/")
    src = os.path.join(os.path.dirname(os.path.abspath(__file__)), "offer")
    dst = os.path.join(proj, "_work")
    new = [proj, proj.replace("/", "\\"), proj.replace("/", "\\\\")]
    changed = 0
    for root, _, files in os.walk(src):
        for fn in files:
            if not fn.endswith((".py", ".jsx")):
                continue
            sp = os.path.join(root, fn); rel = os.path.relpath(sp, src).replace("\\", "/")
            txt = open(sp, encoding="utf-8").read(); n = 0
            for o, nw in zip(OLD, new):
                n += txt.count(o); txt = txt.replace(o, nw)
            changed += n
            print(f"{'would copy' if dry else 'copy'} {rel}  ({n} path(s) rewritten)")
            if not dry:
                dp = os.path.join(dst, rel); os.makedirs(os.path.dirname(dp), exist_ok=True)
                open(dp, "w", encoding="utf-8").write(txt)
    for d in ["gfx/out", "gfx/stills/qc", "cut"]:
        if not dry:
            os.makedirs(os.path.join(dst, d), exist_ok=True)
    print(f"\n{changed} path(s) rewritten -> {dst}")
    print("Still describe the Offer video (rewrite before running):")
    for c in CONTENT:
        print("  _work/" + c)
    print("Also: the AE group projects (ae/V3/*.aep), out/v3_groups.json and the assets (illus, ui, sfx, bgm) are per video.")


if __name__ == "__main__":
    main()
