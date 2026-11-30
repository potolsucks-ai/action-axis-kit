"""Multicam plan: which camera is live on every piece of the cut, which audio is live, the rest kept MUTED.
usage: python aa_multicam.py <project> [--type A|B|auto] [--hold 3.5] [--min-jump 0.25] [--fast 3.0]
       python aa_multicam.py <project> --qc <snapshot.tsv>      (check a built timeline, AA.snapshot format)

Needs _axis/project.json, sync.json, speakers.json (aa_speakers.py), cut.json (no cut.json = the whole synced length).
Cameras (track order): cam1, cam2, then each extra_angles group (video files only), or project.json
"multicam": {"cams": [{"name", "files", "role": "host"|"guest"|"wide"|"none", "people": ["S2"]}]} to force them.
Who is in each camera file: YuNet faces (assets/yunet.onnx) on frames sampled while each voice talks; the face whose
MOUTH moves while a voice talks is that voice; >= 2 faces = wide / two-shot; no face = not a person shot.
Fallback: the camera's own audio is relatively loudest for the person sitting at it.
TYPE A (one person, several angles): change angle ON A-roll cuts (removed >= --min-jump s), every shot >= --hold s,
  main angle (cam1) is home: A B A C A ...; a cut too soon after a switch -> zoom list for the editor.
TYPE B (one camera per person): camera follows the speaker - host talking = host cam across cuts, a guest = their cam,
  back to the host after; interjections < 1 s never move it; fast back-and-forth (turns < --fast s) = wide if one
  exists, else the camera stays; shots < 3 s are folded into a neighbour (no flashes, no timed / variety switches).
Audio: NOTHING is dropped.  Every camera's audio and every mic is on its own track(s), cut identically; live = each
  person's own mic for their words (speakers.json method "mics" with separate mic files), else project.json
  multicam.live_audio, else the voice file, else cam1; every other track MUTED (all channels / streams kept).
Writes _axis/multicam.json (plan + evidence + stats + warnings) and _axis/multicam.jsx (var AA_MC = {...}).
"""
import bisect
import json
import math
import os
import subprocess
import sys
from collections import Counter, defaultdict

import numpy as np

from aa_common import load, need, roles, save, work
from aa_speakers import (TPS, Files, audio_mc, cut_clips, db_over, master_offsets, masters, mc_cfg, nk, sync_rows,
                         to_file)

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
YUNET = os.path.join(KIT, "assets", "yunet.onnx")
MIN_SHOT = 3.0  # never a shot under 3 s (editor, 2026-11-28)


def arg(name, default, cast=str):
    a = sys.argv
    return cast(a[a.index(name) + 1]) if name in a else default


def tick_math(fps):
    base = round(fps * 1.001)
    ntsc = abs(fps - base * 1000 / 1001) < 0.005 and abs(fps - round(fps)) > 0.005
    return TPS * 1001 // (base * 1000) if ntsc else round(TPS / fps)


def src_ticks(t, src_fps):
    return str(int(round((t + 0.5 / (src_fps or 25)) * TPS)))  # half a source frame: Premiere floors to the frame we mean


# ---------------------------------------------------------------- setup
class Ctx:
    def __init__(self, project):
        self.project = project
        self.P = roles(project)
        self.cfg = mc_cfg(self.P)
        self.files = Files(self.P)
        self.sync = sync_rows(project)
        self.fps, self.clips, self.has_cut = cut_clips(project, self.P, self.files)
        self.tpf = tick_math(self.fps)
        self.end_f = sum(c["frames"] for c in self.clips)
        self.cams = self.cameras()
        self.S = load(os.path.join(work(project), "speakers.json"))

    def cameras(self):
        if self.cfg.get("cams"):
            return [{"name": c.get("name") or f"cam{i + 1}", "files": list(c["files"]), "role": c.get("role"),
                     "people": c.get("people")} for i, c in enumerate(self.cfg["cams"])]
        R = self.P["roles"]
        groups = [("cam1", R.get("cam1") or []), ("cam2", R.get("cam2") or [])] + \
                 [(f"cam{i + 3}", g) for i, g in enumerate(self.P.get("extra_angles") or [])]
        out = []
        for n, g in groups:
            v = [f for f in g if self.files(f).get("kind") == "video"]
            if v:
                out.append({"name": n, "files": v, "role": None, "people": None})
        return out

    def cover(self, cam, m, s0, s1):
        """(file, t_file at s0) of the camera covering master-file range [s0, s1], else None."""
        for f in cam["files"]:
            t0, t1 = to_file(f, m, s0, self.sync), to_file(f, m, s1, self.sync)
            if t0 is not None and t0 >= -0.02 and t1 <= float(self.files(f)["duration"]) + 0.02:
                return f, max(0.0, t0)
        return None

    def src(self, f):
        """timeline frame -> (clip index, master file, master seconds)."""
        k = bisect.bisect_right(self.starts, f) - 1
        c = self.clips[max(0, k)]
        return max(0, k), c["file"], c["in"] + (f - c["start_f"]) / self.fps

    @property
    def starts(self):
        if not hasattr(self, "_st"):
            self._st = [c["start_f"] for c in self.clips]
        return self._st


def timeline_words(C):
    """speakers.json words on the timeline clock: [(t0, t1, speaker)]."""
    S = C.S
    if not S:
        return []
    W = S["words"]
    if S.get("clock") == "timeline" and C.has_cut:
        return [(w[0], w[1], w[3]) for w in W]
    # source clock -> place each word where its master-file time sits in the timeline clips
    by_m = defaultdict(list)
    for w in W:
        by_m[nk(w[5])].append(w)
    for v in by_m.values():
        v.sort(key=lambda w: w[6])
    out = []
    for c in C.clips:
        ws = by_m.get(nk(c["file"]), [])
        st = [w[6] for w in ws]
        t0 = c["start_f"] / C.fps
        for w in ws[bisect.bisect_left(st, c["in"] - 0.01):bisect.bisect_right(st, c["out"])]:
            d = w[1] - w[0]
            out.append((t0 + w[6] - c["in"], t0 + w[6] - c["in"] + d, w[3]))
    out.sort()
    return out


# ---------------------------------------------------------------- who is in each camera file
def grab(path, t, W, H, n=8, step=0.1):
    raw = subprocess.run([need("ffmpeg"), "-v", "error", "-ss", f"{max(0, t - step * (n - 1) / 2):.3f}", "-i", path,
                          "-frames:v", str(n), "-vf", f"fps={1 / step:.3f},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"],
                         capture_output=True).stdout
    k = len(raw) // (W * H * 3)
    return np.frombuffer(raw[:k * W * H * 3], np.uint8).reshape(k, H, W, 3)


