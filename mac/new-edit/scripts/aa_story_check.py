"""STORY gate: does a graphic build up with his words and stay until he is done? (editor overhaul 2026-12-20: "complex compositions
appearing all at once", "disappearing before the host finishes", "lines in the wrong order", "counters before their count", "unreadable text")
aa_timing.py checks each element against its word; this checks the scene as a whole. Read-only.

ALL AT ONCE   full scene, 4+ texts, >= 75 % arrive within 0.25 s of each other and nothing changes on them afterwards (a photo grid is one picture: not counted; roadmaps are shown whole)
GONE EARLY    the graphic leaves mid-clause (> 0.6 s of it left), or while he still says its own words in that sentence, and no other graphic takes over
ORDER         in one column, a lower line arrives before the line above it, and he did not say it first
COUNTER       a number is on screen > 0.15 s before it starts counting (needs "count" in the timing dump)
LOW CONTRAST  small text under 3:1, big text under 2.3:1 on the settled still (needs the AX.motionFrames stills); under 1.25 = covered or blurred on purpose, skipped

usage: python aa_story_check.py PROJ <snapshot.tsv> "<timing dump glob>" [--stills PROJ/_axis/qc/motion] [--comp NAME]
PROJ/_axis/story_ok.json {"comp": {"GONE EARLY": "why"}} = judged by eye and fine. Exit 1 on any fail."""
import argparse
import glob
import json
import os
import re
import sys

from aa_timing import TICKS, tc, text_keys, word_hits


END, CLAUSE = re.compile(r"[.?!][\"')\]]*$"), re.compile(r"[.?!,;:][\"')\]]*$")


def spoken_until(words, t, stop, pause):
    """End of the clause / sentence being spoken at t; None when t sits between two of them."""
    i = next((k for k, w in enumerate(words) if w[1] > t + 0.05), None)
    if i is None or i == 0 or words[i][0] - words[i - 1][1] > pause or stop.search(words[i - 1][2].strip()):
        return None
    for k in range(i, len(words)):
        if stop.search(words[k][2].strip()) or k + 1 == len(words) or words[k + 1][0] - words[k][1] > pause:
            return words[k][1]


def at_once(C, clip_len):
    if clip_len <= 3 or not any(L.get("full") for L in C["layers"]):
        return None
    L = [x for x in C["layers"] if not x.get("full") and x.get("rect") and x["type"] == "text" and x["text"].strip() and x["start"] < clip_len]
    if len(L) < 4:
        return None
    best = max(([x for x in L if s["start"] <= x["start"] <= s["start"] + 0.25] for s in L), key=len)
    t0 = min(x["start"] for x in best)
    still = [x for x in best if not any(float(a) > t0 + 1.2 for a in x.get("acts", []) if float(a) < clip_len)]
    return (len(still), len(L), t0) if len(still) >= 0.75 * len(L) else None


def out_of_order(C, words, st, en, ip):
    T = [x for x in C["layers"] if x["type"] == "text" and x.get("rect") and x["text"].strip()]
    lo = next((i for i, w in enumerate(words) if w[0] >= st - 0.5), len(words))
    hi = next((i for i, w in enumerate(words) if w[0] > en + 0.3), len(words))

    def said(x):
        h = [t for k in text_keys(x["text"]) for t in word_hits(k, words, lo, hi)]
        return min(h) if h else None
    for a in T:
        for b in T:
            ra, rb = a["rect"], b["rect"]
            column = abs(ra[0] - rb[0]) <= 12 or abs((ra[0] + ra[2]) - (rb[0] + rb[2])) <= 24
            if not column or not 0 <= rb[1] - ra[3] <= 1.5 * (rb[3] - rb[1]) or b["start"] >= a["start"] - 0.15 or b["out"] <= a["start"]:
                continue
            sa, sb = said(a), said(b)
            if sb is not None and (sa is None or sb <= sa + 0.2):
                continue
            yield a, b


