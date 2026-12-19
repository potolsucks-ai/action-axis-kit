"""Per-client QC checklist. usage: python aa_checklist.py <project> <phase>    phase = aroll | hook | body | final | export
Builds _axis/qc/checklist_<phase>.md from:
  1. the client kit's own pre-flight / checklist / QC sections (channel-style SKILL.md + references/*.md + CLAUDE.md),
  2. the review-notes log of that kit (every past client note is a check),
  2b. the client's extra instructions for this video (project.json "instructions", intake question 4),
  3. the Action Axis checks for that phase.
Claude then goes through EVERY line: [x] pass or [!] fail, each with proof (a still path, a script result line, a timecode).
A fail is fixed and re-checked before the phase report. The filled checklist is quoted in the phase report.
"""
import glob
import os
import re
import sys

from aa_common import load, work

project, phase = os.path.abspath(sys.argv[1]), (sys.argv[2] if len(sys.argv) > 2 else "final").lower()
P = load(os.path.join(work(project), "project.json"), {}) or {}
kit = P.get("client_kit")

HOUSE = {
    "aroll": ["aa_qa.py exit 0 (or every remaining item explained as a false positive)", "AA.check(): 0 issues, V1 starts at 0, no gaps",
              "2-cam: V2 switches ON (whole sentences, ~30 %), V3 full copy DISABLED, cam-2 audio disabled",
              "live audio = voice file if any (camera audio muted), crossfades on every butt cut", "no vertical clips, originals untouched",
              "drop-frame timecode kept on any re-encoded copy",
              "aa_preflight.py run at the intake; every HIGH item told to the editor with its fix",
              "sequence named after the video title (aa_title.py), not Main",
              "ALL audio kept: no audio clip / track / channel deleted; unused audio muted",
              "2+ cameras: synced sequence built; aa_multicam.py type A/B stated; --qc clean (speaker vs camera, no shot < 3 s, no flashes)",
              "no silent waits: every stall told to the editor as STUCK / NEED YOU within 60 s"],
    "hook": ["hook is the most creative section: every scene shows its idea with the words hidden (mute.html); every visual lands on its word",
             "frame 1 of every full scene shows its setting, never empty and never the finished picture",
             "references/animation.md followed: in place, on the word, then still; locked frame; no motion blur",
             "AX.perfCheck = PERF ok (or HEAVY lines fixed with zero quality change) on every comp", "no shadows, no pops, no stamps/tilts/gimmicks",
             "graphics off the host's face (faces.json zone); no text overlaps another element", "fonts: aa_fonts.py passed",
             "built as approved in the HTML mockups; aa_still_check.py clean", "AA.snapCuts + AA.gfxCheck: opens on the host, no NEAR-MISS CUT (nothing a few frames off a cut), no host flash",
             "TIMING GATE: aa_timing.py = TIMING OK on the LIVE timeline words (snapshot + aa_diff --words first); every box / line / photo moved with its text; a still at each element's spoken word", "AX.smoothCheck = motion ok on every comp (moves >= 1.6 s, 84/84 or 0.1 whip into >= 84 % landing)", "AX.textKeyCheck = text ok on every comp (TextEvo >= 1.5 s, out 0.1, in 100, Opacity 0)", "AX.designCheck = DESIGN OK on every comp: exact centring, text centred in its box, anchors centred, aligned edges, safe area, no overlaps (references/design-rules.md)",
             "aa_variety.py --built (AX.fingerprints) = 0 issues: no comp looks like the 2 before it",
             "Dynamic Link only while building (pre-renders only at the end of Phase 5); AA.offline() = 0"],
    "body": ["only important lines / eyes-down moments animated; most visuals in the first 3 minutes; 10 % on the A-roll + 30 % full screen",
             "each graphic shows a real object or place where something happens (references/scene-ideas.md); no words-in-boxes scenes",
             "a graphic near a cut sits EXACTLY on it (AA.gfxCheck: 0 NEAR-MISS CUT); no host flash < 10 frames between graphics",
             "TIMING GATE: aa_timing.py = TIMING OK on the LIVE timeline words (snapshot + aa_diff --words first); every box / line / photo moved with its text; a still at each element's spoken word", "AX.smoothCheck = motion ok on every comp (moves >= 1.6 s, 84/84 or 0.1 whip into >= 84 % landing)", "AX.textKeyCheck = text ok on every comp (TextEvo >= 1.5 s, out 0.1, in 100, Opacity 0)", "AX.designCheck = DESIGN OK on every comp (alignment, padding, anchors, safe area, overlaps)",
             "aa_story_check.py = STORY OK (nothing all at once, nothing leaves mid-clause, order, counters, contrast)", "aa_ideas.py = IDEAS OK and mute.html looked at: every scene still says something with its words hidden", "aa_variety.py plan + --built = 0 issues",
             "never the same words twice (title + caption)", "full-screen scenes stay until he finishes the sentence, plus ~1 s",
             "built as approved in the HTML mockups; aa_still_check.py clean", "AA.snapCuts + AA.gfxCheck clean",
             "assets real, origin logged in _axis/assets/sources.json",
             "AX.perfCheck = PERF ok on every comp; client scene library checked first (aa_library.py list)", "editor's timeline changes kept (aa_diff.py)", "AA.offline() = 0"],
    "final": ["AA.qc(): 0 issues (flash clips, gaps, offline, stray disabled clips)", "TIMING GATE re-run on the final timeline = TIMING OK (after every editor re-cut)", "AA.gfxCheck() clean; voice levelled (aa_level.py + AA.level)", "SFX: whoosh/hit/metal click only, NO pops, sparse and low",
              "SFX picked by aa_sfx.py under the CLIENT's SFX rules; AA.sfxCheck reviewed",
              "music: only where the kit says (Viewz: through the video, new track per section via aa_music.py, under the voice)",
              "ALL audio still on the timeline (muted, never deleted)",
              "music only where the kit says; no captions unless asked", "stills checked: each graphic's first + last frame + 2 frames after",
              "nothing rendered/exported except the Phase 5 twin-track pre-renders (rule 24.8)", "HANDOVER.md current; newest _V saved via saveAs"],
    "export": ["aa_video_qc.py run on the EDITOR's export (Claude never rendered it), Premiere + AE closed",
               "every HIGH + MED still / waveform opened; false positives dropped with a reason",
               "owner=editor issues (cuts, silences, pauses, audio, grade, export) REPORTED ONLY - timeline not touched for them "
               "(no edits.json / aa_cut / aa_tighten / aa_autofix / trims / gain / crossfades)",
               "owner=graphics issues fixed in AE / graphics tracks only, A-roll untouched, next _V saved, each change listed",
               "_axis/reports/export_qc.md written; report.html path given to the editor"],
}


