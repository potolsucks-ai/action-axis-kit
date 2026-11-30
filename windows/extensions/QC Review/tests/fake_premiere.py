"""Stand-in for the QC Review panel inside Premiere, to test live mode with no Premiere.
  TEMP=<scratch> python -I tests/fake_premiere.py <prproj path>
Answers the bridge files in <TEMP>/qc-pr-bridge like the panel would: a 29.97 drop-frame sequence that starts at
01:00:00;00, playhead moves, frame grabs (a tiny PNG). Run it with its own TEMP so it never meets a real Premiere."""
import base64, os, re, sys, time
from urllib.parse import quote
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "QC_Review"))
import live, qc_timecode as qtc  # noqa: E402

PRPROJ = sys.argv[1]
TPF = 8475667200
TB = qtc.make_timebase(29.97, True, 107892, TPF)
frame = 1800
PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAABAAAAAJCAIAAAC0SDtlAAAAFklEQVR4nGP8z4AfMBGQH1UwqmBoKQAAMmUBEW7hLUAAAAAASUVORK5CYII=")
d = live.PR_PANEL_DIR
os.makedirs(d, exist_ok=True)
print("fake panel on", d, flush=True)
while True:
    open(os.path.join(d, "alive.txt"), "w").write("fake panel")
    for f in sorted(x for x in os.listdir(d) if x.startswith("cmd-") and x.endswith(".jsx")):
        p = os.path.join(d, f)
        src = open(p, encoding="utf-8").read()
        os.remove(p)
        res = "ok"
        if "activeSequence; var out" in src:
            tc_app = qtc.tc(frame, TB)
            res = "|".join(["OK", quote(PRPROJ), quote("Main v3 RENAMED"), "seq-guid-1", str(frame * TPF), str(TPF),
                            str(20000 * TPF), "1920", "1080", "102", str(107892 * TPF), quote(tc_app), "yes"])
        elif "setPlayerPosition" in src:
            frame = int(re.search(r"setPlayerPosition\('(\d+)'\)", src).group(1)) // TPF
        elif "exportFramePNG" in src:
            stem = re.search(r"exportFramePNG\([^,]+, '([^']+)'\)", src).group(1).replace("\\\\", "\\")
            open(stem + ".png", "wb").write(PNG)
        open(os.path.join(d, "res-" + f[4:-4] + ".txt"), "w", encoding="utf-8").write(res)
    time.sleep(0.05)
