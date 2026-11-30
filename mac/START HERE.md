# Action Axis Editor Kit (Mac)

You give Claude a project folder and it takes the video from raw footage to a QC'd timeline in Premiere Pro + After Effects:

| Phase | What Claude does | Apps |
|---|---|---|
| Intake | Asks 3 questions: **4K or 1080p**, **will footage be swapped later** (nested A-roll), **reference video**, plus an optional 4th: **any extra client instructions** for this video (treated as hard rules). Tick **Viewz project** if it is one: Claude loads that client's Viewz style guide (colours, fonts, music, SFX, editing rules), adds the disclaimer as the last line of the hook, builds a roadmap with mosaic blur, follows the Viewz editing rules, and gives YOU a bold list of A-roll cuts to add zooms on (Claude never adds zooms). And **Make proxies** (on by default, untick for a rush): once Premiere opens, Claude makes quarter-resolution proxies of all the footage in the background and attaches them - press **Toggle Proxies** in the Program Monitor for smooth playback (exports still use full quality). Finds your client kit automatically. | – |
| 1 · A-roll cut | Detects 1 or 2 cameras, syncs cam 2 by audio, transcribes (CPU on a Mac), and cuts every silence, fumble, false start and retake (last take wins). Fastest pacing. | **closed** |
| 2 · A-roll QC | Rebuilds the cut's audio, re-transcribes it and loops until there are no double takes, fillers or clipped words. Then builds the timeline in Premiere. | CPU first, then Premiere |
| Mockups | Designs every scene as a still HTML page. **The only stop: you approve or note each scene.** | – |
| 3 · Hook | Builds the most creative, highest-impact animation, as approved. | AE + Premiere |
| 4 · Body | Animates the important lines, most of them in the first 3 minutes. Practical, literal visuals. | AE + Premiere |
| 5 · SFX + QC | Adds SFX (no pops) and runs a timeline QC: flash clips, gaps, offline media, graphics off their cuts. | Premiere |
| 6 · Export QC | **You export the final file** and send Claude the path. Claude checks it (a few minutes per 9 min on a Mac): jump cuts, flash frames, black/frozen/glitch frames, graphics over the face, words cut off, restarts, pauses, dead silence, clicks, level jumps, loudness, music balance, export settings. **Cut, silence, pause and audio problems are reported to you with timecodes and stills, never fixed by Claude.** Claude fixes only its own graphics. | **closed** |

Timeline layout:
- **V1 = cam 1**, every cut.
- **V2 = cam 2 switched in on cuts** (whole sentences, about 30%).
- **V3 = cam 2 full copy, disabled**, so you can pull a different angle from it.
- Graphics from **V4** up, as After Effects comps via Dynamic Link (never rendered). Claude never adds zooms, crops or punch-ins. You do those yourself.

## 1. Install once (Mac)

