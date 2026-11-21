"""Render the edit's dialogue from the keep list (camera audio, 16 kHz) and/or diff a re-transcription against intent.
  render <keep.json> <wavdir> <out.wav>
  diff   <keep.json> <whisperx_out.json>
"""
import sys, json, re, wave, difflib
import numpy as np

CLIPS = [("C0170", 0.0, 1133.76), ("C0171", 1133.76, 4875.36), ("C0172", 4950.0, 5140.56)]
FPS, SR = 25, 16000


def tc(f):
    h, f = divmod(int(f), 3600 * FPS); m, f = divmod(f, 60 * FPS); s, f = divmod(f, FPS)
    return f"{h:02d}:{m:02d}:{s:02d}:{f:02d}"


def render(keep, wavdir, out):
    k = json.load(open(keep, encoding="utf-8"))
    src = {}
    for n, off, end in CLIPS:
        w = wave.open(f"{wavdir}/{n}.wav"); src[n] = (np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32), off)
    parts = []
    fade = int(0.04 * SR)  # 40 ms ~ 1 frame crossfade proxy
    for it in k["items"]:
        n = it["frames"] * SR // FPS
        if it["type"] == "gap":
            parts.append(np.zeros(n, np.float32)); continue
        x, off = src[it["clip"]]
        a = int(round((it["seq_in"] / FPS - off) * SR))
        seg = x[a:a + n].copy()
        r = np.linspace(0, 1, fade); seg[:fade] *= r; seg[-fade:] *= r[::-1]
        parts.append(seg)
    y = np.concatenate(parts).clip(-32768, 32767).astype(np.int16)
    w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes()); w.close()
    print("rendered", out, round(len(y) / SR, 2), "s")


def norm(w):
    w = w.lower().replace("’", "'")
    w = re.sub(r"[^a-z0-9%$']", "", w)
    return w


def diff(keep, wx):
    k = json.load(open(keep, encoding="utf-8"))
    intended = []  # (word, edit_frame)
    for it in k["items"]:
        if it["type"] != "keep": continue
        t = it["text"].replace("[RAW] ", "")
        for w in t.split():
            if norm(w): intended.append((norm(w), it["edit_in"]))
    d = json.load(open(wx, encoding="utf-8"))
    got = []
    for s in d["segments"]:
        for w in s.get("words", []):
            if norm(w["word"]): got.append((norm(w["word"]), w.get("start")))
    a = [x[0] for x in intended]; b = [x[0] for x in got]
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    print(f"intended {len(a)} words | heard {len(b)} | similarity {sm.ratio():.4f}")
    issues = 0
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal": continue
        # ignore pure number/format differences
        A, B = " ".join(a[i1:i2]), " ".join(b[j1:j2])
        if re.sub(r"[^a-z]", "", A) == re.sub(r"[^a-z]", "", B): continue
        t = got[j1][1] if j1 < len(got) and got[j1][1] is not None else (intended[i1][1] / FPS if i1 < len(intended) else 0)
        issues += 1
        print(f"{op:7s} @{tc(round((t or 0) * FPS))}  intended[{A}]  heard[{B}]")
    print("issues", issues)


if __name__ == "__main__":
    if sys.argv[1] == "render": render(*sys.argv[2:5])
    else: diff(*sys.argv[2:4])
