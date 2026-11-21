# stills_clean.py - Phase 6b note "freeze frames must never be noticeable". Held stills caught live UI mid-animation
# (agent status rows with a spinner or shimmer, the preview's rotating loading tips + pager dots, the voice-level pill,
# the Dots bulb). Each rect is refilled row by row from the median of a clean reference span in the same row (same
# method as ab_plates.py), so the held frame reads as an idle UI. Writes PR/Assets/Stills/<still>_c.png; Premiere's
# project item for that still is then pointed at the _c file (every hold of it gets the clean frame).
# Usage: python3 stills_clean.py
import subprocess, numpy as np
ST = "/Volumes/1TB /Action Axis/Amboras/Amboras 2/PR/Assets/Stills/"
W, H = 3840, 2160
ROW = lambda y0, y1, x1=500: (18, y0 - 12, x1, y1 + 12, 620, 1100)      # chat-panel status row (spinner + label)
TIP = (2180, 1900, 2810, 2078, 1300, 2100)                                 # preview loading tip + pager dots
PILL = lambda y0, y1: (498, y0 - 10, 660, y1 + 10, 700, 1000)              # "Step n/n" pill above the input
CLEAN = {
    "B_1420_00": [ROW(785, 820)],
    "B_2135_00": [ROW(875, 910)],
    "B_0930_00": [ROW(1735, 1772), PILL(1855, 1900)],
    "B_1250_18": [ROW(765, 800)],
    "B_1312_00": [ROW(785, 820, 520)],
    "B_1522_12": [ROW(1000, 1035)],
    "B_4340_00": [ROW(336, 370)],
    "B_2519_00": [ROW(975, 1008), PILL(1860, 1895)],
    "B_2717_09": [ROW(1295, 1328)],
    "B_1732_12": [ROW(1705, 1740)],
    "B_0437_27": [ROW(1760, 1830), TIP],
    "B_0325_18": [TIP], "B_0053_18": [TIP], "B_0432_18": [TIP],
    "D_0220_00": [(1996, 262, 2046, 318, 2070, 2250)],                     # glowing bulb by the Dots avatar
    "D_0150_15": [(1826, 1962, 2014, 2022, 2060, 2400)],                   # live voice-level pill
}
def load(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.uint8).reshape(H, W, 3).copy()
def save(a, p):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % (W, H), "-i", "-", p], input=a.tobytes(), check=True)
for name, rects in CLEAN.items():
    a = load(ST + name + ".png")
    for x0, y0, x1, y1, r0, r1 in rects:
        ref = np.median(a[y0:y1, r0:r1].astype(np.float32), axis=1)
        a[y0:y1, x0:x1] = np.round(ref)[:, None, :].astype(np.uint8)
    save(a, ST + name + "_c.png")
print(len(CLEAN), "stills cleaned")
