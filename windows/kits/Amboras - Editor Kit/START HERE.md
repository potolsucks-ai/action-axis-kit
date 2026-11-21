# START HERE: Amboras editor kit

This kit lets you, a junior editor working with Claude Code, make a new **Amboras** video in Premiere Pro + After Effects that matches the two videos already delivered.
- **Amboras** is an AI e-commerce platform. Its founder, **esa** (shown as "Isa" on screen), makes long YouTube build-alongs: he builds or clones a real store with AI agents while talking to camera.
- Read this page once, set up, then open the folder in Claude Code. `CLAUDE.md` loads automatically.

## 1. What's in the kit
```
START HERE.md            this page
CLAUDE.md                order of work + checkpoints + rules (Claude reads it every session)
BEST VIDEO TYPES.txt     which videos this kit fits, and what to ask first
.claude/skills/          the client's style + pipeline, sound, SOP and house-motion skills
.claude/commands/        /video-kickoff  /apply-review-notes  /qc-before-export
tools/                   reusable scripts from the real projects (see tools/README.md)
templates/               kickoff brief + handover note
examples/                what happened on Amboras 1 and Amboras 2, round by round
```

## 2. Software (versions actually used, Oct–Nov 2026)

| Tool | Version | Notes |
|---|---|---|
| macOS | 15.8 (Apple Silicon) | mlx-whisper and the OCR tools need an Apple Silicon Mac |
| Adobe Premiere Pro | 2026 (26.5, build 26.5.2x5) | |
| Adobe After Effects | 2026 | Preferences → Scripting & Expressions → tick **Allow Scripts to Write Files and Access Network** |
| Claude Code | current | open this kit folder, or copy `CLAUDE.md` and `.claude/` into the new project folder |
| Premiere MCP bridge | the `premiere-pro` MCP server + its "MCP Bridge" CEP panel in Premiere | Claude calls `verify_premiere_connection` first. If it reports the panel is missing, open Window → Extensions → MCP Bridge in Premiere. **Install source and config: ask the senior editor** |
| After Effects | no MCP needed | Claude runs AE scripts with `osascript … DoScriptFile`. macOS will ask once to let your terminal control After Effects; allow it |
| Python | 3.9+ | `python3 -m venv venv && venv/bin/pip install -r tools/requirements.txt` |
| ffmpeg | 8.0 | must be on PATH (`ffmpeg -version`). Homebrew: `brew install ffmpeg` |
| Xcode command-line tools | any | only to build the OCR helpers in `tools/graphics/ocr/` (`swiftc`) |

**Fonts:**
- **Inter**, the only font used, in Medium, SemiBold, Bold and Black. It is free (rsms.me/inter or Google Fonts). Install it before opening any AE project.
- Whether the client has an official brand font: **ask the senior editor**. Amboras 1 used Inter as a visual match.

**Music and SFX:** Epidemic Sound (the senior editor's account) plus their SFX folder. Use only files they confirm are licensed. Never reuse the previous video's music track.

## 3. How a project folder looks
Copy the structure in `.claude/skills/amboras-premiere-ae-pipeline/SKILL.md` §1:
- the camera files, Shure WAV, recordings and the script + editor note go in
- `PR/`, `AE/`, `_review/` and `_Backups/` are created as you go

The senior editor's drive is called `1TB ` with a trailing space, so always quote paths.

## 4. Work in checkpoints
The work has 8 steps (in `CLAUDE.md`):

brief → transcript + take picks → locked cut → graphics plan + test frames → build → QC → handover → revisions.

- After each step, Claude stops and shows you the result. You, or the senior editor, approve, then the next step starts.
- This is how Amboras 2 avoided repeating Amboras 1's 18 internal revisions.
- Start with `/video-kickoff`.

## 5. Lessons learned (the expensive ones)
1. **Screen = speech.** About 1 in 6 client notes was "you're not showing what he's talking about". Find the exact real moment in the recording for every line.
2. **The senior editor edits between your rounds.** Diff the autosave and never undo their work.
3. **Don't rebuild.** Rebuilding AE comps broke Dynamic Link and bloated the project with hundreds of solids. Edit in place, archive instead of delete.
4. **Privacy leaks happen during zooms and scrolls.** Track the pixelation per frame, and check frames *during* the move.
5. **Over-zooming annoyed the client** ("super zoomed in. For what?"). Gentle zooms only.
6. **Unclear notes:** ask. Guessing cost a full round three times.
7. **Exact counts:** if he takes 5 screenshots, show 5. Not 3, not 10.
8. **Premiere scripting:** `overwriteClip` with a still can wipe a whole track, and Crop on an adjustment layer blacks out playback. Read the pipeline skill before scripting.
9. **Check by frame grabs on the Premiere timeline,** not AE previews and not renders.

## 6. Troubleshooting

| Problem | Fix |
|---|---|
| Premiere MCP says the bridge isn't running | Open Premiere and Window → Extensions → MCP Bridge, then retry `verify_premiere_connection` once. If it still fails, tell the senior editor; don't keep retrying |
| `execute_extendscript` returns nothing or undefined | Wrap the code in `(function(){ … return x; })()` and load `chain.jsx` first |
| osascript returns `1` / AE script did nothing | The script died. Read its `_log.txt`, look for `OR`/`AND`/`NOT` variable names or array-to-string joins. A stuck modal: quit AE, move SentryIO-db `*.run`, relaunch |
| AE can't write logs | Turn on "Allow Scripts to Write Files…"; write logs inside the project, not /tmp |
| Premiere shows an old version of an AE comp | Dynamic Link cache: refresh; if still stale, place a fresh instance and archive the old one |
| A frame grab shows the wrong frame | QE `exportFramePNG` uses 30-base timecode labels on a 23.976 sequence. Use the MCP `export_frame` or convert frames |
| Whole frame goes black in playback but grabs look fine | A Crop effect on an adjustment layer. Remove it; build privacy as Mosaic copies |
| Privacy blur doesn't blur | Premiere 26 "Gaussian Blur" is a FilmImpact effect. Use Mosaic |
| mlx-whisper won't install | It needs Apple Silicon + Python 3.9+. Use the venv in §2 |
| A tools script fails on a path | Every script still holds the old project's paths and frame numbers. See `tools/README.md` |
