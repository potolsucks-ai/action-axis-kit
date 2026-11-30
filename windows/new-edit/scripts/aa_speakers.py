"""Who speaks each word. usage: python aa_speakers.py <project> [--method auto|mics|embed] [--thr 0.70] [--gpu]

Words: _axis/cut_words.json (TIMELINE clock of the cut) when it exists, else the cam1 source transcripts (master clock:
cam1 files back to back).  Writes _axis/speakers.json:
  {"version": 1, "clock": "timeline"|"source", "fps", "method": "mics"|"embed"|"refs", "host": "S1",
   "speakers": [{"id", "name", "talk_s", "share", "words", "mic": "path#ch" | null}],      (S1 = talks most = host)
   "words": [[t0, t1, word, speaker_id, conf, master_file, s0], ...],   t = clock seconds, s0 = seconds in master_file
   "turns": [[t0, t1, speaker_id], ...], "params": {...}, "notes": [...]}
Method (auto):
  mics  - each person has an own mic (>= 2 voice files, or one voice/cam1 file whose channels are separate lavs: each channel
          is >= 6 dB louder than the other on >= 5 % of the speech): the loudest mic over the word (energy, each mic levelled
          to its own speech level) names the speaker.  Very reliable; CPU only, no model.
  embed - one shared mic: ECAPA voice embeddings (speechbrain spkrec-ecapa-voxceleb, cache <cache_dir>/models/ecapa,
          ~90 MB, downloaded once into the F: cache) on 0.8 s windows, phrases clustered (average-linkage cosine, --thr =
          max distance inside one voice), clusters < 2 % / 8 s of talk folded into the nearest voice, words take their
          phrase's vote.  CPU unless --gpu and no Adobe app is running (GPU rule).
  refs  - project.json "multicam": {"speakers": {"jo": [[s, e], ...], "guest": [...]}} reference ranges (master clock,
          seconds) -> cosine to each reference voice, "other" below 0.3.
Host (S1) = the voice heard across the whole video (>= 3 s in 8 of 10 time bins), then the most talk - in a hot seat the
guest may out-talk the host.  project.json "multicam" also takes: "host": "jo" (host's name; picks that mic / reference voice),
"host_at": 123.4 (a clock time where the host talks - overrides the pick), "names": {"S2": "Dawn"},
"mics": [{"path", "ch", "person"}] (force the mic method / name the mics).
Word embeddings are cached in _axis/audio/speaker_emb_<hash>.npy, so re-running with another --thr is instant.
"""
import bisect
import hashlib
import os
import subprocess
import sys
from collections import Counter, defaultdict

import numpy as np

from aa_common import (SR, adobe_running, audio16, config, ffprobe, load, need, roles, save, set_cache_env, timeline,
                       transcript_words, work)

TPS = 254016000000


# ---------------------------------------------------------------- shared helpers (aa_multicam.py imports these)
def nk(p):
    return os.path.normcase(os.path.normpath(p)) if p else p


def mc_cfg(P):
    return P.get("multicam") or {}


def sync_rows(project):
    return {nk(k): v for k, v in (load(os.path.join(work(project), "sync.json"), {}) or {}).items()}


class Files:
    """ffprobe facts per file: project.json 'files' rows, probed on demand for anything not listed."""

    def __init__(self, P):
        self.rows = {nk(r["path"]): r for r in P.get("files", [])}

    def __call__(self, path):
        k = nk(path)
        if k not in self.rows:
            info = ffprobe(path)
            st = info.get("streams", [])
            v = next((s for s in st if s.get("codec_type") == "video" and s.get("disposition", {}).get("attached_pic") != 1), None)
            a = [s for s in st if s.get("codec_type") == "audio"]
            r = {"path": path, "name": os.path.basename(path), "duration": float(info.get("format", {}).get("duration") or 0),
                 "kind": "video" if v else "audio", "audio_ch": int(a[0].get("channels", 0)) if a else 0, "audio_streams": len(a)}
            if v:
                fr = (v.get("avg_frame_rate") or "0/0").split("/")
                r.update({"width": int(v.get("width", 0)), "height": int(v.get("height", 0)),
                          "fps": round(float(fr[0]) / float(fr[1]), 4) if len(fr) == 2 and float(fr[1] or 0) else 0, "rotation": 0})
            self.rows[k] = r
        return self.rows[k]


