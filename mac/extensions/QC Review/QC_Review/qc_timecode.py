"""Timecode maths for QC Review (one place, used by the server, live share and the Frame.io import).

A note keeps its position as `frame`: 0-based frames from the FIRST frame of the sequence / comp / video.
Everything else is derived from that frame plus the timebase:

  timebase = {"fps": 29.97, "fps_exact": 29.97002997, "drop_frame": True, "start_frame": 107892,
              "ticks_per_frame": 8475667200}

  tc       = HH:MM:SS:FF as the app shows it: start timecode added, drop-frame (";" before the frames) when the
             sequence uses drop-frame timecode (29.97 / 59.94 DF)
  seconds  = real time from the sequence start (frame / fps_exact; 23.976 = 24000/1001, never frame / 24)
  ticks    = Premiere ticks from the sequence start (254016000000 per second)
"""
from fractions import Fraction

TPS = 254016000000            # Premiere ticks per second


def nominal(fps):
    """Frames counted per timecode second: 23.976 -> 24, 29.97 -> 30, 59.94 -> 60."""
    return max(1, int(round(float(fps))))


def is_ntsc(fps):
    f = float(fps)
    return abs(f - round(f)) > 0.005 and abs(f - round(f * 1.001) / 1.001) < 0.005


def exact_fps(fps, ticks_per_frame=None):
    """Exact rate as a Fraction: 29.97 -> 30000/1001, 23.976 -> 24000/1001, 25 -> 25."""
    if ticks_per_frame:
        return Fraction(TPS, int(ticks_per_frame))
    f = float(fps)
    if is_ntsc(f):
        return Fraction(int(round(f * 1.001)) * 1000, 1001)
    if abs(f - round(f)) < 0.005:
        return Fraction(int(round(f)))
    return Fraction(f).limit_denominator(100000)


def drop_count(fps):
    """Frame numbers dropped per minute in drop-frame timecode (2 at 29.97, 4 at 59.94)."""
    return int(round(nominal(fps) / 15.0))


def can_drop(fps):
    return is_ntsc(fps) and nominal(fps) % 30 == 0


def frames_to_tc(frame, fps, drop=False, sep=None):
    """Absolute frame count (start offset already added) -> 'HH:MM:SS:FF' (or 'HH:MM:SS;FF' drop-frame)."""
    frame = int(frame)
    neg = frame < 0
    frame = abs(frame)
    n = nominal(fps)
    drop = bool(drop) and can_drop(fps)
    if drop:
        d = drop_count(fps)
        per10 = n * 600 - d * 9          # frames in 10 minutes (17982 at 29.97)
        per1 = n * 60 - d                # frames in a minute that drops (1798 at 29.97)
        tens, rem = divmod(frame, per10)
        frame += d * 9 * tens
        if rem > d:
            frame += d * ((rem - d) // per1)
    ff = frame % n
    s = frame // n
    out = "%02d:%02d:%02d%s%02d" % (s // 3600 % 24, s // 60 % 60, s % 60, sep or (";" if drop else ":"), ff)
    return "-" + out if neg else out


def tc_to_frames(tc, fps, drop=None):
    """'HH:MM:SS:FF' / 'HH:MM:SS;FF' / 'MM:SS:FF' -> absolute frame count. drop=None: a ';' means drop-frame."""
    s = str(tc).strip()
    if drop is None:
        drop = ";" in s
    parts = [int(p) for p in s.replace(";", ":").replace(".", ":").split(":")]
    while len(parts) < 4:
        parts.insert(0, 0)
    h, m, sec, f = parts[-4:]
    n = nominal(fps)
    frames = (h * 3600 + m * 60 + sec) * n + f
    if drop and can_drop(fps):
        mins = h * 60 + m
        frames -= drop_count(fps) * (mins - mins // 10)
    return frames


def make_timebase(fps, drop=False, start_frame=0, ticks_per_frame=None, start_tc=None):
    fx = exact_fps(fps, ticks_per_frame)
    tpf = int(ticks_per_frame) if ticks_per_frame else int(round(TPS / fx))
    drop = bool(drop) and can_drop(float(fx))
    if start_tc and not start_frame:
        start_frame = tc_to_frames(start_tc, float(fx), drop)
    return {"fps": round(float(fx), 3), "fps_exact": float(fx), "fps_nominal": nominal(float(fx)),
            "drop_frame": drop, "start_frame": int(start_frame or 0),
            "start_tc": frames_to_tc(int(start_frame or 0), float(fx), drop),
            "ticks_per_frame": tpf, "ticks_per_second": TPS}


def timebase_of(data):
    """Timebase stored in a notes file; old files only have fps (no offset, non-drop)."""
    tb = data.get("timebase") or {}
    if tb.get("fps"):
        return make_timebase(tb["fps"], tb.get("drop_frame"), tb.get("start_frame", 0), tb.get("ticks_per_frame"))
    return make_timebase(data.get("fps") or 25)


def tc(frame, tb):
    return frames_to_tc(int(tb.get("start_frame", 0)) + int(frame), tb["fps_exact"], tb.get("drop_frame"))


def seconds(frame, tb):
    return round(int(frame) * tb["ticks_per_frame"] / TPS, 4)


def ticks(frame, tb):
    return int(frame) * int(tb["ticks_per_frame"])


def stamp_note(n, tb):
    """Recompute every derived time field of a note from its frame(s). The frame is the truth."""
    f = int(n.get("frame") or 0)
    n["frame"] = f
    n["tc"], n["seconds"], n["ticks"] = tc(f, tb), seconds(f, tb), ticks(f, tb)
    fo = n.get("frame_out")
    if fo is not None and fo != "":
        fo = int(fo)
        n["frame_out"], n["tc_out"], n["seconds_out"], n["ticks_out"] = fo, tc(fo, tb), seconds(fo, tb), ticks(fo, tb)
    else:
        n["frame_out"] = n["tc_out"] = n["seconds_out"] = n["ticks_out"] = None
    return n
