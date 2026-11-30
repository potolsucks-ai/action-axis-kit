"""Import a Frame.io comments print (PDF) as notes on a video in the QC Review page.

python -I import_frameio.py COMMENTS.pdf VIDEO.mp4 [--no-frames] [--replace]

Each Frame.io comment becomes a note (id = Frame.io #, timecode, text). A frame grab at each
timecode is saved to <video>_qc/ so the note shows a picture. Existing notes with the same id
are kept unless --replace.
"""
import os, re, sys, subprocess
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import server  # noqa: E402
import qc_timecode as qtc  # noqa: E402
import pymupdf  # noqa: E402

TC = re.compile(r"^(\d{2}):(\d{2}):(\d{2})[:;](\d{2})\s*(.*)$")
NUM = re.compile(r"^#\s*(\d+)\s*$")
AUTHOR = re.compile(r"^.+\s\d{1,2}/\d{1,2}/\d{2}\s+at\s+\d")
JUNK = [re.compile(p) for p in (r"^\d{1,2}/\d{1,2}/\d{2},\s+\d", r"Frame\.io\s*$", r"^https?://", r"^\d+/\d+$")]


def parse(pdf):
    lines = []
    for page in pymupdf.open(pdf):
        lines += [l.strip() for l in page.get_text().splitlines() if l.strip()]
    notes, cur = [], None
    for i, l in enumerate(lines):
        m = NUM.match(l)
        if m and i + 1 < len(lines) and TC.match(lines[i + 1]):
            cur = {"num": int(m.group(1)), "tc": None, "text": []}
            notes.append(cur)
            continue
        if cur is None:
            continue
        t = TC.match(l)
        if cur["tc"] is None and t:
            cur["tc"] = tuple(int(x) for x in t.groups()[:4])
            cur["drop"] = ";" in l[:12]
            if t.group(5):
                cur["text"].append(t.group(5))
            continue
        if AUTHOR.match(l) or any(j.search(l) for j in JUNK):
            continue
        cur["text"].append(l)
    return [n for n in notes if n["tc"]]


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    pdf, video = args[0], os.path.abspath(args[1])
    frames = "--no-frames" not in sys.argv
    info = server.probe(video)
    fps = info["fps"]
    tb = info.get("timebase") or qtc.make_timebase(fps)
    data = server.load_notes(video)
    have = {n["id"]: n for n in data["notes"]}
    _, _, imgdir = server.qc_paths(video)
    os.makedirs(imgdir, exist_ok=True)
    new = []
    for c in parse(pdf):
        h, m, s, f = c["tc"]
        # Frame.io prints the video's own timecode: drop-frame when it shows ';', and it starts at the file's start
        # timecode (often 00:00:00:00, sometimes 01:00:00:00) - the note frame is counted from the first frame.
        frame = qtc.tc_to_frames(f"{h:02d}:{m:02d}:{s:02d}:{f:02d}", fps, c.get("drop") or tb["drop_frame"])
        if tb["start_frame"] and frame >= tb["start_frame"]:
            frame -= tb["start_frame"]
        nid = f"{c['num']:03d}"
        if nid in have and "--replace" not in sys.argv:
            continue
        now = server.now_iso()
        new.append(qtc.stamp_note({"id": nid, "frame": frame, "frame_out": None, "snapshot_frame": frame,
                                   "text": " ".join(c["text"]).strip(), "pin": None, "strokes": [], "status": "open",
                                   "author": "Frame.io", "replies": [], "source": f"Frame.io #{c['num']}",
                                   "created": now, "updated": now}, tb))

    def grab(n):
        p = os.path.join(imgdir, f"{n['id']}_{n['tc'].replace(':', '-')}.png")
        r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{(n['frame'] + 0.5) / tb['fps_exact']:.4f}", "-i", video,
                            "-frames:v", "1", "-vf", "scale=1280:-2", p], capture_output=True)
        if r.returncode == 0 and os.path.exists(p):
            n["image"] = p

    if frames:
        with ThreadPoolExecutor(6) as ex:
            list(ex.map(grab, new))
    with server.NOTES_LOCK:
        data = server.load_notes(video)          # re-read: never overwrite notes saved while the frames were grabbed
        by_id = {n["id"]: n for n in data["notes"]}
        by_id.update({n["id"]: n for n in new})
        data["notes"] = sorted(by_id.values(), key=lambda n: n["frame"])
        data["video"], data["timebase"] = video, tb
        server.save_notes(data)
    past = [n["tc"] for n in new if info.get("duration") and n["seconds"] > info["duration"]]
    print(f"added {len(new)} notes ({sum('image' in n for n in new)} with frames) -> {server.qc_paths(video)[1]}")
    if past:
        print("WARNING: past the end of the video:", past)


if __name__ == "__main__":
    main()
