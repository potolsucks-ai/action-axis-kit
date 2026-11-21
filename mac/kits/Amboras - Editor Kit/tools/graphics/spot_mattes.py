# spot_mattes.py - Phase 6b note: "emphasize an entire section or block the Amboras 1 way: the surrounding area goes
# dark, only the block stays lit" (Amboras 1 PR/Mattes/total_hl_y: black at alpha 115/255 = 45 %, yellow frame).
# One frame-sized RGBA PNG per converted red box, in SCREEN space: every converted box is static (no zoom move while
# it is up), so its on-screen rect is the box solid's rect through its own Motion (centred solid, Position P, Scale z):
# X = P + (x - centre) * z. Hole = that rect (padding included); frame = #F0DD1B at 90 % alpha, 16 px.
# Only the web page is dimmed: the full frame when the screen is just the page (live site, A/B Quick Look), and only
# the builder preview right of the chat divider (x 1153 at 100 %) when the Amboras chat is open beside it.
# The SPOT clips sit at default Motion. Output: PR/Assets/Spotlight/SPOT2_<main frame>.png. Usage: python3 spot_mattes.py [only] (only = just the SCREEN overrides)
import subprocess, numpy as np, os
OUT = "/Volumes/1TB /Action Axis/Amboras/Amboras 2/PR/Assets/Spotlight/"
W, H = 3840, 2160
DIM, YEL, T = 115, (240, 221, 27, 230), 16
SPOTS = {   # main frame of the red box: box solid rect (x0, y0, x1, y1), box Motion zoom, Position (normalised)
    4848: (1636, 620, 2204, 1540, 1, .27213541666667, .58078703703704),
    4914: (1732, 734, 2108, 1426, 1, .51380208333333, .72060185185185),
    5081: (1636, 620, 2204, 1540, 2, .54427083333333, .50416666666667),
    6411: (1213, 730, 2627, 1430, 1, .64869791666667, .52453703703704),
    6458: (1240, 760, 2600, 1400, 1, .64895833333333, .56018518518519),
    6736: (1213, 715, 2627, 1445, 1, .64869791666667, .73055555555556),
    8846: (618, 674, 3222, 1486, 1, .65104166666667, .27546296296296),
    9887: (1697, 510, 2143, 1650, 1, .58528645833333, .3287037037037),
    10148: (1532, 750, 2308, 1410, 1, .53841145833333, .25694444444444),
    10160: (1532, 555, 2308, 1605, 1, .75716145833333, .35416666666667),
    10174: (584, 700, 3256, 1460, 1, .64973958333333, .81481481481481),
    10837: (1690, 423, 2150, 1737, 1, .72135416666667, .58680555555556),
    14580: (1640, 987, 2200, 1173, 1.4, .5021875, .39240740740741),
    14894: (1640, 994, 2200, 1166, 1.4, .5021875, .49675925925926),
}
FULL, BUILDER = (0, 0, W, H), (1155, 0, W, H)
PAGE = {4848: FULL, 5081: FULL, 9887: FULL, 14580: FULL, 14894: FULL}   # full page (live site, Quick Look); others BUILDER (chat open)
# Phase 7 note 06:10:05 "the highlight is misaligned": the 8846 box was drawn round the hero section incl. its cream
# side margins. Measured on the recording (rec 1629.4): hero image x 1275-3707, y 193 (under the nav) - 1031. Screen-space
# rects here win over the box maths; they write SPOT2_<f>b.png (a new file, so Premiere is re-pointed, not cached).
SCREEN = {8846: (1275, 193, 3707, 1031)}
os.makedirs(OUT, exist_ok=True)
for f, (x0, y0, x1, y1, z, px, py) in SPOTS.items():
    X0, X1 = [round(px * W + (x - W / 2) * z) for x in (x0, x1)]
    Y0, Y1 = [round(py * H + (y - H / 2) * z) for y in (y0, y1)]
    if f in SCREEN: X0, Y0, X1, Y1 = SCREEN[f]
    elif len(__import__("sys").argv) > 1: continue
    a = np.zeros((H, W, 4), np.uint8); px0, py0, px1, py1 = PAGE.get(f, BUILDER); a[py0:py1, px0:px1, 3] = DIM
    a[max(0, Y0 - T):max(0, Y1 + T), max(0, X0 - T):max(0, X1 + T)] = YEL
    a[max(0, Y0):max(0, Y1), max(0, X0):max(0, X1)] = 0
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "%dx%d" % (W, H), "-i", "-",
                    OUT + ("SPOT2_%db.png" if f in SCREEN else "SPOT2_%d.png") % f], input=a.tobytes(), check=True)
    print(f, X0, Y0, X1, Y1)
