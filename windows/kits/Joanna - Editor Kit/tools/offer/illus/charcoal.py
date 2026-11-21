"""Turn a rembg cut-out photo into the ref's textured charcoal silhouette:
near-black figure, featureless dark skin, grainy streaked highlights, cream lights with a little blue crayon.
Also draws flat-blue crayon objects. Usage: python charcoal.py  (builds the sample set)"""
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

DARK = np.array([31, 29, 27]) / 255.0       # charcoal
CREAM = np.array([240, 234, 224]) / 255.0   # chalk light
BLUE = np.array([40, 150, 254]) / 255.0     # #2896FE
rng = np.random.default_rng(7)
OUT = r"F:\Adobe PR X Claude\Joanna\assets\illus\out"


def streak_noise(h, w, length=13, angle=62, sigma=0.9, seed=0):
    """Paper tooth: fine noise smeared along one stroke direction (crayon / charcoal drag)."""
    r = np.random.default_rng(seed)
    n = ndi.gaussian_filter(r.random((h, w)), sigma)
    k = np.zeros((length, length)); c = length // 2
    a = np.deg2rad(angle)
    for t in np.linspace(-c, c, length * 3):
        k[int(round(c + t * np.sin(a))), int(round(c + t * np.cos(a)))] = 1
    n = ndi.convolve(n, k / k.sum(), mode="reflect")
    coarse = ndi.gaussian_filter(r.random((h, w)), 6)
    n = 0.75 * (n - n.mean()) / n.std() + 0.25 * (coarse - coarse.mean()) / coarse.std()
    return 0.5 + 0.18 * n          # ~0..1, centred 0.5


def rough_alpha(a, seed=1, amt=0.22):
    """Hard, slightly chewed cut-out edge instead of a soft matte."""
    h, w = a.shape
    r = np.random.default_rng(seed)
    n = ndi.gaussian_filter(r.random((h, w)), 1.2)
    n = (n - n.mean()) / n.std()
    e = ndi.gaussian_filter(a, 1.0) + amt * 0.12 * n
    return (e > 0.5).astype(np.float32)


