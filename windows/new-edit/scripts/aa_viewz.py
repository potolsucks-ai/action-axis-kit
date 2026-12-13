"""Viewz Project rules (intake tick box "Viewz project" -> project.json "viewz": true). Rules: references/viewz.md
usage:
  python aa_viewz.py client <project> ["Name"]  the client's section of the Viewz Client Style Guidelines -> _axis/viewz_client.md,
                                       project.json brand colors + fonts + viewz_rules (disclaimer line, music, SFX, pace, captions,
                                       zoom / whoosh bans, edit reference). Run at the intake. The client section beats the general rules.
  python aa_viewz.py scan  <project>   claims (income / results / trading / tax), a disclaimer the client SAID on camera,
                                       the hook end and CTA candidates -> _axis/viewz.json
  python aa_viewz.py check <project>   cues.json against the rules: ONE disclaimer at the end of the hook (never at the open),
                                       a CTA disclaimer when a platform / service is pushed, roadmap with a proper title and
                                       MOSAIC blur; reports cut length (15-18 min) and framing (eye line) for the editor
  python aa_viewz.py zooms <project>   every A-roll -> A-roll cut, as the BIG BOLD list for the editor (Claude never adds zooms)
Reads _axis/cut_words.json (timeline clock: words + joins), _axis/cut.json (hook), _axis/cues.json, _axis/faces.json.
Exit 0 = rules met (WARN lines are for the editor and do not fail).
"""
import os
import re
import sys

from aa_common import load, save, tc, work

try:  # the editor's list uses emoji / arrows: never crash on a Windows console code page
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:  # noqa: BLE001
    pass

LINES = {  # Viewz Disclaimer doc, "Lines to use"
    "income": "Everyone's results are different, and what worked for me is not a promise of what you'll make.",
    "trading": "This is not financial advice. Trading is risky and you can lose money.",
    "tax": "This is general information, not tax advice for your situation. Talk to your own CPA.",
}
NOT_BEFORE = 3.0   # never open the video with the disclaimer
MAX_ON = 6.0       # one sentence, under 5 s (+ fades)
LENGTH = (15.0, 18.0)

CLAIM = [  # (kind, regex) on lower-case transcript windows
    ("money", r"\$\s?\d|\d[\d,.]*\s?(k|m|grand|million|thousand|figures?|dollars?|bucks|pounds?|euros?)\b|\b(six|seven|eight)[- ]figures?\b"),
    ("income", r"\b(income|revenue|profit|profits|earn(ed|ing|s)?|made|make|making|paid|payout|payouts|cash ?flow|mrr|arr|per month|a month|per year|a year|a week|per week|roi|return(s)?)\b"),
    ("results", r"\b(results?|client results|case stud(y|ies)|testimonials?|went from|grew|scaled|doubled|tripled|10x|x\d|before and after)\b"),
    ("trading", r"\b(trad(e|es|ed|ing|er|ers)|forex|fx|crypto|bitcoin|stocks?|options|futures|prop firm|funded account|win ?rate|pips?|portfolio|trading signals?|candles?|chart patterns?)\b"),
    ("tax", r"\b(tax|taxes|irs|hmrc|deduction|deductions|write[- ]?offs?|cpa|accountant|llc|s[- ]corp)\b"),
]
SPOKEN = re.compile(r"not (financial|tax|legal) advice|results (are|will be) different|not a promise|results vary|not guaranteed|"
                    r"trading is risky|can lose money|talk to your own (cpa|accountant)|general information", re.I)
CTA = re.compile(r"link (in|below)|in the description|book a (call|free)|apply (now|below|today)|sign up|use (my )?code|sponsor|"
                 r"brought to you|check out|join (my|the|our)|free (course|training|guide)|download|grab (my|the|your)|\.(com|io|co)\b", re.I)
PLATFORM = re.compile(r"broker|exchange|trading app|platform|prop firm|funded|bank|card|insurance|tax|cpa|legal|lawyer|sponsor|course|coaching|program", re.I)
GENERIC_TITLE = re.compile(r"^\s*\d+\s+(reasons?|ways?|steps?|tips?|things?|habits?|mistakes?|rules?|points?)\s*$", re.I)


