"""Pre-flight check before the GPU phases. usage: python aa_env.py [--gpu-phase]

Checks Python packages, CUDA, ffmpeg, free VRAM, and (with --gpu-phase) that Premiere Pro and After Effects are CLOSED.
Exit code 0 = ready, 1 = something to fix (printed as FIX lines).
"""
import importlib
import shutil
import subprocess
import sys

from aa_common import config, cuda_dlls, set_cache_env

gpu_phase = "--gpu-phase" in sys.argv
fix, ok = [], []

if sys.version_info < (3, 10):
    fix.append(f"Python {sys.version.split()[0]} - install Python 3.11")
for mod, hint in (("numpy", "pip install numpy"), ("faster_whisper", "pip install faster-whisper nvidia-cublas-cu12 nvidia-cudnn-cu12"),
                  ("torch", "pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu121"),
                  ("torchaudio", "pip install torchaudio --index-url https://download.pytorch.org/whl/cu121  (forced alignment)")):
    try:
        importlib.import_module(mod)
        ok.append(mod)
    except Exception as e:  # noqa: BLE001
        fix.append(f"{mod} missing ({e.__class__.__name__}) - {hint}")

for tool in ("ffmpeg", "ffprobe"):
    (ok if shutil.which(tool) else fix).append(tool if shutil.which(tool) else f"{tool} not on PATH - winget install Gyan.FFmpeg")

try:
    import torch
    if torch.cuda.is_available():
        free, total = torch.cuda.mem_get_info()
        ok.append(f"CUDA {torch.cuda.get_device_name(0)} {free / 2**30:.1f}/{total / 2**30:.1f} GB free")
        if free < 3 * 2**30:
            fix.append(f"only {free / 2**30:.1f} GB VRAM free - close GPU apps (Premiere, AE, browsers with video, games)")
    else:
        fix.append("CUDA not available - install the CUDA build of torch (see START HERE.md); CPU works but is ~10x slower")
except Exception:  # noqa: BLE001
    pass

cuda_dlls()
set_cache_env()
if not config().get("cache_dir"):
    fix.append("no cache_dir in ~/.claude/action-axis.json - run install.ps1 -CacheDir D:\\some\\folder (keeps models off C:)")

if gpu_phase:
    out = subprocess.run(["tasklist", "/fo", "csv", "/nh"], capture_output=True, text=True, errors="replace").stdout.lower()
    for exe, name in (("adobe premiere pro.exe", "Premiere Pro"), ("afterfx.exe", "After Effects"), ("aerender.exe", "aerender")):
        if exe in out:
            fix.append(f"{name} is running - save and CLOSE it before the GPU phase (Premiere hangs when the GPU fills)")

for line in ok:
    print("OK  ", line)
for line in fix:
    print("FIX ", line)
print("READY" if not fix else f"{len(fix)} thing(s) to fix")
sys.exit(1 if fix else 0)
