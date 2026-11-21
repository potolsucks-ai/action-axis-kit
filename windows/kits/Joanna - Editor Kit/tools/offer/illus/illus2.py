"""Batch 2 illustration parts (scenes A-K): charcoal figures + blue objects (photo 'bluify' or constructed).
Sources: assets/illus/src (Pexels, see credits.txt) -> cut (rembg) -> out/<key>_*.png"""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from charcoal import charcoal, streak_noise, rough_alpha, CREAM, OUT
from blue3d import ramp, halftone, paint, smudge, over, save, INK

C = r"F:\Adobe PR X Claude\Joanna\assets\illus\cut" + "\\"
S = r"F:\Adobe PR X Claude\Joanna\assets\illus\src" + "\\"


def bluify(im, height, seed=0, keep_frame=False, outline=True, paper_rim=False):
    """photo cut-out -> shaded crayon-blue object (tone from the photo, ref blue ramp, halftone shade, ink outline)"""
    im = (im if isinstance(im, Image.Image) else Image.open(im)).convert("RGBA")
    k = height / im.height; im = im.resize((max(1, int(im.width * k)), height), Image.LANCZOS)
    x = np.asarray(im).astype(np.float32) / 255; rgb, a = x[..., :3], x[..., 3]
    m = a > 0.5; H, W = m.shape
    if not m.any(): return Image.new("RGBA", im.size)
    L = ndi.gaussian_filter(rgb @ np.array([0.3, 0.59, 0.11]), 1.0)
    u = np.zeros_like(L); o = np.argsort(L[m]); r = np.empty_like(o); r[o] = np.arange(o.size); u[m] = r / max(1, o.size - 1)
    N = streak_noise(H, W, length=31, angle=70, sigma=1.4, seed=seed)
    v = 0.14 + 0.8 * u + (N - 0.5) * 0.3
    col = ramp(v)
    ht = halftone(H, W, np.clip(v + 0.3, 0, 1)); col = col * (1 - 0.3 * ht[..., None] * (v < 0.45)[..., None])
    F = streak_noise(H, W, length=9, angle=70, sigma=0.7, seed=seed + 5)
    fl = np.clip((F - 0.84) * 10, 0, 1) * 0.6; col = col * (1 - fl[..., None]) + CREAM * fl[..., None]
    if outline:   # ink: outer contour + strongest internal edges
        g = np.hypot(ndi.sobel(ndi.gaussian_filter(L, 1.5), 0), ndi.sobel(ndi.gaussian_filter(L, 1.5), 1))
        e = (g > np.percentile(g[m], 93)) & m
        e |= m & ~ndi.binary_erosion(m, iterations=3)
        brk = ndi.gaussian_filter(np.random.default_rng(seed).random((H, W)), 3) > 0.46
        e &= brk; col[e] = col[e] * 0.3 + INK * 0.7
    A = rough_alpha(m.astype(np.float32), seed=seed + 2)
    if paper_rim:
        rim = A.astype(bool) & ~ndi.binary_erosion(A.astype(bool), iterations=4)
        col[rim] = CREAM * 0.9 + col[rim] * 0.1
    out = Image.fromarray((np.clip(np.dstack([col, A]), 0, 1) * 255).astype(np.uint8), "RGBA")
    return out if keep_frame else out.crop(out.getbbox())


def masked(path, mask):
    im = Image.open(path).convert("RGBA"); a = np.asarray(im).copy(); a[..., 3] = (a[..., 3] * mask).astype(np.uint8)
    return Image.fromarray(a, "RGBA")


def combo(path_full, obj_mask, height, seed, blue_amt=0.0):
    """one photo -> charcoal person + blue object, composited at the same scale"""
    full = np.asarray(Image.open(path_full).convert("RGBA")).astype(np.float32)[..., 3] / 255 > 0.5
    person = full & ~obj_mask
    p = charcoal(masked(path_full, person), height, seed=seed, blue_amt=blue_amt, keep_frame=True)
    b = bluify(masked(path_full, obj_mask), height * 2, seed=seed + 1, keep_frame=True)
    b = b.resize(p.size, Image.LANCZOS)
    out = Image.new("RGBA", p.size); out.alpha_composite(b); out.alpha_composite(p)
    return out.crop(out.getbbox())


