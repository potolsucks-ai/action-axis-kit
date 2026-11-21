"""540p ffmpeg preview of the trimmed cut with the planned body layout (NOT the Premiere edit).
usage: render_preview_video.py <keep.json> <workdir> <preview_audio.wav> <out.mp4>"""
import sys, os, json, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

keep, work, audio, out = sys.argv[1:5]
REDO_BOARD = "--redo-board" in sys.argv
FPS = 25
FOOT = "F:/Adobe PR X Claude/allegory1/Footage/"
PROXY = {"C0170": (FOOT + "Proxies/C0170_Proxy.mov", 0.0), "C0171": (FOOT + "Proxies/C0171_Proxy.mov", 1133.76), "C0172": (FOOT + "Proxies/C0172_Proxy.mov", 4950.0)}
MIRO = [(FOOT + "2026-10-03 16-49-24.mp4", 12.40, 1100.12), (FOOT + "2026-10-04 18-44-16.mp4", 1145.64, 5127.00)]
NOT_BOARD = [(0, 12.4), (70.4, 133.5), (237.6, 352.6), (402.6, 422.6), (482.6, 497.6), (754.1, 764.1),
             (1100.12, 2244.0), (3770.8, 3790.2), (4052.3, 4067.3), (4689.2, 4704.2), (5127.0, 99999)]
os.makedirs(work + "/seg", exist_ok=True)
W, H = 960, 540; cx, cy, r = 861, 441, 75
SS = 4
def disc(fill, rr, width=None, blur=0, dy=0):
    im = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    box = [(cx - rr) * SS, (cy - rr + dy) * SS, (cx + rr) * SS, (cy + rr + dy) * SS]
    d.ellipse(box, fill=None if width else fill, outline=fill if width else None, width=int((width or 0) * SS))
    im = im.resize((W, H), Image.LANCZOS)
    return im.filter(ImageFilter.GaussianBlur(blur)) if blur else im
mask = Image.new("L", (W, H), 0); mask.paste(disc((255, 255, 255, 255), r).split()[3]); mask.save(work + "/mask.png")
under = Image.new("RGBA", (W, H), (0, 0, 0, 0)); under.alpha_composite(disc((0, 0, 0, 120), r, blur=11, dy=5)); under.save(work + "/under.png")
over = Image.new("RGBA", (W, H), (0, 0, 0, 0)); over.alpha_composite(disc((255, 255, 255, 38), r + 0.5, width=1)); over.alpha_composite(disc((0x55, 0x04, 0x11, 255), r + 2, width=1.5)); over.save(work + "/over.png")


BOARD_EDIT = json.load(open("F:/Adobe PR X Claude/allegory1/_pipeline/data/board_edit_ranges.json"))
def board_edit(t0, t1): return any(x - 1e-6 <= t0 and t1 <= y + 1e-6 for x, y in BOARD_EDIT)
def board_ok(a, b):
    for x, y in NOT_BOARD:
        if not (y <= a or x >= b) and min(b, y) - max(a, x) > 0.5 * (b - a): return False
    return True


def miro_src(a):
    for f, s, e in MIRO:
        if s <= a < e: return f, s
    return None, None


items = json.load(open(keep, encoding="utf-8"))["items"]
jobs = []
for i, it in enumerate(items):
    seg = f"{work}/seg/{i:04d}.ts"
    n = it["frames"]
    enc = ["-frames:v", str(n), "-an", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "27", "-pix_fmt", "yuv420p", "-r", "25", "-f", "mpegts", seg]
    if it["type"] == "gap":
        cmd = ["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=c=0x252525:s={W}x{H}:r=25"] + enc
    else:
        pf, poff = PROXY[it["clip"]]; a = it["seq_in"] / FPS; b = it["seq_out"] / FPS
        mf, moff = miro_src(a)
        if mf and board_ok(a, b) and b <= [e for f, s, e in MIRO if f == mf][0] and board_edit(it["edit_in"] / FPS, (it["edit_in"] + n) / FPS):
            cy0 = 250 if "10-03" in mf else 200
            fc = (f"[0:v]crop=1476:830:240:{cy0},scale={W}:{H},fps=25,setsar=1,format=rgba[b];"
                  f"[1:v]scale=480:270,setsar=1,format=rgba[a0];color=c=black@0.0:s={W}x{H}:r=25,format=rgba[cv];[cv][a0]overlay=x=621:y=362:shortest=1[a];"
                  f"[2:v]format=gray[m];[a][m]alphamerge[am];[b][3:v]overlay[b1];[b1][am]overlay[b2];[b2][4:v]overlay,format=yuv420p[v]")
            cmd = ["ffmpeg", "-v", "error", "-y", "-ss", f"{a - moff:.3f}", "-i", mf, "-ss", f"{a - poff:.3f}", "-i", pf,
                   "-i", work + "/mask.png", "-i", work + "/under.png", "-i", work + "/over.png", "-filter_complex", fc, "-map", "[v]"] + enc
        else:
            cmd = ["ffmpeg", "-v", "error", "-y", "-ss", f"{a - poff:.3f}", "-i", pf, "-vf", "setsar=1,format=yuv420p"] + enc
    jobs.append((seg, cmd, "-filter_complex" in cmd))


def run(j):
    seg, cmd, board = j
    if os.path.exists(seg) and os.path.getsize(seg) > 0 and not (board and REDO_BOARD): return 0
    return subprocess.run(cmd).returncode


with ThreadPoolExecutor(max_workers=4) as ex:
    rc = list(ex.map(run, jobs))
print("segments", len(jobs), "failed", sum(1 for x in rc if x))
open(work + "/segs.txt", "w").write("\n".join(f"file '{s}'" for s, c, b in jobs))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", work + "/segs.txt", "-c", "copy", work + "/video_only.ts"], check=True)
label = "drawtext=fontfile='C\\:/Windows/Fonts/consola.ttf':text='TRIM PREVIEW (ffmpeg) - not the Premiere edit':fontcolor=white@0.55:fontsize=14:x=16:y=12"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", work + "/video_only.ts", "-i", audio, "-vf", label, "-map", "0:v", "-map", "1:a",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest", out], check=True)
print("ok", out)