This is the **macOS build** of the kit. (The Windows build uses `install.ps1`; don't use that one on a Mac.)

You need:
- **Adobe Premiere Pro + After Effects** (2025 or 2026), signed in to Creative Cloud properly.
- **A Mac** (Apple Silicon M1 or newer is best). Macs have no NVIDIA GPU, so transcription and QC run on the CPU. Everything works, it just takes longer than on a Windows PC with an NVIDIA card.
- **Homebrew** ([brew.sh](https://brew.sh)), then in Terminal: `brew install python@3.11 ffmpeg node`
- **The Premiere MCP bridge**:
  ```
  npm install -g adobe-premiere-pro-mcp
  premiere-pro-mcp --install-cep
  claude mcp add premiere-pro --scope user -e PREMIERE_TEMP_DIR=/tmp/premiere-mcp-bridge -- premiere-pro-mcp
  ```
  Then in Premiere: `Window > Extensions > MCP Bridge (CEP)`, set the temp dir to `/tmp/premiere-mcp-bridge`, Save, Start Bridge. (After the install below, the panel starts by itself.)
- **In After Effects**: `Settings > Scripting & Expressions >` tick **Allow Scripts to Write Files and Access Network**.
- **Claude**: the Claude desktop app (Code tab) or the `claude` CLI.

Then unzip this kit, open **Terminal**, and run (drag the kit folder into Terminal after `cd ` to get its path):
```
cd "/path/to/Action Axis Editor Kit (Mac)"
bash install.sh "$HOME/AI_cache"
```
`$HOME/AI_cache` can be any folder with about 6 GB free (an external drive works too, for example `/Volumes/Work/AI_cache`). The script:
- installs the skill into `~/.claude/skills/new-edit` (+ `ae-smooth-animation`),
- creates the kit's own Python in `<cache>/venv` and installs the packages (Claude uses it through `~/.claude/aa-python`),
- copies the client kits to `Action Axis Kits` next to the cache folder,
- turns on the bridge auto-start, then checks everything. Each `FIX` line tells you what is still missing.

**macOS permission prompts (click Allow / OK once):**
- "Claude (or Terminal) wants to control After Effects": **OK**. That is how Claude runs scripts in AE.
- If Claude says it can't read a stuck dialog, open `System Settings > Privacy & Security > Accessibility` and switch on the Claude app (or Terminal). Only needed for the "stuck dialog" helper.

**This is the only thing you install.** Every client kit is inside it, in `kits/`: Amboras, Joanna, Mark, Phil, Pierre, Richard, Ryan and Sean.
- `/new-edit` picks the right kit for each project by itself.
- When a new version of this kit arrives, run `bash install.sh "<same cache folder>"` again. It replaces the kits with the newest copies.
- Some kits have old `.ps1` files in their `tools/` folders. They are Windows-only leftovers; nothing on the Mac uses them.

## 2. Start a video

1. Put the footage in one project folder, for example `/Users/you/Clients/Mark/Video 12/` (sub-folders such as `Cam A` and `Cam B` are fine).
2. Open Claude, either in your client kit folder or anywhere else, and type:
   ```
   /new-edit /Users/you/Clients/Mark/Video 12
   ```
3. Answer the 3 questions.
4. When Claude says so, **save and close Premiere and After Effects**. Phases 1–2 use all of the Mac's processor, and Premiere stalls while they run. Claude tells you when to open them again.
5. When Claude stops, open the mockup page, mark each scene Approve or Change, and paste the copied notes back. After that it runs to the end.
6. At the end, export the final `Main` and give Claude the file path. Close Premiere and After Effects (or let Claude close them). You get the QC report, and you fix the cut and audio items yourself.

To pick up later in a new chat, type `/new-edit <same folder>` again. Claude reads `_axis/HANDOVER.md` and continues where it stopped.

## 3. What gets made

Everything Claude makes lives in `<project>/_axis/`. Your footage is never changed.

| File | What's in it |
|---|---|
| `project.json` | roles (cam1 / cam2 / voice), sequence settings |
| `sync.json` | camera / mic offsets |
| `transcripts/` | the word-level transcripts |
| `cut_review.txt`, `edits.json` | what was cut and why, and Claude's manual decisions |
| `qa_report.txt` | the A-roll QC result |
| `cut_words.txt` | the final script on the timeline clock |
| `plan.jsx` | the Premiere build plan |
| `qc/export/report.html` | the export QC: every issue with its timecode and a still or waveform, split into "for the editor" and "graphics" |
| `reports/export_qc.md` | the confirmed issues for you to fix, and what Claude changed in its graphics |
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
Leave timecoded review notes inside Premiere instead of copying timestamps into Claude. Install once from `extensions/QC Review/` with `bash install_mac.sh`, fully restart Premiere, then Window > Extensions > QC Review. Claude reads the notes itself (`aa_review_notes.py`). Details: `extensions/QC Review/README - QC Review.md`.

## Slack status (optional, once)
A silent status message per project in your own Slack channel, posted from your account: follow `SLACK STATUS SETUP.md`.
