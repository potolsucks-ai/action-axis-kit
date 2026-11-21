"""sheet.py <dir>: contact sheets of the review stills in _review/<dir> (overlay comps composited over the host frame at that edit time)."""
import sys, os, re, json, glob, subprocess
from PIL import Image, ImageDraw
R = r"F:/Adobe PR X Claude/template/"
d = R + "_review/" + sys.argv[1] + "/"
T0 = {n: a for n, a, b in json.load(open(R + "_pipeline/data/hook_scenes.json"))}   # written by ae/build_hook.jsx
OVER = {"HOOK_01_PROOF", "HOOK_05_CAMERA"}
TL = json.load(open(R + "_pipeline/data/timeline.json", encoding="utf-8"))["aroll"]
SRC = glob.glob(R + "Footage/*.mp4")[0]
def host(t):
    for nm, a, b, i0 in TL:
        if a <= t < b:
            raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", "%.3f" % (i0 + t - a), "-i", SRC, "-frames:v", "1", "-vf", "scale=1920:1080", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
            return Image.frombytes("RGB", (1920, 1080), raw)
files = sorted(glob.glob(d + "*.png"), key=lambda f: (re.sub(r"_IN_.*", "", os.path.basename(f)), float(re.search(r"_([\d.]+)\.png$", f).group(1))))
files = [f for f in files if "sheet" not in f]
tiles = []
for f in files:
    b = os.path.basename(f); comp = re.sub(r"_IN_.*", "", b); t = float(re.search(r"_([\d.]+)\.png$", b).group(1))
    im = Image.open(f).convert("RGBA")
    if comp in OVER: bg = host(T0[comp] + t).convert("RGBA"); bg.alpha_composite(im); im = bg
    im = im.convert("RGB").resize((960, 540)); ImageDraw.Draw(im).text((10, 8), "%s %.2f (edit %.2f)" % (comp, t, T0[comp] + t), fill=(255, 0, 255))
    tiles.append(im)
for k in range(0, len(tiles), 6):
    sh = Image.new("RGB", (1920, 1620), "white")
    for j, im in enumerate(tiles[k:k + 6]): sh.paste(im, ((j % 2) * 960, (j // 2) * 540))
    sh.save(d + "sheet%d.jpg" % (k // 6 + 1), quality=88)
print(len(tiles), "tiles")