def face_sample(det, frames):
    """Faces of a 0.8 s burst, tracked from the middle frame: [cx, cy, w, mouth_activity, frontal].
    mouth_activity = temporal std of the landmark-aligned mouth crop / that of the eye strip (head motion cancels);
    frontal = nose centred between the eyes (a profile / back-of-head person is not 'in' the shot)."""
    import cv2
    if len(frames) < 3:
        return None
    H, W = frames[0].shape[:2]
    gray = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY).astype(np.float32) for f in frames]
    dets = []
    for fr in frames:
        _, fc = det.detect(fr)
        dets.append([] if fc is None else [f for f in fc if f[-1] >= 0.6])
    out = []
    for f0 in dets[len(dets) // 2]:
        w0 = f0[2]
        if w0 < W / 60:
            continue
        mo, ey = [], []
        for g, fs in zip(gray, dets):
            if not fs:
                continue
            f = min(fs, key=lambda q: abs(q[0] - f0[0]) + abs(q[1] - f0[1]))
            if abs(f[0] - f0[0]) > 0.5 * w0:
                continue
            w, h = f[2], f[3]

            def crop(cx, cy, bw, bh):
                x0, y0 = int(cx - bw / 2), int(cy - bh / 2)
                c = g[max(0, y0):max(0, y0) + int(bh), max(0, x0):max(0, x0) + int(bw)]
                return cv2.resize(c, (32, 24)) if c.shape[0] > 3 and c.shape[1] > 3 else None
            a = crop((f[10] + f[12]) / 2, (f[11] + f[13]) / 2 + 0.05 * h, 0.6 * w, 0.35 * h)
            b = crop((f[4] + f[6]) / 2, (f[5] + f[7]) / 2, 0.8 * w, 0.25 * h)
            if a is not None and b is not None:
                mo.append(a - a.mean())
                ey.append(b - b.mean())
        act = float(np.std(np.stack(mo), 0).mean() / (np.std(np.stack(ey), 0).mean() + 0.5)) if len(mo) >= 3 else 0.0
        eye_d = abs(f0[6] - f0[4])
        frontal = eye_d >= 0.25 * w0 and abs(f0[8] - (f0[4] + f0[6]) / 2) <= 0.22 * eye_d
        out.append([round(float((f0[0] + w0 / 2) / W), 3), round(float((f0[1] + f0[3] / 2) / H), 3), round(float(w0 / W), 3),
                    round(act, 3), 1 if frontal else 0])
    return out


def still(C, f, t, dst):
    subprocess.run([need("ffmpeg"), "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", f, "-frames:v", "1",
                    "-vf", "scale=640:-2,format=yuvj420p", dst], capture_output=True)


def analyse_files(C, tl_words):
    """Per camera file: faces + which voices move its main face's mouth. Cached in _axis/mc_faces.json."""
    import cv2
    cache_p = os.path.join(work(C.project), "mc_faces.json")
    cache = load(cache_p, {}) or {}
    S = C.S
    host = S["host"] if S else None
    W_ = S["words"] if S else []
    # phrases per speaker on master clocks (m, s_mid, dur)
    ph = defaultdict(list)
    cur = None
    for w in W_:
        if cur and cur["spk"] == w[3] and nk(cur["m"]) == nk(w[5]) and 0 <= w[6] - cur["e"] < 0.3:
            cur["e"] = w[6] + (w[1] - w[0])
        else:
            if cur:
                ph[cur["spk"]].append(cur)
            cur = {"spk": w[3], "m": w[5], "s": w[6], "e": w[6] + (w[1] - w[0])}
    if cur:
        ph[cur["spk"]].append(cur)
    talk = {s["id"]: s["share"] for s in (S["speakers"] if S else [])}
    spks = [s for s in sorted(talk, key=lambda s: -talk[s]) if talk[s] >= 0.01][:8]
    res = {}
    for cam in C.cams:
        for f in cam["files"]:
            key = nk(f)
            st = os.path.getmtime(f) if os.path.exists(f) else 0
            if key in cache and cache[key].get("mtime") == st and cache[key].get("spk") == spks and cache[key].get("v") == 2:
                res[key] = cache[key]
                continue
            r = C.files(f)
            w0, h0 = r.get("width") or 1920, r.get("height") or 1080
            if abs(int(r.get("rotation") or 0)) == 90:
                w0, h0 = h0, w0
            Wd = min(1920, w0)  # mouths need pixels: 4K 'wide with headroom' faces are ~90 px at 960
            Hd = int(round(Wd * h0 / w0 / 2) * 2)
            det = cv2.FaceDetectorYN.create(YUNET, "", (Wd, Hd), 0.6)
            jobs = []
            for s in spks:
                cand = []
                for p in ph[s]:
                    if p["e"] - p["s"] < 0.6:
                        continue
                    tf = to_file(f, p["m"], (p["s"] + p["e"]) / 2, C.sync)
                    if tf is not None and 1 < tf < float(r["duration"]) - 1:
                        cand.append(tf)
                if cand:
                    idx = np.linspace(0, len(cand) - 1, min(10, len(cand))).round().astype(int)
                    jobs += [(s, cand[i]) for i in sorted(set(idx))]
            if not jobs:  # no voice inside this file: faces only
                jobs = [(None, t) for t in np.linspace(2, float(r["duration"]) - 2, 8)]
            from concurrent.futures import ThreadPoolExecutor
            samples = []
            with ThreadPoolExecutor(4) as ex:  # ffmpeg seeks run in parallel; detection stays on this thread
                for (s, t), fr in zip(jobs, ex.map(lambda j: grab(f, j[1], Wd, Hd), jobs)):
                    fs = face_sample(det, fr)
                    if fs is not None:
                        samples.append([s, round(float(t), 2), fs])
            res[key] = {"path": f, "mtime": st, "spk": spks, "samples": samples, "v": 2}
            cache[key] = res[key]
            save(cache_p, cache)
            print(f"  faces {os.path.basename(f)}: {len(samples)} samples", flush=True)
    sd = work(C.project, "mc_stills")
    for cam in C.cams:
        for f in cam["files"]:
            r = res[nk(f)]
            decide(C, r, host)
            # one still per camera file, so Claude can confirm the roles by eye (project.json multicam.cams overrides)
            dst = os.path.join(sd, f"{cam['name']}__{os.path.splitext(os.path.basename(f))[0]}.jpg")
            if not os.path.exists(dst) and r["samples"]:
                still(C, f, r["samples"][len(r["samples"]) // 2][1], dst)
            r["still"] = dst
    if host and not any(r.get("faces_max") for r in res.values()):  # no face anywhere (dark / synthetic): camera mics decide
        print("  no face found in any camera - deciding who is where from the camera mics")
        for r in res.values():
            r["role"], r["people"] = "unknown", []
            by_audio(C, r, host, True)
    # single-person shots the mouths could not settle: complete the picture from the settled ones, else cam1 = host
    single = [(k, cam, res[nk(f)]) for k, cam in enumerate(C.cams) for f in cam["files"] if res[nk(f)]["role"] == "person"]
    if single:
        have_host = any(r["role"] == "host" for r in res.values())
        for k, cam, r in single:
            if have_host or k > 0:
                r["role"], r["people"] = "guest", []
            else:
                r["role"], r["people"] = "host", [host]
            r["assumed"] = True
            r["evidence"] += f"; ASSUMED {r['role']} ({'host found elsewhere' if have_host else 'cam1 = host'}) - confirm on the still"
    return res


def decide(C, r, host):
    """role of one camera file: host | guest | wide | none | unknown, people = voices it shows, evidence text."""
    smp = r["samples"]

    def people_in(fs):
        """The people the shot is about. Two-shot / wide: >= 2 faces of similar size (>= 0.7 x the biggest; people in a
        two-shot often face each other, so profiles count).  Otherwise one subject: the biggest face, or - over the
        shoulder - the frontal face behind a bigger foreground profile.  Far background faces never count."""
        if not fs:
            return []
        big = max(q[2] for q in fs)
        sim = [q for q in fs if q[2] >= 0.7 * big]
        if len(sim) >= 2:
            return sim
        top = max(fs, key=lambda q: q[2])
        if len(top) > 4 and not top[4]:
            fr = [q for q in fs if len(q) > 4 and q[4] and q[2] >= 0.5 * big]
            if fr:
                return [max(fr, key=lambda q: q[2])]
        return [top]
    nf = [len(people_in(s[2])) for s in smp]
    r["faces_median"] = float(np.median(nf)) if nf else 0.0
    r["faces_max"] = int(max([len(s[2]) for s in smp] or [0]))
    act = defaultdict(list)
    for s, _, fs in smp:
        p = people_in(fs)
        if s and p:
            act[s].append(max(p, key=lambda q: q[2])[3])  # the main (biggest frontal) face
    r["mouth"] = {s: round(float(np.mean(v)), 3) for s, v in act.items()}
    r["role"], r["people"], r["evidence"] = "unknown", [], ""
    if not nf:
        r["evidence"] = "no frames"
    elif r["faces_median"] >= 2:
        r["role"], r["evidence"] = "wide", f"{r['faces_median']:.0f} people facing the camera"
    elif sum(1 for n in nf if n) < 0.4 * len(nf):
        r["role"], r["evidence"] = "none", f"a person facing the camera in only {sum(1 for n in nf if n)}/{len(nf)} frames"
    elif host and len(act.get(host, [])) >= 3 and sum(len(v) for s, v in act.items() if s != host) >= 3:
        # one person: does the mouth move more while the host talks or while the others talk? (Welch t)
        h = np.array(act[host])
        o = np.array([x for s, v in act.items() if s != host for x in v])
        t = (h.mean() - o.mean()) / np.sqrt(h.var(ddof=1) / len(h) + o.var(ddof=1) / len(o) + 1e-9)
        r["mouth_t"] = round(float(t), 2)
        if t > 2.0:
            r["role"], r["people"] = "host", [host]
        elif t < -2.0:
            r["role"] = "guest"
            r["people"] = sorted(s for s, v in act.items() if s != host and len(v) >= 2 and np.mean(v) > h.mean())
        else:
            r["role"] = "person"
        r["evidence"] = f"1 person; mouth activity host {h.mean():.2f} vs others {o.mean():.2f} (t {t:+.1f})"
    else:
        r["role"], r["evidence"] = "person", "1 person; too few voiced samples to say who"
    if r["role"] in ("unknown", "person"):
        by_audio(C, r, host, False)


def by_audio(C, r, host, allow_wide):
    """Fallback: the camera's own mic is relatively loudest for the person sitting at it (equal = wide, when allowed)."""
    if not (C.S and C.files(r["path"]).get("audio_streams")):
        return
    prox = audio_proximity(C, r["path"])
    if not prox:
        return
    r["audio_prox"] = prox
    h = prox.get(host)
    others = {s: v for s, v in prox.items() if s != host}
    if h is None or not others:
        return
    o = max(others.values())
    if h > o + 3:
        r["role"], r["people"] = "host", [host]
    elif o > h + 3:
        r["role"], r["people"] = "guest", sorted(s for s, v in others.items() if v >= o - 3)
    elif allow_wide:
        r["role"], r["people"] = "wide", []
    r["evidence"] = (r["evidence"] + "; " if r["evidence"] else "") + \
        f"camera mic: host {h:+.1f} dB vs others {o:+.1f} dB (relative to the same voice on the other cameras)"


def cam_levels(C, f):
    """median dB of this camera's own audio over each voice's words."""
    try:
        cam = np.asarray(audio_mc(C.project, f)).mean(axis=1)
    except Exception:
        return {}
    out = defaultdict(list)
    step = max(1, len(C.S["words"]) // 3000)
    for w in C.S["words"][::step]:
        tf = to_file(f, w[5], w[6], C.sync)
        if tf is None or tf < 0 or tf * 16000 >= len(cam):
            continue
        out[w[3]].append(db_over(cam, tf, tf + (w[1] - w[0])))
    return {s: float(np.median(v)) for s, v in out.items() if len(v) >= 5}


def audio_proximity(C, f):
    """per voice: this camera's level minus the median level of the same voice on every camera (dB).
    The person sitting at a camera is relatively loudest on its mic; a wide hears everyone about equally."""
    if not hasattr(C, "_lv"):
        C._lv = {nk(x): cam_levels(C, x) for cam in C.cams for x in cam["files"] if C.files(x).get("audio_streams")}
    mine = C._lv.get(nk(f)) or {}
    out = {}
    for s, v in mine.items():
        allv = [lv[s] for lv in C._lv.values() if s in lv]
        if len(allv) >= 2:
            out[s] = round(v - float(np.median(allv)), 1)
    return out


# ---------------------------------------------------------------- type detection
def detect_type(C, fr):
    S = C.S
    total = sum(s["talk_s"] for s in (S["speakers"] if S else [])) or 1
    voices = [s for s in (S["speakers"] if S else []) if s["share"] >= 0.05 and s["talk_s"] >= min(20.0, 0.1 * total)]
    rs = Counter(fr[nk(f)]["role"] for cam in C.cams for f in cam["files"])
    ev = {"voices": [f"{s['id']} {s['name']} {100 * s['share']:.0f} %" for s in voices], "camera_files": dict(rs),
          "cams": len(C.cams)}
    if len(C.cams) < 2:
        return "A", ev, "one camera: nothing to switch"
    if len(voices) <= 1:
        return "A", ev, "one voice -> one person, several angles"
    if rs.get("guest"):
        return "B", ev, f"{len(voices)} voices and a camera on a non-host voice"
    if rs.get("host") and not rs.get("guest") and not rs.get("unknown"):
        return "A", ev, "several voices but every person shot is the host (interviewer off camera)"
    return "B", ev, f"{len(voices)} voices; camera roles unclear -> follow the speaker"


# ---------------------------------------------------------------- planning
def cut_points(C, min_jump):
    """[(frame, removed seconds, real?)] between consecutive timeline clips."""
    out = []
    for a, b in zip(C.clips, C.clips[1:]):
        same = nk(a["file"]) == nk(b["file"])
        jump = b["in"] - a["out"] if same else float("inf")
        out.append((b["start_f"], jump, (not same) or abs(jump) >= min_jump))
    return out


def piece_ok(C, k, f0, f1):
    """camera k covers timeline frames [f0, f1) (all clips in between)?"""
    f = f0
    while f < f1:
        ci, m, s = C.src(f)
        c = C.clips[ci]
        e = min(f1, c["start_f"] + c["frames"])
        if not C.cover(C.cams[k], m, s, s + (e - f) / C.fps):
            return False
        f = e
    return True


def plan_a(C, hold, min_jump):
    fps = C.fps
    H = int(round(hold * fps))
    cps = cut_points(C, min_jump)
    n = len(C.cams)
    avail = [k for k in range(n)]
    shots, zoom = [], []
    cur, start, last_used = 0, 0, {k: -1 for k in avail}
    if not piece_ok(C, 0, 0, min(H, C.end_f)):
        cur = next((k for k in avail if piece_ok(C, k, 0, min(H, C.end_f))), 0)
    for f, jump, real in cps:
        forced = not piece_ok(C, cur, f, min(C.end_f, f + 1))
        if not real and not forced:
            continue
        young = f - start < H or C.end_f - f < H
        if young and not forced:
            zoom.append({"t": round(f / fps, 3), "removed": round(jump, 3) if math.isfinite(jump) else None,
                         "cam": C.cams[cur]["name"], "why": f"shot only {(f - start) / fps:.1f} s old" if f - start < H else "too close to the end"})
            continue
        home = 0 if cur != 0 else None
        order = ([home] if home is not None else []) + sorted([k for k in avail if k not in (cur, 0)], key=lambda k: last_used[k])
        nxt = next((k for k in order if piece_ok(C, k, f, min(C.end_f, f + H))), None)
        if nxt is None:
            if not forced:
                zoom.append({"t": round(f / fps, 3), "removed": round(jump, 3) if math.isfinite(jump) else None,
                             "cam": C.cams[cur]["name"], "why": "no other angle covers it"})
            continue
        shots.append([start, f, cur, "angle"])
        last_used[cur] = f
        cur, start = nxt, f
    shots.append([start, C.end_f, cur, "angle"])
    return shots, zoom


def plan_b(C, fr, tl_words, hold, min_jump, fast):
    fps = C.fps
    host = C.S["host"]
    n = len(C.cams)

    def role_at(k, f0, f1):
        """role/people of camera k over frames (None when it does not cover)."""
        if not piece_ok(C, k, f0, f1):
            return None
        ci, m, s = C.src(f0)
        cv = C.cover(C.cams[k], m, s, s + 0.04)
        if not cv:
            return None
        r = fr[nk(cv[0])]
        role = C.cams[k].get("role") or r["role"]
        people = C.cams[k].get("people") or r["people"]
        return role, people

    def prefs(who, f0, f1, cur):
        """cameras in preference order for voice `who` ('WIDE' = the exchange shot)."""
        rk = {k: role_at(k, f0, f1) for k in range(n)}
        tiers = []
        if who == "WIDE":
            tiers = [[k for k, r in rk.items() if r and r[0] == "wide"]]
        elif who == host:
            tiers = [[k for k, r in rk.items() if r and r[0] == "host"], [k for k, r in rk.items() if r and r[0] == "wide"]]
        else:
            tiers = [[k for k, r in rk.items() if r and r[0] == "guest" and who in r[1]],
                     [k for k, r in rk.items() if r and r[0] == "guest"], [k for k, r in rk.items() if r and r[0] == "wide"]]
        for t in tiers:
            if t:
                return sorted(t, key=lambda k: (k != cur, k))
        return [k for k in ([cur] if cur is not None else []) + list(range(n)) if rk.get(k)]

    # speaker turns (silence keeps the previous voice)
    turns = []
    for t0, t1, s in tl_words:
        if turns and turns[-1][2] == s:
            turns[-1][1] = t1
        else:
            turns.append([t0, t1, s])
    # interjections (< 1 s of talk) never move the camera
    m_ = []
    for t in turns:
        if m_ and (t[1] - t[0] < 1.0 or m_[-1][2] == t[2]):
            m_[-1][1] = max(m_[-1][1], t[1])
        else:
            m_.append(list(t))
    turns = m_
    # fast back-and-forth: >= 2 consecutive turns each < fast s -> one exchange (wide, else stay)
    i, ex = 0, []
    while i < len(turns):
        j = i
        while j < len(turns) and turns[j][1] - turns[j][0] < fast:
            j += 1
        if j - i >= 2:
            ex.append((i, j))
            i = j
        else:
            i += 1
    who = [t[2] for t in turns]
    for i, j in ex:
        f0, f1 = int(turns[i][0] * fps), int(turns[j - 1][1] * fps)
        wide = any(r and r[0] == "wide" for r in (role_at(k, f0, max(f0 + 1, f1)) for k in range(n)))
        for q in range(i, j):
            who[q] = "WIDE" if wide and (turns[j - 1][1] - turns[i][0]) >= MIN_SHOT else (who[i - 1] if i > 0 else who[i])
    # change points: a turn starts 0.12 s before its first word, snapped onto an A-roll cut just before it
    cuts = [c["start_f"] for c in C.clips[1:]]
    segs = []
    for q, t in enumerate(turns):
        f = 0 if q == 0 else int(round((t[0] - 0.12) * fps))
        if q:
            prev_end = int(math.ceil(turns[q - 1][1] * fps))
            f = max(f, prev_end) if turns[q - 1][1] < t[0] else f
            k = bisect.bisect_right(cuts, int(round(t[0] * fps)) + 1) - 1
            if k >= 0 and int(round(t[0] * fps)) - cuts[k] <= int(0.5 * fps) and cuts[k] >= prev_end - 1:
                f = cuts[k]  # the switch lands on the A-roll cut (never inside the previous speaker's words)
        f = max(0, min(C.end_f, f))
        if segs and f <= segs[-1][0]:
            segs[-1][1] = who[q]
            continue
        segs.append([f, who[q]])
    if not segs or segs[0][0] > 0:
        segs.insert(0, [0, who[0] if who else host])
    bounds = sorted(set([s[0] for s in segs] + [c["start_f"] for c in C.clips] + [C.end_f]))
    seg_starts = [s[0] for s in segs]
    pieces, cur = [], None
    for f0, f1 in zip(bounds, bounds[1:]):
        w = segs[bisect.bisect_right(seg_starts, f0) - 1][1]
        pr = prefs(w, f0, f1, cur)
        k = pr[0] if pr else (cur if cur is not None else 0)
        pieces.append([f0, f1, k, w])
        cur = k
    shots = []
    for f0, f1, k, w in pieces:
        if shots and shots[-1][2] == k:
            shots[-1][1] = f1
        else:
            shots.append([f0, f1, k, w])
    # no shot under MIN_SHOT: fold the shortest into a neighbour that covers it
    stuck = set()
    while True:
        cand = [(s[1] - s[0], i) for i, s in enumerate(shots) if s[1] - s[0] < MIN_SHOT * fps and i not in stuck and len(shots) > 1]
        if not cand:
            break
        _, i = min(cand)
        s = shots[i]
        prv, nxt = (shots[i - 1] if i else None), (shots[i + 1] if i + 1 < len(shots) else None)
        opts = []
        if prv and nxt and prv[2] == nxt[2]:
            opts.append(prv[2])
        opts += [x[2] for x in sorted([x for x in (prv, nxt) if x], key=lambda x: -(x[1] - x[0]))]
        for o in opts:
            if piece_ok(C, o, s[0], s[1]):
                s[2] = o
                break
        else:
            stuck.add(i)
            continue
        merged = []
        for x in shots:
            if merged and merged[-1][2] == x[2]:
                merged[-1][1] = x[1]
            else:
                merged.append(x)
        shots = merged
        stuck = set()
    # same-angle jump cuts (host stays across cuts by rule) -> zoom list
    zoom = []
    for f, jump, real in cut_points(C, min_jump):
        if not real:
            continue
        k = next(s[2] for s in shots if s[0] <= f < s[1]) if f < C.end_f else None
        if k is not None and not any(s[0] == f for s in shots):
            zoom.append({"t": round(f / fps, 3), "removed": round(jump, 3) if math.isfinite(jump) else None,
                         "cam": C.cams[k]["name"], "why": "same camera across the cut (speaker rule)"})
    return [[s[0], s[1], s[2], s[3]] for s in shots], zoom, turns


# ---------------------------------------------------------------- audio + track data
def audio_sources(C):
    """Audio track groups in track order: every camera (its files), then mics (voice files, audio-only cam1)."""
    R = C.P["roles"]
    out = []
    for k, cam in enumerate(C.cams):
        a = max([int(C.files(f).get("audio_streams") or 0) for f in cam["files"]] or [0])
        if a:
            out.append({"source": cam["name"], "kind": "cam", "cam": k, "files": cam["files"], "streams": a})
    mics = [f for f in R.get("cam1") or [] if C.files(f).get("kind") != "video"]
    mics += [f for f in R.get("voice") or [] if nk(f) not in {nk(x) for x in mics}]
    for f in mics:
        out.append({"source": "mic:" + os.path.splitext(os.path.basename(f))[0], "kind": "mic", "files": [f],
                    "streams": max(1, int(C.files(f).get("audio_streams") or 1))})
    return out


def live_plan(C, srcs, tl_words):
    """-> (default live source index, {speaker id: source index} for per-person mics)."""
    S = C.S or {}
    per = {}
    if S.get("method") == "mics":
        for s in S["speakers"]:
            if s.get("mic"):
                p = s["mic"].split("#")[0]
                ch = s["mic"].split("#")[1] if "#" in s["mic"] else None
                i = next((i for i, x in enumerate(srcs) if any(nk(f) == nk(p) for f in x["files"])), None)
                if i is not None and ch is None:
                    per[s["id"]] = i
    want = C.cfg.get("live_audio")
    if want:
        i = next((i for i, x in enumerate(srcs) if any(nk(f) == nk(want) for f in x["files"]) or x["source"] == want), None)
        if i is not None:
            return i, per
    voice = C.P["roles"].get("voice") or []
    for cand in voice + list(C.P["roles"].get("cam1") or []):
        i = next((i for i, x in enumerate(srcs) if any(nk(f) == nk(cand) for f in x["files"])), None)
        if i is not None:
            return i, per
    return 0, per


def build(C, shots, srcs, tl_words):
    """pieces = cut clips split at camera switches; per camera track and per audio track the clip list."""
    fps, tpf = C.fps, C.tpf
    bounds = sorted(set([s[0] for s in shots] + [c["start_f"] for c in C.clips] + [C.end_f]))
    sst = [s[0] for s in shots]
    media, midx = [], {}

    def m(path, role):
        if nk(path) not in midx:
            r = C.files(path)
            w, h = r.get("width", 0), r.get("height", 0)
            if abs(int(r.get("rotation") or 0)) == 90:
                w, h = h, w
            midx[nk(path)] = len(media)
            media.append({"path": path.replace("\\", "/"), "role": role, "w": w, "h": h, "video": r.get("kind") == "video",
                          "fps": r.get("fps") or fps, "a": int(r.get("audio_streams") or 0), "dur": r.get("duration")})
        return midx[nk(path)]

    live0, per = live_plan(C, srcs, tl_words)
    wst = [w[0] for w in tl_words]
    prev_live = live0
    gaps_fixed = []
    video = [{"track": k, "cam": cam["name"], "clips": []} for k, cam in enumerate(C.cams)]
    audio = []
    t = 0
    for i, s in enumerate(srcs):
        for st in range(s["streams"]):
            audio.append({"track": t, "source": s["source"], "stream": st, "src": i, "clips": []})
            t += 1
    for f0, f1 in zip(bounds, bounds[1:]):
        ci, mf, s0 = C.src(f0)
        s1 = s0 + (f1 - f0) / fps
        active = shots[bisect.bisect_right(sst, f0) - 1][2]
        spk = {w[2] for w in tl_words[max(0, bisect.bisect_left(wst, f0 / fps - 5)):bisect.bisect_right(wst, f1 / fps)]
               if w[1] > f0 / fps and w[0] < f1 / fps}
        live = {per[x] for x in spk if x in per} if per else set()
        if not live:
            live = {prev_live}  # no words / no own mic: the last live mic stays (default: the main live source)
        prev_live = next(iter(live))
        T = [f0 / fps, f1 / fps, None, None, None, str(f0 * tpf), str(f1 * tpf), None]
        if not C.cover(C.cams[active], mf, s0, s1):  # the planned camera has no footage here: first one that has
            alt = next((k for k in range(len(C.cams)) if C.cover(C.cams[k], mf, s0, s1)), None)
            if alt is not None:
                gaps_fixed.append([round(T[0], 2), round(T[1], 2), C.cams[active]["name"], C.cams[alt]["name"]])
                active = alt
        for k, cam in enumerate(C.cams):
            cv = C.cover(cam, mf, s0, s1)
            if cv:
                mi = m(cv[0], cam["name"])
                video[k]["clips"].append([round(T[0], 4), round(T[1], 4), 1 if k == active else 0, mi, round(cv[1], 4),
                                          T[5], T[6], src_ticks(cv[1], media[mi]["fps"])])
        for a in audio:
            s = srcs[a["src"]]
            cv = C.cover({"files": s["files"]}, mf, s0, s1)
            if cv:
                mi = m(cv[0], s["source"])
                a["clips"].append([round(T[0], 4), round(T[1], 4), 1 if a["src"] in live else 0, mi, round(cv[1], 4),
                                   T[5], T[6], src_ticks(cv[1], media[mi]["fps"])])
    for a in audio:
        a["mute"] = not any(c[2] for c in a["clips"])
        a["live_any"] = not a["mute"]
    return media, video, audio, m, gaps_fixed


def synced_layout(C, srcs, m):
    """Full-length synced sequence: every camera's files and every mic on the master clock (cam1 files back to back)."""
    off, total = master_offsets(C.P, C.files)
    fps = C.fps
    warn = []

    def place(f):
        r = C.files(f)
        dur = float(r.get("duration") or 0)
        if any(nk(f) == nk(x) for x in masters(C.P)):
            return {"start": off[nk(f)], "dur": dur, "speed": 100.0, "drift_frames": 0.0, "score": None, "ok": True, "master": True}
        s = C.sync.get(nk(f))
        if not s:
            warn.append(f"{os.path.basename(f)}: not in sync.json - run aa_sync.py")
            return None
        mo = off.get(nk(s["master"]), 0.0)
        b = float(s.get("b") or 1.0)
        drift = abs(b - 1) * dur * fps
        row = {"start": mo - s["a"] / b, "dur": dur / b, "speed": round(100 * b, 4), "drift_frames": round(drift, 2),
               "score": s.get("score"), "ok": bool(s.get("ok", True)), "fit_ms": s.get("fit_ms")}
        if not row["ok"]:
            warn.append(f"{os.path.basename(f)}: sync score {s.get('score')} = NO MATCH - not placed")
        elif (s.get("score") or 99) < 12:
            warn.append(f"{os.path.basename(f)}: weak sync score {s.get('score')} - check by eye/ear")
        if drift > 1:
            warn.append(f"{os.path.basename(f)}: clock drift {s.get('drift_ppm')} ppm = {drift:.1f} frames over {dur / 60:.1f} min "
                        f"(> 1 frame): speed {row['speed']} % on the synced clip, or split + re-sync")
        if s.get("fit_ms") and s["fit_ms"] > 20:
            warn.append(f"{os.path.basename(f)}: sync fit residual {s['fit_ms']} ms (cut in the file? re-sync per part)")
        return row

    rows = {}
    for cam in C.cams:
        for f in cam["files"]:
            rows[nk(f)] = place(f)
    for s in srcs:
        for f in s["files"]:
            if nk(f) not in rows:
                rows[nk(f)] = place(f)
    placed = [r for r in rows.values() if r and r["ok"]]
    origin = -min([r["start"] for r in placed] + [0.0])
    tpf = C.tpf

    def item(f, role):
        r = rows.get(nk(f))
        if not r or not r["ok"]:
            return None
        st = r["start"] + origin
        f0 = int(round(st * fps))
        return {"m": m(f, role), "start": round(st, 4), "start_ticks": str(f0 * tpf), "dur": round(r["dur"], 4),
                "speed": r["speed"], "drift_frames": r["drift_frames"], "score": r["score"]}
    video = [{"track": k, "cam": cam["name"], "files": [x for x in (item(f, cam["name"]) for f in cam["files"]) if x]}
             for k, cam in enumerate(C.cams)]
    audio = []
    t = 0
    for i, s in enumerate(srcs):
        its = [x for x in (item(f, s["source"]) for f in s["files"]) if x]
        for st in range(s["streams"]):
            audio.append({"track": t, "source": s["source"], "stream": st, "files": its})
            t += 1
    length = max([x["start"] + x["dur"] for v in video for x in v["files"]] + [origin + total])
    return {"origin": round(origin, 4), "length": round(length, 3), "video": video, "audio": audio}, warn


# ---------------------------------------------------------------- stats
def shot_stats(shots, fps, end_f, hold=None):
    d = [(s[1] - s[0]) / fps for s in shots]
    flashes = sum(1 for a, b, c in zip(shots, shots[1:], shots[2:]) if a[2] == c[2] and (b[1] - b[0]) / fps < MIN_SHOT)
    mins = end_f / fps / 60 or 1
    return {"shots": len(shots), "switches": len(shots) - 1, "switches_per_min": round((len(shots) - 1) / mins, 2),
            "shots_under_3s": sum(1 for x in d if x < MIN_SHOT), "shots_under_hold": sum(1 for x in d if hold and x < hold),
            "aba_flashes": flashes, "shortest_s": round(min(d), 2) if d else 0, "median_s": round(float(np.median(d)), 2) if d else 0,
            "share": {}}


def on_speaker(C, fr, tl_words, cam_of_t):
    """share of word time where the visible camera file shows that voice (host->host/wide, guest->their cam/guest/wide)."""
    host = C.S["host"]
    ok, tot, bad = 0.0, 0.0, []
    for t0, t1, s in tl_words:
        k, f = cam_of_t((t0 + t1) / 2)
        d = t1 - t0
        tot += d
        r = fr.get(nk(f)) if f else None
        role = (C.cams[k].get("role") or r["role"]) if r else None
        good = role == "wide" or (s == host and role == "host") or (s != host and role == "guest")
        if good:
            ok += d
        else:
            bad.append((t0, t1, s, C.cams[k]["name"] if k is not None else None))
    merged = []
    for b in bad:
        if merged and b[0] - merged[-1][1] < 1.0 and merged[-1][2] == b[2]:
            merged[-1][1] = b[1]
        else:
            merged.append(list(b))
    return round(100 * ok / max(tot, 1e-9), 2), merged


# ---------------------------------------------------------------- main plan
def run_plan(project):
    C = Ctx(project)
    hold = arg("--hold", float(C.cfg.get("hold", 3.5)), float)
    min_jump = arg("--min-jump", float(C.cfg.get("min_jump", 0.25)), float)
    fast = arg("--fast", float(C.cfg.get("fast", 3.0)), float)
    want = arg("--type", C.cfg.get("type", "auto")).upper()
    if not C.cams:
        sys.exit("no camera files (video) in roles cam1 / cam2 / extra_angles")
    tl_words = timeline_words(C)
    if C.S and C.S.get("clock") == "timeline" and C.has_cut:
        cw = load(os.path.join(work(project), "cut_words.json")) or {}
        if len(cw.get("words") or []) != len(C.S["words"]):
            print("WARNING speakers.json was made on another cut (word count differs) - re-run aa_speakers.py")
    print(f"{len(C.cams)} cameras: " + ", ".join(f"{c['name']} ({len(c['files'])} files)" for c in C.cams))
    print("who is in each camera file (faces + mouth motion, CPU) ...", flush=True)
    fr = analyse_files(C, tl_words) if C.S else {nk(f): {"role": "unknown", "people": [], "samples": [], "path": f}
                                                for cam in C.cams for f in cam["files"]}
    if not C.S:
        for v in fr.values():
            decide(C, v, None)
    typ, ev, why = detect_type(C, fr)
    if want in ("A", "B"):
        why = f"forced --type {want} (auto said {typ}: {why})"
        typ = want
    if typ == "B" and not C.S:
        sys.exit("TYPE B needs _axis/speakers.json - run aa_speakers.py")
    print(f"TYPE {typ}: {why}")
    turns = []
    if typ == "A":
        shots, zoom = plan_a(C, hold, min_jump)
    else:
        shots, zoom, turns = plan_b(C, fr, tl_words, hold, min_jump, fast)
    srcs = audio_sources(C)
    media, video, audio, m, gaps_fixed = build(C, shots, srcs, tl_words)
    synced, warn = synced_layout(C, srcs, m)
    for a, b, want_, got in gaps_fixed:
        warn.append(f"{a:.2f}-{b:.2f} s: {want_} has no footage there, {got} used instead")
    if gaps_fixed:
        print(f"NOTE {len(gaps_fixed)} pieces moved to another camera (no footage on the planned one)")
    fps = C.fps
    st = shot_stats(shots, fps, C.end_f, hold if typ == "A" else None)
    share = Counter()
    for s in shots:
        share[C.cams[s[2]]["name"]] += (s[1] - s[0]) / fps
    st["share"] = {k: round(v / 60, 2) for k, v in share.items()}
    st["zoom_list"] = len(zoom)
    sst = [s[0] for s in shots]

    def cam_of_t(t):
        f = int(t * fps)
        k = shots[max(0, bisect.bisect_right(sst, f) - 1)][2]
        ci, mf, s = C.src(f)
        cv = C.cover(C.cams[k], mf, s, s + 0.04)
        return k, cv[0] if cv else None
    if typ == "B":
        st["on_speaker_pct"], off_spk = on_speaker(C, fr, tl_words, cam_of_t)
        st["off_speaker_ranges"] = len(off_spk)
    else:
        off_spk = []
    cams_out = []
    for k, cam in enumerate(C.cams):
        cams_out.append({"track": k, "name": cam["name"], "files": [
            {"path": f, "role": cam.get("role") or fr[nk(f)]["role"], "people": cam.get("people") or fr[nk(f)]["people"],
             "faces_median": fr[nk(f)].get("faces_median"), "mouth": fr[nk(f)].get("mouth"),
             "evidence": fr[nk(f)].get("evidence"), "audio_prox": fr[nk(f)].get("audio_prox")} for f in cam["files"]]})
    live_desc = [{"track": a["track"], "source": a["source"], "stream": a["stream"], "mute": a["mute"]} for a in audio]
    out = {"version": 1, "type": typ, "why": why, "evidence": ev, "fps": fps, "length_s": round(C.end_f / fps, 3),
           "params": {"hold": hold, "min_jump": min_jump, "fast": fast, "min_shot": MIN_SHOT},
           "host": C.S["host"] if C.S else None, "speakers": C.S["speakers"] if C.S else [],
           "cameras": cams_out,
           "shots": [{"start": round(s[0] / fps, 3), "end": round(s[1] / fps, 3), "cam": C.cams[s[2]]["name"], "track": s[2],
                      "why": s[3]} for s in shots],
           "audio": {"tracks": live_desc, "rule": "keep all audio: live tracks enabled, every other camera / mic clip kept, "
                                                  "disabled (muted); all streams / channels kept"},
           "zoom_list": zoom, "off_speaker": [[round(a, 2), round(b, 2), s, c] for a, b, s, c in off_spk],
           "stats": st, "warnings": warn}
    save(os.path.join(work(project), "multicam.json"), out)
    mc = {"version": 1, "type": typ, "fps": fps, "tps": TPS, "tpf": str(C.tpf), "end": round(C.end_f / fps, 4),
          "end_ticks": str(C.end_f * C.tpf), "media": media,
          "video": video, "audio": [{k: a[k] for k in ("track", "source", "stream", "mute", "clips")} for a in audio],
          "synced": synced}
    with open(os.path.join(work(project), "multicam.jsx"), "w", encoding="utf-8") as f:
        f.write("$.global.AA_MC = " + json.dumps(mc) + ";\n")  # global even when evalFile'd inside a function
    # report
    print("camera files:")
    for c in cams_out:
        for f in c["files"]:
            print(f"  {c['name']:8s} {os.path.basename(f['path'])[:34]:34s} {f['role']:7s} {','.join(f['people'] or []):10s} {f['evidence']}")
    print(f"shots {st['shots']} | switches/min {st['switches_per_min']} | under 3 s {st['shots_under_3s']} | A-B-A flashes "
          f"{st['aba_flashes']} | shortest {st['shortest_s']} s | median {st['median_s']} s | share (min) {st['share']}")
    if typ == "B":
        print(f"camera on the speaker: {st['on_speaker_pct']} % of word time ({len(off_spk)} off ranges)")
    print(f"zoom list: {len(zoom)} cuts keep the angle")
    print("audio: " + ", ".join(f"A{a['track'] + 1} {a['source']}{'' if a['stream'] == 0 else '#' + str(a['stream'])}"
                                f"={'MUTED' if a['mute'] else 'LIVE'}" for a in live_desc))
    for w in warn:
        print("WARNING", w)
    print("wrote _axis/multicam.json + _axis/multicam.jsx")


# ---------------------------------------------------------------- QC on a built timeline
def run_qc(project, tsv):
    C = Ctx(project)
    M = load(os.path.join(work(project), "multicam.json"))
    if not M:
        sys.exit("no _axis/multicam.json - run aa_multicam.py first")
    MC = None
    jsx = os.path.join(work(project), "multicam.jsx")
    if os.path.exists(jsx):
        MC = json.loads(open(jsx, encoding="utf-8").read().split("=", 1)[1].strip().rstrip(";"))
    rows, mutes, tpf = [], {}, None
    for line in open(tsv, encoding="utf-8"):
        r = line.rstrip("\n").split("\t")
        if r[0] == "#seq":
            tpf = int(r[2]) if len(r) > 2 and r[2].isdigit() else None
            continue
        if r[0] == "#mute":
            mutes[int(r[2])] = r[3] == "1"
            continue
        if r[0] not in ("V", "A"):
            continue
        rows.append({"k": r[0], "t": int(r[1]), "s": int(r[2]) / TPS, "e": int(r[3]) / TPS, "in": int(r[4]) / TPS,
                     "out": int(r[5]) / TPS, "dis": r[6] == "1", "name": r[7], "media": r[8] if len(r) > 8 else ""})
    fps = TPS / tpf if tpf else C.fps
    ncam = len(M["cameras"])
    cam_files = {nk(f["path"]): (c["track"], f) for c in M["cameras"] for f in c["files"]}
    V = [r for r in rows if r["k"] == "V" and r["t"] <= ncam]
    vis = sorted([r for r in V if not r["dis"]], key=lambda r: (r["s"], -r["t"]))
    rep = []
    # overlapping enabled camera clips
    both = 0
    for a, b in zip(vis, vis[1:]):
        if b["s"] < a["e"] - 0.5 / fps:
            both += 1
    # visible shot list (top enabled cam track wins)
    pts = sorted(set([r["s"] for r in vis] + [r["e"] for r in vis]))
    seg = []
    for a, b in zip(pts, pts[1:]):
        mid = (a + b) / 2
        on = [r for r in vis if r["s"] <= mid < r["e"]]
        top = max(on, key=lambda r: r["t"]) if on else None
        seg.append([a, b, top])
    end = max([r["e"] for r in rows] or [0])
    gaps = [[round(a, 2), round(b, 2)] for a, b, t in seg if t is None and b - a > 0.5 / fps]
    shots = []
    for a, b, t in seg:
        key = nk(t["media"]) if t else None
        if shots and shots[-1][2] == key:
            shots[-1][1] = b
        else:
            shots.append([a, b, key])
    d = [b - a for a, b, k in shots if k]
    flashes = sum(1 for x, y, z in zip(shots, shots[1:], shots[2:]) if x[2] == z[2] and y[1] - y[0] < MIN_SHOT)
    jumps = []
    for x, y in zip(vis, vis[1:]):
        if nk(x["media"]) == nk(y["media"]) and abs(y["s"] - x["e"]) < 1.5 / fps:
            j = y["in"] - x["out"]
            if abs(j) >= M["params"]["min_jump"]:
                jumps.append({"t": round(y["s"], 3), "removed": round(j, 3), "file": os.path.basename(x["media"])})
    out = {"tsv": tsv, "clips": len(rows), "cam_tracks": ncam, "overlapping_enabled_cams": both, "gaps": gaps,
           "shots": len(shots), "shots_under_3s": sum(1 for x in d if x < MIN_SHOT), "aba_flashes": flashes,
           "switches_per_min": round((len(shots) - 1) / max(end / 60, 1e-9), 2),
           "same_angle_jump_cuts": jumps}
    if M["type"] == "A":
        out["shots_under_hold"] = sum(1 for x in d if x < M["params"]["hold"])
    # camera vs speaker (type B)
    if M["type"] == "B" and C.S:
        host = C.S["host"]
        tlw = timeline_words(C)
        segst = [s[0] for s in seg]
        ok = tot = 0.0
        bad = []
        for t0, t1, s in tlw:
            i = bisect.bisect_right(segst, (t0 + t1) / 2) - 1
            top = seg[i][2] if 0 <= i < len(seg) else None
            info = cam_files.get(nk(top["media"])) if top else None
            role = info[1]["role"] if info else None
            people = info[1]["people"] if info else []
            good = role == "wide" or (s == host and role == "host") or (s != host and role == "guest")
            tot += t1 - t0
            if good:
                ok += t1 - t0
            else:
                if bad and t0 - bad[-1][1] < 1.0 and bad[-1][2] == s:
                    bad[-1][1] = t1
                else:
                    bad.append([round(t0, 2), round(t1, 2), s, os.path.basename(top["media"]) if top else None])
        out["on_speaker_pct"] = round(100 * ok / max(tot, 1e-9), 2)
        out["off_speaker"] = bad
    # audio: every planned audio clip present, enabled exactly where live, muted elsewhere
    if MC:
        A = [r for r in rows if r["k"] == "A"]
        aud = []
        for a in MC["audio"]:
            tr = a["track"] + 1
            got = sorted([r for r in A if r["t"] == tr], key=lambda r: r["s"])
            gst = [r["s"] for r in got]
            miss = wrong = 0
            for c in a["clips"]:
                mid = (c[0] + c[1]) / 2
                i = bisect.bisect_right(gst, mid) - 1
                r = got[i] if 0 <= i < len(got) and got[i]["e"] > mid else None
                if r is None:
                    miss += 1
                elif (not r["dis"]) != bool(c[2]):
                    wrong += 1
            aud.append({"track": tr, "source": a["source"], "planned": len(a["clips"]), "found": len(got), "missing": miss,
                        "wrong_enabled": wrong, "track_muted": mutes.get(tr), "planned_mute": a["mute"]})
        out["audio"] = aud
        out["audio_ok"] = all(x["missing"] == 0 and x["wrong_enabled"] == 0 and (x["track_muted"] is None or x["track_muted"] == x["planned_mute"])
                              for x in aud)
        if not mutes:
            rep.append("snapshot has no '#mute' lines: track mute not checked (clip enabled state was)")
    out["notes"] = rep
    dst = os.path.join(work(project, "qc"), "multicam_qc.json")
    save(dst, out)
    print(f"QC {os.path.basename(tsv)}: shots {out['shots']} | under 3 s {out['shots_under_3s']} | A-B-A {out['aba_flashes']} | "
          f"switches/min {out['switches_per_min']} | gaps {len(gaps)} | overlapping enabled cams {both} | "
          f"same-angle jump cuts {len(jumps)}")
    if "on_speaker_pct" in out:
        print(f"camera on the speaker {out['on_speaker_pct']} % of word time, {len(out['off_speaker'])} off ranges")
        for b in out["off_speaker"][:15]:
            print(f"   {b[0]:9.2f}-{b[1]:9.2f} {b[2]} on {b[3]}")
    if "audio" in out:
        print("audio:", "OK" if out["audio_ok"] else "MISMATCH",
              "; ".join(f"A{x['track']} {x['source']} {x['found']}/{x['planned']} miss {x['missing']} wrong {x['wrong_enabled']}" for x in out["audio"]))
    for n in rep:
        print("note:", n)
    print("wrote", dst)
    return out


if __name__ == "__main__":
    proj = os.path.abspath(sys.argv[1])
    if "--qc" in sys.argv:
        run_qc(proj, os.path.abspath(sys.argv[sys.argv.index("--qc") + 1]))
    else:
        run_plan(proj)
