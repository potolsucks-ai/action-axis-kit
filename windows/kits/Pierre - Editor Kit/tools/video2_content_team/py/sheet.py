# contact sheet of every png in a folder: python sheet.py <folder> <out.jpg>
import sys, glob, os
from PIL import Image, ImageDraw
fs = sorted(glob.glob(os.path.join(sys.argv[1], "*.png"))); W, H = 640, 360; n = 3
rows = (len(fs) + n - 1) // n
s = Image.new("RGB", (W * n, H * rows), (0, 0, 0))
for i, f in enumerate(fs):
    im = Image.open(f).convert("RGB").resize((W, H)); ImageDraw.Draw(im).text((8, 6), os.path.basename(f), fill=(255, 0, 0)); s.paste(im, ((i % n) * W, (i // n) * H))
s.save(sys.argv[2], quality=86); print(len(fs))
