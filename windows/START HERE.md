# Action Axis Editor Kit

You give Claude a project folder and it takes the video from raw footage to a QC'd timeline in Premiere Pro + After Effects:

| Phase | What Claude does | Apps |
|---|---|---|
| Intake | Asks 3 questions: **4K or 1080p**, **will footage be swapped later** (nested A-roll), **reference video**, plus an optional 4th: **any extra client instructions** for this video (treated as hard rules). Finds your client kit automatically. | – |
| 1 · A-roll cut | Detects 1 or 2 cameras, syncs cam 2 by audio, transcribes on the GPU, and cuts every silence, fumble, false start and retake (last take wins). Fastest pacing. | **closed** |
| 2 · A-roll QC | Rebuilds the cut's audio, re-transcribes it and loops until there are no double takes, fillers or clipped words. Then builds the timeline in Premiere. | GPU first, then Premiere |
| Mockups | Designs every scene as a still HTML page. **The only stop: you approve or note each scene.** | – |
| 3 · Hook | Builds the most creative, highest-impact animation, as approved. | AE + Premiere |
| 4 · Body | Animates the important lines, most of them in the first 3 minutes. Practical, literal visuals. | AE + Premiere |
| 5 · SFX + QC | Adds SFX (no pops) and runs a timeline QC: flash clips, gaps, offline media, graphics off their cuts. | Premiere |
| 6 · Export QC | **You export the final file** and send Claude the path. Claude checks it on the GPU (about 45 s per 9 min): jump cuts, flash frames, black/frozen/glitch frames, graphics over the face, words cut off, restarts, pauses, dead silence, clicks, level jumps, loudness, music balance, export settings. **Cut, silence, pause and audio problems are reported to you with timecodes and stills, never fixed by Claude.** Claude fixes only its own graphics. | **closed** |

Timeline layout:
- **V1 = cam 1**, every cut.
- **V2 = cam 2 switched in on cuts** (whole sentences, about 30%).
- **V3 = cam 2 full copy, disabled**, so you can pull a different angle from it.
- Graphics from **V4** up, as After Effects comps via Dynamic Link (never rendered). Claude never adds zooms, crops or punch-ins. You do those yourself.

## 1. Install once

You need:
- **Adobe Premiere Pro + After Effects** (2025 or 2026), signed in to Creative Cloud properly.
- **An NVIDIA GPU** (8 GB is fine). Without one it still works on the CPU, about 10× slower.
- **Python 3.11** ([python.org](https://www.python.org/downloads/), tick "Add to PATH").
- **ffmpeg**: in a terminal, `winget install Gyan.FFmpeg`, then reopen the terminal.
- **The Premiere MCP bridge** (Node.js LTS first):
  ```
  npm install -g adobe-premiere-pro-mcp
  premiere-pro-mcp --install-cep
  claude mcp add premiere-pro --scope user -e "PREMIERE_TEMP_DIR=$env:TEMP\premiere-mcp-bridge" -- premiere-pro-mcp
  ```
  Then in Premiere: `Window > Extensions > MCP Bridge (CEP)`, set the temp dir to `%TEMP%\premiere-mcp-bridge`, Save, Start Bridge.
- **Claude**: the Claude desktop app (Code tab) or the `claude` CLI.

Then, in PowerShell inside this folder:
```
powershell -ExecutionPolicy Bypass -File install.ps1 -CacheDir "D:\AI_cache"
```
Pick a big drive that is **not C:**. The Whisper models are about 3 GB. The script installs the skill and the Python packages, then checks everything. Each `FIX` line it prints tells you what is still missing.

**This is the only thing you install.** Every client kit is inside it, in `kits\`: Amboras, Joanna, Mark, Phil, Pierre, Richard, Ryan and Sean.
- `install.ps1` copies them to `Action Axis Kits` next to your cache folder (or `-KitsDir <folder>`) and registers them.
- `/new-edit` then picks the right kit for each project by itself.
- When a new version of this kit arrives, run `install.ps1` again. It replaces the kits with the newest copies, and old copies you unzipped elsewhere are ignored.
- A new client kit (made with `PROMPT - Make a client editor kit (Action Axis).txt`) goes into `kits\` before the zip is sent out.

## 2. Start a video

1. Put the footage in one project folder, for example `D:\Clients\Mark\Video 12\` (sub-folders such as `Cam A` and `Cam B` are fine).
2. Open Claude, either in your client kit folder or anywhere else, and type:
   ```
   /new-edit D:\Clients\Mark\Video 12
   ```
3. Answer the 3 questions.
4. When Claude says so, **save and close Premiere and After Effects**. Phases 1–2 use the GPU, and Premiere hangs when the GPU fills up. Claude tells you when to open them again.
5. When Claude stops, open the mockup page, mark each scene Approve or Change, and paste the copied notes back. After that it runs to the end.
6. At the end, export the final `Main` and give Claude the file path. Close Premiere and After Effects (or let Claude close them). You get the QC report, and you fix the cut and audio items yourself.

To pick up later in a new chat, type `/new-edit <same folder>` again. Claude reads `_axis\HANDOVER.md` and continues where it stopped.

## 3. What gets made

Everything Claude makes lives in `<project>\_axis\`. Your footage is never changed.

| File | What's in it |
|---|---|
| `project.json` | roles (cam1 / cam2 / voice), sequence settings |
| `sync.json` | camera / mic offsets |
| `transcripts\` | the word-level transcripts |
| `cut_review.txt`, `edits.json` | what was cut and why, and Claude's manual decisions |
| `qa_report.txt` | the A-roll QC result |
| `cut_words.txt` | the final script on the timeline clock |
| `plan.jsx` | the Premiere build plan |
| `qc\export\report.html` | the export QC: every issue with its timecode and a still or waveform, split into "for the editor" and "graphics" |
| `reports\export_qc.md` | the confirmed issues for you to fix, and what Claude changed in its graphics |
| `HANDOVER.md` | status, decisions, open issues |

Premiere projects are saved with **Save As** as new `_V` numbers. Nothing is overwritten.

## Built-in quality gates (every comp, automatic)
- **On the cut:** a graphic can start anywhere, but if it starts or ends a few frames from a cut it is moved exactly onto the cut (no near-miss cuts).
- **No repeats:** the plan AND the built comps are compared; a scene that looks like the 2 before it gets rebuilt differently.
- **Real alignment:** every comp is measured: exact centring, text centred in its box, anchors centred, aligned edges, safe margins, no overlaps (references/design-rules.md).

## 4. Tips that save revisions

- **Give your mockup notes all at once.** Changing a design there takes minutes; changing a built animation takes far longer.
- If a client hates something ("too much animation", "no shadows"), tell Claude. Then add it to that client's kit so every editor gets the rule.
- Exports are yours. Claude never renders; at the end it asks you for the exported file and QCs that.
- If Premiere freezes while Claude is importing, don't click around. Tell Claude, and it will stop and check.

## QC Review panel (optional, once)
Leave timecoded review notes inside Premiere instead of copying timestamps into Claude. Install once from `extensions/QC Review/` with `powershell -ExecutionPolicy Bypass -File install.ps1`, fully restart Premiere, then Window > Extensions > QC Review. Claude reads the notes itself (`aa_review_notes.py`). Details: `extensions/QC Review/README - QC Review.md`.

## Slack status (optional, once)
A silent status message per project in your own Slack channel, posted from your account: follow `SLACK STATUS SETUP.md`.
