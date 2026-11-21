# A-roll captions on key lines (exec'd by gen_spec.py after body.py). Bible §5.12: bottom-centre, word by word,
# white caps, line 2 bigger in blue, no shadow/box. Transparent comps on V5; skipped where a full-screen scene sits.
CAPS = [
 # (anchor phrase,  line-1 spoken words,                    line-2 spoken words)
 ("the real money is going to be in your back end offers", "the real money is", "in your back end offers"),
 ("this becomes your new line", "this becomes", "your new line"),
 ("this is the better version of what you were already offering", "the better version of", "what you were already offering"),
 ("nobodys hiring you for a website in a week", "nobodys hiring you for", "a website in a week"),
 ("the moment you put a promise on a page", "the moment you put", "a promise on a page"),
 ("great moment to upsell them on turbo mode", "great moment to upsell", "turbo mode"),
 ("the right one is out there", "the right one", "is out there"),
 ("that is a huge seducible moment", "a huge", "seducible moment"),
 ("its your job to map those", "its your job", "to map those"),
 ("they want those results immediately", "they want those results", "immediately"),
 ("wants some level of assurance", "some level of", "assurance"),
 ("meetings suck", "", "meetings suck"),
 ("they have to like you along the way", "they have to like you", "along the way"),
 ("directly tied to how much money you make", "directly tied to", "how much money you make"),
 ("why would they say no", "", "why would they say no"),
 ("how do i graduate to the next level", "how do i graduate to", "the next level"),
 ("do not make your client come up with what to do next", "do not make your client", "come up with what to do next"),
 ("this happens all the time", "", "this happens all the time"),
 ("you'll have to hire someone", "you'll have to", "hire someone"),
 ("protect themselves from their own success", "protect them from", "their own success"),
 ("look below for links", "", "links in the description"),
]
scenes_full = [(c["t"], c["end"]) for c in cues]
made = 0
for anchor, l1, l2 in CAPS:
    try:
        a = at(anchor)
    except SystemExit:
        print("caption anchor missing:", anchor); continue
    sp1, sp2 = l1.split(), l2.split()
    t0 = a - 0.08
    out1, tt1 = cw([x.upper() for x in sp1], sp1, t0, a) if sp1 else ([], [a])
    after2 = tt1[-1] if sp1 else a - 0.05
    if anchor == "look below for links":
        tl_ = seqw(["links"], a)[0]
        out2 = [[w, snap(tl_ - t0 + i*3/FPS), "blue"] for i, w in enumerate(["LINKS", "IN", "THE", "DESCRIPTION"])]; tt2 = [tl_]
    else:
        out2, tt2 = cw([x.upper().replace("NOBODYS", "NOBODY'S").replace("ITS", "IT'S") for x in sp2], sp2, t0, after2)
        out2 = [[w[0], w[1], "blue"] for w in out2]
    t1 = min(tt2[-1] + 1.3, t0 + 6.0)
    if any(s < t1 and e > t0 for s, e in scenes_full):
        print("caption skipped (full-screen scene there):", anchor); continue
    els = [dict(type="shade", op=70)]
    if out1:
        els.append(dict(type="line", words=[[w[0], w[1], "tan"] for w in out1], x=1920, y=1715, size=110))
    else:   # single line: off-white with one blue key word (plain for the links line)
        out2 = [[w[0], w[1], ("blue" if (k == len(out2) - 1 and anchor != "look below for links") else "tan")] for k, w in enumerate(out2)]
    els.append(dict(type="line", words=out2, x=1920, y=1895, size=150))
    scene(f"C{made + 1:02d}_cap", t0, t1, els, bg=False, land=False, push=0, track="cap")
    made += 1
print("captions", made)
