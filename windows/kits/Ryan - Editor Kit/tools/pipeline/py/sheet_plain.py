"""sheet_plain.py <dir>: contact sheets (2 x 3 tiles) of every PNG in _review/<dir>, sorted by comp + time, no compositing."""
import sys, os, re, glob, time
from PIL import Image, ImageDraw
d = r"F:/Adobe PR X Claude/template/_review/" + sys.argv[1] + "/"
time.sleep(3)   # AE's saveFrameToPng finishes writing asynchronously
files = [f for f in glob.glob(d + "*.png") if "sheet" not in f]
files.sort(key=lambda f: (re.sub(r"_IN_.*", "", os.path.basename(f)), float(re.search(r"_([\d.]+)\.png$", f).group(1))))
tiles = []
for f in files:
    im = Image.open(f).convert("RGB").resize((960, 540)); ImageDraw.Draw(im).text((10, 8), os.path.basename(f), fill=(255, 0, 255)); tiles.append(im)
for k in range(0, len(tiles), 6):
    sh = Image.new("RGB", (1920, 1620), "white")
    for j, im in enumerate(tiles[k:k + 6]): sh.paste(im, ((j % 2) * 960, (j // 2) * 540))
    sh.save(d + "sheet%d.jpg" % (k // 6 + 1), quality=88)
print(len(tiles), "tiles")
