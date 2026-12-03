"""Viewz Editing SOP gate: every box of the SOP's "Checklist before review", checked after Phase 5 (and again on the export).
Source: Viewz Notion "Editing SOP" (references/viewz-editing-sop.md). Only for Viewz projects (project.json "viewz": true).

usage:
  python aa_viewz_sop.py make   <project> [--export <file>]   write / refresh _axis/qc/viewz_sop.md (auto boxes filled, your proofs kept)
  python aa_viewz_sop.py verify <project> [--stage p5|export] the gate: exit 0 only when every box of that stage is closed

Marks (one per box, each with proof after "proof:"):
  [x] pass      - proof = a still path, a script result line, a timecode list
  [n] n/a       - proof = why it does not apply (e.g. not a live format)
  [E] EDITOR    - only on boxes owned by the editor (cuts, audio, grade, render, length): found a problem, NOT fixed by Claude
                  (ground rule 19), proof = exactly what the editor was told, with timecodes
  [?] NEED YOU  - Claude can't close it alone (a photo only the client has, a shoot note that is unclear): proof starts "NEED YOU:"
  [!] fail / [ ] open  -> the gate FAILS. An auto [!] that is wrong: mark [x] with proof "FALSE ALARM: <why>" (kept on the next make). Fix it (then [x]) - a Claude-owned box is never closed with [E].
Stage p5 = every box except the four measured on the rendered file; stage export = all 35.
"""
import json
import os
import re
import subprocess
import sys

from aa_common import ffprobe, load, need, tc, work

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:  # noqa: BLE001
    pass

HERE = os.path.dirname(os.path.abspath(__file__))
LIVE_RX = re.compile(r"1\s*v(s|\.)?\s*10|1\s*vs\.?\s*10|hot\s*-?\s*seat|room\s*talk|q\s*&\s*a|live", re.I)