def sections(path):
    """bullet lines under any heading that says checklist / pre-flight / QC / review / before export."""
    out, take, level = [], False, 0
    for line in open(path, encoding="utf-8", errors="replace"):
        h = re.match(r"^(#+)\s+(.*)", line)
        if h:
            lv = len(h.group(1))
            if re.search(r"check ?list|pre-?flight|\bqc\b|before (export|sending|delivery)|review", h.group(2), re.I) and "Never repeat" not in h.group(2):  # that list is the log below
                take, level = True, lv
                out.append(f"\n**{h.group(2).strip()}** ({os.path.basename(path)})")
            elif take and lv <= level:
                take = False
            continue
        if take and re.match(r"^\s*([-*]|\d+[.)])\s+", line):
            out.append("- [ ] " + re.sub(r"^\s*([-*]|\d+[.)])\s+(\[.\]\s*)?", "", line.rstrip()) + "  — proof: ")
    return out


lines = [f"# QC checklist: {phase} | {os.path.basename(project)} | kit: {os.path.basename(kit) if kit else 'none (house rules)'}", ""]
if kit and os.path.isdir(kit):
    files = glob.glob(os.path.join(kit, ".claude", "skills", "*-channel-style", "SKILL.md"))
    files += glob.glob(os.path.join(kit, ".claude", "skills", "*-channel-style", "references", "*.md"))
    files += [os.path.join(kit, "CLAUDE.md")]
    found = []
    for f in files:
        if os.path.exists(f) and not f.endswith("review-notes-log.md"):
            found += sections(f)
    lines += ["## Client checks"] + (found or ["- (the kit has no checklist section: use its rules list in CLAUDE.md as the checks)"])
    for log in glob.glob(os.path.join(kit, ".claude", "skills", "*-channel-style", "references", "review-notes-log.md")):
        notes = [l.strip() for l in open(log, encoding="utf-8") if l.strip().startswith("- ")]
        if notes:
            lines += ["", "## Past client notes (each one must still hold)"] + ["- [ ] " + n[2:] + "  — proof: " for n in notes]
sop = load(os.path.join(work(project), "banned.json"), {}) or {}
if sop.get("checks") or sop.get("banned"):
    lines += ["", "## Client SOP (from _axis/banned.json)"] + ["- [ ] " + c + "  — proof: " for c in sop.get("checks", [])]
    if sop.get("banned"):
        lines.append("- [ ] aa_sop.py scan: 0 banned words spoken or on screen  — proof: ")
ins = P.get("instructions") or []
if ins and phase != "aroll" or ins and any(re.search(r"cut|pace|pacing|silence|pause|a-roll|aroll|word", i, re.I) for i in ins):
    lines += ["", "## Client instructions for this video (project.json, intake question 4) - override kit + house rules"]
    lines += ["- [ ] " + i + "  — proof: " for i in ins]
