"""Shaded flat-blue objects like the ref: lit top / mid front / dark side faces, crayon drag + crumpled-paper
texture, halftone in the shadows, dark ink outline, torn cream rim on paper objects, charcoal floor smudge.
Usage: python blue3d.py  -> assets/illus/out/steps_paper.png, arrow_paper.png, desk3d.png"""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from charcoal import streak_noise, rough_alpha, CREAM, OUT

TEX = r"F:\Adobe PR X Claude\Joanna\assets\illus\tex\p_479444.jpg"
INK = np.array([22, 30, 52]) / 255.0
RAMP = [(0.0, (9, 34, 84)), (0.42, (26, 102, 214)), (0.68, (40, 150, 254)), (1.0, (170, 212, 255))]


def ramp(v):
    v = np.clip(v, 0, 1); out = np.zeros(v.shape + (3,))
    for (a, ca), (b, cb) in zip(RAMP, RAMP[1:]):
        m = (v >= a) & (v <= b); f = ((v - a) / (b - a))[m][:, None]
        out[m] = (np.array(ca) * (1 - f) + np.array(cb) * f) / 255.0
    return out


def crumple(h, w, seed=0):
    """high-passed crumpled-paper photo, scaled to cover (no tiling seams)"""
    im = Image.open(TEX).convert("L"); k = max(w / im.width, h / im.height) * 1.05
    im = im.resize((int(im.width * k) + 1, int(im.height * k) + 1), Image.LANCZOS)
    t = np.asarray(im).astype(np.float32)[:h, :w] / 255
    hp = t - ndi.gaussian_filter(t, 25)
    return hp / (hp.std() + 1e-6)


def halftone(h, w, level, cell=11):
    """dots whose size grows as level drops (shadows)"""
    yy, xx = np.mgrid[0:h, 0:w]
    u = ((xx + yy) % cell) - cell / 2; v = ((xx - yy) % cell) - cell / 2
    d = np.sqrt(u * u + v * v) / (cell / 2)
    return (d < (1 - level) * 1.1).astype(np.float32)


def paint(W, H, faces, paper=True, seed=0, ink=5):
    """faces: list of (polygon, level). Later faces draw over earlier ones."""
    col = np.zeros((H, W, 3)); A = np.zeros((H, W)); edges = np.zeros((H, W))
    Nc = streak_noise(H, W, length=31 if paper else 61, angle=70, sigma=1.4 if paper else 2.4, seed=seed)
    yy = np.mgrid[0:H, 0:W][0] / H
    Cr = crumple(H, W, seed) if paper else np.zeros((H, W))
    masks = []
    for poly, lev in faces:
        m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).polygon([tuple(p) for p in poly], fill=255)
        masks.append(np.asarray(m) > 127)
    for idx, (poly, lev) in enumerate(faces):
        m = masks[idx]
        v = lev + (Nc - 0.5) * (0.35 if paper else 0.5) + Cr * (0.11 if paper else 0) + (0 if paper else 0.12 * (0.5 - yy))
        c = ramp(v)
        if lev < 0.5:   # halftone in the shade faces (ref paper stairs)
            ht = halftone(H, W, np.clip(v + 0.25, 0, 1))
            c = c * (1 - 0.35 * ht[..., None])
        col[m] = c[m]; A[m] = 1
        e = m ^ ndi.binary_erosion(m, iterations=ink // 2 + 1)
        for later in masks[idx + 1:]: e = e & ~ndi.binary_erosion(later, iterations=2)   # hidden edges stay hidden
        edges = np.maximum(edges, e)
    # paper tooth flecks
    F = streak_noise(H, W, length=9, angle=70, sigma=0.7, seed=seed + 5)
    fl = np.clip((F - 0.83) * 10, 0, 1) * 0.7
    col = col * (1 - fl[..., None]) + CREAM * fl[..., None]
    # ink outline (outer + face seams), slightly broken like a drawn line
    brk = ndi.gaussian_filter(np.random.default_rng(seed).random((H, W)), 3) > 0.47
    e = ndi.binary_dilation(edges > 0, iterations=1) & brk
    col[e] = col[e] * 0.25 + INK * 0.75
    Ar = rough_alpha(A.astype(np.float32), seed=seed + 2)
    if paper:   # torn cream rim
        rim = Ar.astype(bool) & ~ndi.binary_erosion(Ar.astype(bool), iterations=4)
        rim &= ndi.gaussian_filter(np.random.default_rng(seed + 7).random((H, W)), 2) > 0.45
        col[rim] = CREAM * 0.9 + col[rim] * 0.1
    return np.dstack([col, Ar])


def smudge(W, H, cx, cy, rx, ry, seed=0, op=0.38):
    yy, xx = np.mgrid[0:H, 0:W]
    d = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
    a = np.clip(1 - d, 0, 1) ** 1.6 * op
    a *= 0.6 + 0.8 * streak_noise(H, W, length=41, angle=4, sigma=2, seed=seed)
    out = np.zeros((H, W, 4)); out[..., :3] = np.array([40, 38, 36]) / 255; out[..., 3] = np.clip(a, 0, 1)
    return out


def over(base, top):
    a = top[..., 3:4]; b = base[..., 3:4]
    oa = a + b * (1 - a)
    oc = (top[..., :3] * a + base[..., :3] * b * (1 - a)) / np.maximum(oa, 1e-6)
    return np.dstack([oc, oa[..., 0]])


def save(arr, name):
    Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8), "RGBA").save(OUT + "\\" + name)