def words_of(project):
    W = load(os.path.join(work(project), "cut_words.json"))
    if not W:
        sys.exit("no _axis/cut_words.json yet - run after Phase 2 (aa_plan / aa_diff --words)")
    return W


def hook_end(project):
    P = load(os.path.join(work(project), "project.json"), {}) or {}
    if P.get("hook_end"):
        return float(P["hook_end"]), "project.json hook_end"
    cut = load(os.path.join(work(project), "cut.json"))
    if cut and cut.get("hook"):
        fps = cut["fps"]
        n = sum(int(round((s["out"] - s["in"]) * fps)) for s in cut["hook"])
        return n / fps, "cut.json hook"
    return None, "unknown - set project.json \"hook_end\" (s) = end of the setup line, before talking point #1"


def scan(project):
    W = words_of(project)
    ws = W["words"]
    hits, i = [], 0
    while i < len(ws):  # 8-word windows, step 4
        win = ws[i:i + 8]
        low = "".join(w[2] for w in win).lower()
        kinds = [k for k, rx in CLAIM if re.search(rx, low)]
        strong = ("money" in kinds and len(kinds) > 1) or ("trading" in kinds and ("income" in kinds or "money" in kinds or "results" in kinds)) \
            or ("results" in kinds and ("income" in kinds or "money" in kinds)) or ("tax" in kinds and ("money" in kinds or "income" in kinds))
        if strong:
            hits.append({"t": round(win[0][0], 2), "end": round(win[-1][1], 2), "i0": i, "i1": i + len(win), "kinds": kinds})
        i += 4
    merged = []
    for h in hits:
        if merged and h["t"] <= merged[-1]["end"] + 0.5:
            m = merged[-1]
            m["end"] = h["end"]; m["i1"] = h["i1"]; m["kinds"] = sorted(set(m["kinds"]) | set(h["kinds"]))
        else:
            merged.append(dict(h))
    for m in merged:
        m["text"] = "".join(w[2] for w in ws[m.pop("i0"):m.pop("i1")]).strip()
    allk = [k for m in merged for k in m["kinds"]]
    topic = "trading" if allk.count("trading") >= 2 else "tax" if allk.count("tax") >= 2 else "income"
    # a disclaimer the client SAID: the on-screen text must be his words, shown while he says them
    spoken = None
    for k in range(len(ws)):
        win = ws[k:k + 14]
        txt = "".join(w[2] for w in win)
        mm = SPOKEN.search(txt)
        if mm:
            # the word where the match starts (not the window start), then the sentence around it
            pos, m0 = 0, k
            for j, w in enumerate(win):
                if pos + len(w[2]) > mm.start():
                    m0 = k + j
                    break
                pos += len(w[2])
            k = m0
            a = k
            while a > 0 and a > k - 14 and not ws[a - 1][2].strip().endswith((".", "?", "!")):
                a -= 1
            b = k
            while b < len(ws) - 1 and b < k + 24 and not ws[b][2].strip().endswith((".", "?", "!")):
                b += 1
            # a second disclaimer sentence straight after (SOP lines: "This is not financial advice. Trading is risky...")
            c = b + 1
            while c < len(ws) - 1 and c < b + 24 and not ws[c][2].strip().endswith((".", "?", "!")):
                c += 1
            if c < len(ws) and c > b and SPOKEN.search("".join(w[2] for w in ws[b + 1:c + 1])):
                b = c
            spoken = {"t": round(ws[a][0], 2), "end": round(ws[b][1], 2), "text": "".join(w[2] for w in ws[a:b + 1]).strip()}
            break
    # CTA candidates (where a platform / service may be pushed)
    cta, k = [], 0
    while k < len(ws):
        win = ws[k:k + 16]
        txt = "".join(w[2] for w in win)
        if CTA.search(txt):
            cta.append({"t": round(win[0][0], 2), "text": txt.strip()[:160], "platform": bool(PLATFORM.search(txt))})
            k += 16
        else:
            k += 6
    he, src = hook_end(project)
    P0 = load(os.path.join(work(project), "project.json"), {}) or {}
    client_line = (P0.get("viewz_rules") or {}).get("disclaimer_line")
    out = {"disclaimer_required": bool(merged), "topic": topic, "client_line": client_line,
           "line": (spoken or {}).get("text") or client_line or LINES[topic],
           "spoken": spoken, "hook_end": he, "hook_end_source": src, "claims": merged, "cta_candidates": cta}
    save(os.path.join(work(project), "viewz.json"), out)
    P = load(os.path.join(work(project), "project.json"), {}) or {}
    if P.get("viewz"):
        P["disclaimer_required"] = bool(merged)
        save(os.path.join(work(project), "project.json"), P)
    if merged:
        print("!! WARNING: THIS VIDEO HAS INCOME / RESULTS / TRADING CLAIMS - A DISCLAIMER IS REQUIRED !!")
        print(f"   ONE disclaimer as the LAST line of the hook (after the setup line, before talking point #1), never at the open:")
        print(f"   \"{out['line']}\"" + ("   (the client says it on camera at " + tc(spoken["t"]) + " - show it while he says it)" if spoken
                                         else "   (the client's own line from the Viewz style guide)" if client_line else f"   ({topic} line - the client did not say one)"))
        if spoken and spoken["end"] - spoken["t"] > 5.5:
            print(f"   !! TOO LONG: the client's disclaimer runs {spoken['end'] - spoken['t']:.1f} s - the SOP is ONE sentence under 5 s. "
                  "Keep only one short sentence in the cut (no rambling, no second take) and show exactly that sentence.")
        if not P.get("viewz"):
            print("   !! NOT TICKED AS A VIEWZ PROJECT but it has claims -> NEED YOU: ask the editor whether this video needs the Viewz disclaimer.")
        # description lines for Avery (Disclaimer SOP part 3 - not the editor's job, handed over)
        desc = os.path.join(work(project), "description_disclaimer.txt")
        with open(desc, "w", encoding="utf-8") as f:
            f.write("For Avery (Disclaimer SOP part 3) - the editor does NOT post this.\n"
                    "Line 1: <the first link - the CTA link always takes priority>\n"
                    f"Line 2: {out['line']}\n"
                    "Both lines above the 'show more' cut. Clips: the disclaimer in every caption. "
                    "Sponsored video: tick the paid promotion box in YouTube Studio.\n")
        print(f"   description lines for Avery -> {desc}")
    else:
        print("no income / results / trading claims - no hook disclaimer needed")
    print(f"hook end: {tc(he) if he is not None else '?'} ({src})")
    print(f"{len(merged)} claim moments; {len(cta)} CTA candidates ({sum(c['platform'] for c in cta)} may push a platform / service -> CTA disclaimer)")
    for m in merged[:25]:
        print(f"  claim {tc(m['t'])}  [{', '.join(m['kinds'])}]  {m['text'][:110]}")
    for c in cta[:10]:
        print(f"  cta   {tc(c['t'])}{'  PLATFORM?' if c['platform'] else ''}  {c['text'][:110]}")