def sv(img, name):
    img.save(OUT + "\\" + name); print(name, img.size)


if __name__ == "__main__":
    # figures (charcoal)
    sv(charcoal(C + "A_fig.png", 2600, seed=21, blue_amt=0), "A_fig.png")
    sv(charcoal(C + "B_fig.png", 2600, seed=22, blue_amt=0.3), "B_fig.png")
    sv(charcoal(C + "C_fig.png", 2600, seed=23, blue_amt=0), "C_fig.png")
    e = charcoal(C + "E_fig.png", 1500, seed=25, blue_amt=0); ea = np.asarray(e).copy(); hh = ea.shape[0]
    ea[..., 3] = (ea[..., 3] * np.clip((hh * 0.95 - np.arange(hh)) / (hh * 0.35), 0, 1)[:, None]).astype(np.uint8)   # body fades into the dark doorway
    sv(Image.fromarray(ea, "RGBA"), "E_fig.png")
    sv(charcoal(C + "F_fig_human.png", 1600, seed=26, blue_amt=0.3), "F_fig.png")
    sv(charcoal(C + "G_fig.png", 2600, seed=27, blue_amt=0.3), "G_fig.png")
    sv(charcoal(C + "H_fig_human.png", 2400, seed=28, blue_amt=0.3), "H_fig.png")
    sv(charcoal(C + "I_fig.png", 2400, seed=29, blue_amt=0.3), "I_fig.png")
    sv(charcoal(C + "J_fig.png", 2600, seed=30, blue_amt=0), "J_fig.png")
    # K: woman (charcoal) + gift box (blue) from one photo: box = full cut minus person seg
    kf = np.asarray(Image.open(C + "K_fig.png"))[..., 3] > 128
    kh = np.asarray(Image.open(C + "K_fig_human.png"))[..., 3] > 128
    box = ndi.binary_opening(kf & ~ndi.binary_dilation(kh, iterations=3), iterations=4)
    lab, n = ndi.label(box); sz = ndi.sum(box, lab, range(1, n + 1)); box = lab == (1 + np.argmax(sz))
    sv(combo(C + "K_fig.png", box, 2400, 31, blue_amt=0), "K_fig.png")
    # D: woman (charcoal) + sofa (blue) by colour: grey/beige low-saturation upholstery + wooden legs below the seat
    im = Image.open(S + "D_fig.jpg").convert("RGB"); hsv = np.asarray(im.convert("HSV")).astype(np.float32) / 255
    rgb = np.asarray(im).astype(np.float32) / 255; L = rgb @ np.array([0.3, 0.59, 0.11])
    df = np.asarray(Image.open(C + "D_fig.png"))[..., 3] > 128
    lab, n = ndi.label(df); sz = ndi.sum(df, lab, range(1, n + 1)); df = lab == (1 + np.argmax(sz))   # drop the pouf
    sofa = df & (hsv[..., 1] < 0.16) & (L > 0.33) & (L < 0.86)
    ys, xs = np.nonzero(df); ylegs = ys.min() + 0.80 * (ys.max() - ys.min())
    legs = df & (np.mgrid[0:df.shape[0], 0:df.shape[1]][0] > ylegs) & (hsv[..., 0] * 360 < 45) & (hsv[..., 1] > 0.25) & (L > 0.25)
    sofa = ndi.binary_closing(ndi.binary_opening(sofa | legs, iterations=2), iterations=5) & df
    Image.fromarray(np.where(df, 255, 0).astype(np.uint8)).save(C + "D_full_mask.png")
    full = Image.open(C + "D_fig.png").convert("RGBA"); fa = np.asarray(full).copy(); fa[..., 3] = fa[..., 3] * df
    Image.fromarray(fa).save(C + "D_fig_main.png")
    sv(combo(C + "D_fig_main.png", sofa, 1600, 24, blue_amt=0), "D_fig.png")
    from blue3d import smudge
    sh_ = smudge(1400, 160, 700, 80, 690, 60, seed=9, op=0.45); sv(Image.fromarray((np.clip(sh_, 0, 1) * 255).astype(np.uint8), "RGBA"), "shadow.png")
    # objects (bluify photos)
    sv(bluify(C + "A_obj.png", 1500, seed=41, paper_rim=False), "A_obj.png")
    sv(bluify(C + "B_obj.png", 1300, seed=42), "B_obj.png")
    sv(bluify(C + "H_obj.png", 900, seed=43), "H_obj.png")
    cam = Image.open(C + "I_obj.png"); cam = cam.crop((0, 0, cam.width, int(cam.height * 0.62)))
    ca = np.asarray(cam).copy(); h_, w_ = ca.shape[:2]   # no brand on the camera: flatten the label strip
    reg = ca[int(h_ * 0.12):int(h_ * 0.45), :int(w_ * 0.45), :3]; reg[:] = np.median(reg.reshape(-1, 3), 0).astype(np.uint8)
    sv(bluify(Image.fromarray(ca, "RGBA"), 900, seed=44), "I_obj.png")
    sv(bluify(C + "J_obj.png", 1700, seed=45), "J_obj.png")
    # constructed objects
    # C flipchart: board (cream sheet on blue board) + 3 legs
    W, H = 900, 1500
    board = [(80, 120), (820, 120), (820, 1020), (80, 1020)]
    legs = [[(160, 1000), (205, 1000), (110, 1480), (70, 1480)], [(695, 1000), (740, 1000), (830, 1480), (790, 1480)],
            [(430, 1000), (470, 1000), (470, 1440), (430, 1440)]]
    clip = [(60, 70), (840, 70), (840, 140), (60, 140)]
    sv(Image.fromarray((np.clip(paint(W, H, [(l, 0.3) for l in legs] + [(board, 0.62), (clip, 0.3)], paper=False, seed=51), 0, 1) * 255).astype(np.uint8), "RGBA"), "C_obj.png")
    # E door: frame + door leaf swung open (perspective), dark interior
    W, H = 1100, 1900
    frame = [(100, 60), (780, 60), (780, 1860), (100, 1860)]
    inside = [(160, 120), (720, 120), (720, 1860), (160, 1860)]
    leaf = [(720, 120), (1060, 20), (1060, 1890), (720, 1860)]
    f2 = paint(W, H, [(frame, 0.5), (inside, 0.03), (leaf, 0.66)], paper=False, seed=52)
    sv(Image.fromarray((np.clip(f2, 0, 1) * 255).astype(np.uint8), "RGBA"), "E_obj.png")
    # G blue floor ellipse (ref grounds figures on a crayon disc)
    W, H = 2000, 360
    yy, xx = np.mgrid[0:H, 0:W]; m = (((xx - W / 2) / (W / 2 - 20)) ** 2 + ((yy - H / 2) / (H / 2 - 20)) ** 2) < 1
    ell = paint(W, H, [([(0, 0), (W, 0), (W, H), (0, H)], 0.6)], paper=False, seed=53); ell[..., 3] *= m
    sv(Image.fromarray((np.clip(ell, 0, 1) * 255).astype(np.uint8), "RGBA"), "G_obj.png")
    # I tripod legs under the camera
    W, H = 700, 1000
    tl = [[(330, 0), (370, 0), (90, 990), (40, 990)], [(330, 0), (370, 0), (660, 990), (610, 990)], [(335, 0), (365, 0), (365, 940), (335, 940)]]
    sv(Image.fromarray((np.clip(paint(W, H, [(l, 0.3) for l in tl], paper=False, seed=54), 0, 1) * 255).astype(np.uint8), "RGBA"), "I_legs.png")
    # F table for the writer (lower, wider desk)
    W, H = 2300, 700
    Dx, Dy = 100, -70; L_, R_, T = 40, 2160, 100
    faces = [([(L_, T), (R_, T), (R_ + Dx, T + Dy), (L_ + Dx, T + Dy)], 0.88),
             ([(R_, T), (R_ + Dx, T + Dy), (R_ + Dx, T + Dy + 70), (R_, T + 70)], 0.25),
             ([(L_ + 90, T + 70), (R_ - 90, T + 70), (R_ - 90, H), (L_ + 90, H)], 0.38),
             ([(L_, T), (R_, T), (R_, T + 70), (L_, T + 70)], 0.6)]
    sv(Image.fromarray((np.clip(paint(W + 60, H, faces, paper=False, seed=55), 0, 1) * 255).astype(np.uint8), "RGBA"), "F_obj.png")
