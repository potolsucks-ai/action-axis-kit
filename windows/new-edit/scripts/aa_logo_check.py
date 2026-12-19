"""LOGO BALANCE gate (editor 2026-12-18 H04: "why didn't you flag this in QC?" - the BT badge filled its card while the
Intuit wordmark was tiny; every other check passed because each logo was centred).

Logos shown together (a row / grid of equal cards) must look the SAME size. Measured on the comp's real pixels, not the file box:
for each image layer that sits alone in an equal-size card, the visible ink (pixels that differ from the card colour) gives a bbox
and a density; optical size = sqrt(bbox area) * density^0.25. A group fails when its biggest / smallest optical size > 1.5, or a
logo fills more than 85 % of its card's width or 60 % of its height.

usage:  python aa_logo_check.py PROJ <timing dump .json> <still dir>
        dump  = AX.timingDump output (rects at the comp's end state), one file per .aep
        still = folder holding <comp>/fNNN.png (AX.motionFrames) - the LAST frame of each comp is measured
Prints LOGO OK / LOGO FAIL lines, exit 1 on any fail. Typed brand names (text layers) are listed as FAKE LOGO? - use the real file.
"""
import glob, json, os, re, sys
import numpy as np
from PIL import Image

proj, dump_path, still_root = sys.argv[1], sys.argv[2], sys.argv[3]
BRANDS = re.compile(r"^(canva|sprout ?social|hubspot|shopify|google|meta|amazon|aws|intuit|bitly|hotjar|teamwork|notion|slack|zoom|"
                    r"youtube|reddit|wikipedia|linkedin|tiktok|instagram|facebook|stripe|salesforce|mailchimp|klaviyo)$", re.I)
fails, out = 0, []


def inter(a, b):
    if not a or not b:
        return 0
    return max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))


def area(r):
    if not r:
        return 0
    return max(0, r[2] - r[0]) * max(0, r[3] - r[1])


for f in sorted(glob.glob(dump_path)):
    D = json.load(open(f, encoding="utf-8"))
    for name, C in D.items():
        frames = sorted(glob.glob(os.path.join(still_root, name, "f*.png")))
        if not frames:
            continue
        img = np.asarray(Image.open(frames[-1]).convert("RGB")).astype(np.int16)
        H, W = img.shape[:2]
        sx, sy = W / C.get("w", 1920), H / C.get("h", 1080)
        L = C["layers"]
        boxes = [x for x in L if x["type"] == "shape" and area(x["rect"]) > 2000]
        content = [x for x in L if x["type"] in ("footage", "text") and not x.get("full")]
        groups = {}
        for b in boxes:
            inside = [x for x in content if area(x["rect"]) < 0.9 * area(b["rect"]) and inter(b["rect"], x["rect"]) >= 0.85 * area(x["rect"])]
            if len(inside) == 1 and inside[0]["type"] == "text" and BRANDS.match(inside[0].get("text", "").strip()):
                out.append(f"FAKE LOGO? {name}  \"{inside[0]['text']}\" is typed text in a logo card - use the brand's real logo file")
            shapes_in = [y for y in L if y is not b and y["type"] == "shape" and area(y["rect"]) < 0.9 * area(b["rect"]) and inter(b["rect"], y["rect"]) >= 0.85 * area(y["rect"])]
            if len(inside) == 1 and inside[0]["type"] == "footage" and not shapes_in:   # a logo card holds the logo and nothing else
                key = (round((b["rect"][2] - b["rect"][0]) / 8), round((b["rect"][3] - b["rect"][1]) / 8))
                groups.setdefault(key, []).append((b, inside[0]))
        for key, g in groups.items():
            if len(g) < 3:
                continue
            sizes = []
            for b, x in g:
                r = b["rect"]
                ins = int(0.12 * min(r[2] - r[0], r[3] - r[1]) * sx) + 4      # stay clear of rounded corners / ring / shadow edge
                x0, y0, x1, y1 = int(max(0, r[0] * sx)) + ins, int(max(0, r[1] * sy)) + ins, int(min(W, r[2] * sx)) - ins, int(min(H, r[3] * sy)) - ins
                if x1 - x0 < 10 or y1 - y0 < 10:
                    continue
                crop = img[y0:y1, x0:x1]
                bg = np.median(np.concatenate([crop[0], crop[-1], crop[:, 0], crop[:, -1]]), axis=0)
                ink = np.abs(crop - bg).sum(2) > 60
                if ink.sum() < 20:
                    continue
                ys, xs = np.where(ink)
                bw, bh = xs.max() - xs.min() + 1, ys.max() - ys.min() + 1
                dens = ink[ys.min():ys.max() + 1, xs.min():xs.max() + 1].mean()
                opt = (bw * bh) ** 0.5 * dens ** 0.25
                cw, ch = (r[2] - r[0]) * sx, (r[3] - r[1]) * sy
                sizes.append((opt, x["name"][:24], bw / cw, bh / ch))
            if len(sizes) < 3:
                continue
            hi, lo = max(sizes), min(sizes)
            ratio = hi[0] / lo[0]
            over = [s for s in sizes if s[2] > 0.85 or s[3] > 0.60]
            line = f"{name}  {len(sizes)} logos  biggest {hi[1]} / smallest {lo[1]} = {ratio:.2f}x"
            if ratio > 1.5 or over:
                fails += 1
                out.append("LOGO FAIL  " + line + (f"  | fills its card: {', '.join(s[1] for s in over)}" if over else "") +
                           "  -> size by visible ink, not the file box (badge ~60-65 % of a wordmark's width)")
            else:
                out.append("LOGO OK    " + line)

print("\n".join(out) or "no logo groups found")
print("LOGO BALANCE OK" if not fails else f"LOGO BALANCE FAIL: {fails}")
sys.exit(1 if fails else 0)