# (id, SOP checkbox text - word for word, stage, owner, how to check)
ITEMS = [
    ("S01", "Follows the script, with the setup line in the hook", "p5", "claude",
     "script vs cut transcript (transcript wins where the script is only a guide); name the hook setup line + timecode"),
    ("S02", "Strong opening visual, subtitles on the hook", "p5", "claude",
     "still of the first 3 s; hook subtitles track/comp named; frame 1 = host (house rule) unless the client's guide says otherwise"),
    ("S03", "Shoot notes on the card applied, every one, and any on-camera editor notes applied and cut out", "p5", "claude",
     "list every shoot note (card / project.json instructions) with where it was applied; auto: no \"cut that / editor note\" left in the cut"),
    ("S04", "Disclaimer in the setup line, short version, not at the start", "p5", "claude", "auto: aa_viewz.py check (disclaimer part)"),
    ("S05", "Roadmap in the intro, blurred until revealed", "p5", "claude", "auto: aa_viewz.py check (roadmap part) + still of the intro roadmap"),
    ("S06", "Music in the intro from the first second, a new track at every talking point, plus light SFX, with the voice always clear", "p5", "claude",
     "music clip starts at 0:00 (timeline), one track per talking point (list), AA.sfxCheck ok"),
    ("S07", "Client's colors and fonts on every graphic", "p5", "claude", "AX.designCheck / brand fonts + colors per comp (viewz_client.md)"),
    ("S08", "Client's facecam the same size and spot as their earlier videos", "p5", "claude",
     "still next to a still of their last video (same size + position); no shrinking or moving"),
    ("S09", "No cut-off words (including the last line before a cut), double takes or pauses", "p5", "editor",
     "aa_qa.py / Phase 2 re-transcription: every join ends on a finished sentence; list any left for the editor"),
    ("S10", "Every tightened pause played back, no word clipped on either side", "p5", "editor",
     "chopped-word check on every tightened pause (aa_qa / aa_video_qc chopped words)"),
    ("S11", "Screen recordings fill their space, no empty gaps around them", "p5", "claude", "still of every screen recording / box (no empty bars)"),
    ("S12", "Every voice, guests included, clearly louder than the music, and no audio or footage glitches, freezes or jumps", "export", "editor",
     "aa_video_qc on the export (music balance, glitches, freezes, jumps)"),
    ("S13", "Main speaker as loud in the body as in the intro", "export", "editor", "auto on the export: intro vs body loudness"),
    ("S14", "Final mix at about -14 LUFS, peaks no higher than -1 dB", "export", "editor", "auto on the export: integrated LUFS + true peak"),
    ("S15", "Intro music driving, not mellow, and under the voice", "p5", "claude",
     "intro track named + why it is driving (aa_music / earshot); level under the voice"),
    ("S16", "Voices not over-processed", "export", "editor", "listen (earshot describe) to 3 spots incl. guests: no thin / robotic voice"),
    ("S17", "Color grade deep and contrasty, not washed out", "p5", "editor", "stills from intro / middle / end: deep blacks, strong contrast"),
    ("S18", "Phone and laptop screens shown full screen, private amounts blurred", "p5", "claude",
     "every moment a phone / laptop is shown -> full-screen screenshot or recording (list timecodes), amounts blurred"),
    ("S19", "Every spoken CTA on screen", "p5", "claude", "auto: every CTA moment (aa_viewz scan) has an on-screen cue; lower third 4-5 s, client colors"),
    ("S20", "Audience and other hard-to-hear lines boosted heavily, with subtitles for those parts", "p5", "editor",
     "list the hard-to-hear lines (guests / audience / off mic) with their subtitle cue; the gain boost is the editor's"),
    ("S21", "Talking shots in sync with the audio the whole way through, no wrong takes", "p5", "editor", "sync check on every camera (aa_multicam --qc / stills)"),
    ("S22", "Text animations smooth, no stutter, matching the rest of the video", "p5", "claude", "AX.perfCheck + one text-reveal family per video (aa_variety)"),
    ("S23", "Montage b-roll inside a background", "p5", "claude", "still of every montage: inside a framed background"),
    ("S24", "Every photo of a person high resolution and confirmed to be them (looked for one first, then asked if none)", "p5", "claude",
     "per photo: source (_axis/assets/sources.json), pixel size, how it was confirmed"),
    ("S25", "Real picture of every person we talk about, the first time they come up (at the beginning if the video is about them), or the line is cut", "p5", "claude",
     "every named person + timecode of their first mention + the photo shown (or: line cut)"),
    ("S26", "B-roll matches what's being said, with real footage of the exact thing named", "p5", "claude", "B-roll list: words said -> clip shown"),
    ("S27", "Social proof proves the claim (proof of income for income claims, not a profile page)", "p5", "claude",
     "every claim (viewz.json claims) -> the proof shown (numbers / results, never a profile page)"),
    ("S28", "Each thing named is shown as the actual thing, and people are shown as themselves", "p5", "claude", "same list as S26: no lookalikes, no nearby things"),
    ("S29", "No stock footage on its own or as a background", "p5", "claude", "sources log: no stock clip alone or as a background (movie clip if cinematic)"),
    ("S30", "Graphics make sense, explain the main idea, group comparisons, and have descriptive titles", "p5", "claude",
     "main idea named first at <tc> -> explainer graphic; comparisons in one graphic; steps in a timeline; titles readable with sound off"),
    ("S31", "Live formats: graphic for each person who walks up, guest labels, short answers on screen", "p5", "claude", "auto n/a when not a live format"),
    ("S32", "Live formats: whiteboard or screen shown from the angle where it's readable", "p5", "claude", "auto n/a when not a live format"),
    ("S33", "Live formats: names checked against the guest list, producer's prompt audio kept, quick countdowns, quiet SFX, CTA at the first student result (first 30%), mid-video CTA with the messages, outro end card",
     "p5", "claude", "auto n/a when not a live format"),
    ("S34", "15 to 18 minutes long", "p5", "editor", "auto: length of the cut"),
    ("S35", "Rendered in 1080p at 25 to 30 Mbps", "export", "editor", "auto on the export: resolution + video bitrate"),
]
LINE_RX = re.compile(r"^- \[(.)\] (S\d\d) .*?— proof: ?(.*)$")


