# Editor kit: Mark Edler, CPA - long-form videos with Claude in Premiere and After Effects

This folder turns Claude Code into the setup that cut and animated three of Mark Edler's YouTube videos in October 2026: "If you don't
know cash flow" (14 min, 44 After Effects graphics, 21 versions), "9 legal ways to pay less tax" (13 min, about 50 graphics, 9 versions)
and "the 8 Levels of Business in 12 Minutes" (11 min, 54 graphics, 7 versions). It holds the working rules (`CLAUDE.md`), five skills, three slash commands, the real scripts,
two templates and three example handover notes. Claude reads all of it automatically when you start it in this folder.

## 1. One-time setup (Windows)

1. **Adobe Premiere Pro 2026 and After Effects 2026** (version 26; the scripts call After Effects as `aftereffects-26.0`). Sign in to
   Creative Cloud properly: in October 2026 After Effects crashed every few minutes because of a licensing fault (see section 4).
2. **Fonts:** **IBM Plex Mono, every weight** (the client's only font). Get the official release from github.com/IBM/plex
   (`@ibm/plex-mono@2.5.0` was used) or Google Fonts, install all files "for all users", restart After Effects. Nothing else is needed for
   new work. Only to open the old Cashflow AE project: Inter (its first hook comp still uses it).
3. **Python 3.11** and, in a terminal:
   ```
   pip install numpy pillow faster-whisper
   pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu121
   ```
   (CUDA build for an NVIDIA card; without one, install plain `torch torchaudio` and transcribe on CPU, slower.) `whisperx` is only needed
   for the older Cashflow / 9 Ways transcription scripts. Keep the model and pip caches off C: - set `HF_HOME`, `TORCH_HOME` and
   `PIP_CACHE_DIR` to a folder on the project drive (the senior editor uses `F:\Adobe PR X Claude\_cache`).
4. **ffmpeg** on the PATH (`winget install Gyan.FFmpeg`).
5. **The Premiere connection** (Node.js LTS first):
   ```
   npm install -g adobe-premiere-pro-mcp
   premiere-pro-mcp --install-cep
   ```
   Restart Premiere, open `Window > Extensions > MCP Bridge (CEP)`, set its temp directory to `%TEMP%\premiere-mcp-bridge`
   (e.g. `C:\Users\<you>\AppData\Local\Temp\premiere-mcp-bridge`), Save Configuration, Start Bridge, Test Connection. Then register it for
   Claude Code (PowerShell):
   ```
   claude mcp add premiere-pro --scope user -e "PREMIERE_TEMP_DIR=$env:TEMP\premiere-mcp-bridge" -- premiere-pro-mcp
   ```
   Check with `premiere-pro-mcp --doctor`. (The senior editor runs a local build, version 1.2.8, registered in `F:\Adobe PR X Claude\.mcp.json`.)
6. **After Effects MCP (optional):** the builds talk to After Effects through Premiere (BridgeTalk), so this is not required. If you want it:
   `git clone https://github.com/Dakkshin/after-effects-mcp`, `npm install`, `npm run build`, `npm run install-bridge`, register
   `node <path>\build\index.js` as `AfterEffectsMCP`, and open `Window > mcp-bridge-auto.jsx` in After Effects. Keep that panel closed while
   After Effects is unstable.
7. **Sound effects:** the prepared files `page_a/b/c.wav`, `cap_a/b.wav`, `marker_1..4.wav` from the last Mark project's `sfx\` folder (or the
   Botanica V4 and WoneX packs they were cut from). Ask the senior editor for them; they are not in this kit.
8. **Claude:** the Claude desktop app, Code tab (or the `claude` CLI). Open THIS folder as the session folder.

## 2. How to work in it

- Each video gets its own project folder on the project drive (camera file in `Footage\`). Create the Premiere project with a sequence
  `Main`, 1920 x 1080, **25 fps** (the camera is 60 fps) and an empty After Effects project.
- Before a session: Premiere open on the project with the MCP Bridge panel started; After Effects open on the video's AE project.
- **Start a video:** `/video-kickoff <project folder>`. Claude collects the brief, sets up the scripts, then works in checkpoints:
  drop list > tight cut > hook > body > SFX > checks > handover note. Say OK (or what to change) at each checkpoint.
- **Client notes:** `/apply-review-notes` and paste the notes with their timecodes, and say which version they were made on.
- **Before sending a version:** `/qc-before-export`. Exports are the senior editor's call: ask Claude to export only if told to.
- Save often; Claude saves every pass as a new `_V` number and never overwrites.

## 3. Get the same results (what we learned the hard way)

- **Approve the cut before graphics.** A cut found later moves every graphic and sound.
- **Say "fewer" early.** The latest note on this client: animate only the important lines and the moments his eyes go down; no entrance
  animations; everything exactly on the word he says. Tell Claude at kickoff if that still holds.
- **Give notes all at once** with the timecode and the version they are from; describe the result you want; say the scope ("everywhere").
- **The second time you give the same note, make it a rule** - add it to `mark-channel-style` (or tell Claude to).
- **Tell Claude when you edited the timeline by hand.** It checks anyway, and it keeps your edits.
- **Claude cannot listen.** It checks frames and measures sound. Listen to the hook joins, the SFX and the music before the client does.
- **It does not invent facts.** Tax rules, numbers and examples on screen are only what Mark says.

## 4. If something goes wrong

- "MCP Bridge is not running" during a long step: the panel's heartbeat timed out; the step usually finished. Let Claude check before it
  re-runs anything. If the panel really stopped: press Start in the panel.
- After Effects crashes at random, even when idle: check Windows Event Viewer > Application for AfterFX.exe with `RuntimeInstaller.DLL`. That is
  Adobe licensing, not the scripts: sign in to Creative Cloud again / reinstall After Effects from the Creative Cloud app.
- "Crash Repair Options" when After Effects starts: press Continue.
- A graphic goes blank before its end in Premiere: its comp got longer in After Effects (Dynamic Link keeps the old length). Ask Claude to
  rebuild it under a new name and re-place it.
- A rebuilt graphic ate the next clips: a shortened comp was re-placed; ask Claude to re-place the neighbours.
- Fonts look wrong (not monospaced): a Plex Mono weight is missing. Install all weights and rebuild.
- Premiere hangs while Claude transcribes: the GPU is full. Close the transcription (or the Adobe apps) and rerun it on CPU or with the apps closed.

## 5. What is in here

| Path | What |
|---|---|
| `CLAUDE.md` | the rules and the order of work Claude follows |
| `.claude\skills\` | Mark's style and review rules, the Premiere/AE pipeline, sound design, the team SOP, motion craft |
| `.claude\commands\` | `/video-kickoff`, `/apply-review-notes`, `/qc-before-export` |
| `tools\` | `new_video.py` (sets up the scripts for a video), the engines of 8 Levels (newest), 9 Ways and Cashflow, `README.md` (map) |
| `templates\` | the kickoff brief, the handover note |
| `examples\` | handover notes for Cashflow, 9 Ways and 8 Levels: what the output looks like |
| `.claude\skills\mark-channel-style\assets\` | the client's brand brief, reference frames of built scenes |