def cues_of(project):
    data = load(os.path.join(work(project), "cues.json"))
    if data is None:
        sys.exit("no _axis/cues.json yet - plan the scenes first")
    cues = data.get("cues", data) if isinstance(data, dict) else data
    return sorted([c for c in cues if isinstance(c, dict)], key=lambda c: float(c.get("start", 0)))


def norm(s):
    return re.sub(r"[^a-z0-9]+", " ", str(s).lower()).strip()


def check(project):
    V = load(os.path.join(work(project), "viewz.json"))
    if V is None:
        scan(project)
        V = load(os.path.join(work(project), "viewz.json"))
    cues, bad, ok, warn = cues_of(project), [], [], []
    he = V.get("hook_end")
    disc = [c for c in cues if c.get("disclaimer")]
    hook = [c for c in disc if str(c["disclaimer"]).lower() == "hook"]
    # 1. ONE disclaimer at the end of the hook
    if V["disclaimer_required"]:
        if not hook:
            bad.append(f"HOOK DISCLAIMER missing: a cue {{\"disclaimer\": \"hook\", \"text\": \"{V['line']}\"}} as the LAST line of the hook "
                       f"(end of the setup line, before talking point #1){' ~' + tc(he) if he else ''}")
        for c in hook:
            a, b = float(c.get("start", 0)), float(c.get("end", 0))
            if a < NOT_BEFORE:
                bad.append(f"{c.get('id', '?')}: disclaimer at {tc(a)} - NEVER open the video with it; it goes at the end of the hook")
            if b - a > MAX_ON:
                bad.append(f"{c.get('id', '?')}: on screen {b - a:.1f} s - one sentence, under 5 s (match the spoken line)")
            if he and not (he - 8.0 <= a and b <= he + 3.0):
                bad.append(f"{c.get('id', '?')}: {tc(a)}-{tc(b)} is not the end of the hook (hook ends {tc(he)})")
            sp = V.get("spoken")
            if sp and not (a <= sp["t"] + 0.5 and b >= sp["end"] - 0.5):
                bad.append(f"{c.get('id', '?')}: the client SAYS the disclaimer at {tc(sp['t'])}-{tc(sp['end'])} - show it exactly while he says it")
            want = (sp or {}).get("text") or V["line"]
            okset = [norm(x) for x in list(LINES.values()) + [V.get("client_line") or ""] if x]
            if norm(c.get("text", "")) != norm(want) and (V.get("client_line") or norm(c.get("text", "")) not in okset):
                bad.append(f"{c.get('id', '?')}: text must be \"{want}\" (got \"{str(c.get('text', ''))[:70]}\")")
        if len(hook) > 1:
            bad.append(f"{len(hook)} hook disclaimers - it is said ONCE")
        if hook and not bad:
            ok.append(f"hook disclaimer {tc(float(hook[0]['start']))}-{tc(float(hook[0]['end']))}")
    else:
        ok.append("no claims - no hook disclaimer (re-run scan if the cut changes)")
    rep = [c for c in disc if str(c["disclaimer"]).lower() in ("overlay", "card")]
    if rep:
        bad.append(f"{len(rep)} extra disclaimer overlay/card cue(s) ({', '.join(str(c.get('id', '?')) for c in rep[:6])}) - Viewz: said ONCE, "
                   "not repeated on every number; remove them")
    # 2. CTA disclaimer when a platform / service is pushed
    plat = [c for c in V.get("cta_candidates", []) if c.get("platform")]
    cta = [c for c in disc if str(c["disclaimer"]).lower() == "cta"]
    Pc = load(os.path.join(work(project), "project.json"), {}) or {}
    if plat and not cta and Pc.get("cta_disclaimer") is False:
        ok.append(f"CTA disclaimer skipped on purpose: {Pc.get('cta_disclaimer_reason', 'project.json cta_disclaimer false')}")
    elif plat and not cta:
        bad.append(f"CTA at {tc(plat[0]['t'])} may push a platform / service (\"{plat[0]['text'][:70]}\") -> add a cue {{\"disclaimer\": \"cta\"}} "
                   "at the very start of the CTA, up for the whole CTA - or set project.json \"cta_disclaimer\": false with the reason")
    for c in cta:
        ok.append(f"CTA disclaimer {tc(float(c.get('start', 0)))}-{tc(float(c.get('end', 0)))}")
    # 3. roadmap: proper title + MOSAIC blur
    rms = [c for c in cues if "roadmap" in str(c.get("device", "")).lower() or "roadmap" in str(c.get("idea", "")).lower()]
    if not rms:
        bad.append("ROADMAP missing: every Viewz video has a roadmap (proper title, numbered points, upcoming points MOSAIC-blurred)")
    for c in rms:
        if str(c.get("blur", "")).lower() != "mosaic":
            bad.append(f"{c.get('id', '?')}: roadmap points must be blurred with MOSAIC (\"blur\": \"mosaic\") until revealed - never a normal blur")
        title = str(c.get("title", "")).strip()
        if not title or GENERIC_TITLE.match(title) or len(title.split()) < 3:
            bad.append(f"{c.get('id', '?')}: roadmap title \"{title}\" is not a proper title - say what the list is "
                       "(\"The 6 Habits of Millionaire Traders\", not \"7 reasons\")")
    if rms:
        ok.append(f"{len(rms)} roadmap cue(s)")
    # 4. editor reports: length + framing
    W = load(os.path.join(work(project), "cut_words.json")) or {}
    if W.get("words"):
        mins = W["words"][-1][1] / 60
        (ok if LENGTH[0] <= mins <= LENGTH[1] else warn).append(f"cut length {mins:.1f} min (Viewz target {LENGTH[0]:.0f}-{LENGTH[1]:.0f} min)")
    faces = load(os.path.join(work(project), "faces.json"), {}) or {}
    for cam, f in faces.items():
        box = (f or {}).get("face")
        if not box:
            continue
        eye = box[1] + 0.42 * (box[3] - box[1])
        cx = (box[0] + box[2]) / 2
        msg = f"framing {os.path.basename(cam)}: eye line at {100 * eye:.0f} % of the height (target ~33 %), face centre at {100 * cx:.0f} % of the width"
        (warn if abs(eye - 1 / 3) > 0.07 else ok).append(msg + ("" if abs(eye - 1 / 3) <= 0.07 else " -> EDITOR: reframe to eye level (Claude never crops)"))
    P1 = load(os.path.join(work(project), "project.json"), {}) or {}
    R = P1.get("viewz_rules") or {}
    if not P1.get("viewz_client"):
        bad.append("client style not loaded: aa_viewz.py client \"PROJ\" [\"Name\"] (colors, fonts, disclaimer, music, SFX, editing rules)")
    else:
        ok.append(f"client style: {P1['viewz_client']} (_axis/viewz_client.md)")
        if R.get("pace_s"):
            warn.append(f"client pace: a new visual every {R['pace_s'][0]}-{R['pace_s'][1]} s")
        if R.get("intro_captions_only"):
            warn.append("client: captions in the intro only (~first 30 s); after that NO captions and text is static, never word by word")
        if R.get("no_whoosh"):
            warn.append("client: no whooshes / risers / hits - only the client's own SFX: " + str(R.get("sfx"))[:120])
        if R.get("no_zoom_punch"):
            warn.append("client: no zoom punches or flashy transitions - the editor's A-roll zooms must be slow subtle push-ins")
        if R.get("edit_reference"):
            warn.append(f"client: edit it like their most recent video \"{R['edit_reference']}\" (pacing, captions, B-roll, music)")
    print("VIEWZ RULES: " + ("OK" if not bad else f"{len(bad)} to fix"))
    for o in ok:
        print("  ok    " + o)
    for w in warn:
        print("  WARN  " + w)
    for b in bad:
        print("  FIX   " + b)
    print("  (also: AA.sfxCheck = SFX on every graphic; music through the video, new track per section; AA.qc + AA.gfxCheck + "
          "aa_video_qc = no glitch between cuts; aa_viewz.py zooms = the editor's zoom list)")
    return 1 if bad else 0


