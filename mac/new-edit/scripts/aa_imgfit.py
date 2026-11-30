"""Right-size images for After Effects (playback speed, ZERO visible change). usage:
  python aa_imgfit.py <image|folder> --max <px>        copy each image down to <px> on its long side -> <name>_<px>px.<ext>
AX.perfCheck tells you <px> per image: 2x the largest size it is ever shown at in the comp (animated scale and parents included),
so the image is never displayed bigger than its pixels. Originals are never changed; import the _<px>px copy (or AE: Replace
Footage). Images already small enough are skipped. Lanczos resampling, PNG transparency kept, JPG quality 95.
"""
import os
import sys

from PIL import Image

EXT = (".png", ".jpg", ".jpeg", ".webp", ".tif", ".tiff", ".bmp")


def fit(path, mx):
    im = Image.open(path)
    w, h = im.size
    if max(w, h) <= mx:
        return f"skip  {os.path.basename(path)} ({w}x{h} already <= {mx})"
    s = mx / float(max(w, h))
    out = im.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
    stem, ext = os.path.splitext(path)
    dst = f"{stem}_{mx}px{ext if ext.lower() != '.bmp' else '.png'}"
    if ext.lower() in (".jpg", ".jpeg"):
        out.convert("RGB").save(dst, quality=95, subsampling=0)
    else:
        out.save(dst)
    return f"fit   {os.path.basename(path)} {w}x{h} -> {out.size[0]}x{out.size[1]}  {dst}"


if __name__ == "__main__":
    if len(sys.argv) < 4 or "--max" not in sys.argv:
        sys.exit(__doc__)
    target, mx = sys.argv[1], int(sys.argv[sys.argv.index("--max") + 1])
    files = [target] if os.path.isfile(target) else [os.path.join(r, f) for r, _, fs in os.walk(target) for f in fs
                                                      if f.lower().endswith(EXT) and "px." not in f]
    for f in files:
        print(fit(f, mx))