if __name__ == "__main__":
    # --- paper stair-steps (3 steps rising right), oblique depth up-right
    SW, DX, DY, FLOOR = 560, 150, -110, 1180
    hs = [300, 560, 820]
    W, H = 3 * SW + DX + 80, FLOOR + 60
    faces = []
    for i, h in enumerate(hs):
        x0 = 40 + i * SW; top = FLOOR - h
        faces.append(([(x0, top), (x0 + SW, top), (x0 + SW + DX, top + DY), (x0 + DX, top + DY)], 0.86))   # lit top
        faces.append(([(x0, top), (x0 + SW, top), (x0 + SW, FLOOR), (x0, FLOOR)], 0.50))                     # front
    x3 = 40 + 3 * SW; top3 = FLOOR - hs[-1]
    faces.append(([(x3, top3), (x3 + DX, top3 + DY), (x3 + DX, FLOOR + DY), (x3, FLOOR)], 0.24))              # right side
    img = paint(W, H + 0, faces, paper=True, seed=3)
    base = smudge(W, H, W * 0.5, FLOOR + 10, W * 0.55, 46, seed=1)
    save(over(base, img), "steps_paper.png")
    print("steps top faces y (front edge):", [FLOOR - h for h in hs], "x0:", [40 + i * SW for i in range(3)], "size", W, H)
    # --- paper up-arrow (shaft + head), slight 3D side
    AW, AH = 760, 1000
    sh_w = 300; cx = 330
    front = [(cx - sh_w / 2, AH - 20), (cx + sh_w / 2, AH - 20), (cx + sh_w / 2, 420), (cx + 300, 420), (cx, 60), (cx - 300, 420), (cx - sh_w / 2, 420)]
    side = [(cx + sh_w / 2, AH - 20), (cx + sh_w / 2 + 90, AH - 80), (cx + sh_w / 2 + 90, 380), (cx + 300 + 90, 360), (cx + 90, 20), (cx, 60), (cx + 300, 420), (cx + sh_w / 2, 420)]
    save(paint(AW, AH, [(side, 0.26), (front, 0.62)], paper=True, seed=8), "arrow_paper.png")
    # --- desk (front view, slight top) : top face, slab front, modesty panel, right side
    DW, DH = 2700, 820
    Dx, Dy = 110, -80
    L, R_, T = 60, 2560, 130
    faces = [([(L, T), (R_, T), (R_ + Dx, T + Dy), (L + Dx, T + Dy)], 0.88),
             ([(R_, T), (R_ + Dx, T + Dy), (R_ + Dx, T + Dy + 90), (R_, T + 90)], 0.25),
             ([(L + 120, T + 90), (R_ - 120, T + 90), (R_ - 120, DH), (L + 120, DH)], 0.40),
             ([(L, T), (R_, T), (R_, T + 90), (L, T + 90)], 0.60)]
    save(paint(DW + 60, DH, faces, paper=False, seed=12), "desk3d.png")
    print("desk top front edge y", T, "of", DH)