def masters(P):
    return list(P["roles"]["cam1"])


def master_offsets(P, files):
    """cam1 files back to back on one master clock: {nk(master): start seconds}, total length."""
    off, t = {}, 0.0
    for m in masters(P):
        off[nk(m)] = t
        t += float(files(m).get("duration") or 0)
    return off, t


def to_file(path, master, t, sync):
    """Master-file time t -> time in `path` (t_file = a + b * t_master from sync.json), None if not synced to that master."""
    if nk(path) == nk(master):
        return t
    s = sync.get(nk(path))
    if not s or not s.get("ok", True) or nk(s.get("master")) != nk(master):
        return None
    return s["a"] + s["b"] * t


def cut_clips(project, P, files):
    """Timeline clips of the cut (aa_common.timeline) or, with no cut.json, every cam1 file whole, back to back."""
    cut = load(os.path.join(work(project), "cut.json"))
    if cut:
        return float(cut["fps"]), timeline(cut), True
    fps = float(P.get("seq", {}).get("fps") or files(masters(P)[0]).get("fps") or 25)
    out, f = [], 0
    for m in masters(P):
        n = int(round(float(files(m)["duration"]) * fps))
        out.append({"file": m, "in": 0.0, "out": n / fps, "frames": n, "start_f": f, "part": "segments", "text": ""})
        f += n
    return fps, out, False


def load_words(project, P, files):
    """-> clock, fps, [{t0, t1, w, m, s0, s1}]  (t = clock seconds, m = cam1 master file, s = seconds in m)."""
    ax = work(project)
    cw = load(os.path.join(ax, "cut_words.json"))
    fps, clips, has_cut = cut_clips(project, P, files)
    if has_cut and cw and cw.get("words"):
        starts = [c["start_f"] / fps for c in clips]
        out = []
        for w in cw["words"]:
            k = bisect.bisect_right(starts, (w[0] + w[1]) / 2) - 1
            if k < 0:
                continue
            d = clips[k]["in"] - starts[k]
            out.append({"t0": w[0], "t1": w[1], "w": str(w[2]).strip(), "m": clips[k]["file"], "s0": w[0] + d, "s1": w[1] + d})
        return "timeline", fps, out
    off, _ = master_offsets(P, files)
    out = []
    for m in masters(P):
        ws, _ = transcript_words(project, m)
        o = off[nk(m)]
        out += [{"t0": o + w[0], "t1": o + w[1], "w": str(w[2]).strip(), "m": m, "s0": w[0], "s1": w[1]} for w in ws]
    if not out:
        sys.exit("no words: run aa_transcribe.py (and aa_cut.py / aa_map_words.py for cut_words.json) first")
    return "source", fps, out


