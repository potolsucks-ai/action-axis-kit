"""sb_lib.py : drawing primitives for Phase 4 storyboard frames (1920x1080) in the Video 1 light identity.
Static mock-ups only (PIL); the real scenes are built natively in After Effects."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import subprocess, io
FD = "C:/Windows/Fonts/"; FU = "C:/Users/nayee/AppData/Local/Microsoft/Windows/Fonts/"
FONTS = {"reg": FD + "Inter-Regular.ttf", "med": FD + "Inter-Medium.ttf", "semi": FD + "Inter-SemiBold.ttf", "bold": FU + "Inter-Bold.otf",
         "black": FU + "Inter-Black.otf", "mono": FD + "consola.ttf"}
COL = dict(bg=(232, 232, 232), amb=(246, 246, 246), bur=(85, 4, 17), bur2=(138, 10, 34), pill=(45, 45, 45), white=(255, 255, 255), txt=(20, 20, 20),
           kick=(38, 38, 38), sec=(85, 85, 85), mut=(155, 155, 155), hair=(196, 196, 196), blk=(11, 11, 11), green=(46, 125, 50))
W, H = 1920, 1080
_fc = {}


def font(k, size):
    key = (k, size)
    if key not in _fc: _fc[key] = ImageFont.truetype(FONTS[k], size)
    return _fc[key]


def frame_at(src, t):
    """one 1920x1080 frame of the A-roll source at source time t (s)"""
    b = subprocess.run(["ffmpeg", "-v", "error", "-ss", "%.3f" % t, "-i", src, "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
    return Image.open(io.BytesIO(b)).convert("RGB")


def reframe(img, scale=1.0, cx=960, cy=540):
    """Premiere-style Motion: scale about the frame centre, then place the centre at (cx, cy)"""
    if scale == 1.0 and (cx, cy) == (960, 540): return img.copy()
    w, h = int(W * scale), int(H * scale); im = img.resize((w, h), Image.LANCZOS)
    out = Image.new("RGB", (W, H), (0, 0, 0)); out.paste(im, (int(cx - w / 2), int(cy - h / 2))); return out


def light_bg():
    im = Image.new("RGB", (W, H), COL["bg"])
    g = Image.new("L", (W, H), 0); ImageDraw.Draw(g).ellipse([530, 160, 1830, 920], fill=200); g = g.filter(ImageFilter.GaussianBlur(190))
    im.paste(Image.new("RGB", (W, H), COL["amb"]), (0, 0), g); return im


def shadow(base, box, radius, blur=36, off=16, opa=70):
    sh = Image.new("L", (W, H), 0); x0, y0, x1, y1 = box
    ImageDraw.Draw(sh).rounded_rectangle([x0, y0 + off, x1, y1 + off], radius, fill=opa); sh = sh.filter(ImageFilter.GaussianBlur(blur))
    base.paste(Image.new("RGB", (W, H), (0, 0, 0)), (0, 0), sh)


def rrect(d, box, r, fill=None, outline=None, width=1): d.rounded_rectangle(box, r, fill=fill, outline=outline, width=width)


def text(d, xy, s, k="semi", size=44, fill=COL["txt"], anchor="la", track=0):
    f = font(k, size)
    if not track: d.text(xy, s, font=f, fill=fill, anchor=anchor); return d.textlength(s, font=f)
    x, y = xy; tot = sum(d.textlength(ch, font=f) + track for ch in s) - track
    if anchor[0] == "m": x -= tot / 2
    elif anchor[0] == "r": x -= tot
    for ch in s: d.text((x, y), ch, font=f, fill=fill, anchor="l" + anchor[1]); x += d.textlength(ch, font=f) + track
    return tot


def tw(d, s, k, size): return d.textlength(s, font=font(k, size))


def pill(d, x, cy, s, size=44, fill=COL["pill"], fg=COL["white"], k="semi"):
    h = int(size * 1.85); pad = int(size * 0.62); w = int(tw(d, s, k, size) + 2 * pad)
    rrect(d, [x, cy - h / 2, x + w, cy + h / 2], h / 2, fill=fill); d.text((x + pad, cy), s, font=font(k, size), fill=fg, anchor="lm"); return w


def hairline(img, x0, x1, y, col=COL["bur"], h=5):
    w = x1 - x0; m = Image.new("L", (int(w), h), 255); f = int(w * 0.34)
    px = m.load()
    for i in range(int(w)):
        a = 255 if f / 2 <= i <= w - f / 2 else int(255 * max(0, min(i, w - i)) / (f / 2))
        for j in range(h): px[i, j] = a
    img.paste(Image.new("RGB", (int(w), h), col), (int(x0), int(y)), m)


def kicker(img, d, x, y, s, hw=900, center=False):
    text(d, (x, y), s.upper(), "reg", 34, COL["kick"], "mm" if center else "lm", track=1)
    hairline(img, (x - hw / 2) if center else x, (x + hw / 2) if center else x + hw, y + 26)


def circle(d, cx, cy, r, fill=None, outline=None, width=1): d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill, outline=outline, width=width)


def arrow(d, p0, p1, col=COL["pill"], w=5, head=22):
    import math
    d.line([p0, p1], fill=col, width=w); a = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    pts = [p1, (p1[0] - head * math.cos(a - 0.45), p1[1] - head * math.sin(a - 0.45)), (p1[0] - head * math.cos(a + 0.45), p1[1] - head * math.sin(a + 0.45))]
    d.polygon(pts, fill=col)


def person(d, cx, cy, s=1.0, col=COL["pill"]):
    circle(d, cx, cy - 34 * s, 22 * s, fill=col); d.rounded_rectangle([cx - 38 * s, cy - 6 * s, cx + 38 * s, cy + 46 * s], 30 * s, fill=col)


def host_card(img, src_img, box, radius=30, crop=None):
    """the host in a rounded card (crop = source box to show)"""
    x0, y0, x1, y1 = box; cw, ch = x1 - x0, y1 - y0
    crop = crop or (480, 0, 1440, 1080)
    c = src_img.crop(crop); sc = max(cw / c.width, ch / c.height); c = c.resize((int(c.width * sc), int(c.height * sc)), Image.LANCZOS)
    c = c.crop(((c.width - cw) // 2, (c.height - ch) // 2, (c.width - cw) // 2 + cw, (c.height - ch) // 2 + ch))
    shadow(img, box, radius); m = Image.new("L", (cw, ch), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, cw - 1, ch - 1], radius, fill=255)
    img.paste(c, (x0, y0), m)


def host_circle(img, src_img, cx, cy, r, face=(960, 380), zoom=1.0):
    fx, fy = face; half = int(r / zoom * 1.6)
    c = src_img.crop((fx - half, fy - half, fx + half, fy + half)).resize((2 * r, 2 * r), Image.LANCZOS)
    m = Image.new("L", (2 * r, 2 * r), 0); ImageDraw.Draw(m).ellipse([0, 0, 2 * r - 1, 2 * r - 1], fill=255)
    shadow(img, (cx - r, cy - r, cx + r, cy + r), r, blur=24, off=10, opa=60)
    img.paste(c, (cx - r, cy - r), m); ImageDraw.Draw(img).ellipse([cx - r, cy - r, cx + r, cy + r], outline=COL["white"], width=6)


def notes_panel(img, title, lines, tc_str):
    """storyboard page: frame on top (scaled 0.5) + notes below, 1920 wide"""
    page = Image.new("RGB", (1920, 1080 + 520), (250, 250, 250)); page.paste(img, (0, 0))
    d = ImageDraw.Draw(page); y = 1110
    d.text((60, y), tc_str, font=font("mono", 30), fill=COL["bur"]); d.text((420, y), title, font=font("semi", 40), fill=COL["txt"]); y += 64
    for l in lines:
        d.text((60, y), l, font=font("reg", 28), fill=(40, 40, 40)); y += 40
    return page