def contrast(still, rect, w, h):
    import numpy as np
    from PIL import Image
    im = Image.open(still)
    if "A" in im.getbands() and im.getchannel("A").getextrema()[0] < 250:
        return None                                              # overlay on the A-roll: judge it on the real frame
    W, H = im.size
    r = [int(max(0, rect[0] * W / w - 3)), int(max(0, rect[1] * H / h - 3)), int(min(W, rect[2] * W / w + 3)), int(min(H, rect[3] * H / h + 3))]
    if r[2] - r[0] < 8 or r[3] - r[1] < 6:
        return None
    a = np.asarray(im.convert("RGB").crop(r)).astype(float) / 255
    a = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    y = a @ np.array([0.2126, 0.7152, 0.0722])
    lo, hi = np.percentile(y, [3, 97])
    return (hi + 0.05) / (lo + 0.05)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project"), ap.add_argument("snapshot"), ap.add_argument("dumps", nargs="+")
    ap.add_argument("--stills"), ap.add_argument("--comp", action="append")
    a = ap.parse_args()
    ax = os.path.join(a.project, "_axis")
    W = json.load(open(os.path.join(ax, "cut_words.json"), encoding="utf-8"))
    words, fps = sorted(W["words"], key=lambda w: w[0]), int(round(W.get("fps") or 24))
    p = os.path.join(ax, "story_ok.json")
    ok = json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}
    comps = {}
    for pat in a.dumps:
        for f in sorted(glob.glob(pat)):
            comps.update(json.load(open(f, encoding="utf-8-sig")))
    clips = []
    for line in open(a.snapshot, encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if line.startswith("#") or len(f) < 8 or f[0] != "V" or f[6] not in ("0", "false", "False"):
            continue
        comp = f[7].split("/")[0] if "/" in f[7] else os.path.splitext(f[7])[0]
        clips.append((int(f[2]) / TICKS, int(f[3]) / TICKS, int(f[4]) / TICKS, comp, int(f[1])))
    gfx = sorted(c for c in clips if c[3] in comps and (not a.comp or c[3] in a.comp))
    fails, n_text, low_trk = [], 0, min([g[4] for g in gfx], default=0)
    for st, en, ip, comp, trk in gfx:
        C, at = comps[comp], f"{comp} (V{trk + 0} {tc(st, fps)})"

        def fail(kind, msg):
            if kind not in ok.get(comp, {}):
                fails.append(f"{kind:<13}{at}  {msg}")
        road = re.search(r"ROADMAP|(^|_)RM_?\d", comp.upper())
        r = None if road else at_once(C, en - st)
        if r:
            fail("ALL AT ONCE", f"{r[0]} of {r[1]} texts arrive together at {r[2]:.1f} s and then nothing changes - one idea per beat, on his words")
        taken = any(c[0] <= en + 0.15 and c[1] > en + 0.3 and c[4] >= low_trk and c[3] != comp for c in clips)
        e, whole = spoken_until(words, en, CLAUSE, 0.35), spoken_until(words, en, END, 0.7)
        i0 = next((i for i, w in enumerate(words) if w[0] >= en - 0.05), len(words))
        i1 = next((i for i, w in enumerate(words) if w[0] >= min(whole or en, en + 6)), len(words))
        own = [k[1] for x in C["layers"] if x["type"] == "text" for k in text_keys(x["text"]) if k[0] == "num" or len(k[1]) >= 5]
        still = sorted({k for k in own if word_hits(("word", k), words, i0, i1)}) if whole else []
        if not taken and not road and ((e and e - en > 0.6) or still):
            left = " ".join(w[2].strip() for w in words[i0:i1])
            fail("GONE EARLY", (f"he still says {', '.join(still[:3])}" if still else f"cut {e - en:.1f} s before the end of the clause") + f": \"{left[:60]}\"")
        for up, low in out_of_order(C, words, st, en, ip):
            fail("ORDER", f"\"{low['text'][:24]}\" arrives {up['start'] - low['start']:.1f} s before \"{up['text'][:24]}\" above it")
        for x in C["layers"]:
            if x.get("count") is not None and x["start"] < x["count"] - 0.15:
                fail("COUNTER", f"{x['name'][:24]} is on screen {x['count'] - x['start']:.1f} s before it starts counting")
        if a.stills:
            fr = sorted(glob.glob(os.path.join(a.stills, comp, "f*.png")))
            for x in C["layers"] if fr else []:
                if x["type"] == "text" and x.get("rect") and x["text"].strip() and x["out"] >= C["dur"] - 0.1:
                    c = contrast(fr[-1], x["rect"], C["w"], C["h"])
                    n_text += c is not None
                    if c is not None and 1.25 < c < (3 if (x["rect"][3] - x["rect"][1]) * 1080 / C["h"] < 48 else 2.3):
                        fail("LOW CONTRAST", f"\"{x['text'][:30]}\" {c:.1f}:1 on the last still (4.5 is the goal)")
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    print("\n".join(fails))
    print(("STORY OK" if not fails else f"STORY FAIL: {len(fails)}") + f" ({len(gfx)} graphics, contrast measured on {n_text} texts)")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
