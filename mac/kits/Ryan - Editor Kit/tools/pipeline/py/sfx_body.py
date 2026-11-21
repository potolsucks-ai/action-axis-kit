"""sfx_body.py -> ppro/sfx_body.jsx: subtle body SFX, same palette / levels / track layout as py/sfx_hook.py, timed to ae/build_body.jsx (word ids).
  whoosh (peak on the cut)   full-scene entrances + cuts back to the host                      A2
  pop / click / approve      cards, pills, lemon highlights, checks, cursor clicks              A3
  detail                     counters, mini whoosh on strikes / swaps, sparkle on the AI output  A4
Overlays get no whoosh (host stays on screen): a pop when the side card lands, clicks on the lemon rows."""
import json
R = r"F:/Adobe PR X Claude/template/"
I = json.load(open(R + "sfx/sfx_info.json"))
W = {w["id"]: w for w in json.load(open(R + "_pipeline/data/edit_words.json", encoding="utf-8"))}
def ws(i): return W[i]["s"]
SC = {n: (a, b, ov) for n, a, b, ov in json.load(open(R + "_pipeline/data/body_scenes.json"))}   # written by ae/build_body.jsx
TGT = {"whoosh": -57.0, "pop": -59.0, "click": -60.0, "detail": -61.0}
cues = []
def add(t, f, kind, trk, why, align="start"):
    t0 = t - (I[f]["peak"] if align == "peak" else 0.0)
    cues.append(dict(t=round(max(0, t0), 3), file=f, gain=round(TGT[kind] - I[f]["loud"], 1), len=I[f]["dur"], why=why, trk=trk))
WA, WC, POP, CL3, CL4, OK, CNT, SPK, MINI = ("whoosh_a_-21dB.wav", "whoosh_c_-21dB.wav", "pop_soft_-21dB.wav", "Button_Button_Cursor_Select_3.wav",
    "Button_Button_Cursor_Select_4.wav", "Button_Correct_Approve_Button_1.wav", "Countdown_List_Count_up_2.wav", "Sparkle_Shimmer_Sparkle_Glimmer_2.wav",
    "Whoosh_Deep_Mini_Whoosh_2.wav")
# whooshes: every full-scene entrance and every cut from a full scene back to the host (one whoosh per cut point)
cuts, k = set(), 0
for n, (a, b, ov) in sorted(SC.items(), key=lambda x: x[1][0]):
    if ov: continue
    cuts.add(round(a, 2)); cuts.add(round(b, 2))
