"""Video QC on the GPU: check a finished export for everything an audience (or the client) would notice.
usage: python aa_video_qc.py <video> [--out DIR] [--lang auto|en|bn...] [--expect 1920x1080@25] [--cpu] [--force] [--no-words]

PICTURE  jump cuts on the host (same framing, the head jumps), black frames, glitch / flash frames, corrupt (green) frames,
         duplicate-frame stutter, frozen host, short shots + A-roll flashes between graphics (a graphic not on the cut),
         colour / exposure jumps between clips of the same camera, graphics over the host's head or face
AUDIO    clicks at cuts, drop-outs (dead digital silence), clipping, voice-level and room-tone jumps at cuts,
         words not finished (speech chopped at an edit), long pauses (>= 0.18 s), double takes / restarts,
         loudness vs YouTube -14 LUFS, true peak, music / background too loud under the voice, voice level drift
EXPORT   resolution, frame rate (constant?), codecs, audio format, video vs audio length, opens on the host, black tail,
         decode errors
GPU: NVDEC decode + scale_cuda, torch for the frame maths, faster-whisper large-v3 for the words. Premiere and After
Effects must be closed (the 8 GB card is shared and Premiere hangs when it fills) - the script refuses otherwise.
Writes <out>/report.txt, report.html, issues.json and stills/ (default out: <video folder>/<video name>_QC).
Exit code 0 = no HIGH or MED issue.
"""
import argparse
import glob
import html
import json
import math
import os
import re
import subprocess
import sys
import threading
import time

import numpy as np

from aa_common import config, cuda_dlls, ffprobe, need, norm, set_cache_env, tc

T0 = time.time()
ap = argparse.ArgumentParser()
ap.add_argument("video")
ap.add_argument("--out")
ap.add_argument("--lang", default="auto")
ap.add_argument("--expect", help="e.g. 1920x1080@25 - flag an export that does not match")
ap.add_argument("--cpu", action="store_true", help="no GPU (slow)")
ap.add_argument("--force", action="store_true", help="run on the GPU even with Premiere / AE open")
ap.add_argument("--no-words", action="store_true", help="skip Whisper (no word / pause / repeat checks)")
A = ap.parse_args()


def adobe_running():
    if os.name != "nt":
        return []
    out = subprocess.run(["tasklist", "/fo", "csv", "/nh"], capture_output=True, text=True, errors="replace").stdout.lower()
    return [n for n, exe in (("Premiere Pro", "adobe premiere pro.exe"), ("After Effects", "afterfx.exe")) if exe in out]


if not A.cpu and not A.force:
    running = adobe_running()
    if running:
        sys.exit(f"close {' and '.join(running)} first - the GPU is shared and Premiere hangs when it fills (or use --cpu)")

set_cache_env()
cuda_dlls()
if not A.no_words:
    from faster_whisper import BatchedInferencePipeline, WhisperModel  # noqa: E402
import cv2  # noqa: E402
import torch  # noqa: E402
import torch.nn.functional as F  # noqa: E402

dev = torch.device("cuda" if torch.cuda.is_available() and not A.cpu else "cpu")
ff = need("ffmpeg")
video = os.path.abspath(A.video)
if not os.path.exists(video):
    sys.exit(f"no such file: {video}")

# ---------------------------------------------------------------- probe
info = ffprobe(video)
streams = info.get("streams") or []
vs = next((s for s in streams if s.get("codec_type") == "video" and not (s.get("disposition") or {}).get("attached_pic")), None)
aus = next((s for s in streams if s.get("codec_type") == "audio"), None)
if not vs:
    sys.exit("no video stream")


def rate(s):
    try:
        n_, d_ = (s or "0/1").split("/")
        return float(n_) / float(d_) if float(d_) else 0.0
    except ValueError:
        return 0.0


fps = rate(vs.get("avg_frame_rate")) or rate(vs.get("r_frame_rate")) or 25.0
W0, H0 = int(vs["width"]), int(vs["height"])
rot = 0
for sd in vs.get("side_data_list") or []:
    if "rotation" in sd:
        rot = int(float(sd["rotation"]))
rot = rot or int((vs.get("tags") or {}).get("rotate", 0) or 0)
if abs(rot) % 180 == 90:
    W0, H0 = H0, W0
dur = float((info.get("format") or {}).get("duration") or vs.get("duration") or 0)
if W0 >= H0:
    AW, AH = 384, int(round(384 * H0 / W0 / 2) * 2)
else:
    AW, AH = int(round(384 * W0 / H0 / 2) * 2), 384
FB = AW * AH * 3
TW, TH = 64, max(8, int(round(64 * AH / AW)))  # tiny gray frames for the frame-difference maths

OUT = os.path.abspath(A.out or os.path.join(os.path.dirname(video), os.path.splitext(os.path.basename(video))[0] + "_QC"))
ST = os.path.join(OUT, "stills")
os.makedirs(ST, exist_ok=True)
for old in glob.glob(os.path.join(ST, "*.jpg")) + glob.glob(os.path.join(ST, "*.png")):
    os.remove(old)

HERE = os.path.dirname(os.path.abspath(__file__))
YUNET = next((p for p in (os.path.join(HERE, "..", "assets", "yunet.onnx"), os.path.join(HERE, "yunet.onnx"),
                          os.path.join(config().get("cache_dir") or "", "models", "yunet.onnx")) if os.path.exists(p)), None)
if not YUNET:
    sys.exit("face model missing: new-edit/assets/yunet.onnx (OpenCV face_detection_yunet) - reinstall the kit")
yn = cv2.FaceDetectorYN.create(YUNET, "", (AW, AH), 0.6, 0.3, 20)

issues = []
# who fixes it. "graphics" = Claude's own AE graphics (a graphic off its cut, over the face, empty first frame).
# "editor" = cuts, silences, pauses, audio, grade, export: REPORT ONLY - Claude makes mistakes there, the editor fixes by hand.
GRAPHICS = {"AROLL FLASH", "GRAPHIC FLASH", "GFX OVER FACE", "GFX OVER HEAD", "EMPTY FIRST FRAME", "NOT OPENING ON HOST"}


def issue(t, sev, kind, note, pics=None, owner=None):
    issues.append({"t": round(float(t), 3), "tc": tc(float(t), fps), "sev": sev, "kind": kind, "note": note, "pics": pics or [],
                   "owner": owner or ("graphics" if kind in GRAPHICS else "editor")})


still_n = [0]


def save_still(t, kind, imgs, labels, boxes=None):
    still_n[0] += 1
    tiles = []
    for k, (im, lab) in enumerate(zip(imgs, labels)):
        bgr = cv2.cvtColor(np.ascontiguousarray(im), cv2.COLOR_RGB2BGR)
        if bgr.shape[0] != AH:
            bgr = cv2.resize(bgr, (AW, AH))
        b = boxes[k] if boxes and k < len(boxes) else None
        if b:
            cv2.rectangle(bgr, (int(b[0]), int(b[1])), (int(b[0] + b[2]), int(b[1] + b[3])), (0, 220, 255), 1)
        cv2.rectangle(bgr, (0, 0), (bgr.shape[1], 17), (0, 0, 0), -1)
        cv2.putText(bgr, lab, (4, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (255, 255, 255), 1, cv2.LINE_AA)
        tiles.append(bgr)
        tiles.append(np.full((AH, 4, 3), 255, np.uint8))
    sheet = np.concatenate(tiles[:-1], axis=1)
    name = f"{still_n[0]:03d}_{tc(t, fps).replace(':', '-')}_{kind}.jpg"
    cv2.imwrite(os.path.join(ST, name), sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])
    return "stills/" + name


# ---------------------------------------------------------------- audio + words (background threads)
aud = {}
words = []  # (start, end, text, prob)
SR = 48000
VERBATIM = {"en": "Umm, so, uh, I- I was like, you know, hmm. Let me, uh, let me start again. Okay, so the, the thing is..."}


