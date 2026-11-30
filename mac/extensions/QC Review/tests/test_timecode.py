"""Timecode unit tests (no Premiere needed).  python -I tests/test_timecode.py
Also writes tests/tc_fixtures.json, which tests/test_timecode.js uses to check the JS copy in the pages."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "QC_Review"))
import qc_timecode as q  # noqa: E402
import live  # noqa: E402

fails = 0


def eq(got, want, what):
    global fails
    if got != want:
        fails += 1
        print(f"FAIL {what}: got {got!r} want {want!r}")


# --- 25 fps ---
tb = q.make_timebase(25)
eq(q.tc(0, tb), "00:00:00:00", "25 f0")
eq(q.tc(25, tb), "00:00:01:00", "25 f25")
eq(q.tc(90000, tb), "01:00:00:00", "25 1h")
eq(q.seconds(50, tb), 2.0, "25 seconds")
eq(q.ticks(1, tb), q.TPS // 25, "25 ticks")

# --- 23.976 NDF (Premiere timebase 10594584000 ticks/frame) ---
tb = q.make_timebase(23.976, False, 0, 10594584000)
eq(tb["ticks_per_frame"], 10594584000, "23.976 tpf")
eq(tb["drop_frame"], False, "23.976 never drop")
eq(q.tc(24, tb), "00:00:01:00", "23.976 f24")
eq(q.tc(86400, tb), "01:00:00:00", "23.976 86400 frames")
eq(q.seconds(24, tb), 1.001, "23.976 24 frames = 1.001 s")
eq(q.seconds(86400, tb), 3603.6, "23.976 1h of tc = 3603.6 s")
eq(q.make_timebase(23.976, True)["drop_frame"], False, "23.976 cannot be drop-frame")

# --- 29.97 DF ---
tb = q.make_timebase(29.97, True)
eq(tb["ticks_per_frame"], 8475667200, "29.97 tpf")
for f, want in [(0, "00:00:00;00"), (1799, "00:00:59;29"), (1800, "00:01:00;02"), (3597, "00:01:59;29"),
                (3598, "00:02:00;02"), (17981, "00:09:59;29"), (17982, "00:10:00;00"), (107892, "01:00:00;00"),
                (17983, "00:10:00;01")]:
    eq(q.tc(f, tb), want, f"29.97DF f{f}")
for f in list(range(0, 40000, 7)) + [107891, 107892, 215784, 2589407]:
    eq(q.tc_to_frames(q.frames_to_tc(f, 29.97, True), 29.97), f, f"29.97DF round trip {f}")
eq(q.tc_to_frames("00:01:00;02", 29.97), 1800, "parse DF")
eq(q.seconds(107892, tb), 3599.9964, "29.97DF 1h tc ~= 3600 s real")
# --- 29.97 NDF ---
tb = q.make_timebase(29.97, False)
eq(q.tc(1800, tb), "00:01:00:00", "29.97NDF f1800")
eq(q.tc(108000, tb), "01:00:00:00", "29.97NDF 108000")

# --- 59.94 DF / NDF ---
tb = q.make_timebase(59.94, True)
eq(q.tc(3600, tb), "00:01:00;04", "59.94DF 1 min")
eq(q.tc(215784, tb), "01:00:00;00", "59.94DF 1h")
for f in range(0, 80000, 13):
    eq(q.tc_to_frames(q.frames_to_tc(f, 59.94, True), 59.94), f, f"59.94DF round trip {f}")
eq(q.tc(3600, q.make_timebase(59.94, False)), "00:01:00:00", "59.94NDF 1 min")

# --- start offset 01:00:00:00 ---
tb = q.make_timebase(25, False, start_tc="01:00:00:00")
eq(tb["start_frame"], 90000, "25 start frame")
eq(q.tc(0, tb), "01:00:00:00", "25 offset f0")
eq(q.tc(30, tb), "01:00:01:05", "25 offset f30")
eq(q.seconds(30, tb), 1.2, "offset does not change seconds")
tb = q.make_timebase(29.97, True, start_tc="01:00:00;00")
eq(tb["start_frame"], 107892, "DF start frame")
eq(q.tc(1800, tb), "01:01:00;02", "DF offset + 1 min")
tb = q.make_timebase(23.976, False, start_tc="01:00:00:00")
eq(q.tc(0, tb), "01:00:00:00", "23.976 offset f0")

# --- stamp_note recomputes from the frame ---
n = q.stamp_note({"id": "001", "frame": 1800, "frame_out": 1830, "tc": "WRONG"}, q.make_timebase(29.97, True))
eq((n["tc"], n["tc_out"], n["ticks"]), ("00:01:00;02", "00:01:01;02", 1800 * 8475667200), "stamp_note")

# --- Premiere state parse (what the panel answers), names with | and ; ---
from urllib.parse import quote  # noqa: E402
tpf = 10594584000
reply = "|".join(["OK", quote("F:/Proj/My Edit.prproj"), quote("Main | v2; final"), quote("abc-123"),
                  str(240 * tpf), str(tpf), str(1000 * tpf), "1920", "1080", "110", str(86400 * tpf), quote("01:00:10:00"), "yes"])
st = live._pr_parse(reply, "program")
eq((st["name"], st["frame"], st["total"], st["tc"], st["tc_app"], st["fps"]),
   ("Main | v2; final", 240, 1000, "01:00:10:00", "01:00:10:00", 23.976), "premiere parse 23.976 +1h")
tpf = 8475667200
reply = "|".join(["OK", quote("/Users/me/p.prproj"), quote("DF seq"), "id", str(1800 * tpf), str(tpf), str(9000 * tpf),
                  "1920", "1080", "102", "0", quote("00:01:00;02"), "yes"])
st = live._pr_parse(reply, "program")
eq((st["tc"], st["timebase"]["drop_frame"]), ("00:01:00;02", True), "premiere parse 29.97 DF")
eq(live.js_str("a'b\\c\nd\u2028"), "'a\\'b\\\\c\\nd\\u2028'", "js_str escaping")

# --- fixtures for the JS copy ---
cases = []
for fps, drop, start, frames in [(25, False, 0, [0, 25, 90000, 123456]), (23.976, False, 86400, [0, 24, 86399, 999999]),
                                 (29.97, True, 0, [0, 1799, 1800, 17982, 107892, 2589407]), (29.97, False, 108000, [0, 1800]),
                                 (59.94, True, 0, [0, 3600, 215784, 77777]), (59.94, False, 0, [3600]), (50, False, 0, [3001]),
                                 (29.97, True, 107892, [0, 1800, 17982])]:
    tb = q.make_timebase(fps, drop, start)
    for f in frames:
        cases.append({"tb": tb, "frame": f, "tc": q.tc(f, tb)})
with open(os.path.join(HERE, "tc_fixtures.json"), "w", encoding="utf-8") as fh:
    json.dump(cases, fh)

print(f"timecode tests: {'ALL PASS' if not fails else str(fails) + ' FAILED'} ({len(cases)} JS fixtures written)")
sys.exit(1 if fails else 0)