for i, t in enumerate(sorted(cuts)): add(t, WA if i % 2 == 0 else WC, "whoosh", 1, "cut %.2f" % t, "peak")
def t0(n): return SC[n][0]
# 01 PROMISE
add(ws(400) - 0.05, CL3, "click", 2, "01 cursor clicks the video")
add(ws(424) - 0.25, POP, "pop", 2, "01 chapter 'My morning routine'")
add(ws(424) - 0.2, CNT, "detail", 3, "01 still watching 100 -> 12 %")
add(ws(439) - 0.25, POP, "pop", 2, "01 'Clicks away'")
add(ws(442) - 0.15, CL4, "click", 2, "01 'Never comes back' (lemon)")
# 02 SWIPE vs CLICK
add(ws(491) - 0.05, POP, "pop", 2, "02 phone feed in")
add(ws(510) - 0.2, CL3, "click", 2, "02 '0.5 s'")
add(ws(519) - 0.2, POP, "pop", 2, "02 'Grab attention'")
add(ws(524) + 0.05, POP, "pop", 2, "02 YouTube results in")
add(ws(528) - 0.05, CL3, "click", 2, "02 cursor picks a result")
add(ws(538) - 0.15, OK, "click", 2, "02 'Confirms the click' check")
# 03 5P
for w in (579, 581, 583, 585): add(ws(w) - 0.15, POP, "pop", 2, "03 hook type w%d" % w)
add(ws(614) - 0.3, MINI, "detail", 3, "03 types dim -> The 5P framework", "peak")
for w in (626, 627, 628, 629, 631): add(ws(w) - 0.1, CL3, "click", 2, "03 P card lemon w%d" % w)
add(ws(647) - 0.3, POP, "pop", 2, "03 example title")
# 04 5P RAIL (overlay)
add(t0("BODY_04_5P_RAIL") + 0.05, POP, "pop", 2, "04 rail card in")
for w in (692, 715, 790, 829): add(ws(w) - 0.1, CL3, "click", 2, "04 rail P lemon w%d" % w)
# 05 THIS VIDEO
for w in (888, 894, 898, 909, 926): add(ws(w) - 0.15, POP, "pop", 2, "05 strip w%d" % w)
add(ws(980) - 0.25, CL4, "click", 2, "05 'Aim for 4 of 5'")
# 06 RETENTION
add(ws(1031) - 0.15, CL3, "click", 2, "06 hook band")
add(ws(1041) - 0.3, MINI, "detail", 3, "06 curve falls through the body", "peak")
add(ws(1046) - 0.2, POP, "pop", 2, "06 'Viewers drop off here'")
# 07 PLAN / BULLETS
add(ws(1119) - 0.1, CNT, "detail", 3, "07 80 % bar fills")
add(ws(1131) - 0.15, POP, "pop", 2, "07 'Filming 20%'")
add(ws(1151) - 0.4, POP, "pop", 2, "07 doc + bullet cards in")
add(ws(1155) - 0.1 + 0.2, MINI, "detail", 3, "07 word-for-word struck", "peak")
add(ws(1163) - 0.15, CL4, "click", 2, "07 97 % badge stamps")
# 08 1-2-3
for w in (1291, 1292, 1293): add(ws(w) - 0.15, POP, "pop", 2, "08 point card w%d" % w)
add(ws(1353) - 0.15, CL4, "click", 2, "08 Pricing card lemon")
for w in (1359, 1364, 1372): add(ws(w) - 0.15, CL3, "click", 2, "08 sub point w%d" % w)
# 09 QUESTION (overlay)
add(max(t0("BODY_09_QUESTION") + 0.3, ws(1394) - 0.3), POP, "pop", 2, "09 card + statement")
add(ws(1415) - 0.2, CL4, "click", 2, "09 statement -> question (lemon)")
add(ws(1429) - 0.2, POP, "pop", 2, "09 'Answer it on camera'")
# 10 ALBUM
add(ws(1522) - 0.15, CL3, "click", 2, "10 'Best single' tag")
add(ws(1567) - 0.2, POP, "pop", 2, "10 energy bar 1")
add(ws(1575) - 0.2, POP, "pop", 2, "10 energy bar 2")
add(ws(1580) - 0.2, POP, "pop", 2, "10 energy bar 3")
add(ws(1598) - 0.3, MINI, "detail", 3, "10 tracks -> points", "peak")
add(ws(1611) - 0.1, CL4, "click", 2, "10 'Your best point' lemon")
# 11 AI
add(max(t0("BODY_11_AI") + 0.5, ws(1692) - 0.4), POP, "pop", 2, "11 'Basic info'")
add(ws(1701) - 0.2, POP, "pop", 2, "11 'Basic output'")
for w in (1718, 1721, 1723): add(ws(w) - 0.2, POP, "pop", 2, "11 input w%d" % w)
add(ws(1726), SPK, "detail", 3, "11 1-2-3 structure card")
# 12 COURSE (overlay)
add(max(t0("BODY_12_COURSE") + 0.05, ws(1764) - 0.7), POP, "pop", 2, "12 card in")
for w in (1764, 1766): add(ws(w) - 0.2, CL3, "click", 2, "12 check w%d" % w)
add(ws(1779) - 0.25, CL4, "click", 2, "12 'Free' (lemon)")
add(ws(1785) - 0.25, POP, "pop", 2, "12 'In the description'")
# 13 ASK
add(ws(1875) - 0.1, CL3, "click", 2, "13 outro lemon")
add(ws(1885) - 0.2, POP, "pop", 2, "13 Viewer")
add(ws(1888) - 0.2, CL4, "click", 2, "13 Customer (lemon)")
add(ws(1896) - 0.15, POP, "pop", 2, "13 The big ask")
add(ws(1921) - 0.15, POP, "pop", 2, "13 Hard CTA")
add(ws(1929) - 0.05 + 0.2, MINI, "detail", 3, "13 Hard CTA struck", "peak")
add(ws(1947) - 0.15, POP, "pop", 2, "13 Quick CTA")
# 14 OUTRO
add(ws(2033) - 0.15, CL3, "click", 2, "14 01 Review on")
add(ws(2061) - 0.5, POP, "pop", 2, "14 'Stuck at...'")
add(ws(2070) - 0.3, CL4, "click", 2, "14 'You know the 3 things' (lemon)")
add(ws(2079) - 0.15, CL3, "click", 2, "14 02 Two paths on")
add(ws(2101) - 0.3, POP, "pop", 2, "14 'Do it on your own'")
add(ws(2133) - 0.3, CL4, "click", 2, "14 'Work with me' (lemon)")
# 15 FUNNEL
for w in (2190, 2198, 2214): add(ws(w) - 0.3, POP, "pop", 2, "15 stage w%d" % w)
add(ws(2236) + 0.1, OK, "click", 2, "15 booked call check")
# 16 RECAP (overlay)
add(t0("BODY_16_RECAP") + 0.05, POP, "pop", 2, "16 doc card in")
add(ws(2276) - 0.2, CL3, "click", 2, "16 check 5P hook")
add(ws(2282) - 0.2, CL3, "click", 2, "16 check 1-2-3 body")
add(ws(2290) - 0.2, OK, "click", 2, "16 'Entire template' (lemon)")
# 17 CTA (overlay)
add(max(t0("BODY_17_CTA") + 0.05, ws(2451) - 0.6), POP, "pop", 2, "17 course card in")
add(ws(2457) - 0.25, POP, "pop", 2, "17 'In the description'")
for w in (2472, 2493, 2496): add(ws(w) - 0.2, CL3, "click", 2, "17 check w%d" % w)
add(ws(2506) - 0.25, CNT, "detail", 3, "17 10+ calls counter")
add(ws(2522) - 0.15, CL4, "click", 2, "17 'click it' (lemon)")
cues.sort(key=lambda q: q["t"])
busy = {1: [(47.68, 49.48)]}   # the hook's last whoosh on A2 (H7 -> host)
for q in cues:   # no overlaps on a track: spill to the next free SFX track (A2-A4 = 1..3)
    for trk in [q["trk"]] + [k for k in (1, 2, 3) if k != q["trk"]]:
        if all(q["t"] >= b - 0.001 or q["t"] + q["len"] <= a + 0.001 for a, b in busy.get(trk, [])): q["trk"] = trk; busy.setdefault(trk, []).append((q["t"], q["t"] + q["len"])); break
    else: q["trk"] = -1
open(R + "_pipeline/ppro/sfx_body.jsx", "w").write("// generated by py/sfx_body.py\nvar SFX_BODY = " + json.dumps(cues, indent=0) + ";\n")
print(len(cues), "cues", sum(1 for q in cues if q["trk"] < 0), "unplaceable")
for q in cues: print("  %6.2f A%d %-40s %+6.1f dB  %s" % (q["t"], q["trk"] + 1, q["file"], q["gain"], q["why"]))