def audio_job():
    try:
        raw = subprocess.run([ff, "-v", "error", "-nostdin", "-i", video, "-map", "0:a:0", "-ac", "2", "-ar", str(SR),
                              "-f", "f32le", "-"], capture_output=True).stdout
        aud["a48"] = np.frombuffer(raw, np.float32).reshape(-1, 2)
        aud["t_audio"] = time.time() - T0
        if A.no_words:
            return
        from scipy.signal import resample_poly
        a16 = resample_poly(aud["a48"].mean(1), 1, 3).astype(np.float32)
        lang = None if A.lang == "auto" else A.lang
        cuda = dev.type == "cuda"
        model = WhisperModel("large-v3", device="cuda" if cuda else "cpu", compute_type="int8_float16" if cuda else "int8")
        pipe = BatchedInferencePipeline(model)
        segs, inf = pipe.transcribe(a16, language=lang, batch_size=8 if cuda else 2, vad_filter=True, word_timestamps=True,
                                    initial_prompt=VERBATIM.get(lang or "en"), condition_on_previous_text=False)
        for s in segs:
            for w in s.words or []:
                words.append((float(w.start), float(w.end), w.word.strip(), float(w.probability)))
        aud["lang"] = inf.language
        aud["t_words"] = time.time() - T0
        del pipe, model
    except Exception as e:  # noqa: BLE001
        aud["err"] = repr(e)


def ebur_job():
    aud["ebur"] = subprocess.run([ff, "-hide_banner", "-nostats", "-nostdin", "-i", video, "-map", "0:a:0", "-af",
                                  "ebur128=peak=true:framelog=info", "-f", "null", "-"],
                                 capture_output=True, text=True, encoding="utf-8", errors="replace").stderr


threads = []
if aus:
    threads = [threading.Thread(target=audio_job, daemon=True), threading.Thread(target=ebur_job, daemon=True)]
    for th in threads:
        th.start()

# ---------------------------------------------------------------- video pass
GPU_CODECS = {"h264", "hevc", "av1", "vp9", "vp8", "mpeg2video", "mpeg4", "vc1", "mjpeg"}
use_gpu = dev.type == "cuda" and vs.get("codec_name") in GPU_CODECS and rot == 0


