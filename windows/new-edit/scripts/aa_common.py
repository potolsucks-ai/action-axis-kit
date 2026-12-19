"""Shared helpers for the Action Axis scripts: project work folder, ffmpeg/ffprobe, cached 16 kHz audio, CUDA DLLs.

Every script takes the PROJECT folder as its first argument and works in <project>/_axis/.
"""
import hashlib
import json
import math
import os
import shutil
import subprocess
import sys

import numpy as np

SR = 16000  # all analysis audio is 16 kHz mono int16
VIDEO_EXT = {".mp4", ".mov", ".mxf", ".mts", ".m2ts", ".m4v", ".avi", ".mkv"}
AUDIO_EXT = {".wav", ".mp3", ".m4a", ".aif", ".aiff", ".flac"}
SKIP_DIRS = {"_axis", "backups", "backup", "exports", "export", "renders", "render", "ae", "adobe premiere pro auto-save",
             "adobe premiere pro audio previews", "adobe premiere pro video previews", "sfx", "music", "assets", "_cache"}
CONFIG = os.path.join(os.path.expanduser("~"), ".claude", "action-axis.json")
IS_MAC = sys.platform == "darwin"
# how each app shows up in the process list: Windows exe name / macOS executable path inside the .app
APP_PROC = {"premiere": ("adobe premiere pro.exe", ".app/contents/macos/adobe premiere pro"),
            "ae": ("afterfx.exe", ".app/contents/macos/after effects"), "aerender": ("aerender.exe", "/aerender"),
            "ame": ("adobe media encoder.exe", ".app/contents/macos/adobe media encoder")}
APP_NAME = {"premiere": "Premiere Pro", "ae": "After Effects", "aerender": "aerender", "ame": "Media Encoder"}


def process_list():
    """All running processes, lower case (Windows: tasklist image names, macOS: full executable paths)."""
    cmd = ["tasklist", "/fo", "csv", "/nh"] if os.name == "nt" else ["ps", "-axo", "comm="]
    return subprocess.run(cmd, capture_output=True, text=True, errors="replace").stdout.lower()


def app_running(app, procs=None):
    win, mac = APP_PROC[app]
    procs = process_list() if procs is None else procs
    if os.name == "nt":
        return win in procs
    return any(mac in line and "helper" not in line and "crashreporter" not in line for line in procs.splitlines())


def adobe_running(apps=("premiere", "ae", "aerender")):
    procs = process_list()
    return [APP_NAME[a] for a in apps if app_running(a, procs)]


def torch_device(allow_mps=False):
    """cuda (NVIDIA) > mps (Apple GPU, only where the maths is known to work there) > cpu."""
    try:
        import torch
    except ImportError:
        return "cpu"
    if torch.cuda.is_available():
        return "cuda"
    if allow_mps and getattr(torch.backends, "mps", None) is not None and torch.backends.mps.is_available():
        os.environ.setdefault("PYTORCH_ENABLE_MPS_FALLBACK", "1")
        return "mps"
    return "cpu"


def work(project, *sub):
    d = os.path.join(os.path.abspath(project), "_axis", *sub)
    os.makedirs(d, exist_ok=True)
    return d


def load(path, default=None):
    if not os.path.exists(path):
        return default
    with open(path, encoding="utf-8-sig") as f:   # -sig: Windows PowerShell 5.1 writes UTF-8 files with a BOM
        return json.load(f)


def save(path, data):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    os.replace(tmp, path)


def config():
    return load(CONFIG, {}) or {}


def save_config(cfg):
    os.makedirs(os.path.dirname(CONFIG), exist_ok=True)
    save(CONFIG, cfg)


def set_cache_env():
    """Keep model caches off the system drive - uses cache_dir from the config (set by install.ps1 / install.sh) or AA_CACHE."""
    cache = os.environ.get("AA_CACHE") or config().get("cache_dir")
    if cache:
        os.environ.setdefault("HF_HOME", os.path.join(cache, "huggingface"))
        os.environ.setdefault("TORCH_HOME", os.path.join(cache, "torch"))


def cuda_dlls():
    """ctranslate2 (faster-whisper) needs cublas/cudnn DLLs from the nvidia pip wheels on Windows."""
    if os.name != "nt":
        return
    try:
        import nvidia.cublas
        import nvidia.cudnn
    except ImportError:
        return
    for pkg in (nvidia.cublas, nvidia.cudnn):
        b = os.path.join(list(pkg.__path__)[0], "bin")
        if os.path.isdir(b):
            os.add_dll_directory(b)
            os.environ["PATH"] = b + os.pathsep + os.environ["PATH"]


def need(tool):
    p = shutil.which(tool)
    if not p:
        how = "brew install ffmpeg" if IS_MAC else "winget install Gyan.FFmpeg"
        sys.exit(f"{tool} not found on PATH - install ffmpeg ({how}) and reopen the terminal")
    return p


def ffprobe(path):
    out = subprocess.run([need("ffprobe"), "-v", "error", "-print_format", "json", "-show_format", "-show_streams", path],
                         capture_output=True, text=True, encoding="utf-8", errors="replace")
    return json.loads(out.stdout or "{}")