def audio_mc(project, path):
    """All channels of all audio streams, 16 kHz int16, shape (n, channels); cached in _axis/audio/<stem>_<hash>_mc.npy."""
    stem = os.path.splitext(os.path.basename(path))[0]
    key = hashlib.md5(os.path.abspath(path).lower().encode("utf-8")).hexdigest()[:8]
    dst = os.path.join(work(project, "audio"), f"{stem}_{key}_mc.npy")
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(path):
        return np.load(dst, mmap_mode="r")
    st = [s for s in ffprobe(path).get("streams", []) if s.get("codec_type") == "audio"]
    parts = []
    for k, s in enumerate(st):
        ch = int(s.get("channels") or 1)
        raw = subprocess.run([need("ffmpeg"), "-v", "error", "-i", path, "-map", f"0:a:{k}", "-ar", str(SR), "-ac", str(ch),
                              "-f", "s16le", "-"], capture_output=True).stdout
        parts.append(np.frombuffer(raw, np.int16)[: len(raw) // 2 // ch * ch].reshape(-1, ch))
    if not parts:
        return np.zeros((0, 1), np.int16)
    n = min(len(p) for p in parts)
    a = np.concatenate([p[:n] for p in parts], axis=1)
    np.save(dst, a)
    return a


def db_over(x, t0, t1):
    i0, i1 = max(0, int(t0 * SR)), int(t1 * SR)
    seg = np.asarray(x[i0:max(i1, i0 + 160)], dtype=np.float32) / 32768.0
    return float(20 * np.log10(np.sqrt(np.mean(seg ** 2) + 1e-10))) if len(seg) else -100.0


# ---------------------------------------------------------------- mic method
def mic_candidates(project, P, sync, files):
    """[(path, ch or None, person or None)] when every person has an own mic, else []."""
    cfg = mc_cfg(P).get("mics")
    if cfg:
        return [(m["path"], m.get("ch"), m.get("person")) for m in cfg], "project.json multicam.mics"
    cands = []
    srcs = list(P["roles"].get("voice") or []) or masters(P)[:1]
    for v in srcs:
        n = audio_mc(project, v).shape[1]
        cands += [(v, c, None) for c in range(n)] if n >= 2 else [(v, None, None)]
    if len(cands) < 2:
        return [], "one mic"
    # sample the first 10 min of the master clock, 100 ms frames: separate mics take turns being >= 6 dB louder
    m = masters(P)[0]
    T = np.arange(1.0, min(600.0, float(files(m)["duration"]) - 1), 0.1)
    lv = []
    for path, ch, _ in cands:
        a = audio_mc(project, path)
        col = a[:, ch] if ch is not None else a.mean(axis=1)
        row = []
        for t in T:
            tf = to_file(path, m, t, sync)
            row.append(db_over(col, tf, tf + 0.1) if tf is not None and tf >= 0 else np.nan)
        lv.append(np.array(row))
    keep = []
    for i in range(len(cands)):
        if np.nanpercentile(lv[i], 90) < -55:  # dead channel
            continue
        ok = True
        for j in keep:
            act = (np.nan_to_num(lv[i], nan=-100) > -45) | (np.nan_to_num(lv[j], nan=-100) > -45)
            if act.sum() < 50:
                ok = False
                break
            d = (lv[i] - lv[j])[act]
            if not ((d > 6).mean() >= 0.05 and (d < -6).mean() >= 0.05):
                ok = False  # same mic (dual mono / copy / enhanced version) - not a second person
                break
        if ok:
            keep.append(i)
    if len(keep) < 2:
        return [], "channels / voice files are copies of one mic"
    return [cands[i] for i in keep], "separate mics (each one louder in turn)"


def label_mics(project, P, sync, words, mics):
    cols = []
    for path, ch, _ in mics:
        a = audio_mc(project, path)
        cols.append((path, a[:, ch] if ch is not None else np.asarray(a).mean(axis=1)))
    L = np.full((len(words), len(mics)), -100.0)
    for i, w in enumerate(words):
        for k, (path, col) in enumerate(cols):
            t0, t1 = to_file(path, w["m"], w["s0"], sync), to_file(path, w["m"], w["s1"], sync)
            if t0 is not None and t0 >= 0:
                L[i, k] = db_over(col, t0, max(t1, t0 + 0.05))
    L -= np.percentile(L, 90, axis=0)  # each mic levelled to its own speech level (a hot lav does not win everything)
    o = np.argsort(-L, axis=1)
    best = o[:, 0]
    marg = L[np.arange(len(L)), o[:, 0]] - L[np.arange(len(L)), o[:, 1]]
    return best, np.clip(marg / 8.0, 0, 1)


# ---------------------------------------------------------------- embedding method
def ecapa(dev):
    set_cache_env()
    cache = os.environ.get("AA_CACHE") or config().get("cache_dir")
    if not cache:
        sys.exit("no cache_dir in ~/.claude/action-axis.json - set it (models never go to C:)")
    from speechbrain.inference.speaker import EncoderClassifier
    from speechbrain.utils.fetching import LocalStrategy
    return EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb", savedir=os.path.join(cache, "models", "ecapa"),
                                          run_opts={"device": dev}, local_strategy=LocalStrategy.COPY)


def pick_device(want_gpu):
    import torch
    if want_gpu and torch.cuda.is_available():
        busy = adobe_running()
        if busy:
            print(f"GPU rule: {', '.join(busy)} running -> CPU")
            return "cpu"
        return "cuda"
    return "cpu"


WIN, HOP = 0.8, 0.25


def word_embeddings(project, P, sync, words, dev):
    """L2-normalised ECAPA embedding per word (mean of the 0.8 s windows over it), on the analysis audio:
    the voice file (external mic) when one is synced, else the cam1 master audio."""
    import torch
    torch.set_num_threads(max(2, (os.cpu_count() or 4) - 2))
    voice = [v for v in P["roles"].get("voice") or []]

    def src(w):
        for v in voice:
            t = to_file(v, w["m"], w["s0"], sync)
            if t is not None and t >= 0:
                return v, t, to_file(v, w["m"], w["s1"], sync)
        return w["m"], w["s0"], w["s1"]

    loc = [src(w) for w in words]
    key = hashlib.md5(repr([(nk(p), round(a, 3), round(b, 3)) for p, a, b in loc]).encode()).hexdigest()[:10]
    cache = os.path.join(work(project, "audio"), f"speaker_emb_{key}.npy")
    if os.path.exists(cache):
        print("  word embeddings from cache", os.path.basename(cache))
        return np.load(cache), loc
    spans = defaultdict(list)
    for p, a, b in loc:
        spans[p].append((a, b))
    centres = {}
    for p, sp in spans.items():
        sp.sort()
        merged = []
        for a, b in sp:
            if merged and a - merged[-1][1] < 0.3:
                merged[-1][1] = max(merged[-1][1], b)
            else:
                merged.append([a, b])
        cs = set()
        for a, b in merged:
            if b - a <= WIN:
                cs.add(round((a + b) / 2, 2))
            else:
                cs.update(round(c, 2) for c in np.arange(a + WIN / 2, b - WIN / 2 + 1e-6, HOP))
        centres[p] = np.array(sorted(cs))
    enc = ecapa(dev)
    E = {}
    total = sum(len(c) for c in centres.values())
    done = 0
    for p, cs in centres.items():
        a = np.asarray(audio16(project, p))
        n = int(WIN * SR)

        def chunk(c):
            i0 = max(0, int((c - WIN / 2) * SR))
            x = a[i0:i0 + n].astype(np.float32) / 32768.0
            return np.pad(x, (0, n - len(x)))
        out = []
        for i in range(0, len(cs), 64):
            xb = torch.from_numpy(np.stack([chunk(c) for c in cs[i:i + 64]])).to(dev)
            with torch.no_grad():
                e = enc.encode_batch(xb).squeeze(1).cpu().numpy()
            out.append(e / (np.linalg.norm(e, axis=1, keepdims=True) + 1e-9))
            done += len(xb)
            if (i // 64) % 25 == 0:
                print(f"  embeddings {done}/{total}", flush=True)
        E[p] = np.concatenate(out) if out else np.zeros((0, 192))
    W = np.zeros((len(words), next(iter(E.values())).shape[1] if E else 192), np.float32)
    for i, (p, a, b) in enumerate(loc):
        cs = centres[p]
        k0, k1 = np.searchsorted(cs, a - 0.2), np.searchsorted(cs, b + 0.2)
        ks = list(range(k0, k1)) or [int(np.argmin(np.abs(cs - (a + b) / 2)))]
        v = E[p][ks].mean(0)
        W[i] = v / (np.linalg.norm(v) + 1e-9)
    np.save(cache, W)
    return W, loc


def phrases(words):
    """Consecutive words with < 0.35 s gap (same source), capped at 6 s."""
    out = []
    for i, w in enumerate(words):
        if out and nk(w["m"]) == nk(words[out[-1][-1]]["m"]) and 0 <= w["t0"] - words[out[-1][-1]]["t1"] < 0.35 \
                and w["t1"] - words[out[-1][0]]["t0"] < 6:
            out[-1].append(i)
        else:
            out.append([i])
    return out


def cluster(W, words, thr, min_share=0.02, min_s=8.0):
    from scipy.cluster.hierarchy import fcluster, linkage
    ph = phrases(words)
    dur = np.array([sum(words[i]["t1"] - words[i]["t0"] for i in p) for p in ph])
    PE = np.stack([(W[p] * np.array([[words[i]["t1"] - words[i]["t0"] + 1e-3] for i in p])).sum(0) for p in ph])
    PE /= np.linalg.norm(PE, axis=1, keepdims=True) + 1e-9
    big = np.nonzero(dur >= 1.0)[0]
    if len(big) < 3:
        big = np.arange(len(ph))
    rng = np.random.default_rng(0)
    samp = big if len(big) <= 2500 else np.sort(rng.choice(big, 2500, replace=False))
    lab = fcluster(linkage(PE[samp], "average", metric="cosine"), t=thr, criterion="distance") if len(samp) > 1 else np.ones(1, int)
    tot = dur[samp].sum()
    cents = []
    for c in set(lab):
        k = samp[lab == c]
        if dur[k].sum() >= max(min_s, min_share * tot):
            v = (PE[k] * dur[k, None]).sum(0)
            cents.append(v / np.linalg.norm(v))
    if not cents:
        v = PE.mean(0)
        cents = [v / np.linalg.norm(v)]
    C = np.stack(cents)
    for _ in range(3):  # refine: reassign every phrase, recompute centres, drop voices that went tiny
        a = np.argmax(PE @ C.T, axis=1)
        keep = [c for c in range(len(C)) if dur[a == c].sum() >= max(min_s, min_share * dur.sum())] or [int(np.bincount(a).argmax())]
        C = np.stack([(lambda v: v / np.linalg.norm(v))((PE[a == c] * dur[a == c, None]).sum(0)) for c in keep])
    return C, ph, PE


def label_embed(W, words, C, ph, PE):
    S = W @ C.T
    PS = PE @ C.T
    lab = np.zeros(len(words), int)
    conf = np.zeros(len(words))
    for p, ps in zip(ph, PS):
        o = np.argsort(-ps)
        pl = o[0]
        pm = ps[o[0]] - (ps[o[1]] if len(o) > 1 else 0)
        for i in p:
            s = S[i]
            ow = np.argsort(-s)
            if ow[0] != pl and len(ow) > 1 and s[ow[0]] - s[pl] > 0.15 and words[i]["t1"] - words[i]["t0"] >= 0.25:
                lab[i], conf[i] = ow[0], min(1.0, (s[ow[0]] - s[pl]) / 0.3)   # a fast turn inside one phrase
            else:
                lab[i], conf[i] = pl, min(1.0, pm / 0.25) if len(o) > 1 else 1.0
    return lab, conf


def label_refs(project, P, sync, files, W, words, dev, refs):
    """Reference voices from given master-clock ranges."""
    off, _ = master_offsets(P, files)
    ms = masters(P)
    pseudo = []
    for name, rr in refs.items():
        for s, e in rr:
            m = max((x for x in ms if off[nk(x)] <= s), key=lambda x: off[nk(x)])
            for c in np.arange(s, e - 0.4, 0.4):
                pseudo.append({"t0": c, "t1": c + 0.4, "w": "", "m": m, "s0": c - off[nk(m)], "s1": c + 0.4 - off[nk(m)], "ref": name})
    RE, _ = word_embeddings(project, P, sync, pseudo, dev)
    names = list(refs)
    C = np.stack([(lambda v: v / np.linalg.norm(v))(RE[[k for k, p in enumerate(pseudo) if p["ref"] == n]].mean(0)) for n in names])
    S = W @ C.T
    lab = np.argmax(S, axis=1)
    o = np.sort(S, axis=1)
    conf = np.clip((o[:, -1] - (o[:, -2] if S.shape[1] > 1 else 0)) / 0.25, 0, 1)
    lab = np.where(S.max(1) < 0.3, len(names), lab)
    return lab, conf, names + ["other"]


# ---------------------------------------------------------------- main
def main():
    project = os.path.abspath(sys.argv[1])
    args = sys.argv[2:]
    method = args[args.index("--method") + 1] if "--method" in args else "auto"
    thr = float(args[args.index("--thr") + 1]) if "--thr" in args else 0.70
    P = roles(project)
    cfg = mc_cfg(P)
    files = Files(P)
    sync = sync_rows(project)
    clock, fps, words = load_words(project, P, files)
    print(f"{len(words)} words on the {clock} clock")
    notes, mic_of = [], {}
    mics, why = ([], "forced embeddings") if method == "embed" else mic_candidates(project, P, sync, files)
    if method == "mics" and not mics:
        sys.exit(f"--method mics: no separate mics found ({why})")
    if cfg.get("speakers") and method != "mics":
        used = "refs"
    else:
        used = "mics" if mics else "embed"
    notes.append(f"mic check: {why}")
    if used == "mics":
        lab, conf = label_mics(project, P, sync, words, mics)
        raw_names = [m[2] or f"mic{k + 1}" for k, m in enumerate(mics)]
        for k, (p, ch, _) in enumerate(mics):
            mic_of[k] = p + (f"#{ch}" if ch is not None else "")
        # low-confidence words take their phrase's vote
        for p in phrases(words):
            c = Counter(lab[i] for i in p if conf[i] >= 0.3)
            if c:
                v = c.most_common(1)[0][0]
                for i in p:
                    if conf[i] < 0.3:
                        lab[i] = v
    else:
        dev = pick_device("--gpu" in args)
        print(f"voice embeddings on {dev} ...", flush=True)
        W, _ = word_embeddings(project, P, sync, words, dev)
        if used == "refs":
            lab, conf, raw_names = label_refs(project, P, sync, files, W, words, dev, cfg["speakers"])
        else:
            C, ph, PE = cluster(W, words, thr)
            lab, conf = label_embed(W, words, C, ph, PE)
            raw_names = [f"v{k + 1}" for k in range(len(C))]
    talk, spread = Counter(), defaultdict(Counter)
    t_end = max(w["t1"] for w in words) or 1.0
    for w, l in zip(words, lab):
        talk[int(l)] += w["t1"] - w["t0"]
        spread[int(l)][min(9, int(10 * w["t0"] / t_end))] += w["t1"] - w["t0"]
    order = [k for k, _ in talk.most_common()]
    # host = the voice heard across the whole video (guests come and go in hot seats / interviews), then the most talk
    cover = {k: sum(1 for b in range(10) if spread[k][b] >= 3.0) for k in talk}
    hk = max(talk, key=lambda k: (cover[k] >= 8, cover[k], talk[k]))
    host_name = cfg.get("host")
    if used in ("refs", "mics") and host_name in raw_names:
        hk = raw_names.index(host_name)
    if cfg.get("host_at") is not None:  # a clock time (s) where the host is talking
        near = min(range(len(words)), key=lambda i: abs((words[i]["t0"] + words[i]["t1"]) / 2 - float(cfg["host_at"])))
        hk = int(lab[near])
    order = [hk] + [k for k in order if k != hk]
    ids = {k: f"S{i + 1}" for i, k in enumerate(order)}
    names = cfg.get("names") or {}
    total = sum(talk.values()) or 1
    speakers = []
    for i, k in enumerate(order):
        sid = ids[k]
        nm = names.get(sid) or (raw_names[k] if used in ("refs", "mics") and not raw_names[k].startswith("mic") else
                                (host_name or "host") if i == 0 else f"speaker {i + 1}")
        speakers.append({"id": sid, "name": nm, "talk_s": round(talk[k], 1), "share": round(talk[k] / total, 3),
                         "words": int(sum(1 for l in lab if l == k)), "mic": mic_of.get(k)})
    out_words = [[round(w["t0"], 3), round(w["t1"], 3), w["w"], ids[int(l)], round(float(c), 2), w["m"], round(w["s0"], 3)]
                 for w, l, c in zip(words, lab, conf)]
    turns = []
    for w in out_words:
        if turns and turns[-1][2] == w[3]:
            turns[-1][1] = w[1]
        else:
            turns.append([w[0], w[1], w[3]])
    data = {"version": 1, "clock": clock, "fps": fps, "method": used, "host": "S1", "speakers": speakers, "words": out_words,
            "turns": turns, "params": {"thr": thr, "win": WIN, "hop": HOP}, "notes": notes}
    save(os.path.join(work(project), "speakers.json"), data)
    print(f"method {used} ({why}) | {len(speakers)} voices:")
    for s in speakers:
        print(f"  {s['id']} {s['name']}: {s['talk_s'] / 60:.1f} min ({100 * s['share']:.0f} %), {s['words']} words"
              + (f", mic {os.path.basename(s['mic'])}" if s["mic"] else ""))
    lowc = sum(1 for w in out_words if w[4] < 0.3)
    print(f"turns {len(turns)} | low-confidence words {lowc} ({100 * lowc / max(1, len(out_words)):.1f} %)")
    print("wrote _axis/speakers.json")


if __name__ == "__main__":
    main()
