"""aa_motion_strip.py <PROJ> [comp ...] : contact strips of the 8 fps stills from AX.motionFrames, with the time under every frame.
Writes PROJ/_axis/qc/motion/<comp>_strip.jpg. LOOK at every strip before a comp is shown (hard rule 26):
does each thing appear when it is said, in place, then hold still? does anything drift, slide, pop or sit empty?"""
import glob, os, sys
from PIL import Image, ImageDraw

proj = sys.argv[1]; base = os.path.join(proj, "_axis", "qc", "motion")
comps = sys.argv[2:] or sorted(d for d in os.listdir(base) if os.path.isdir(os.path.join(base, d)))
for c in comps:
    fs = sorted(glob.glob(os.path.join(base, c, "f*.png")))
    if not fs: print("no stills:", c); continue
    sp = os.path.join(base, c, "_step.txt"); dt = float(open(sp).read()) if os.path.exists(sp) else 0.125
    W, cols = 480, 8; im0 = Image.open(fs[0]); H = int(W * im0.height / im0.width); rows = (len(fs) + cols - 1) // cols
    out = Image.new("RGB", (cols * W, rows * (H + 18)), (30, 30, 30)); dr = ImageDraw.Draw(out)
    for i, f in enumerate(fs):
        im = Image.open(f).convert("RGBA"); bg = Image.new("RGBA", im.size, (90, 110, 120, 255)); bg.alpha_composite(im)   # overlays on grey
        x, y = (i % cols) * W, (i // cols) * (H + 18); out.paste(bg.convert("RGB").resize((W, H)), (x, y))
        dr.text((x + 4, y + H + 2), "%.3fs" % (i * dt), fill=(230, 230, 230))
    p = os.path.join(base, c + "_strip.jpg"); out.save(p, quality=85); print(p, len(fs))