if P.get("viewz"):
    VZ = load(os.path.join(work(project), "viewz.json"), {}) or {}
    need = VZ.get("disclaimer_required")
    line = VZ.get("line") or "(run aa_viewz.py scan)"
    viewz = {
        "aroll": ["aa_viewz.py scan run on the final cut (claims: " + ("YES - hook disclaimer REQUIRED" if need else "none / not scanned yet") + "; hook end known)",
                  "script followed, transcript where the client's words differ; no script line dropped unchecked; the hook keeps its setup line",
                  "cut length reported against 15-18 min; framing (eye line) reported for the editor",
                  "aa_viewz.py zooms block pasted into chat as printed (big heading, bold timecodes) - Claude added NO zooms",
                  "no glitch / flash between A-roll cuts (AA.qc: 0 flash clips)"],
        "hook": [("ONE disclaimer as the LAST line of the hook (not at the open, < 5 s, while it is said): \"" + line + "\" - AX.disclaimerCheck ok, Viewz style") if need else "no claims: no hook disclaimer (re-scan if the cut changed)",
                 "opening visual grabs attention; subtitles on the hook (Editing SOP); real picture of the person at the start if the video is about them", "intro roadmap: proper title, points MOSAIC-blurred",
                 "client colors + typography from viewz-client-styles.md on every graphic", "music from the FIRST SECOND, intro track driving (never mellow) under the voice; SFX on every graphic (AA.sfxCheck)",
                 "aa_viewz.py check = OK"],
        "body": ["roadmap at each section: proper title, covered points sharp, the rest MOSAIC-blurred",
                 "NO repeated disclaimer on numbers (said once); CTA disclaimer at the start of the CTA if a platform / service is pushed",
                 "client-provided B-roll / assets used; other B-roll accurate + copyright-free, sources logged",
                 "music through the video, new track at almost every talking point; voice always clear", "every graphic has its SFX (AA.sfxCheck)",
                 "client colors + typography on every graphic", "aa_viewz.py check = OK"],
        "final": ["aa_viewz_sop.py verify = PASS (all 35 Editing SOP boxes closed with proof; EDITOR + NEED YOU lines quoted in the report)", "disclaimer short (one sentence, < 5 s) and _axis/description_disclaimer.txt named in the handover for Avery (if claims)", "AA.viewzCheck({hookEnd, cta}) = VIEWZ TIMELINE OK (one hook disclaimer at the end of the hook, CTA one if needed, SFX on every graphic, qc + gfx clean)",
                  "zoom-cut list repeated in the final report for the editor (aa_viewz.py zooms)", "music changes per section, never over the voice",
                  "no glitches between cuts"],
        "export": ["aa_viewz_sop.py make --export + verify --stage export = PASS (1080p / bitrate / -14 LUFS / peaks / body vs intro measured)", "1080p, 25-30 Mbps (Render at Maximum Depth + Maximum Render Quality) - else tell the editor",
                   "no flash / glitch / black frame at any cut (aa_video_qc)", "hook disclaimer readable at the end of the hook, said once",
                   "every A-roll cut on the zoom list has the editor's zoom (report the ones without)"],
    }
    lines += ["", "## ✅ Viewz rules (references/viewz.md)"] + ["- [ ] " + c + "  — proof: " for c in viewz.get(phase, viewz["final"])]
HARD = {   # ground rule 24 (owner, 2026-12-03) - every line is a gate, never skipped
    "aroll": ["proxies: aa_gates.py proxies run at the intake, block pasted to the editor; Claude made NO proxies",
              "assets: _axis/assets_needed.md ASK THE CLIENT table filled and pasted to the editor as NEED YOU",
              "A-roll review: aa_gates.py aroll --claude recorded, editor told to check + fix the cuts, STOPPED until --editor compare + --approved",
              "kit references/cut-lessons.md read before the cut"],
    "hook": ["aa_gates.py check aroll = PASSED and check assets = PASSED before any mockup / AE work",
             "WHOLE video mocked up; aa_gates.py coverage = ok (10 % on A-roll, 30 % full screen)",
             "only the hook built; AX.styleDump claude.json saved; STOPPED for the editor's hook tweaks"],
    "body": ["aa_gates.py check hookstyle = PASSED; every rule in _axis/hook_style.md applied to every body comp",
             "aa_gates.py coverage --snapshot = ok (10 % / 30 % of the runtime)", "no cut error fixed by Claude - listed for the editor",
             "aa_gates.py weight: 0 HEAVY"],
    "final": ["music measured by aa_music.py, 18 dB under the voice (not a fixed gain)",
              "twin tracks: aa_prerender.py render + AA.prerenderTracks(); AA.prerenderCheck() = TWIN TRACKS OK; aa_prerender.py done",
              "aa_gates.py weight = 0 HEAVY; EDITOR lines told (proxies, one grade layer, old sequences)",
              "no cut / pause / audio-edit fix made by Claude after the A-roll review - all listed for the editor"],
    "export": ["MUSIC TOO LOUD lines from aa_video_qc reported", "cut issues reported to the editor only"],
}
lines += ["", "## HARD RULES (ground rule 24)"] + ["- [ ] " + c + "  — proof: " for c in HARD.get(phase, HARD["final"])]
lines += ["", f"## Action Axis checks ({phase})"] + ["- [ ] " + c + "  — proof: " for c in HOUSE.get(phase, HOUSE["final"])]
dst = os.path.join(work(project, "qc"), f"checklist_{phase}.md")
open(dst, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print(f"{sum(1 for l in lines if l.startswith('- [ ]'))} checks -> {dst} (fill every line: [x] pass / [!] fail + proof)")
