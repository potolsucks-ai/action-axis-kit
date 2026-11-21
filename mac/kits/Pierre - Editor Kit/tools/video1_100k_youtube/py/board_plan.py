"""board_plan.py : camera moves + highlight boxes for the STATIC stretches of the board (Miro) windows.
Camera = Motion Scale/Position keys on the Miro clips (V1); highlight = AE overlay comp BH_xx (dim + burgundy outline) on V6.
Window rule: the visible window is clamped inside the clean board area (no browser chrome / UI), the target is centred (keeps it clear of the host circle bottom-left).
Output: data/board_plan.json  {runs:[...], events:[...], samples:[(t,s,px,py),...]}  +  ppro/board_cam.jsx (BCAM) + data/board_hl.json for the AE builder."""
import json, math
D = "F:/Adobe PR X Claude/allegory1/_pipeline/"
RUNS = json.load(open(D + "data/board_static.json", encoding="utf-8"))
BASE = {"10-04": (1.301, 0.48781, 0.40963), "10-03": (1.301, 0.48781, 0.34944)}
ALLOW = {"10-04": (240, 200, 1716, 1075), "10-03": (240, 250, 1716, 1075)}
T = {  # target boxes in recording pixels (x0,y0,x1,y1)
    "auth_stack": ("10-03", (690, 303, 995, 600)), "auth_before": ("10-03", (1287, 273, 1702, 378)),
    "tw_l1": ("10-04", (487, 417, 1365, 447)), "tw_all": ("10-04", (380, 368, 1586, 750)),
    "f_unaware": ("10-04", (400, 205, 1000, 330)), "f_problem": ("10-04", (440, 425, 720, 500)), "f_solution": ("10-04", (480, 535, 700, 590)),
    "f_offer": ("10-04", (525, 825, 700, 872)), "f_most": ("10-04", (540, 1028, 705, 1072)), "f_mid": ("10-04", (405, 300, 1100, 800)),
    "tam_exec": ("10-04", (878, 575, 1076, 771)), "tree_video": ("10-04", (1285, 665, 1440, 705)), "tree_idea": ("10-04", (665, 278, 800, 320)),
    "ov_mid": ("10-04", (405, 300, 1300, 800)),
    "hub_vsl": ("10-04", (820, 520, 990, 690)), "hub_dollar": ("10-04", (1095, 520, 1265, 690)), "hub_dots": ("10-04", (382, 300, 750, 900)), "hub_flow": ("10-04", (382, 330, 1265, 880)),
}
# (arrival time on the timeline, target, kind) ; kind 'hl' = hold with outline+dim, 'drift' = slow push (no outline)
EV = [(33.0, "auth_stack", "hl"), (37.7, "auth_before", "hl"),
      (168.2, "tw_l1", "hl"), (185.5, "tw_l1", "hl"), (191.5, "tw_all", "drift"),
      (940.3, "f_unaware", "hl"), (941.5, "f_problem", "hl"), (943.2, "f_solution", "hl"), (944.6, "f_offer", "hl"), (945.8, "f_most", "hl"),
      (953.0, "f_unaware", "hl"), (962.5, "f_problem", "hl"), (966.0, "f_solution", "hl"), (977.0, "f_offer", "hl"), (984.2, "f_most", "hl"), (996.0, "f_mid", "drift"),
      (1055.2, "tam_exec", "hl"), (1104.2, "tree_video", "hl"), (1129.4, "tree_idea", "hl"),
      (1152.0, "ov_mid", "drift"), (1184.0, "ov_mid", "drift"),
      (1501.0, "hub_dollar", "hl"), (1512.0, "hub_dots", "hl"), (1520.4, "hub_vsl", "hl"), (1528.6, "hub_flow", "drift"),
      (1537.4, "hub_dots", "hl"), (1541.6, "hub_vsl", "hl"), (1560.0, "hub_dots", "hl"), (1564.8, "hub_vsl", "hl"), (1578.0, "hub_flow", "drift"),
      (1590.5, "hub_vsl", "hl"), (1603.0, "hub_vsl", "hl"), (1614.6, "hub_dollar", "hl")]

