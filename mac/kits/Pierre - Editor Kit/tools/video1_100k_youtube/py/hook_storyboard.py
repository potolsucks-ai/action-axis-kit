"""Static storyboard of the planned hook graphics drawn at their real coordinates over real A-roll frames (layout QA, not the AE render)."""
import json, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FOOT = "F:/Adobe PR X Claude/allegory1/Footage/Proxies/C0171_Proxy.mov"
OUT = "F:/Adobe PR X Claude/allegory1/_review/hook_storyboard.jpg"
keep = json.load(open("F:/Adobe PR X Claude/allegory1/_pipeline/data/keep_v1.json"))["items"]
SANS = "C:/Windows/Fonts/Inter-SemiBold.ttf"; MONO = "C:/Windows/Fonts/consola.ttf"
BUR, BUR2, CARD, SEC, HAIR = (0x55, 0x04, 0x11), (0x8a, 0x0a, 0x22), (0x2d, 0x2d, 0x2d), (0xa4, 0x9b, 0x9d), (0x2b, 0x2b, 0x2b)
W, H = 1920, 1080

def src_time(edit_t):
    for it in keep:
        if it["type"] == "keep" and it["edit_in"] / 25 <= edit_t < (it["edit_in"] + it["frames"]) / 25:
            return it["seq_in"] / 25 - 1133.76 + (edit_t - it["edit_in"] / 25)
    return None