def audio16(project, path):
    """Mono 16 kHz int16 audio of a media file, cached in _axis/audio/<stem>_<hash>.npy."""
    stem = os.path.splitext(os.path.basename(path))[0]
    key = hashlib.md5(os.path.abspath(path).lower().encode("utf-8")).hexdigest()[:8]  # stable across runs
    dst = os.path.join(work(project, "audio"), f"{stem}_{key}.npy")
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(path):
        return np.load(dst, mmap_mode="r")
    cmd = [need("ffmpeg"), "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    a = np.frombuffer(raw, dtype=np.int16).copy()
    np.save(dst, a)
    return a


def roles(project):
    """_axis/project.json written by aa_probe.py (and edited by Claude): roles, fps, size, nested..."""
    p = load(os.path.join(work(project), "project.json"))
    if not p:
        sys.exit("no _axis/project.json - run aa_probe.py first")
    return p


def timeline(cut):
    """Clips in timeline order (cut['hook'] first, then cut['segments']) with integer sequence frames:
    [{file, in, out, frames, start_f, part}].  in/out = source seconds, frames = length in sequence frames."""
    fps = cut["fps"]
    out, f = [], 0
    for part in ("hook", "segments"):
        for s in cut.get(part) or []:
            # OUTWARD rounding: a clip may gain up to one frame at its out-point, never lose one (lost frames clip word tails)
            n = int(math.ceil((s["out"] - s["in"]) * fps - 0.02))
            if n < 1:
                continue
            out.append({"file": s["file"], "in": s["in"], "out": s["in"] + n / fps, "frames": n, "start_f": f, "part": part,
                        "text": s.get("text", "")})
            f += n
    return out


def tc(t, fps=None):
    t = max(0.0, t)
    if fps:
        f = int(round(t * fps))
        r = int(round(fps))
        return f"{f // (r * 3600):02d}:{f // (r * 60) % 60:02d}:{f // r % 60:02d}:{f % r:02d}"
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def norm(word):
    return "".join(ch for ch in word.lower() if ch.isalnum() or ch == "'").strip("'")


# ---------- audio-accurate cut helpers (aa_align / aa_tighten / aa_autofix / aa_qa) ----------
SOFT_END = ("s", "t", "th", "f", "sh", "ch", "k", "p", "x", "ce", "se", "ze", "ts", "ds", "ks", "ps", "ft", "st", "ct", "pt")


def soft_end(word):
    """True when a word ends on a quiet consonant (s / t / th / f ...) whose sound sits below the speech threshold."""
    w = norm(word)
    return bool(w) and w.endswith(SOFT_END)


def transcript_words(project, path):
    """Words of one cam1 file as [start, end, text, prob, aligned?] - start/end are the forced-aligned edges from
    aa_align.py where they exist, Whisper's otherwise. Returns (words, aligned_ok)."""
    stem = os.path.splitext(os.path.basename(path))[0]
    T = load(os.path.join(work(project, "transcripts"), stem + ".json")) or {"words": []}
    al = T.get("aligned") or []
    out = []
    for i, w in enumerate(T["words"]):
        a = al[i] if i < len(al) else None
        if a:
            out.append([a[0], a[1], w[2], w[3], True])
        else:
            out.append([w[0], w[1], w[2], w[3], False])
    return out, bool(T.get("aligned_ok"))


def between_aligned(words):
    """words = [start, end, text, prob, aligned?] in spoken order. Numbers and symbols cannot be aligned and keep Whisper's
    time, which can land before the word in front of them: hold each one between its aligned neighbours. Used for the
    graphics clock (cut_words), not for cutting."""
    out = [list(w) for w in words]
    for i, w in enumerate(out):
        if w[4]:
            continue
        lo = next((out[k][1] for k in range(i - 1, -1, -1) if out[k][4]), None)
        hi = next((out[k][0] for k in range(i + 1, len(out)) if out[k][4]), None)
        if lo is not None:
            w[0] = max(w[0], lo)
        if hi is not None:
            w[0], w[1] = min(w[0], hi), min(w[1], hi)
        w[1] = max(w[1], w[0])
    return out


def env_db10(project, path):
    """10 ms RMS envelope in dBFS of a media file (cached 16 kHz audio)."""
    a = np.asarray(audio16(project, path)).astype(np.float32) / 32768.0
    hop = SR // 100
    n = len(a) // hop
    r = np.sqrt(np.mean(a[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    return 20 * np.log10(r)


def noise_floor(db):
    """Room-tone level: 10th percentile of the 10 ms envelope (clamped so digital silence does not set it)."""
    return float(max(np.percentile(db, 10), -75.0)) if len(db) else -60.0


def fit_to_sound(words, db, thr):
    """Words that kept Whisper times (not aligned) can be stretched over a pause: shrink each one to the frames that
    actually hold sound (> thr dBFS). Aligned words are left exactly as they are."""
    for w in words:
        if w[4]:
            continue
        i0, i1 = int(w[0] * 100), int(w[1] * 100) + 1
        loud = np.nonzero(db[i0:i1] > thr)[0]
        if len(loud):
            w[0], w[1] = max(w[0], (i0 + loud[0]) / 100), min(w[1], (i0 + loud[-1] + 1) / 100)
    return words