def zooms(project):
    W = words_of(project)
    joins = sorted(set(round(j, 3) for j in (W.get("joins") or [])))
    try:
        cues = cues_of(project)
    except SystemExit:
        cues = []
    full = [(float(c.get("start", 0)), float(c.get("end", 0))) for c in cues if str(c.get("kind", "")).lower() in ("full", "fullscreen", "full-screen", "scene")]
    rows, hidden = [], 0
    for j in joins:
        if any(a + 0.05 < j < b - 0.05 for a, b in full):
            hidden += 1
            continue
        before = next((w[2].strip() for w in reversed(W["words"]) if w[1] <= j + 0.01), "")
        after = next((w[2].strip() for w in W["words"] if w[1] > j + 0.02), "")
        rows.append((j, before, after))
    lines = ["# ⚠️ EDITOR: ADD A ZOOM ON THESE A-ROLL CUTS ⚠️", "",
             f"## **Viewz rule: every A-roll → A-roll cut needs a ZOOM so the cut feels seamless. Claude does NOT add zooms — YOU do. ({len(rows)} cuts)**", "",
             "| # | Timecode | Last word → first word |", "|---|---|---|"]
    fps = W.get("fps")
    for n, (j, b, a) in enumerate(rows, 1):
        lines.append(f"| {n} | **{tc(j, fps)}** | …{b} → {a}… |")
    if hidden:
        lines += ["", f"({hidden} more cuts are under full-screen graphics and need no zoom.)"]
    R = (load(os.path.join(work(project), "project.json"), {}) or {}).get("viewz_rules") or {}
    if R.get("no_zoom_punch"):
        lines[2:2] = ["## **⚠️ THIS CLIENT BANS ZOOM PUNCHES: make every one a SLOW, SUBTLE push-in (or an angle change) - never a snap zoom.**", ""]
    lines += ["", "**Also check: no glitch / flash frame on any of these cuts after zooming.**"]
    md = "\n".join(lines) + "\n"
    dst = os.path.join(work(project, "reports"), "viewz_zoom_cuts.md")
    open(dst, "w", encoding="utf-8").write(md)
    SHOW = 40  # chat copy: heading + the first cuts; the file has all of them
    head = 8 if R.get("no_zoom_punch") else 6
    chat = lines[:head + SHOW]
    if len(rows) > SHOW:
        chat += ["", f"**+ {len(rows) - SHOW} more cuts - full list: `_axis/reports/viewz_zoom_cuts.md`**"]
    if hidden:
        chat += ["", f"({hidden} more cuts are under full-screen graphics and need no zoom.)"]
    chat += ["", "**Also check: no glitch / flash frame on any of these cuts after zooming.**"]
    print("\n".join(chat))
    print(f"-> {dst}   (paste this block into chat as it is: big, bold, for the editor)")