def frame(edit_t, scale=1.12):
    st = src_time(edit_t)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{st:.3f}", "-i", FOOT, "-frames:v", "1", "-vf", "scale=1920:1080", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    im = Image.frombytes("RGB", (W, H), raw)
    if scale != 1: w, h = int(W * scale), int(H * scale); im = im.resize((w, h)).crop(((w - W) // 2, (h - H) // 2, (w - W) // 2 + W, (h - H) // 2 + H))
    # vignette
    v = Image.new("L", (W, H), 0); d = ImageDraw.Draw(v); d.rectangle([115, 86, W - 115, H - 86], fill=255); v = v.filter(ImageFilter.GaussianBlur(220))
    return Image.composite(im, Image.new("RGB", (W, H), (0, 0, 0)), v.point(lambda p: 90 + p * 165 // 255)).convert("RGBA")

def font(p, s): return ImageFont.truetype(p, s)
def txt(d, xy, s, f, fill, track=0):
    x, y = xy
    if not track: d.text((x, y), s, font=f, fill=fill, anchor="ls"); return d.textlength(s, font=f)
    for ch in s: d.text((x, y), ch, font=f, fill=fill, anchor="ls"); x += d.textlength(ch, font=f) + track
    return x - xy[0]
def card(img, box, r=18, fill=CARD, glow=None):
    if glow:
        g = Image.new("RGBA", img.size, (0, 0, 0, 0)); ImageDraw.Draw(g).rounded_rectangle([box[0] - 30, box[1] - 30, box[2] + 30, box[3] + 30], r + 20, fill=glow + (120,))
        img.alpha_composite(g.filter(ImageFilter.GaussianBlur(50)))
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([box[0], box[1] + 24, box[2], box[3] + 24], r, fill=(0, 0, 0, 140))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(30)))
    ImageDraw.Draw(img).rounded_rectangle(box, r, fill=fill + (255,))

panels = []
# 1) 0.5 s hairline + label
im = frame(0.5); d = ImageDraw.Draw(im); d.line([96, 112, W - 96, 112], fill=(255, 255, 255, 115), width=2); txt(d, (96, 96), "THE EXACT SYSTEM", font(MONO, 30), SEC + (255,), 8); panels.append(("0.5 s  hairline + label", im))
# 2) 1.6 s proof badge card (tilted card at right)
im = frame(1.6); badge = Image.open("F:/Adobe PR X Claude/allegory1/_proofs_png/IMG_5831_upright.png").convert("RGB"); badge.thumbnail((500, 667))
card(im, [1230, 170, 1750, 870], glow=BUR); bx = Image.new("RGBA", badge.size); bx.paste(badge); m = Image.new("L", badge.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, badge.size[0], badge.size[1]], 16, fill=255)
im.paste(badge, (1490 - badge.size[0] // 2, 520 - badge.size[1] // 2), m); panels.append(("1.6 s  proof flash (badge card, 14° tilt in AE)", im))
# 3) 4.9 s counter locked
im = frame(4.9); d = ImageDraw.Draw(im)
g = Image.new("RGBA", im.size, (0, 0, 0, 0)); ImageDraw.Draw(g).rounded_rectangle([40, 700, 800, 930], 24, fill=BUR + (150,)); im.alpha_composite(g.filter(ImageFilter.GaussianBlur(60))); d = ImageDraw.Draw(im)
txt(d, (96, 860), "$100,000", font(SANS, 150), (255, 255, 255, 255), -5)
d.rounded_rectangle([100, 886, 320, 936], 25, fill=BUR + (255,)); txt(d, (124, 920), "PER MONTH", font(MONO, 30), (255, 255, 255, 255), 6); txt(d, (352, 920), "WITH YOUTUBE ALONE", font(MONO, 30), SEC + (255,), 6)
panels.append(("4.9 s  $100,000 counter locks (hook hit)", im))
# 4) 12.6 s advice pills
im = frame(12.6, 1.18); d = ImageDraw.Draw(im); txt(d, (96, 720), "EVERY PIECE OF ADVICE", font(MONO, 30), SEC + (255,), 6); x = 96
for i, s in enumerate(["Thumbnails", "Titles", "Editing"]):
    w = d.textlength(s, font=font(SANS, 44)) + 68; d.rounded_rectangle([x, 762, x + w, 838], 38, fill=(BUR if i == 2 else CARD) + (255,)); txt(d, (x + 34, 815), s, font(SANS, 44), (255, 255, 255, 255), -2); x += w + 18
panels.append(("12.6 s  'better editing' (active pill)", im))
# 5) 16.2 s chart views vs money
im = frame(16.2, 1.18); card(im, [1190, 330, 1830, 850]); d = ImageDraw.Draw(im)
d.line([1230, 800, 1790, 800], fill=HAIR + (255,), width=2); d.line([(1230, 780), (1370, 745), (1500, 670), (1615, 560), (1715, 450), (1790, 380)], fill=(255, 255, 255, 255), width=6, joint="curve")
d.line([(1230, 792), (1790, 790)], fill=BUR2 + (255,), width=6); txt(d, (1650, 372), "VIEWS", font(MONO, 30), (255, 255, 255, 255), 6); txt(d, (1650, 772), "MONEY", font(MONO, 30), BUR2 + (255,), 6)
panels.append(("16.2 s  'more views ... nothing about money'", im))
# 6) 20.8 s Sales
im = frame(20.8); d = ImageDraw.Draw(im); txt(d, (96, 820), "Sales", font(SANS, 140), (255, 255, 255, 255), -5); txt(d, (104, 880), "FROM YOUTUBE", font(MONO, 30), SEC + (255,), 6); panels.append(("20.8 s  'get sales from YouTube'", im))
# 7) 28.0 s chips into the filter gate
im = frame(28.0, 1.2); d = ImageDraw.Draw(im)
g = Image.new("RGBA", im.size, (0, 0, 0, 0)); ImageDraw.Draw(g).rounded_rectangle([1470, 330, 1530, 790], 30, fill=BUR + (200,)); im.alpha_composite(g.filter(ImageFilter.GaussianBlur(25))); d = ImageDraw.Draw(im)
d.rounded_rectangle([1485, 350, 1515, 770], 15, fill=BUR + (255,)); txt(d, (1410, 310), "THAT FILTER", font(MONO, 30), (255, 255, 255, 255), 6)
for lbl, y in [("New strategy", 460), ("New idea", 515)]:
    w = d.textlength(lbl, font=font(SANS, 36)) + 60; d.rounded_rectangle([1470 - w - 30, y - 32, 1440, y + 32], 32, fill=CARD + (255,)); txt(d, (1470 - w, y + 12), lbl, font(SANS, 36), (255, 255, 255, 255), -2)
d.ellipse([1750, 547, 1776, 573], fill=(255, 255, 255, 255)); panels.append(("28.0 s  'put it through that filter'", im))
# 8) 29.3 s TITLE_A
im = Image.new("RGBA", (W, H), (0x25, 0x25, 0x25, 255)); g = Image.new("RGBA", im.size, (0, 0, 0, 0)); ImageDraw.Draw(g).rounded_rectangle([110, 430, 1010, 690], 30, fill=BUR + (160,)); im.alpha_composite(g.filter(ImageFilter.GaussianBlur(110))); d = ImageDraw.Draw(im)
d.line([160, 470, 1760, 470], fill=HAIR + (255,), width=2); txt(d, (160, 440), "SALES FROM YOUTUBE", font(MONO, 30), SEC + (255,), 6); tw = txt(d, (160, 610), "The filter", font(SANS, 128), (255, 255, 255, 255), -4)
d.line([160, 650, 160 + tw, 646], fill=BUR2 + (255,), width=10); panels.append(("29.3 s  TITLE_A hit (after 12 f silence)", im))

cols, tw, th = 4, 640, 360
sheet = Image.new("RGB", (cols * tw, 2 * (th + 30)), (20, 20, 20)); sd = ImageDraw.Draw(sheet)
for i, (lab, im) in enumerate(panels):
    x, y = (i % cols) * tw, (i // cols) * (th + 30); sheet.paste(im.convert("RGB").resize((tw, th)), (x, y + 30)); sd.text((x + 8, y + 7), lab, font=font(MONO, 18), fill=(255, 220, 0))
sheet.save(OUT, quality=88); print("ok", OUT)
