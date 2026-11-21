# Editor kit: Pierre's long-form videos with Claude in Premiere and After Effects

This folder turns Claude Code into the setup that edited Pierre Francois's first two videos: Video 1 "How to Add $100k/Month With
YouTube (Full Training)" (~30 min, 146 After Effects graphics, two client note lists) and Video 2 "The $500K/Month Content Team
System" (20:28, about 40 graphics, 528 sound effects, subtitles). It holds the working rules (`CLAUDE.md`), seven skills, three slash
commands, the real scripts of both videos, two templates and an example handover note. Claude reads all of it when you start it here.

## 1. One-time setup (Windows)

1. **Adobe Premiere Pro 2026 and After Effects 2026.** Both videos were made in Premiere 26.0 and After Effects 26.0 / 26.5.
   AE 26.0 crashed every few minutes in Adobe's licensing component; 26.5 (installed through the Creative Cloud app, signed in) did
   not. Sign in to Creative Cloud before a session.
2. **Fonts:** **Inter** (Regular, Medium, SemiBold, Bold) is the only font the client's look needs. Optional: IBM Plex Mono (mono
   labels; Consolas was used instead), Instrument Serif and Geist / Geist Mono (V2 hook mockups; Georgia / Inter / Consolas were used
   instead). Ask the senior editor before installing the optional ones: changing fonts changes approved scenes.
3. **Python 3.11** in its own venv on F: (the studio used `F:\Adobe PR X Claude\whisperx\.venv`):
   ```
   pip install numpy pillow scipy faster-whisper whisperx torch torchaudio
   ```
   With an NVIDIA card install torch with CUDA from pytorch.org. Put model caches on F: (set `HF_HOME`, `TORCH_HOME`, `PIP_CACHE_DIR`).
4. **ffmpeg / ffprobe** on the PATH (`winget install Gyan.FFmpeg`) and **Node.js LTS** (used to dry-run AE scripts and for the MCP).
5. **The Premiere connection** (the premiere-pro MCP with its CEP panel, version 1.2.8 on these videos):
   ```
   npm install -g adobe-premiere-pro-mcp
   premiere-pro-mcp --install-cep
   ```
   Restart Premiere, open `Window > Extensions > MCP Bridge (CEP)`, bridge folder `%TEMP%\premiere-mcp-bridge`, press Start.
   Register it for Claude Code (PowerShell):
   ```
   claude mcp add premiere-pro --scope user -e "PREMIERE_TEMP_DIR=$env:TEMP\premiere-mcp-bridge" -- premiere-pro-mcp
   ```
   Check with `premiere-pro-mcp --doctor`. (Same setup as the team's other kits; ask the team lead if the package name differs.)
6. **After Effects needs no MCP.** Claude drives AE through Premiere (BridgeTalk). If an "After Effects MCP" / "MCP Bridge Auto"
   panel is installed, **keep it closed**: AE crashed whenever it was open. In AE preferences turn on
   *Scripting & Expressions > Allow Scripts to Write Files and Access Network*.
7. **Botanica V4** sound pack somewhere on your project drive (ask the team lead); you give its path in the brief.
8. **Claude:** the Claude desktop app, Code tab (or the `claude` CLI). Open THIS folder as the session folder.

## 2. How to work in it

- Put each new video's project folder next to the earlier ones (e.g. `allegory1\V 3\`) and tell Claude where it is.
- Before a session: Premiere open with the project and the MCP Bridge panel started; After Effects open on the video's `.aep`.
- **Start a video:** `/video-kickoff allegory1\V 3`. Claude collects the brief, backs up, tests both apps, then works in checkpoints:
  paper edit -> cut -> mockups -> first scenes -> the rest -> sound + subtitles -> checks -> handover note. Say OK or what to change.
- **Notes:** `/apply-review-notes` and paste the notes, saying which export they were made on. Claude cannot sign in to Frame.io.
- **Before sending a draft:** `/qc-before-export`. Exports only when you ask (a full review render takes about 2 hours).
- Resume after a break: say "continue"; Claude reads the video's `_STATE.md` and `_edit_log.md` first.

## 3. Get the same results (what we learned the hard way)

- **Approve the cut before graphics.** On Video 2 the editor re-cut the A-roll after the scenes were built; everything had to be
  re-timed. Graphics are timed to words, so this is fast now - but tell Claude whenever you change the cut.
- **Say who owns the hook.** On both videos the senior editor did the hook; Claude built after it.
- **Ask for mockups first.** Static frames are cheap to change; built scenes are not. Video 2's hook went in after 7 approved frames.
- **Give notes all at once, with the export name,** describe the result you want ("keep him in the middle in all the cards") and its
  scope. Client timecodes have been 10-40 s off: Claude maps them to his words and tells you where it moved them.
- **The second time you give a note, make it a rule** (add it to `pierre-channel-style`).
- **Tell Claude what you changed by hand.** It inventories anyway and never deletes your items, but it helps.
- **Claude cannot listen.** It measures loudness and SFX levels; you listen before the client does.
- **It does not download.** Photos of people he names, clips he wants previewed: you supply them.
- **One After Effects batch at a time.** Several at once crashed AE every time.

## 4. If something goes wrong

- "MCP Bridge is not running" during a long step: usually Premiere was busy redrawing; the job finished. Claude reads the real result
  from the bridge folder. If it persists, press Start in the MCP Bridge panel or restart Premiere (reopen the newest `_V`, "Don't Save").
- Every call times out: look for a dialog in Premiere (e.g. "The project file has been modified since last save") and answer it yourself.
- After Effects crashes "( 0 :: 42 )" or at idle: close the AE MCP panel, sign in to Creative Cloud again, reopen the .aep; check
  Windows Event Viewer > Application for a licensing DLL fault. Then ask Claude to resend ONE batch.
- Premiere freezes while a transcription runs: the GPU is full - stop the Python job.
- A graphic shows an old length / goes blank at the end: the comp got longer in AE; ask Claude to set the clip end or re-import it.
- Fonts look wrong in AE: Inter is missing or a stand-in was used; check section 1.

## 5. What is in here

| Path | What |
|---|---|
| `CLAUDE.md` | the order of work and the rules Claude follows |
| `.claude\skills\` | Pierre's style + client rules, the Premiere/AE pipeline, the agency SOP, sound design, three AE motion techniques |
| `.claude\commands\` | `/video-kickoff`, `/apply-review-notes`, `/qc-before-export` |
| `tools\` | the real scripts of Video 1 and Video 2 (code only), example data files, `README.md` (map by stage) |
| `templates\` | the kickoff brief, the handover note |
| `examples\` | the handover note of Videos 1 and 2: what the output looks like |