def cam(box, rec, pad=40, smax=2.3, smin=1.45):
    x0, y0, x1, y1 = box; w = x1 - x0 + 2 * pad; h = y1 - y0 + 2 * pad
    s = max(smin, min(0.62 * 1920 / w, 0.62 * 1080 / h)); s = min(s, smax)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; Wd, Hd = 1920 / s, 1080 / s; ax0, ay0, ax1, ay1 = ALLOW[rec]
    ccx = min(max(cx, ax0 + Wd / 2), ax1 - Wd / 2); ccy = min(max(cy, ay0 + Hd / 2), ay1 - Hd / 2)
    px = 960 - (ccx - 960) * s; py = 540 - (ccy - 540) * s
    rc = (960 + (cx - ccx) * s, 540 + (cy - ccy) * s, (x1 - x0 + 30) * s, (y1 - y0 + 30) * s)   # highlight rect centre + size on screen
    return dict(s=s, px=px / 1920, py=py / 1080, rect=rc)
def smooth(u): u = max(0.0, min(1.0, u)); return u * u * (3 - 2 * u)

events, samples, runs_out, hl = [], [], [], []
for r in RUNS:
    a, b = r["t0"], r["t1"]
    evs = sorted([e for e in EV if a - 0.4 <= e[0] <= b - 0.5], key=lambda e: e[0])
    if not evs: continue
    rec = T[evs[0][1]][0]; base = BASE[rec]; st = [(a, base[0], base[1], base[2])]   # state knots (time, s, px, py) with hold semantics
    ks = []   # (t_start_move, t_end_move, from_state, to_state)
    cur = (base[0], base[1], base[2]); cur_t = max(a, 30.05)
    for (t, name, kind) in evs:
        trec, box = T[name]; c = cam(box, trec); to = (c["s"], c["px"], c["py"])
        dur = 0.7 if kind == "hl" else min(14.0, max(4.0, (b - t) * 0.6))
        t_end = max(t, cur_t + 0.25) if kind == "hl" else t + dur; t_start = t_end - (0.7 if kind == "hl" else dur)
        t_start = max(t_start, cur_t)
        if kind == "drift": c = cam(box, trec, smax=1.62, smin=1.42); to = (c["s"], c["px"], c["py"])
        ks.append((t_start, t_end, cur, to)); cur = to; cur_t = t_end
        if kind == "hl": hl.append(dict(id="%03d" % (len(hl) + 1), t0=round(t_end, 3), name=name, rect=[round(v, 1) for v in c["rect"]], run=[a, b]))
        events.append(dict(t=t, name=name, kind=kind, run=[a, b]))
    ret_start = max(cur_t + 0.2, b - 0.7); ks.append((ret_start, b - 0.05, cur, base))
    # close highlights at the next move start / return
    mv = [k[0] for k in ks]
    for h in [h for h in hl if h["run"] == [a, b] and "t1" not in h]:
        nxt = [m for m in mv if m > h["t0"] + 0.3]; h["t1"] = round(min(nxt) if nxt else b, 3)
    # samples every 0.1 s inside the moves
    for (ts, te, f, to) in ks:
        n = max(2, int((te - ts) / 0.1));
        for i in range(n + 1):
            u = smooth(i / n); t = ts + (te - ts) * i / n
            samples.append((round(t, 3), f[0] + (to[0] - f[0]) * u, f[1] + (to[1] - f[1]) * u, f[2] + (to[2] - f[2]) * u, rec))
    runs_out.append(dict(t0=a, t1=b, rec=rec, moves=[(round(k[0], 2), round(k[1], 2)) for k in ks]))
samples.sort()
# drop highlight pieces shorter than 1.2 s
hl = [h for h in hl if h["t1"] - h["t0"] >= 1.2]
for i, h in enumerate(hl): h["id"] = "%02d" % (i + 1)
json.dump(dict(runs=runs_out, events=events, samples=samples, hl=hl, base=BASE), open(D + "data/board_plan.json", "w"), indent=0)
json.dump(hl, open(D + "data/board_hl.json", "w"), indent=0)
active = sum(r["t1"] - r["t0"] for r in runs_out)
print("runs with camera:", len(runs_out), "events:", len(events), "highlights:", len(hl), "samples:", len(samples), "static seconds covered:", round(active))
for r in runs_out: print(" ", round(r["t0"], 1), "-", round(r["t1"], 1), r["rec"], len(r["moves"]), "moves")
