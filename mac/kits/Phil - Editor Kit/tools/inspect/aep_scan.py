"""Read-only scan of an After Effects project (.aep) without opening After Effects. Never writes to the project.

Usage:
    python aep_scan.py <project.aep>

Prints:
  - the After Effects version that saved it (from the XMP packet),
  - the PostScript font names used by text layers (Phil's brand: ArchivoNarrow-Bold + IBMPlexMono-Regular;
    MyriadPro-Regular appears in every project as After Effects' default and can be ignored),
  - counts of effects that the client-approved v2 look forbids (Drop Shadow, Ramp vignette, text animators)
    and ones it uses (Gaussian Blur blur-to-sharp, Brightness & Contrast on photos, pe() expressions),
  - comp names that follow the Phil naming scheme, grouped by template word,
  - footage paths (to know what must be relinked).

It is a heuristic byte scan, good for a quick check before handover; confirm anything surprising inside AE
(`fontCheck()` in tools/ae/phil_lib.jsx counts non-brand fonts per comp).
"""
import collections
import re
import sys


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return
    b = open(sys.argv[1], "rb").read()

    tools = set(m.decode("ascii", "replace").strip() for m in re.findall(rb"CreatorTool>([^<]{3,80})<", b))
    tools.discard("")
    print("Saved by:", ", ".join(sorted(tools)) or "?")

    fonts = collections.Counter()
    for m in re.findall(rb"(?:\x00[A-Za-z\-]){6,60}", b):
        s = m.replace(b"\x00", b"").decode("ascii", "replace")
        if "-" in s and re.match(r"^[A-Z][A-Za-z]+-[A-Z][A-Za-z]+$", s):
            fonts[s] += 1
    print("\nFont names found (PostScript, count of references):")
    for f, n in fonts.most_common(20):
        flag = ""
        if f not in ("ArchivoNarrow-Bold", "IBMPlexMono-Regular", "MyriadPro-Regular", "Myriad-Roman"):
            flag = "   <-- not a Phil brand font: check"
        print("   %-28s %5d%s" % (f, n, flag))

    print("\nEffects / expressions:")
    for label, key in [
        ("Drop Shadow (forbidden in v2)", b"ADBE Drop Shadow"),
        ("Gradient Ramp (v1 vignette, forbidden)", b"ADBE Ramp"),
        ("Text Animator (typewriter, forbidden)", b"ADBE Text Animator"),
        ("Gaussian Blur (blur-to-sharp)", b"ADBE Gaussian Blur 2"),
        ("Brightness & Contrast (photos)", b"ADBE Brightness & Contrast 2"),
        ("pe() rise / counter expressions", b"function pe(x)"),
        ("wiggle() expressions", b"wiggle("),
    ]:
        print("   %-42s %d" % (label, b.count(key)))

    names = set(m.decode() for m in re.findall(rb"(?:\d{3}|H\d\d|BR\d\d|9\d\d)_[A-Za-z0-9]+_[A-Za-z0-9_]+", b))
    by_tpl = collections.defaultdict(list)
    for n in names:
        parts = n.split("_")
        if len(parts) > 2:
            by_tpl[parts[2]].append(n)
    print("\nComps by template word (%d names):" % len(names))
    for t in sorted(by_tpl, key=lambda k: -len(by_tpl[k])):
        print("   %-12s %d" % (t, len(by_tpl[t])))

    paths = sorted(set(m.decode("utf8", "replace") for m in re.findall(rb"(?:/Volumes/|[A-Z]:\\\\?|/Users/)[^\x00\"<>]{3,200}", b)))
    print("\nFootage paths (%d):" % len(paths))
    for p in paths:
        print("  ", p)


if __name__ == "__main__":
    main()