def path_of(project):
    return os.path.join(work(project), "qc", "viewz_sop.md")


def read_marks(project):
    marks = {}
    p = path_of(project)
    if os.path.exists(p):
        for line in open(p, encoding="utf-8"):
            m = LINE_RX.match(line.rstrip("\n"))
            if m:
                marks[m.group(2)] = (m.group(1), m.group(3).strip())
    return marks


def is_live(project, P):
    if P.get("format"):
        return bool(LIVE_RX.search(str(P["format"])))
    names = " ".join(str(x) for x in (P.get("title"), P.get("video_title"), os.path.basename(project)) if x)
    return bool(LIVE_RX.search(names))


def viewz_check(project):
    r = subprocess.run([sys.executable, os.path.join(HERE, "aa_viewz.py"), "check", project], capture_output=True, text=True,
                       encoding="utf-8", errors="replace")
    return r.returncode, (r.stdout or "") + (r.stderr or "")


def measure_export(f):
    """resolution, video bitrate, integrated LUFS + true peak, intro (first 90 s) vs body loudness."""
    out = {}
    info = ffprobe(f)
    v = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), {})
    out["w"], out["h"] = int(v.get("width") or 0), int(v.get("height") or 0)
    br = v.get("bit_rate") or (info.get("format") or {}).get("bit_rate")
    out["mbps"] = round(int(br) / 1e6, 1) if br else None
    dur = float((info.get("format") or {}).get("duration") or 0)
    out["dur"] = dur
    ff = need("ffmpeg")

    def ebu(args):
        r = subprocess.run([ff, "-hide_banner", "-nostats", *args, "-af", "ebur128=peak=true", "-f", "null", "-"],
                           capture_output=True, text=True, encoding="utf-8", errors="replace")
        s = r.stderr
        i = re.findall(r"I:\s+(-?[\d.]+) LUFS", s)
        pk = re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", s)
        return (float(i[-1]) if i else None), (float(pk[-1]) if pk and pk[-1] != "-inf" else None)

    out["lufs"], out["peak"] = ebu(["-i", f, "-vn"])
    if dur > 240:
        out["intro_lufs"], _ = ebu(["-t", "90", "-i", f, "-vn"])
        out["body_lufs"], _ = ebu(["-ss", "90", "-i", f, "-vn"])
    return out