def dec_cmd(gpu):
    c = [ff, "-v", "error", "-nostdin"]
    if gpu:
        c += ["-hwaccel", "cuda", "-hwaccel_output_format", "cuda"]
    c += ["-i", video, "-map", "0:v:0", "-an", "-sn", "-dn"]
    vf = (f"scale_cuda={AW}:{AH}:format=yuv420p,hwdownload,format=yuv420p,format=rgb24" if gpu
          else f"scale={AW}:{AH}:flags=area,format=rgb24")
    return c + ["-vf", vf, "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]


BATCH = 48
RING = BATCH + 48
W_ = 6           # half-window for the adaptive cut threshold
LAG = W_ + 4     # frames of look-ahead before a frame is judged
STEP = max(1, int(round(fps * 0.2)))  # face sample every 0.2 s

D, D2, D3, LUM, P99, P01, GREEN, HIST = [], [], [], [], [], [], [], []
tiny_all = []
ring = {}
facec = {}
cuts = []        # accepted picture cuts: dict(i, kind, ...)
changes = []     # every picture change index (cuts + glitch frames), for near-cut tests
suppress = set()
samples = []     # face samples
shot_imgs = {}   # shot number -> small image (colour comparison stills)
glitch_seen = set()
state = {"ref": None, "n": 0}


def fdet(i):
    if i in facec:
        return facec[i]
    img = ring.get(i)
    r = None
    if img is not None:
        _, f = yn.detect(cv2.cvtColor(img, cv2.COLOR_RGB2BGR))
        if f is not None and len(f):
            b = max(f, key=lambda q: q[2] * q[3] * q[14])
            if b[2] >= AW * 0.03 and b[14] >= 0.6:
                r = (float(b[0]), float(b[1]), float(b[2]), float(b[3]), float(b[14]))
    facec[i] = r
    return r


def tiny(i):
    return tiny_all[i // BATCH][i % BATCH].astype(np.float32)


EW, EH = 96, max(16, int(round(96 * AH / AW)))


def edge_map(img):
    g = cv2.cvtColor(cv2.resize(img, (EW, EH), interpolation=cv2.INTER_AREA), cv2.COLOR_RGB2GRAY).astype(np.float32)
    return np.hypot(cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1))


def same_cam(a, b, fs):
    """Edge correlation of the background (person masked out): same camera/room ~0.8-0.95, another camera ~0.2-0.3.
    Exposure / grade changes do not move it, a different room does."""
    m = np.ones((EH, EW), bool)
    for f in fs:
        if f:
            sx, sy = EW / AW, EH / AH
            m[int(max(0, (f[1] - 0.9 * f[3]) * sy)):, int(max(0, (f[0] - 0.9 * f[2]) * sx)):int(min(EW, (f[0] + 1.9 * f[2]) * sx + 1))] = False
    if m.mean() < 0.15:
        m[:] = True
    ea, eb = edge_map(a)[m], edge_map(b)[m]
    ea, eb = ea - ea.mean(), eb - eb.mean()
    return float((ea * eb).sum() / math.sqrt((ea * ea).sum() * (eb * eb).sum() + 1e-6))


SAME = 0.6


def face_lab(img, f):
    x, y, w, h = f[:4]
    c = img[int(max(0, y + 0.25 * h)):int(min(AH, y + 0.8 * h)), int(max(0, x + 0.2 * w)):int(min(AW, x + 0.8 * w))]
    if c.size < 30:
        return None
    lab = cv2.cvtColor(c.astype(np.float32) / 255.0, cv2.COLOR_RGB2Lab).reshape(-1, 3)
    return np.median(lab, axis=0)


def colour_delta(la, lb):
    return float(lb[0] - la[0]), float(math.hypot(lb[1] - la[1], lb[2] - la[2]))


def hist_sim(i, j):
    return float(np.minimum(HIST[i], HIST[j]).sum() / 3.0)


def head_crop(img, f):
    x, y, w, h = f[:4]
    x0, x1 = int(max(0, x - 0.45 * w)), int(min(AW, x + 1.45 * w))
    y0, y1 = int(max(0, y - 0.7 * h)), int(min(AH, y + 1.25 * h))
    if x1 - x0 < 4 or y1 - y0 < 4:
        return None
    return cv2.resize(img[y0:y1, x0:x1], (40, 48), interpolation=cv2.INTER_AREA).astype(np.float32)


def same_place(f, g):
    return (math.hypot(f[0] + f[2] / 2 - g[0] - g[2] / 2, f[1] + f[3] / 2 - g[1] - g[3] / 2) < 0.35 * g[2]
            and 0.87 < f[2] / g[2] < 1.15)


def med_around(i, n):
    nb = [D[k] for k in range(max(1, i - W_), min(n, i + W_ + 1)) if abs(k - i) > 1]
    return float(np.median(nb)) if nb else 0.0


def analyse_cut(i, n):
    A_, B_ = ring[i - 1], ring[i]
    fa, fb = fdet(i - 1), fdet(i)
    c = {"i": i, "t": i / fps, "kind": "cut", "fa": fa, "fb": fb}
    cuts.append(c)
    changes.append(i)
    # short shot: the previous cut is only 1-4 frames back
    if len(cuts) >= 2:
        j = cuts[-2]["i"]
        busy = sum(1 for q in cuts[-6:] if i - q["i"] <= fps * 0.5) >= 5
        if 1 <= i - j <= 4 and not busy and j - 1 in ring:
            fm, fbef = fdet(j), fdet(j - 1)
            nfr = i - j
            pic = save_still(j / fps, "SHORT", [ring[j - 1], ring[j], ring[i]],
                             ["before", f"{nfr} frame(s)", "after"], [fbef, fm, fb])
            if fm and not fbef and not fb:
                issue(j / fps, "HIGH", "AROLL FLASH", f"{nfr} frame(s) of the host flash between two graphics/shots - "
                      "the graphic ends or starts off the cut", [pic])
            elif fm and fbef and fb and same_cam(ring[j - 1], B_, [fbef, fb]) >= SAME and same_cam(ring[j - 1], ring[j], [fbef, fm]) < SAME:
                issue(j / fps, "HIGH", "SPEAKER FLASH", f"{nfr} frame(s) of the other camera/speaker flash between two shots "
                      "of the same person - a stray clip", [pic])
            elif not fm and fbef and fb:
                issue(j / fps, "HIGH", "GRAPHIC FLASH", f"a graphic/shot shows for only {nfr} frame(s) between host shots", [pic])
            else:
                gfx_side = not (fbef and fm and fb)  # a picture without a face on one side = a graphic is involved
                issue(j / fps, "HIGH", "SHORT SHOT", f"a {nfr}-frame shot flashes between two other pictures - a clip or "
                      f"graphic is {nfr} frame(s) off the cut", [pic], owner="graphics" if gfx_side else "editor")
            c["short"] = cuts[-2]["short"] = True
    if fa and fb and fa[4] >= 0.7 and fb[4] >= 0.7:
        s = fb[2] / fa[2]
        shift = math.hypot(fb[0] + fb[2] / 2 - fa[0] - fa[2] / 2, fb[1] + fb[3] / 2 - fa[1] - fa[3] / 2) / fa[2]
        sc = same_cam(A_, B_, [fa, fb])
        if sc < SAME:
            c["kind"] = "angle"
            state["ref"] = None
        elif abs(math.log(s)) > math.log(1.12):
            c["kind"] = "punch"
        else:
            c["kind"] = "jump"
        c.update(shift=shift, scale=s, same=sc)
        if c["kind"] == "jump" and not c.get("short"):
            sev = "HIGH" if shift >= 0.25 or abs(s - 1) >= 0.07 else "MED" if shift >= 0.08 or abs(s - 1) >= 0.04 else "LOW"
            pic = save_still(c["t"], "JUMP", [A_, B_], ["last frame before", "first frame after"], [fa, fb])
            issue(c["t"], sev, "JUMP CUT", f"same framing on both sides, the head jumps {shift * 100:.0f}% of a face width"
                  f"{f' and {abs(s - 1) * 100:.0f}% in size' if abs(s - 1) >= 0.04 else ''} - hide it (punch-in, cutaway, "
                  "graphic) or move the cut", [pic])
        if c["kind"] in ("jump", "punch"):
            la, lb = face_lab(A_, fa), face_lab(B_, fb)
            if la is not None and lb is not None:
                dl, dc = colour_delta(la, lb)
                if abs(dl) >= 6 or dc >= 5:  # webcam auto-exposure wobbles ~4-5 L on its own
                    sev = "HIGH" if abs(dl) >= 9 or dc >= 7 else "MED"
                    pic = save_still(c["t"], "COLOUR", [A_, B_], ["before", "after"], [fa, fb])
                    issue(c["t"], sev, "COLOUR JUMP", f"same camera, skin {'brighter' if dl > 0 else 'darker'} by {abs(dl):.1f} L"
                          f" and colour shift {dc:.1f} across the cut - match the grade of the two clips", [pic])
                    c["colour"] = True
    elif fa and fb:
        c["kind"] = "angle" if same_cam(A_, B_, [fa, fb]) < SAME else "jump?"
        if c["kind"] == "angle":
            state["ref"] = None
    elif not fa and not fb and hist_sim(i - 1, i) > 0.9 and D[i] < 30 and same_cam(A_, B_, []) >= 0.8:
        c["kind"] = "same_noface"
        pic = save_still(c["t"], "SAMESHOT", [A_, B_], ["before", "after"])
        issue(c["t"], "LOW", "B-ROLL JUMP", "cut inside one B-roll / screen shot (same picture both sides) - check it does "
              "not read as a jump", [pic])


def evaluate(i, n):
    if i < 1:
        return
    med = med_around(i, n)
    thr_g = max(5.0, 2.5 * med + 3)
    # one odd frame that returns to the same picture = glitch / flash frame
    if i + 1 < n and i not in suppress and D[i] > thr_g and D[i + 1] > thr_g and D2[i + 1] < min(0.3 * min(D[i], D[i + 1]), 8):
        suppress.update((i, i + 1))
        changes.append(i)
        fo, fn = fdet(i), fdet(i - 1)
        pic = save_still(i / fps, "GLITCH", [ring[i - 1], ring[i], ring[i + 1]], ["before", "odd frame", "after"])
        if fo and not fn:
            issue(i / fps, "HIGH", "AROLL FLASH", "1 frame of the host flashes inside a graphic/shot", [pic])
        else:
            issue(i / fps, "HIGH", "GLITCH FRAME", "one frame differs from the frames on both sides (flash / bad frame)", [pic])
        glitch_seen.add(i)
    if GREEN[i] > 0.2 and i not in glitch_seen and D[i] > thr_g:
        glitch_seen.add(i)
        pic = save_still(i / fps, "CORRUPT", [ring[i - 1], ring[i]], ["before", "this frame"])
        issue(i / fps, "HIGH", "CORRUPT FRAME", f"{GREEN[i] * 100:.0f}% of the frame is decoder-green - bad render / bad media", [pic])
    cut_thr = max(9.0, 3.0 * med + 4)
    if i not in suppress and D[i] > cut_thr and D[i] >= D[i - 1] and (i + 1 >= n or D[i] >= D[i + 1]):
        analyse_cut(i, n)


def sample(s):
    img = ring.get(s)
    if img is None:
        return
    f = fdet(s)
    rec = {"i": s, "f": f, "shot": len(cuts)}
    samples.append(rec)
    if any(abs(c - s) <= 2 for c in changes[-6:]):
        rec["skip"] = True
        return
    ref = state["ref"]
    if f and f[4] >= 0.7:
        lab = face_lab(img, f)
        if lab is not None and f[4] >= 0.8:
            rec["lab"] = lab
            if rec["shot"] not in shot_imgs:
                shot_imgs[rec["shot"]] = (img.copy(), f)
        crop = head_crop(img, f)
        if crop is None:
            return
        if ref and s - ref["i"] <= 3 * fps and same_place(f, ref["f"]):
            changed = np.abs(crop - ref["crop"]).max(axis=2) > 60
            # only count changed pixels that look like a graphic: saturated, non-skin colour (head turns / hands are skin, hair, wall)
            hsv = cv2.cvtColor(np.clip(crop, 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV)
            hue = hsv[..., 0].astype(int) * 2
            gfx = (hsv[..., 1] > 115) & (hsv[..., 2] > 90) & (hue > 45) & (hue < 320)
            frac = float((changed & gfx).mean())
            if frac > 0.08:
                rec["over"], rec["frac"], rec["ref"], rec["img"] = "head", frac, ref, img.copy()
                return
        state["ref"] = {"i": s, "f": f, "crop": crop, "img": img.copy()}
    elif ref and s - ref["i"] <= 4 * fps and same_cam(img, ref["img"], [ref["f"]]) >= 0.75:
        rec["over"], rec["ref"], rec["img"] = "face", ref, img.copy()


def read_batch(proc):
    ba = bytearray(FB * BATCH)
    mv = memoryview(ba)
    got = 0
    while got < len(ba):
        r = proc.stdout.readinto(mv[got:])
        if not r:
            break
        got += r
    k = got // FB
    return np.frombuffer(ba, np.uint8, count=k * FB).reshape(k, AH, AW, 3) if k else None


def video_pass(gpu):
    proc = subprocess.Popen(dec_cmd(gpu), stdout=subprocess.PIPE, stderr=subprocess.PIPE, bufsize=FB * 4)
    err = []
    threading.Thread(target=lambda: err.extend(proc.stderr.read().decode("utf-8", "replace").splitlines()), daemon=True).start()
    n = checked = 0
    tail = None
    expect = max(1, int(dur * fps))
    nxt = 0.1
    while True:
        arr = read_batch(proc)
        if arr is None:
            break
        k = len(arr)
        xt = torch.from_numpy(arr).to(dev)
        with torch.no_grad():
            xf = xt.permute(0, 3, 1, 2).float()
            g = 0.299 * xf[:, 0] + 0.587 * xf[:, 1] + 0.114 * xf[:, 2]
            ti = F.adaptive_avg_pool2d(g[:, None], (TH, TW))[:, 0]
            cat = torch.cat([tail, ti]) if tail is not None else torch.cat([ti[:1].repeat(3, 1, 1), ti])
            d1 = (cat[3:] - cat[2:-1]).abs().mean((1, 2))
            d2 = (cat[3:] - cat[1:-2]).abs().mean((1, 2))
            d3 = (cat[3:] - cat[:-3]).abs().mean((1, 2))
            tail = cat[-3:]
            small = F.avg_pool2d(g[:, None], 2)[:, 0].flatten(1)
            q = torch.quantile(small, torch.tensor([0.01, 0.99], device=dev), dim=1)
            r_, g_, b_ = xf[:, 0], xf[:, 1], xf[:, 2]
            green = ((r_ < 25) & (b_ < 25) & (g_ > 100) & (g_ < 175)).float().mean((1, 2))
            qq = F.avg_pool2d(xf, 4)
            idx = (qq / 16).long().clamp(0, 15).flatten(2)
            h = torch.zeros(k, 3, 16, device=dev).scatter_add_(2, idx, torch.ones_like(idx, dtype=torch.float32))
            h = h / idx.shape[2]
        D.extend(d1.cpu().tolist())
        D2.extend(d2.cpu().tolist())
        D3.extend(d3.cpu().tolist())
        LUM.extend(g.mean((1, 2)).cpu().tolist())
        P01.extend(q[0].cpu().tolist())
        P99.extend(q[1].cpu().tolist())
        GREEN.extend(green.cpu().tolist())
        HIST.extend(list(h.cpu().numpy()))
        tiny_all.append(ti.round().clamp(0, 255).byte().cpu().numpy())
        for j in range(k):
            ring[n + j] = arr[j]
        n += k
        for old in [x for x in ring if x < n - RING]:
            del ring[old]
        while checked < n - LAG:
            evaluate(checked, n)
            if checked >= 2 and (checked - 2) % STEP == 0:
                sample(checked - 2)
            checked += 1
        if n / expect >= nxt:
            print(f"  picture {min(100, n * 100 // expect)}%  ({time.time() - T0:.0f} s)", flush=True)
            nxt += 0.1
    proc.wait()
    while checked < n:
        evaluate(checked, n)
        if checked >= 2 and (checked - 2) % STEP == 0:
            sample(checked - 2)
        checked += 1
    for s in range(max(0, n - 2), n):
        if s % STEP == 0:
            sample(s)
    return n, err


print(f"QC {os.path.basename(video)}  {W0}x{H0} {fps:.3f} fps {dur / 60:.1f} min  ({'GPU' if use_gpu else 'CPU'} decode, "
      f"{dev.type} maths)", flush=True)
nframes, dec_err = video_pass(use_gpu)
if nframes == 0 and use_gpu:
    print("  GPU decode failed - falling back to CPU decode", flush=True)
    use_gpu = False
    nframes, dec_err = video_pass(False)
if nframes == 0:
    sys.exit("could not decode any frame:\n" + "\n".join(dec_err[:5]))
t_video = time.time() - T0
print(f"  picture done: {nframes} frames, {len(cuts)} cuts in {t_video:.0f} s", flush=True)
first_face = facec.get(0)
first_img = None

# ---------------------------------------------------------------- picture: whole-file checks
D_ = np.array(D)
LUM_, P99_, P01_ = np.array(LUM), np.array(P99), np.array(P01)
black = (LUM_ < 18) & (P99_ < 40)


def runs(mask):
    m = np.concatenate([[False], mask, [False]]).astype(np.int8)
    st = np.nonzero(np.diff(m) == 1)[0]
    en = np.nonzero(np.diff(m) == -1)[0]
    return list(zip(st, en))


for a, b in runs(black):
    nb = b - a
    if a == 0:
        issue(0, "HIGH", "OPENS ON BLACK", f"the video starts with {nb} black frame(s) ({nb / fps:.2f} s) - frame 1 should be the host")
    elif b >= nframes:
        issue(a / fps, "MED" if nb / fps > 0.5 else "LOW", "BLACK TAIL", f"{nb / fps:.2f} s of black at the end")
    else:
        issue(a / fps, "HIGH" if nb <= 6 else "MED", "BLACK FRAMES",
              f"{nb} black frame(s) ({nb / fps:.2f} s){' - a gap in the timeline?' if nb <= 6 else ' - intended fade to black?'}")

face_at = {r["i"]: r["f"] for r in samples}
sample_idx = np.array(sorted(face_at)) if face_at else np.array([0])


def near_change(i, w=2):
    return any(abs(c - i) <= w for c in changes)


def host_near(i, win=None):
    win = win or STEP
    k = np.searchsorted(sample_idx, i)
    for j in (k - 1, k, k + 1):
        if 0 <= j < len(sample_idx) and abs(sample_idx[j] - i) <= win and face_at.get(int(sample_idx[j])):
            return True
    return False


# a still host still changes a little every frame (0.05-0.4 here); an exact repeat is ~0.00
SAMEF = 0.02
dups = [i for i in range(1, nframes - 1) if D[i] < SAMEF and D[i - 1] > 0.3 and D[i + 1] > 0.3 and host_near(i)]
if len(dups) >= 10 and np.std(np.diff(dups)) < 0.25 * np.mean(np.diff(dups)):
    issue(dups[0] / fps, "HIGH", "STUTTER", f"a repeated frame every ~{np.mean(np.diff(dups)):.0f} frames on the host "
          f"({len(dups)} in total) - frame-rate mismatch between footage and sequence/export")
elif dups:
    per_min = {}
    for i in dups:
        per_min.setdefault(int(i / fps // 60), []).append(i)
    for mnt, lst in per_min.items():
        issue(lst[0] / fps, "LOW", "DUPLICATE FRAMES", f"{len(lst)} single repeated frame(s) on the host in this minute "
              f"(at {', '.join(tc(i / fps, fps)[3:] for i in lst[:6])}) - usually dropped frames in the webcam/source recording")
np.savez_compressed(os.path.join(OUT, "frame_diff.npz"), d=D_.astype(np.float32))
# frozen host: >= 4 identical frames while the host is on screen
for a, b in runs(D_ < SAMEF):
    if b - a >= 4 and host_near((a + b) // 2, int(fps)):
        ln = (b - a) / fps
        issue(a / fps, "HIGH" if ln >= 0.5 else "MED", "FROZEN HOST", f"the picture of the host is frozen for {b - a} frames "
              f"({ln:.2f} s){' right before a cut - freeze-frame tail of a clip?' if near_change(b) else ''}")

# graphics over the head / face (episodes of >= 2 consecutive flagged samples)
eps, cur = [], []
for r in samples:
    if r.get("skip"):
        continue
    if r.get("over"):
        if cur and r["i"] - cur[-1]["i"] > 2 * STEP:
            eps.append(cur)
            cur = []
        cur.append(r)
    elif cur:
        eps.append(cur)
        cur = []
if cur:
    eps.append(cur)
for ep in eps:
    if len(ep) >= 2:
        face_hit = sum(1 for e in ep if e["over"] == "face") >= len(ep) / 2
        mid = ep[len(ep) // 2]
        pic = save_still(ep[0]["i"] / fps, "OVERFACE", [ep[0]["ref"]["img"], ep[0]["img"], mid["img"]],
                         ["host before", "graphic on", "later"], [ep[0]["ref"]["f"], ep[0].get("f"), mid.get("f")])
        if face_hit:
            issue(ep[0]["i"] / fps, "HIGH", "GFX OVER FACE", f"the host's face is covered for ~{(ep[-1]['i'] - ep[0]['i']) / fps + 0.2:.1f} s "
                  "while the shot behind is still the host (graphic over the face? or the host turned away)", [pic])
        else:
            issue(ep[0]["i"] / fps, "MED", "GFX OVER HEAD", f"something covers part of the host's head/face for "
                  f"~{(ep[-1]['i'] - ep[0]['i']) / fps + 0.2:.1f} s - keep graphics in the empty zone", [pic])

# colour of each host shot against the other shots of the same camera angle
shots = {}
for r in samples:
    if "lab" in r and r["f"]:
        shots.setdefault(r["shot"], []).append(r)
angles, reps = {}, []
for sh in sorted(shots):
    if sh not in shot_imgs:
        continue
    img, f = shot_imgs[sh]
    key = next((k_ for k_, (rimg, rf) in enumerate(reps) if same_cam(img, rimg, [f, rf]) >= SAME), None)
    if key is None:  # a new camera (background not seen before)
        reps.append((img, f))
        key = len(reps) - 1
    # same camera but a much bigger / smaller face = a punch-in; keep it with its own size class
    angles.setdefault((key, round(math.log(f[2] / AW) / math.log(1.25))), []).append(
        (sh, np.median([q["lab"] for q in shots[sh]], axis=0)))
flag_colour_cut = {c["i"] for c in cuts if c.get("colour")}
cut_by_shot = {k + 1: c for k, c in enumerate(cuts)}
for key, lst in angles.items():
    if len(lst) < 3:
        continue
    ref_lab = np.median([q[1] for q in lst], axis=0)
    typical = min(lst, key=lambda q: float(np.abs(q[1] - ref_lab).sum()))[0]
    for sh, lab in lst:
        dl, dc = colour_delta(ref_lab, lab)
        if (abs(dl) >= 7 or dc >= 6) and cut_by_shot.get(sh, {}).get("i") not in flag_colour_cut:
            t0 = cut_by_shot[sh]["t"] if sh in cut_by_shot else 0.0
            pics = []
            if typical in shot_imgs and sh in shot_imgs:
                pics = [save_still(t0, "GRADE", [shot_imgs[typical][0], shot_imgs[sh][0]], ["usual look", "this clip"],
                                   [shot_imgs[typical][1], shot_imgs[sh][1]])]
            issue(t0, "HIGH" if abs(dl) >= 9 or dc >= 8 else "MED", "COLOUR OFF",
                  f"this clip's skin is {'brighter' if dl > 0 else 'darker'} by {abs(dl):.1f} L, colour shift {dc:.1f}, vs the "
                  "other clips of the same camera - grade mismatch", pics)

# ---------------------------------------------------------------- audio checks
for th in threads:
    th.join()
cut_t = np.array([c["t"] for c in cuts])
abrupt_t = np.array([])
if aus and "a48" in aud and len(aud["a48"]):
    a48 = aud["a48"]
    x = torch.from_numpy(np.ascontiguousarray(a48.mean(1))).to(dev)
    HOP = 120  # 2.5 ms blocks
    nb = len(x) // HOP
    blk = x[:nb * HOP].view(nb, HOP)
    with torch.no_grad():
        env = (10 * torch.log10((blk ** 2).mean(1) + 1e-12)).cpu().numpy()
        pk = blk.abs().max(1).values.cpu().numpy()
        y = torch.zeros_like(x)
        y[2:] = x[2:] - 2 * x[1:-1] + x[:-2]
        yb = y[:nb * HOP].view(nb, HOP)
        ypk = yb.abs().max(1).values
        yrms = torch.sqrt((yb ** 2).mean(1) + 1e-14)
        pad = F.pad(yrms[None, None], (10, 10), mode="replicate")[0, 0]
        base = pad.unfold(0, 21, 1).median(1).values[:nb]
        ratio = (ypk / (base + 1e-6)).cpu().numpy()
        ypk = ypk.cpu().numpy()
        del y, yb, x, blk
    clip_i = np.nonzero((np.abs(a48) >= 0.999).any(1))[0]
    BT = HOP / SR
    n10 = nb // 4
    env10 = 10 * np.log10(np.mean(10 ** (env[:n10 * 4].reshape(n10, 4) / 10), axis=1) + 1e-12)
    live = env10[env10 > -95]
    floor = float(max(np.percentile(live, 10), -80)) if len(live) else -80.0
    # local speech peak per second (95th percentile)
    sec = max(1, len(env10) // 100)
    spk_s = np.array([np.percentile(env10[k * 100:(k + 1) * 100], 95) for k in range(sec)])

    def spk(t):
        return float(spk_s[min(len(spk_s) - 1, max(0, int(t)))])

    def lvl(t0, t1):
        a_, b_ = int(max(0, t0) / BT), int(max(0, t1) / BT)
        return float(10 * np.log10(np.mean(10 ** (env[a_:max(a_ + 1, b_)] / 10)) + 1e-12))

    # channels
    rl = float(np.sqrt(np.mean(a48[:, 0] ** 2)) + 1e-12)
    rr = float(np.sqrt(np.mean(a48[:, 1] ** 2)) + 1e-12)
    if 20 * abs(math.log10(rl / rr)) > 20:
        issue(0, "HIGH", "ONE CHANNEL", f"audio is only in the {'left' if rl > rr else 'right'} channel - pan it centre / make it mono")
    elif rl > 1e-4 and rr > 1e-4:
        cor = float(np.corrcoef(a48[::7, 0], a48[::7, 1])[0, 1])
        if cor < -0.5:
            issue(0, "MED", "PHASE", f"left and right are out of phase (correlation {cor:.2f}) - the voice cancels on mono speakers")
    # clipping
    if len(clip_i):
        groups = np.split(clip_i, np.nonzero(np.diff(clip_i) > SR // 4)[0] + 1)
        for gq in groups[:30]:
            if len(gq) >= 3:
                issue(gq[0] / SR, "HIGH", "CLIPPING", f"{len(gq)} clipped samples - distortion; lower that clip / add a limiter")
    # drop-outs: dead digital silence in the middle of the programme
    dead = pk < 3e-5
    drops = [(a, b) for a, b in runs(dead) if (b - a) >= 12 and a * BT > 0.5 and b * BT < dur - 0.5]
    if len(drops) > 40:
        issue(drops[0][0] * BT, "MED", "GATED AUDIO", f"{len(drops)} dead-silent gaps - the audio is gated / has holes with no room tone")
    else:
        for a, b in drops:
            ln = (b - a) * BT
            issue(a * BT, "HIGH" if ln >= 0.1 else "MED", "DROPOUT", f"{ln * 1000:.0f} ms of dead digital silence - a gap between "
                  "audio clips with no room tone", ["wave:%.3f" % (a * BT)])
    drop_edges = np.array([e * BT for ab in drops for e in ab])
    # abrupt ends: voice level falls to the floor within 10 ms (natural speech decays slower) = an edit cutting a sound
    k = np.arange(4, nb - 5)
    pre = np.max(np.stack([env[k - j] for j in range(1, 5)]), axis=0)
    post = np.max(np.stack([env[k + j] for j in range(1, 5)]), axis=0)
    spk_k = spk_s[np.minimum(len(spk_s) - 1, (k * BT).astype(int))]
    # the voice must be at (near) full level when it stops - a tail that has already faded is a clean cut
    hit = k[(pre >= np.maximum(floor + 25, spk_k - 9)) & (post <= floor + 8)]
    ab_t = []
    for hk in hit:
        t = hk * BT
        if not ab_t or t - ab_t[-1] > 0.05:
            ab_t.append(t)
    abrupt_t = np.array(ab_t)
    edits = np.sort(np.concatenate([cut_t, abrupt_t, drop_edges]))

    def near(arr, t, w):
        if not len(arr):
            return False
        j = np.searchsorted(arr, t)
        return any(0 <= q < len(arr) and abs(arr[q] - t) <= w for q in (j - 1, j))

    # clicks
    cand = np.nonzero((ratio > 12) & (ypk > 0.02))[0]
    last = -1.0
    nclick = 0
    for ck in cand:
        t = ck * BT
        if t - last < 0.05:
            continue
        last = t
        if near(edits, t, 1.5 / fps):
            issue(t, "HIGH" if ratio[ck] > 25 else "MED", "CLICK AT CUT", f"a click/pop where two audio clips meet "
                  f"(spike {ratio[ck]:.0f}x the local level) - add a 2-frame audio crossfade", ["wave:%.3f" % t])
            nclick += 1
        elif ratio[ck] > 40 and ypk[ck] > 0.08:
            issue(t, "LOW", "CLICK?", f"sharp spike {ratio[ck]:.0f}x the local level (click, mouth noise or a hard transient)",
                  ["wave:%.3f" % t])
    # level + room-tone jumps across each cut
    cam_change = {round(c["t"], 3) for c in cuts if c["kind"] == "angle"}
    for t in cut_t:
        a_, b_ = int(max(0, t - 0.6) * 100), int(t * 100 - 3)
        c_, d_ = int(t * 100 + 3), int(min(len(env10) / 100, t + 0.6) * 100)
        if b_ - a_ < 20 or d_ - c_ < 20:
            continue
        thr_v = max(floor + 15, spk(t) - 25)
        bv, av = env10[a_:b_], env10[c_:d_]
        # voice level: 2 s each side (a quiet sentence tail right before the cut must not count as the level)
        lb_, la_ = env10[int(max(0, t - 2.0) * 100):b_], env10[c_:int(min(len(env10) / 100, t + 2.0) * 100)]
        vb, va = lb_[lb_ > thr_v], la_[la_ > thr_v]
        if len(vb) >= 40 and len(va) >= 40:
            jump = float(np.percentile(va, 80) - np.percentile(vb, 80))
            if abs(jump) >= 7:
                other = round(float(t), 3) in cam_change
                issue(t, "HIGH" if abs(jump) >= 11 else "MED", "LEVEL JUMP", f"the voice gets {abs(jump):.0f} dB "
                      f"{'louder' if jump > 0 else 'quieter'} across the cut{' (the other speaker)' if other else ''} - "
                      "match clip gain", ["wave:%.3f" % t])
        qb, qa = bv[bv <= floor + 8], av[av <= floor + 8]
        bb, aa = bv[bv < thr_v], av[av < thr_v]
        if len(bb) >= 8 and len(aa) >= 8:
            rj = float(np.median(aa) - np.median(bb))
            if abs(rj) >= 6 and (len(qb) >= 4 or len(qa) >= 4):
                other = round(float(t), 3) in cam_change
                issue(t, "LOW" if other else "MED", "ROOM TONE JUMP", f"the background/room tone changes {abs(rj):.0f} dB at the cut"
                      f"{' (to another camera/mic - expected, a short crossfade softens it)' if other else ' - add room tone or a short crossfade'}",
                      ["wave:%.3f" % t])
else:
    env = env10 = np.zeros(1)
    floor = -80.0
    BT = 0.0025
    if aus:
        issue(0, "HIGH", "AUDIO", "the audio stream could not be decoded: " + aud.get("err", "?"))

# ---------------------------------------------------------------- word checks (Whisper)
words.sort()
wn = [norm(w[2]) for w in words]


def context(t, span=1.6):
    out = []
    put = False
    for (s, e, w, p) in words:
        if s > t + span:
            break
        if e < t - span:
            continue
        if not put and s >= t:
            out.append("|")
            put = True
        out.append(w)
    if not put:
        out.append("|")
    return " ".join(out)


if words and "a48" in aud:
    starts = np.array([w[0] for w in words])

    def word_at(t, before=0.12, after=0.05):
        j = np.searchsorted(starts, t)
        best = None
        for q in range(max(0, j - 3), min(len(words), j + 2)):
            s, e, w, p = words[q]
            if s < t + after and e > t - before:
                if best is None or abs(e - t) < abs(words[best][1] - t):
                    best = q
        return best

    for t in abrupt_t:
        q = word_at(t)
        wd = f" '{words[q][2]}'" if q is not None else ""
        issue(t, "HIGH", "WORD CUT", f"the voice stops dead at an edit{wd} - the word is not finished; extend the out-point "
              f"to the end of the sound  [{context(t)}]", ["wave:%.3f" % t])
    for t in cut_t:
        if len(abrupt_t) and np.min(np.abs(abrupt_t - t)) < 0.04:
            continue
        pre_l, early, post_l = lvl(t - 0.015, t - 0.0025), lvl(t - 0.05, t - 0.035), lvl(t + 0.0025, t + 0.0125)
        voiced = max(floor + 22, spk(t) - 15)
        q = word_at(t, 0.08, 0.06)
        # an audio edit: the level falls >= 10 dB within ~5 ms of the cut while the voice was still sounding
        if pre_l >= voiced and pre_l - early > -4 and pre_l - post_l >= 10 and q is not None:
            issue(t, "MED", "WORD CUT?", f"the voice drops {pre_l - post_l:.0f} dB right at the cut while still sounding - end of "
                  f"'{words[q][2]}' clipped?  [{context(t)}]", ["wave:%.3f" % t])
            continue
        j = np.searchsorted(starts, t - 0.05)
        if (j < len(words) and abs(words[j][0] - t) <= 0.05 and post_l >= voiced and post_l - pre_l >= 10
                and lvl(t + 0.0025, t + 0.0075) >= voiced and words[j][3] < 0.6):
            issue(t, "MED", "WORD START CUT?", f"'{words[j][2]}' starts at full level right on the cut - start of the word "
                  f"clipped?  [{context(t)}]", ["wave:%.3f" % t])
            continue
        q = word_at(t, 0.0, 0.0)
        if q is not None and words[q][0] < t - 0.03 and words[q][1] > t + 0.03 and words[q][3] < 0.4:
            issue(t, "LOW", "MUSHY WORD", f"'{words[q][2]}' runs across the cut and is unclear  [{context(t)}]", ["wave:%.3f" % t])
    for q, (s, e, w, p) in enumerate(words):
        if len(w) > 1 and w.endswith("-") and q + 1 < len(words):
            issue(s, "MED", "RESTART", f"half a word '{w}' then a restart  [{context(s)}]", ["wave:%.3f" % s])
    # long pauses
    for q in range(len(words) - 1):
        s1, e1 = words[q][1], words[q + 1][0]
        gap = e1 - s1
        if gap < 0.18 or gap > 2.5:
            if gap > 2.5 and s1 > 1:
                issue(s1, "LOW", "NO SPEECH", f"{gap:.1f} s without speech (music / graphic section?)")
            continue
        a_, b_ = int(max(0, s1 - 0.1) * 100), int((e1 + 0.1) * 100)
        seg = env10[a_:b_]
        thr = max(floor + 10, spk(s1) - 25)
        quiet = [(x_, y_) for x_, y_ in runs(seg < thr)]
        longest = max((y_ - x_ for x_, y_ in quiet), default=0) / 100
        if longest >= 0.1:
            ln, note = longest, ""
        elif len(seg) and np.all(seg >= thr):
            ln, note = gap * 0.8, " (music under the voice - length approximate)"
        else:
            continue
        if ln >= 0.18:
            sev = "HIGH" if ln >= 0.6 else "MED" if ln >= 0.3 else "LOW"
            issue(s1, sev, "PAUSE", f"{ln:.2f} s pause{note} - trim to ~0.1 s  [{context(s1 + ln / 2)}]", ["wave:%.3f" % (s1 + ln / 2)])
    # double takes / restarts / stutters
    used = set()
    toks = []  # (word, start, dash) - dash = Whisper wrote a break "-" / "..." right after it (a restart marker)
    for q in range(len(words)):
        raw = words[q][2]
        if wn[q]:
            toks.append([wn[q], words[q][0], raw.endswith(("-", "—", "...")), raw.rstrip().endswith((".", "?", "!"))
                         and not raw.endswith("...")])
        elif toks and raw.strip() in ("-", "—", "–", "..."):
            toks[-1][2] = True
    OK1 = {"very", "no", "so", "really", "yeah", "yes", "bye", "ha", "go", "that", "had", "do", "is", "it"}
    for i in range(len(toks)):
        if i in used:
            continue
        for L in (6, 5, 4, 3, 2, 1):
            found = False
            for gap in range(0, 1 if L == 1 else 2 if L == 2 else 8):
                j = i + L + gap
                if j + L > len(toks):
                    break
                if [t_[0] for t_ in toks[j:j + L]] == [t_[0] for t_ in toks[i:i + L]] and toks[j][1] - toks[i][1] < (3 if L <= 2 else 10):
                    if L == 1 and toks[i][0] in OK1:
                        break
                    dash = any(t_[2] for t_ in toks[i:j])
                    if L <= 2 and not dash and gap > 0:
                        continue  # "spin the content, spin the images" - parallel phrasing, not a restart
                    phrase = " ".join(t_[0] for t_ in toks[i:i + L])
                    if L >= 3:  # repeated across a full stop = rhetoric ("not the hard part. The hard part is...")
                        rhet = any(t_[3] for t_ in toks[i:j]) and not dash
                        kind, sev = ("DOUBLE TAKE", "MED") if (dash or gap <= 1) and not rhet else ("REPEATED PHRASE", "LOW")
                    else:
                        kind, sev = ("RESTART", "MED") if L == 2 else ("STUTTER", "LOW")
                    issue(toks[i][1], sev, kind, f"'{phrase}' said twice  [{context(toks[j][1])}]", ["wave:%.3f" % toks[j][1]])
                    used.update(range(i, j + L))
                    found = True
                    break
            if found:
                break

# ---------------------------------------------------------------- loudness + mix balance
ebur = aud.get("ebur") or ""
I_ = re.findall(r"I:\s+(-?[\d.]+) LUFS", ebur)
LRA = re.findall(r"LRA:\s+(-?[\d.]+) LU", ebur)
TP = re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", ebur)
lufs = float(I_[-1]) if I_ else None
tpk = float(TP[-1]) if TP and TP[-1] != "-inf" else None
if lufs is not None:
    if lufs < -16:
        issue(0, "MED", "TOO QUIET", f"integrated loudness {lufs:.1f} LUFS - YouTube target is about -14; raise by {-14 - lufs:.1f} dB")
    elif lufs > -12:
        issue(0, "MED", "TOO LOUD", f"integrated loudness {lufs:.1f} LUFS - YouTube turns it down; aim for about -14")
if tpk is not None and tpk > -1:
    issue(0, "HIGH" if tpk > 0 else "MED", "TRUE PEAK", f"true peak {tpk:.1f} dBTP (> -1) - add a limiter at -1 dBTP")
ST_ = [(float(t), float(s)) for t, s in re.findall(r"t:\s*([\d.]+)\s+TARGET:.*?S:\s*(-?[\d.]+)\s", ebur)]
if words and len(env10) > 100:
    n10 = len(env10)
    sp = np.zeros(n10, bool)
    gp = np.zeros(n10, bool)
    for q, (s, e, w, p) in enumerate(words):
        sp[int(s * 100 + 2):int(e * 100 - 2)] = True
        if q + 1 < len(words):
            g0, g1 = e, words[q + 1][0]
            if 0.08 <= g1 - g0 <= 0.6:
                gp[int(g0 * 100 + 4):int(g1 * 100 - 4)] = True
    gp &= ~sp
    bad = []
    voice_w = []
    for w0 in range(0, n10, 2000):
        m_s, m_g = sp[w0:w0 + 2000], gp[w0:w0 + 2000]
        e_ = env10[w0:w0 + 2000]
        if m_s.sum() >= 30:
            voice_w.append((w0 / 100, float(np.percentile(e_[m_s], 80))))
        if m_s.sum() >= 30 and m_g.sum() >= 15:
            ratio_ = float(np.percentile(e_[m_s], 80) - np.median(e_[m_g]))
            if ratio_ < 12:
                bad.append((w0 / 100, ratio_))
    for t, r_ in bad:
        issue(t, "HIGH" if r_ < 8 else "MED", "MUSIC TOO LOUD", f"the music/background is only {r_:.0f} dB under the voice in this "
              "20 s (aim for 18 dB or more) - duck the music")
    if len(voice_w) >= 4:
        med_v = float(np.median([v for _, v in voice_w]))
        for t, v in voice_w:
            if abs(v - med_v) >= 4:
                issue(t, "MED", "VOICE LEVEL", f"the voice is {abs(v - med_v):.0f} dB {'louder' if v > med_v else 'quieter'} "
                      "here than in the rest of the video - even out the clip gain")
    if ST_:
        st_t = np.array([q[0] for q in ST_])
        st_v = np.array([q[1] for q in ST_])
        spk_on = sp[np.minimum(n10 - 1, (st_t * 100).astype(int))]
        speech_s = float(np.median(st_v[spk_on & (st_v > -70)])) if (spk_on & (st_v > -70)).any() else None
        if speech_s is not None:
            for q in range(len(words) - 1):
                g0, g1 = words[q][1], words[q + 1][0]
                if g1 - g0 >= 4:
                    m = (st_t > g0 + 1) & (st_t < g1)
                    if m.any() and float(np.median(st_v[m])) > speech_s + 3:
                        issue(g0, "MED", "MUSIC SECTION LOUD", f"the music-only part is {float(np.median(st_v[m])) - speech_s:.0f} LU "
                              "louder than the voice sections")

# ---------------------------------------------------------------- export checks
vcodec, acodec = vs.get("codec_name"), (aus or {}).get("codec_name")
if abs(rate(vs.get("r_frame_rate")) - rate(vs.get("avg_frame_rate"))) > 0.01:
    issue(0, "MED", "VARIABLE FPS", f"variable frame rate (r {vs.get('r_frame_rate')} vs avg {vs.get('avg_frame_rate')}) - export constant")
if not any(abs(fps - s) < 0.01 for s in (23.976, 24, 25, 29.97, 30, 47.952, 48, 50, 59.94, 60)):
    issue(0, "MED", "ODD FPS", f"{fps:.3f} fps is not a standard frame rate")
if A.expect:
    m = re.match(r"(\d+)x(\d+)(?:@([\d.]+))?", A.expect)
    if m:
        if (int(m.group(1)), int(m.group(2))) != (W0, H0):
            issue(0, "HIGH", "WRONG SIZE", f"export is {W0}x{H0}, expected {m.group(1)}x{m.group(2)}")
        if m.group(3) and abs(float(m.group(3)) - fps) > 0.01:
            issue(0, "HIGH", "WRONG FPS", f"export is {fps:.3f} fps, expected {m.group(3)}")
if not aus:
    issue(0, "HIGH", "NO AUDIO", "the file has no audio stream")
else:
    if int(aus.get("sample_rate") or 0) not in (48000, 0):
        issue(0, "LOW", "SAMPLE RATE", f"audio is {aus.get('sample_rate')} Hz (48000 is standard for video)")
    if int(aus.get("channels") or 2) == 1:
        issue(0, "LOW", "MONO", "audio is mono (fine for YouTube, but stereo is standard)")
    vd, ad = float(vs.get("duration") or dur), float(aus.get("duration") or dur)
    if abs(vd - ad) > 0.2:
        issue(min(vd, ad), "MED", "LENGTH MISMATCH", f"video {vd:.2f} s vs audio {ad:.2f} s - one ends early")
if (vs.get("pix_fmt") or "").find("10") >= 0 or vs.get("color_transfer") in ("smpte2084", "arib-std-b67"):
    issue(0, "LOW", "10-BIT/HDR", f"{vs.get('pix_fmt')} {vs.get('color_transfer') or ''} - check it does not look washed out on YouTube")
br = float((info.get("format") or {}).get("bit_rate") or 0) / 1e6
if br and br < (35 if max(W0, H0) >= 3000 else 8 if max(W0, H0) >= 1900 else 4):
    issue(0, "LOW", "LOW BITRATE", f"{br:.1f} Mbps is low for a {W0}x{H0} upload")
if abs(nframes - dur * fps) > max(3, 0.01 * dur * fps):
    issue(0, "MED", "FRAME COUNT", f"decoded {nframes} frames, the file says {dur * fps:.0f} - dropped/variable frames?")
if dec_err:
    issue(0, "HIGH", "DECODE ERRORS", f"{len(dec_err)} decoder error line(s): {dec_err[0][:160]}")
if not black[0]:
    if P99_[0] - P01_[0] < 6:
        issue(0, "HIGH", "EMPTY FIRST FRAME", "frame 1 is one flat colour - it should show content (the host)")
    elif not first_face:
        issue(0, "MED", "NOT OPENING ON HOST", "frame 1 does not show the host (opens on a graphic / B-roll)")

# ---------------------------------------------------------------- waveform stills for the audio issues
if "a48" in aud:
    mono = aud["a48"].mean(1)


def wave_still(t, kind, label):
    s0, s1 = int(max(0, t - 0.6) * SR), int(min(len(mono), (t + 0.6) * SR))
    seg = mono[s0:s1]
    Wd, Hd = 900, 200
    img = np.full((Hd, Wd, 3), 255, np.uint8)
    if len(seg) < Wd:
        return None
    ch = seg[:len(seg) // Wd * Wd].reshape(Wd, -1)
    mn, mx = ch.min(1), ch.max(1)
    sc = max(0.05, float(np.abs(seg).max()))
    mid = 100
    for c in cut_t[(cut_t > t - 0.6) & (cut_t < t + 0.6)]:
        xx = int((c - (t - 0.6)) / 1.2 * Wd)
        cv2.line(img, (xx, 18), (xx, 175), (200, 200, 200), 1)
    for xx in range(Wd):
        cv2.line(img, (xx, int(mid - mx[xx] / sc * 75)), (xx, int(mid - mn[xx] / sc * 75)), (90, 60, 30), 1)
    xx = int((t - (t - 0.6)) / 1.2 * Wd)
    cv2.line(img, (xx, 18), (xx, 175), (0, 0, 230), 1)
    cv2.putText(img, f"{tc(t, fps)}  {label}", (6, 13), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (0, 0, 0), 1, cv2.LINE_AA)
    for (s, e, w, p) in words:
        if t - 0.6 <= s <= t + 0.6:
            xx = int((s - (t - 0.6)) / 1.2 * Wd)
            cv2.putText(img, w, (xx, 192), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (0, 120, 0) if p >= 0.6 else (0, 0, 200), 1, cv2.LINE_AA)
    still_n[0] += 1
    name = f"{still_n[0]:03d}_{tc(t, fps).replace(':', '-')}_{kind}.png"
    cv2.imwrite(os.path.join(ST, name), img)
    return "stills/" + name


for it in issues:
    it["pics"] = [p for p in (wave_still(float(p[5:]), it["kind"].replace(" ", "").replace("?", ""), it["kind"])
                              if p.startswith("wave:") else p for p in it["pics"]) if p]

# ---------------------------------------------------------------- report
ORDER = {"HIGH": 0, "MED": 1, "LOW": 2}
issues.sort(key=lambda q: (q["t"], ORDER[q["sev"]]))
cnt = {s: sum(1 for q in issues if q["sev"] == s) for s in ORDER}
kinds = {}
for q in issues:
    kinds[q["kind"]] = kinds.get(q["kind"], 0) + 1
took = time.time() - T0
head = (f"{os.path.basename(video)}\n{W0}x{H0} | {fps:.3f} fps | {dur / 60:.1f} min | video {vcodec} | audio {acodec} | "
        f"{len(cuts)} picture cuts\nloudness {lufs if lufs is not None else '?'} LUFS, true peak {tpk if tpk is not None else '?'} dBTP, "
        f"LRA {LRA[-1] if LRA else '?'} LU | words {len(words)} ({aud.get('lang', '-')})\n"
        f"QC took {took:.0f} s ({'GPU' if use_gpu else 'CPU'} decode, {dev.type})"
        f"{'  | Whisper error: ' + aud['err'] if aud.get('err') else ''}\n"
        f"{cnt['HIGH']} HIGH, {cnt['MED']} MED, {cnt['LOW']} LOW:  " + ", ".join(f"{k} {v}" for k, v in sorted(kinds.items(), key=lambda q: -q[1])))
with open(os.path.join(OUT, "report.txt"), "w", encoding="utf-8") as f:
    f.write(head + "\n")
    for title, owner, sevs in (("FOR THE EDITOR - cuts / silences / pauses / audio / grade / export. REPORT ONLY: Claude does "
                                "not fix these", "editor", ("HIGH", "MED")),
                               ("GRAPHICS - Claude's own AE graphics (off the cut, over the face, empty first frame)",
                                "graphics", ("HIGH", "MED")),
                               ("LOW - check", None, ("LOW",))):
        f.write(f"\n== {title} ==\n")
        for q in issues:
            if q["sev"] in sevs and (owner is None or q["owner"] == owner):
                f.write(f"{q['tc']}  {q['sev']:4s}  {q['kind']:18s} {q['note']}  {' '.join(q['pics'])}\n")
with open(os.path.join(OUT, "issues.json"), "w", encoding="utf-8") as f:
    json.dump({"video": video, "fps": fps, "size": [W0, H0], "duration": dur, "lufs": lufs, "true_peak": tpk,
               "cuts": [{"t": round(c["t"], 3), "kind": c["kind"]} for c in cuts], "issues": issues}, f, indent=1)
COL = {"HIGH": "#c62828", "MED": "#e08a00", "LOW": "#7a7a7a"}
rows = []
for q in issues:
    imgs = "".join(f'<a href="{html.escape(p)}"><img src="{html.escape(p)}" loading="lazy"></a>' for p in q["pics"])
    rows.append(f'<tr class="{q["sev"]}"><td class="tc">{q["tc"]}</td><td><b style="color:{COL[q["sev"]]}">{q["sev"]}</b></td>'
                f'<td><b>{html.escape(q["kind"])}</b><br><small>{"editor" if q["owner"] == "editor" else "graphics"}</small></td>'
                f'<td>{html.escape(q["note"])}<div>{imgs}</div></td></tr>')
page = f"""<!doctype html><html><head><meta charset="utf-8"><title>QC report</title><style>
body{{font:14px/1.45 system-ui,Segoe UI,sans-serif;margin:24px;background:#fafafa;color:#111}}pre{{background:#fff;padding:12px;border:1px solid #ddd}}
table{{border-collapse:collapse;width:100%;background:#fff}}td{{border-bottom:1px solid #e5e5e5;padding:8px;vertical-align:top}}
td.tc{{font-family:Consolas,monospace;white-space:nowrap}}img{{max-height:150px;margin:6px 6px 0 0;border:1px solid #ccc}}
button{{margin-right:6px;padding:4px 10px}}</style></head><body><h2>QC report</h2><pre>{html.escape(head)}</pre>
<p><button onclick="f('')">All</button><button onclick="f('LOW')">HIGH + MED</button><button onclick="f('x')">HIGH only</button></p>
<table>{''.join(rows)}</table><script>function f(m){{document.querySelectorAll('tr').forEach(r=>{{r.style.display=
(m==='LOW'&&r.classList.contains('LOW'))||(m==='x'&&!r.classList.contains('HIGH'))?'none':''}})}}</script></body></html>"""
with open(os.path.join(OUT, "report.html"), "w", encoding="utf-8") as f:
    f.write(page)
print(head)
print(f"-> {os.path.join(OUT, 'report.txt')}  (+ report.html, stills/)")
sys.exit(1 if cnt["HIGH"] or cnt["MED"] else 0)