def charcoal(src, height, crop=None, cut_below=None, skin_dark=True, blue_amt=0.35, seed=3, lift=0.0, keep_frame=False):
    im = (src if isinstance(src, Image.Image) else Image.open(src)).convert("RGBA")
    if crop: im = im.crop(crop)
    height *= 2                  # render at 2x, downsample at the end (finer grain)
    s = height / im.height
    im = im.resize((int(im.width * s), height), Image.LANCZOS)
    x = np.asarray(im).astype(np.float32) / 255.0
    rgb, a = x[..., :3], x[..., 3]
    if cut_below is not None:   # fraction of height: drop everything below (stair fragments etc.)
        a[int(cut_below * height):] = 0
    a = (a > 0.5).astype(np.float32)
    lab, nl = ndi.label(a)       # keep the main body only (kills ghosts / stray bits)
    if nl > 1:
        sizes = ndi.sum(a, lab, range(1, nl + 1))
        keep = 1 + np.argsort(sizes)[::-1][:max(1, int((sizes > sizes.max() * 0.02).sum()))]
        a = np.isin(lab, keep).astype(np.float32)
    L = 0.3 * rgb[..., 0] + 0.59 * rgb[..., 1] + 0.11 * rgb[..., 2]
    if skin_dark:                # faces/hands go dark and featureless, like the ref
        hsv = np.asarray(Image.fromarray((rgb * 255).astype(np.uint8)).convert("HSV")).astype(np.float32) / 255
        hue, sat, val = hsv[..., 0] * 360, hsv[..., 1], hsv[..., 2]
        skin = ((hue < 45) | (hue > 340)) & (sat > 0.18) & (sat < 0.75) & (val > 0.25)
        skin = ndi.binary_opening(skin, iterations=2)
        skin = ndi.binary_closing(skin, iterations=6)
        sk = ndi.gaussian_filter(skin.astype(np.float32), 3)
        L = L * (1 - sk) + (0.10 + 0.25 * ndi.gaussian_filter(L, 12)) * sk
    # tone by rank inside the figure (every photo lands on the same charcoal scale)
    Lb = ndi.gaussian_filter(L, 1.0)
    m = a > 0.5
    u = np.zeros_like(Lb); order = np.argsort(Lb[m]); r_ = np.empty_like(order); r_[order] = np.arange(order.size)
    u[m] = r_ / max(1, order.size - 1)
    u = 0.6 * u + 0.4 * np.clip((Lb - 0.15) / 0.75, 0, 1)        # keep some absolute brightness too
    t = np.clip(u + lift, 0, 1) ** 1.5
    N = streak_noise(*L.shape, length=35, sigma=2.6, seed=seed)
    # ref: black figure, grey rubbed-charcoal grain on the form, cream only on real highlights
    mid = np.clip((t - 0.22 + (N - 0.5) * 0.75) * 2.2, 0, 1) * 0.8
    light = np.clip((t - 0.62 + (N - 0.5) * 0.6) * 3.2, 0, 1)
    # dark form lines keep folds / limbs readable
    g = np.hypot(ndi.sobel(ndi.gaussian_filter(L, 2.0), 0), ndi.sobel(ndi.gaussian_filter(L, 2.0), 1))
    g = np.clip(g / (np.percentile(g[m], 97) + 1e-6), 0, 1) ** 1.5
    light = light * (1 - 0.8 * g); mid = mid * (1 - 0.6 * g)
    GREY = np.array([92, 88, 84]) / 255.0
    col = DARK[None, None] * (1 - mid[..., None]) + GREY[None, None] * mid[..., None]
    col = col * (1 - light[..., None]) + CREAM[None, None] * light[..., None]
    if blue_amt:                 # blue crayon only in the mid-tone folds of light clothes
        Nb = streak_noise(*L.shape, length=25, angle=55, sigma=2.0, seed=seed + 4)
        mid = np.exp(-((t - 0.62) / 0.14) ** 2) * np.clip((Nb - 0.55) * 6, 0, 1) * blue_amt * 2.0
        mid = np.clip(ndi.gaussian_filter(mid, 1.0), 0, 1) * light
        col = col * (1 - mid[..., None]) + BLUE[None, None] * mid[..., None]
    A = rough_alpha(a, seed=seed)
    out = Image.fromarray((np.clip(np.dstack([col, A]), 0, 1) * 255).astype(np.uint8), "RGBA")
    if not keep_frame: out = out.crop(out.getbbox())
    return out.resize((out.width // 2, out.height // 2), Image.LANCZOS)


def crayon_fill(mask, color=BLUE, seed=11, tooth=0.22):
    """Flat crayon colour: solid blue, lighter drag strokes, paper tooth flecks showing through."""
    h, w = mask.shape
    N = streak_noise(h, w, length=29, angle=72, sigma=1.4, seed=seed)
    F = streak_noise(h, w, length=11, angle=72, sigma=0.8, seed=seed + 3)
    lightstroke = np.clip((N - 0.55) * 3.0, 0, 0.45)            # pressure: lighter streaks
    darkstroke = np.clip((0.42 - N) * 3.0, 0, 0.25)
    holes = np.clip((F - (1 - tooth * 0.6)) * 9, 0, 1)            # paper tooth
    col = color[None, None] * (1 - darkstroke[..., None] * 0.5)
    lite = color * 0.55 + CREAM * 0.45
    col = col * (1 - lightstroke[..., None]) + lite[None, None] * lightstroke[..., None]
    col = col * (1 - holes[..., None]) + CREAM[None, None] * holes[..., None]
    A = rough_alpha(mask.astype(np.float32), seed=seed + 1)
    return Image.fromarray((np.clip(np.dstack([col, A]), 0, 1) * 255).astype(np.uint8), "RGBA")


def poly_mask(w, h, polys):
    from PIL import ImageDraw
    m = Image.new("L", (w, h), 0); d = ImageDraw.Draw(m)
    for p in polys: d.polygon([tuple(q) for q in p], fill=255)
    return np.asarray(m) > 127


if __name__ == "__main__":
    import os
    os.makedirs(OUT, exist_ok=True)
    C = r"F:\Adobe PR X Claude\Joanna\assets\illus\cut"
    # 1) climber: drop the stair fragment under the shoes
    charcoal(C + r"\16774890_clean.png", 3300, seed=3, blue_amt=0.0).save(OUT + r"\climber.png")
    # 2) client in chair (legs hidden behind the desk later)
    charcoal(C + r"\7877129.png", 2500, seed=5, blue_amt=0.35).save(OUT + r"\client.png")
    print("ok")