def make(project, export=None):
    P = load(os.path.join(work(project), "project.json"), {}) or {}
    if not P.get("viewz"):
        print("not a Viewz project (project.json \"viewz\" is not true) - the Viewz Editing SOP gate does not apply")
        return 0
    old = read_marks(project)
    auto = {}
    # S03: on-camera editor notes left in the cut
    W = load(os.path.join(work(project), "cut_words.json")) or {}
    ws = W.get("words") or []
    txt = [(w[0], w[2]) for w in ws]
    left = []
    for k in range(len(txt)):
        win = "".join(t for _, t in txt[k:k + 5]).lower()
        if re.search(r"\b(cut that|cut this|editor('?s)? note|note (for|to) the editor|edit (that|this) out)\b", win):
            if not left or txt[k][0] - left[-1] > 3.0:
                left.append(txt[k][0])
    if left:
        auto["S03"] = ("!", "on-camera editor note still in the cut at " + ", ".join(tc(x) for x in left[:8]) + " - apply it and cut it out; then list every shoot note")
    # S04 / S05 via aa_viewz.py check
    rc, out = viewz_check(project)
    lines = out.splitlines()
    disc_bad = [l.strip()[6:] for l in lines if l.strip().startswith("FIX") and re.search(r"disclaim", l, re.I)]
    disc_ok = [l.strip()[6:] for l in lines if l.strip().startswith("ok") and re.search(r"disclaim", l, re.I)]
    rm_bad = [l.strip()[6:] for l in lines if l.strip().startswith("FIX") and re.search(r"roadmap", l, re.I)]
    rm_ok = [l.strip()[6:] for l in lines if l.strip().startswith("ok") and re.search(r"roadmap", l, re.I)]
    if "no _axis/cues.json" in out:
        pass  # scenes not planned yet: leave S04/S05 to Claude
    else:
        auto["S04"] = ("!", "aa_viewz.py check: " + " | ".join(disc_bad)) if disc_bad else ("x", "aa_viewz.py check: " + (" | ".join(disc_ok) or "ok"))
        auto["S05"] = ("!", "aa_viewz.py check: " + " | ".join(rm_bad)) if rm_bad else \
            ("x", "aa_viewz.py check: " + " | ".join(rm_ok) + " (add the intro roadmap still)") if rm_ok else None
        if auto["S05"] is None:
            del auto["S05"]
    # S19: every CTA moment has an on-screen cue
    V = load(os.path.join(work(project), "viewz.json"), {}) or {}
    cues = load(os.path.join(work(project), "cues.json"))
    cues = (cues.get("cues", cues) if isinstance(cues, dict) else cues) or []
    ctas = V.get("cta_candidates") or []
    if ctas and cues:
        miss = []
        for c in ctas:
            t = float(c["t"])
            near = [q for q in cues if isinstance(q, dict) and float(q.get("start", -99)) - 3 <= t + 8 and float(q.get("end", q.get("start", -99))) + 3 >= t
                    and re.search(r"cta|lower ?third|link|description|subscribe|book|apply|join", json.dumps(q), re.I)]
            if not near:
                miss.append(tc(t) + " \"" + c["text"][:50] + "\"")
        auto["S19"] = ("!", "spoken CTA without an on-screen CTA cue: " + "; ".join(miss[:6]) + " (a false alarm? mark [x] with proof \"FALSE ALARM: why\")") if miss \
            else ("x", f"{len(ctas)} CTA moment(s), each with an on-screen CTA cue (cues.json)")
    elif not ctas and ws:
        auto["S19"] = ("x", "aa_viewz scan found no spoken CTA (re-run scan if the cut changed)")
    # S31-S33 live formats
    if not is_live(project, P):
        for i in ("S31", "S32", "S33"):
            auto[i] = ("n", "not a live format (project.json \"format\" / title) - set \"format\": \"1v10\" | \"hot seat\" | \"room talk\" if it is")
    # S34 length
    if ws:
        mins = ws[-1][1] / 60
        auto["S34"] = ("x", f"cut length {mins:.1f} min") if 15 <= mins <= 18 else \
            ("E", f"cut length {mins:.1f} min - outside 15-18 min: tell the editor (their call to trim / keep)")
    # export measures
    if export:
        m = measure_export(os.path.abspath(export))
        okres = m["h"] == 1080 or (m["w"], m["h"]) == (1080, 1920)
        okbr = m["mbps"] is not None and 24.0 <= m["mbps"] <= 31.0
        auto["S35"] = ("x" if okres and okbr else "E", f"{m['w']}x{m['h']}, {m['mbps']} Mbps video" +
                       ("" if okres and okbr else " - must be 1080p at 25-30 Mbps (Viewz preset + Maximum Render Quality): tell the editor"))
        if m["lufs"] is not None:
            okl = -15.0 <= m["lufs"] <= -13.0 and (m["peak"] is None or m["peak"] <= -1.0)
            auto["S14"] = ("x" if okl else "E", f"{m['lufs']:.1f} LUFS integrated, true peak {m['peak']} dBTP" +
                           ("" if okl else " - target about -14 LUFS, peaks <= -1 dB: tell the editor"))
        if m.get("intro_lufs") is not None and m.get("body_lufs") is not None:
            d = m["body_lufs"] - m["intro_lufs"]
            auto["S13"] = ("x" if d >= -2.0 else "E", f"intro (first 90 s) {m['intro_lufs']:.1f} LUFS, body {m['body_lufs']:.1f} LUFS (body {d:+.1f} LU)" +
                           ("" if d >= -2.0 else " - the body is quieter than the intro: tell the editor"))
    # write, keeping Claude's own marks for the boxes not measured now
    out_lines = [f"# Viewz Editing SOP - checklist before review | {os.path.basename(project)}",
                 "Source: Viewz Notion \"Editing SOP\" (references/viewz-editing-sop.md). The client's Style Guidelines win where they differ.",
                 "Marks: [x] pass  [n] n/a  [E] editor-owned problem reported (not fixed by Claude)  [?] NEED YOU  [!] fail  [ ] open.",
                 "Gate: python aa_viewz_sop.py verify \"PROJ\" (stage p5 after Phase 5; --stage export after Phase 6).", ""]
    for sid, text, stage, owner, how in ITEMS:
        mark, proof = auto.get(sid) or old.get(sid) or (" ", "")
        if sid in auto and auto[sid][0] == "!" and sid in old and old[sid][0] in ("x", "n") and "FALSE ALARM" in old[sid][1].upper():
            mark, proof = old[sid]   # Claude checked the auto finding and explained it - keep that
        out_lines.append(f"- [{mark}] {sid} {text}  ({'on the export' if stage == 'export' else 'Phase 5'}; {owner}; how: {how}) — proof: {proof}")
    os.makedirs(os.path.dirname(path_of(project)), exist_ok=True)
    with open(path_of(project), "w", encoding="utf-8") as f:
        f.write("\n".join(out_lines) + "\n")
    print(f"{len(ITEMS)} SOP boxes -> {path_of(project)} ({len(auto)} filled automatically). Fill every other box with proof, then run verify.")
    return 0