# ----------------------------------------------------------------------------------------------------- client style guide
STYLES = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "references", "viewz-client-styles.md")
TOP = {"mission statement", "business summary", "content buckets", "icp", "pains", "what they think is stopping them", "dream outcome",
       "objections", "words they use", "do's and don'ts", "descriptor words", "emotions", "colors", "color grading", "typography",
       "channel branding (recommended)", "setting", "wardrobe", "tonality/language", "music", "sound effects", "disclaimer",
       "risk disclosure", "stories", "case studies", "competitors", "editing style", "thumbnail style", "mood board", "packaging",
       "platform docs", "claude editing", "equipment"}


def style_sections():
    """{client name: {top heading: [lines]}} from references/viewz-client-styles.md (sub-headings kept as '## x' lines)."""
    out, cur, top = {}, None, None
    for line in open(STYLES, encoding="utf-8").read().splitlines():
        m = re.match(r"^# (.+?) Style Guidelines\s*$", line)
        if m:
            cur, top = m.group(1).strip(), "_"
            out[cur] = {"_": []}
            continue
        if cur is None:
            continue
        h = re.match(r"^# (.+?)\s*$", line)
        if h and h.group(1).strip().lower() in TOP:
            top = h.group(1).strip().lower()
            out[cur].setdefault(top, [])
        elif h:
            out[cur].setdefault(top, []).append("## " + h.group(1).strip())
        elif line.strip():
            out[cur].setdefault(top, []).append(line.strip())
    return out


