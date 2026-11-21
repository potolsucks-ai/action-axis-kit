"""aa_clipsearch.py index <folder|file> ... [--every 2]      embed frames (CLIP) into <index>.npz   (GPU, Premiere/AE closed)
   aa_clipsearch.py find "hands typing on a laptop" [-n 8]  top matching moments across everything indexed

Search footage by description for B-roll on story cues. Index lives in <cache_dir>/clipindex.
Model: openai/clip-vit-base-patch32 via transformers (~0.6 GB, cached in _cache). Frames grabbed with ffmpeg every
--every seconds (default 2), 224 px - cheap. Results are 'file  mm:ss' to drop into Premiere."""
import glob, json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
from aa_common import config, need, set_cache_env
set_cache_env()
import numpy as np
import torch
from PIL import Image
from transformers import CLIPModel, CLIPProcessor

IDX = os.path.join(os.environ.get("AA_CACHE") or config().get("cache_dir") or os.path.expanduser("~/AA_cache"), "clipindex")
os.makedirs(IDX, exist_ok=True)
MODEL = "openai/clip-vit-base-patch32"
dev = "cuda" if torch.cuda.is_available() else "cpu"
a = sys.argv[1:]
mode = a[0]
model = CLIPModel.from_pretrained(MODEL).to(dev).eval().half() if dev == "cuda" else CLIPModel.from_pretrained(MODEL).eval()
proc = CLIPProcessor.from_pretrained(MODEL)


def embed_images(imgs):
    with torch.no_grad():
        x = proc(images=imgs, return_tensors="pt")["pixel_values"].to(dev)
        if dev == "cuda": x = x.half()
        f = model.get_image_features(pixel_values=x)
        if not torch.is_tensor(f): f = f.pooler_output
        return torch.nn.functional.normalize(f.float(), dim=-1).cpu().numpy()


if mode == "index":
    every = float(a[a.index("--every") + 1]) if "--every" in a else 2.0
    paths = []
    for p in [x for x in a[1:] if not x.startswith("--") and x != str(every)]:
        paths += [p] if os.path.isfile(p) else [f for e in ("mp4", "mov", "mxf", "mkv") for f in glob.glob(os.path.join(p, "**", f"*.{e}"), recursive=True)]
    for p in paths:
        key = os.path.join(IDX, os.path.basename(p) + ".npz")
        if os.path.exists(key): print("skip", p); continue
        tmp = os.path.join(IDX, "_f"); os.makedirs(tmp, exist_ok=True)
        for f in glob.glob(tmp + "/*.jpg"): os.remove(f)
        subprocess.run([need("ffmpeg"), "-v", "error", "-i", p, "-vf", f"fps=1/{every},scale=-2:224", "-q:v", "4", tmp + "/%06d.jpg"], check=True)
        files = sorted(glob.glob(tmp + "/*.jpg"))
        embs = np.concatenate([embed_images([Image.open(f).convert("RGB") for f in files[i:i + 64]]) for i in range(0, len(files), 64)]) if files else np.zeros((0, 512))
        np.savez(key, emb=embs, t=np.arange(len(files)) * every, path=p)
        print(f"indexed {os.path.basename(p)}: {len(files)} frames")
elif mode == "find":
    n = int(a[a.index("-n") + 1]) if "-n" in a else 8
    q = a[1]
    with torch.no_grad():
        t = proc(text=[q], return_tensors="pt", padding=True).to(dev)
        f = model.get_text_features(**t)
        if not torch.is_tensor(f): f = f.pooler_output
        qv = torch.nn.functional.normalize(f.float(), dim=-1).cpu().numpy()[0]
    hits = []
    for z in glob.glob(IDX + "/*.npz"):
        d = np.load(z, allow_pickle=True)
        if len(d["emb"]):
            for s, tt in zip(d["emb"] @ qv, d["t"]): hits.append((float(s), str(d["path"]), float(tt)))
    hits.sort(reverse=True)
    last = []
    for s, p, tt in hits:                       # skip near-duplicate neighbours
        if any(p == q_[1] and abs(tt - q_[2]) < 4 for q_ in last): continue
        last.append((s, p, tt))
        print(f"{s:.3f}  {int(tt // 60):02d}:{int(tt % 60):02d}  {p}")
        if len(last) >= n: break