def verify(project, stage="p5"):
    P = load(os.path.join(work(project), "project.json"), {}) or {}
    if not P.get("viewz"):
        print("not a Viewz project - gate does not apply: PASS")
        return 0
    if not os.path.exists(path_of(project)):
        print("NO CHECKLIST: run  python aa_viewz_sop.py make \"PROJ\"  first")
        return 1
    marks = read_marks(project)
    bad, need_you, editor = [], [], []
    for sid, text, st, owner, _how in ITEMS:
        if stage == "p5" and st == "export":
            continue
        mark, proof = marks.get(sid, (" ", ""))
        short = f"{sid} {text[:70]}"
        if mark in (" ", "!"):
            bad.append(f"{short}: {'FAIL - fix it' if mark == '!' else 'not checked'}" + (f" ({proof[:90]})" if proof else ""))
        elif not proof:
            bad.append(f"{short}: [{mark}] without proof")
        elif mark == "E" and owner == "claude":
            bad.append(f"{short}: Claude's own box can't be passed to the editor - fix it")
        elif mark == "?" and not proof.upper().startswith("NEED YOU"):
            bad.append(f"{short}: [?] must start with NEED YOU: and say what is needed")
        elif mark == "?":
            need_you.append(f"{short}: {proof}")
        elif mark == "E":
            editor.append(f"{short}: {proof}")
        elif mark not in ("x", "n", "E", "?"):
            bad.append(f"{short}: unknown mark [{mark}]")
    n = sum(1 for i in ITEMS if not (stage == "p5" and i[2] == "export"))
    print(f"VIEWZ SOP GATE ({stage}): " + ("PASS" if not bad else f"FAIL - {len(bad)} of {n} boxes open"))
    for b in bad:
        print("  OPEN   " + b)
    for e in editor:
        print("  EDITOR " + e)
    for y in need_you:
        print("  NEED YOU " + y)
    if not bad:
        print("Quote the EDITOR and NEED YOU lines in the phase report.")
    return 1 if bad else 0


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("make", "verify"):
        sys.exit(__doc__)
    proj = os.path.abspath(sys.argv[2])
    exp = sys.argv[sys.argv.index("--export") + 1] if "--export" in sys.argv else None
    stg = sys.argv[sys.argv.index("--stage") + 1] if "--stage" in sys.argv else ("export" if exp else "p5")
    sys.exit(make(proj, exp) if sys.argv[1] == "make" else verify(proj, stg))
