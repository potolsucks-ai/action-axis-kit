"""review.py <dir> <name:T0> ... : composite AE stills (<comp>_<t>.png) over the A-roll frame at edit time T0+t, write <dir>/sheet.jpg"""
import json, sys, os, glob, subprocess, io
from PIL import Image, ImageDraw
ROOT = r"F:/Adobe PR X Claude/If you dont know cash flow"
k = json.load(open(ROOT + "/_pipeline/data/keep.json", encoding="utf-8")); F = k["fps"]
def src_at(t):
    f = t * F
    for o in k["items"]:
        if o["edit_in"] <= f < o["edit_in"] + o["frames"]: return o["clip"], (o["src_in"] + f - o["edit_in"]) / F
def frame(t):
    clip, s = src_at(t)
    png = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{s:.3f}", "-i", ROOT + "/footage/" + clip + ".mp4", "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")
d = sys.argv[1]; T0 = dict(a.split(":") for a in sys.argv[2:])
tiles = []
for p in sorted(glob.glob(d + "/*.png")):
    n = os.path.basename(p)[:-4]
    if n.startswith("comp_"): continue
    comp, t = n.rsplit("_", 1); t = float(t)
    im = Image.open(p).convert("RGBA")
    if comp in T0:
        bg = frame(float(T0[comp]) + t); bg.alpha_composite(im); im = bg
        im.convert("RGB").save(d + "/comp_" + n + ".jpg", quality=90)
    th = im.convert("RGB").resize((640, 360)); ImageDraw.Draw(th).text((8, 6), n, fill=(255, 0, 255)); tiles.append(th)
cols = 3; rows = (len(tiles) + cols - 1) // cols
sheet = Image.new("RGB", (640 * cols, 360 * rows), (40, 40, 40))
for i, t in enumerate(tiles): sheet.paste(t, ((i % cols) * 640, (i // cols) * 360))
sheet.save(d + "/sheet.jpg", quality=88); print("tiles", len(tiles))
