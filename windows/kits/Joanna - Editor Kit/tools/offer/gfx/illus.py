"""Illustration scenes (textured charcoal silhouettes + one flat-blue crayon object). Writes spec_illus.json / cues_illus.json.
Figures/objects come from _work/illus (charcoal.py, blue_parts.py) -> assets/illus/out."""
import json
D = r"F:\Adobe PR X Claude\Joanna\_work\gfx"
src = open(D + r"\gen_spec.py", encoding="utf-8").read()
exec(src.split("# ---------------- HOOK")[0])
exec(open(D + r"\body.py", encoding="utf-8").read().split("PEOPLE =")[0])
IL = "assets/illus/out/"

# I01 "how do I graduate to the next level"  (39:05)
a = at("how do i graduate to the next level"); t0 = a - 0.1
w1, t1 = cw(["HOW", "DO", "I", "GRADUATE", "TO"], ["how", "do", "i", "graduate", "to"], t0, a)
w2, t2 = cw(["THE", "NEXT", "LEVEL"], ["the", "next", "level"], t0, t1[-1], {"NEXT": "blue", "LEVEL": "blue"})
tn = snap(t2[1] - t0)
scene("I01_next_level", t0, t2[-1] + 2.2, [
    dict(type="image", path=IL + "step1.png", x=1290, y=2066, h=468),
    dict(type="image", path=IL + "step2.png", x=1862, y=1936, h=728),
    dict(type="image", path=IL + "step3.png", x=2434, y=1806, h=988),
    dict(type="image", path=IL + "climber.png", x=1640, y=1106, h=980, move=[-572, 260, tn, 20]),
    dict(type="line", words=w1, x=1920, y=270, size=120),
    dict(type="line", words=w2, x=1920, y=450, size=170)])

# I02 "make sure they do not dread meeting with you"  (31:47)
a = at("make sure they do not dread meeting with you"); t0 = a - 0.1
w1, t1 = cw(["MAKE", "SURE", "THEY", "DO", "NOT"], ["make", "sure", "they", "do", "not"], t0, a)
w2, t2 = cw(["DREAD", "MEETING", "WITH", "YOU"], ["dread", "meeting", "with", "you"], t0, t1[-1], {"DREAD": "red"})
scene("I02_dread_meeting", t0, t2[-1] + 1.0, [
    dict(type="image", path=IL + "client.png", x=1920, y=1335, h=1350, move=[0, -28, snap(t2[0] - t0), 30]),
    dict(type="image", path=IL + "desk_w.png", x=1920, y=2050, h=760),
    dict(type="pill", label="MONTHLY REVIEW", x=3080, y=1000, size=84, fill="dark", t=snap(t2[1] - t0)),
    dict(type="line", words=w1, x=1920, y=280, size=120),
    dict(type="line", words=w2, x=1920, y=470, size=170)])

json.dump({"scenes": scenes}, open(D + r"\spec_illus.json", "w"), indent=1)
json.dump(cues, open(D + r"\cues_illus.json", "w"), indent=1)
for c in cues: print(f"{c['name']:22s} {c['t']:8.2f} -> {c['end']:8.2f}  ({c['end']-c['t']:.1f}s)")
