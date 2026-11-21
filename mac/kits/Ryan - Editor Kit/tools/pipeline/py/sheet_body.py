"""sheet_body.py <dir>: contact sheets of the body review stills in _review/<dir>. Overlay comps are composited over the host frame at that edit
time, centred like the body A-roll in Premiere (Motion scale 125 %, position 0.3796 x 0.5)."""
import sys, os, re, json, glob, subprocess
from PIL import Image, ImageDraw
R = r"F:/Adobe PR X Claude/template/"
d = R + "_review/" + sys.argv[1] + "/"
SC = {n: (a, ov) for n, a, b, ov in json.load(open(R + "_pipeline/data/body_scenes.json"))}   # written by ae/build_body.jsx
TL = json.load(open(R + "_pipeline/data/timeline.json", encoding="utf-8"))["aroll"]
SRC = glob.glob(R + "Footage/*.mp4")[0]
def host(t):
    for nm, a, b, i0 in TL:
        if a <= t < b:
            raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", "%.3f" % (i0 + t - a), "-i", SRC, "-frames:v", "1", "-vf", "scale=1920:1080", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
            im = Image.frombytes("RGB", (1920, 1080), raw).resize((2400, 1350))
            bg = Image.new("RGB", (1920, 1080)); bg.paste(im, (round(0.3796 * 1920 - 1200), -135)); return bg
files = [f for f in glob.glob(d + "*.png") if "sheet" not in f]
files.sort(key=lambda f: (re.sub(r"_IN_.*", "", os.path.basename(f)), float(re.search(r"_([\d.]+)\.png$", f).group(1))))
tiles = []
for f in files:
    b = os.path.basename(f); comp = re.sub(r"_IN_.*", "", b); t = float(re.search(r"_([\d.]+)\.png$", b).group(1))
    im = Image.open(f).convert("RGBA"); t0, ov = SC[comp]
    if ov: bg = host(t0 + t).convert("RGBA"); bg.alpha_composite(im); im = bg
    im = im.convert("RGB").resize((960, 540)); ImageDraw.Draw(im).text((10, 8), "%s %.2f (edit %.2f)" % (comp, t, t0 + t), fill=(255, 0, 255))
    tiles.append(im)
for k in range(0, len(tiles), 6):
    sh = Image.new("RGB", (1920, 1620), "white")
    for j, im in enumerate(tiles[k:k + 6]): sh.paste(im, ((j % 2) * 960, (j // 2) * 540))
    sh.save(d + "sheet%d.jpg" % (k // 6 + 1), quality=88)
print(len(tiles), "tiles")