def find_client(project, name=None):
    S = style_sections()
    P = load(os.path.join(work(project), "project.json"), {}) or {}
    hay = " ".join([name or "", P.get("viewz_client") or "", P.get("client") or "", os.path.basename(P.get("client_kit") or ""),
                    os.path.basename(project), os.path.basename(os.path.dirname(project))]).lower()
    best, score = None, 0
    for c in S:
        toks = [t for t in re.split(r"\W+", c.lower()) if len(t) > 2]
        s = sum(2 if t in hay else 0 for t in toks) + (5 if c.lower() in hay else 0)
        if s > score:
            best, score = c, s
    return best, S


def client(project, name=None):
    c, S = find_client(project, name)
    if not c:
        print("NO MATCH in viewz-client-styles.md for this project - clients: " + ", ".join(S))
        print('re-run with the name:  aa_viewz.py client "PROJ" "<client name>"   (or ask the editor once)')
        return 1
    sec = S[c]
    colors = [(re.sub(r"\s*#[0-9A-Fa-f]{6}.*", "", l).strip(), re.search(r"#[0-9A-Fa-f]{6}", l).group(0))
              for l in sec.get("colors", []) if re.search(r"#[0-9A-Fa-f]{6}", l)]
    fonts = [re.sub(r"^(main font|subfont|font)\s*:\s*", "", l, flags=re.I).split(",")[0].strip()
             for l in sec.get("typography", []) if re.match(r"^(main font|subfont|font)\s*:", l, re.I)]
    edit = "\n".join(sec.get("editing style", []))
    if not fonts:  # some guides name the fonts in Editing Style ("DM Serif Display for titles, Inter for body text")
        fonts = [f.strip() for f in re.findall(r"([A-Z][A-Za-z0-9 ]+?) (?:in red )?for (?:titles|body|notes)", edit)]
    disc = [l for l in sec.get("disclaimer", []) if not l.startswith("## ")]
    risk = sec.get("risk disclosure", [])
    risk_short = [risk[i + 1] for i, l in enumerate(risk) if l == "## Short" and i + 1 < len(risk)]
    risk_full = []
    if "## Full" in risk:
        for l in risk[risk.index("## Full") + 1:]:
            if l.startswith("## "):
                break
            risk_full.append(l)
    risk_full = [" ".join(risk_full)] if risk_full else []
    never = " ".join(sec.get("editing style", []) + sec.get("sound effects", [])).lower()
    pace = re.search(r"every (\d+) to (\d+) seconds", edit)
    ref = re.search(r"edit it like (?:his|her|their) most recent video,?\s*(.+?)(?:\.\s*Match|$)", edit)
    rules = {
        "disclaimer_line": (risk_short[0] if risk_short else disc[0] if disc else None),
        "risk_disclosure_full": risk_full[0] if risk_full else None,
        "music": "; ".join(sec.get("music", [])) or None,
        "sfx": "; ".join(sec.get("sound effects", [])) or None,
        "no_zoom_punch": bool(re.search(r"zoom punch", never)),
        "no_whoosh": bool(re.search(r"(no|never)[^.]{0,40}whoosh|whooshes or|whooshes,", never)) and "whooshes on map" not in never,
        "intro_captions_only": "intro captions are fine" in edit.lower(),
        "static_text_after_intro": "never animated word by word" in edit.lower(),
        "pace_s": [int(pace.group(1)), int(pace.group(2))] if pace else None,
        "edit_reference": ref.group(1).strip() if ref else None,
    }
    md = [f"# {c} - Viewz client style (from references/viewz-client-styles.md; these OVERRIDE the general Viewz rules)", ""]
    for k, v in sec.items():
        if k == "_" or not v:
            continue
        md += [f"## {k.title()}"] + [("#" + l if l.startswith("## ") else "- " + l) for l in v] + [""]
    open(os.path.join(work(project), "viewz_client.md"), "w", encoding="utf-8").write("\n".join(md))
    P = load(os.path.join(work(project), "project.json"), {}) or {}
    P["viewz_client"] = c
    P.setdefault("brand", {})
    if colors:
        P["brand"]["colors"] = {n or f"c{i}": h for i, (n, h) in enumerate(colors)}
    if fonts:
        P["brand"]["fonts"] = fonts
        P["fonts"] = fonts
    P["viewz_rules"] = rules
    save(os.path.join(work(project), "project.json"), P)
    print(f"VIEWZ CLIENT: {c}  -> _axis/viewz_client.md (READ IT ALL: do's/don'ts, never-list, tonality, editing style)")
    print("  colors: " + (", ".join(f"{n} {h}" for n, h in colors) or "NONE in the guide - use the client kit / ask"))
    print("  fonts:  " + (", ".join(fonts) or "NONE in the guide - use the client kit / ask") + ("  -> run aa_fonts.py" if fonts else ""))
    for k, v in rules.items():
        if v not in (None, False, []):
            print(f"  {k}: {v if not isinstance(v, str) else v[:150]}")
    if rules["no_zoom_punch"]:
        print("  !! this client bans zoom punches: the editor's A-roll cut zooms must be slow, subtle push-ins (say so with the zoom list)")
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("client", "scan", "check", "zooms"):
        sys.exit(__doc__)
    cmd, proj = sys.argv[1], os.path.abspath(sys.argv[2])
    if cmd == "client":
        sys.exit(client(proj, sys.argv[3] if len(sys.argv) > 3 else None))
    elif cmd == "scan":
        scan(proj)
    elif cmd == "check":
        sys.exit(check(proj))
    else:
        zooms(proj)
