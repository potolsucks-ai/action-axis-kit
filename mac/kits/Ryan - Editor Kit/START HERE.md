# Editor kit: Ryan's long-form videos with Claude in Premiere and After Effects

This folder turns Claude Code into the setup that cut and animated Ryan Porter's "Template" video ("I've written 300+ business channel
scripts - here's the perfect template": 8 minutes, 4K, 25 graphics in real platform UI, two Frame.io rounds from Ryan). It holds the
working rules (`CLAUDE.md`), the skills, three slash commands, the scripts, two templates and an example handover note. Claude reads
it automatically when you start it in this folder.

Read `.claude\skills\ryan-channel-style\SKILL.md` once yourself: it is the client in one page.

## 1. One-time setup (Windows)

1. **Adobe Premiere Pro 2026 and After Effects 2026** (the Template video was made in Premiere 26.0 and AE 26.0, installed in
   `C:\Program Files\Adobe\`). The scripts assume AE 2026 (BridgeTalk target `aftereffects-26.0`).
2. **Fonts: Inter.** Ryan's brand font. Install both, per user is enough:
   - the Inter 4 static fonts (PostScript names `Inter-Regular`, `Inter-Medium`, `Inter-SemiBold`, `Inter-Bold`, `Inter-ExtraBold`), from
     the official Inter release (rsms.me/inter) - the hook comps reference `Inter-SemiBold` by this name;
   - the Google Fonts Inter static files ("Inter 18pt", PostScript `Inter18pt-*`), accepted as a fallback by the scripts.
   Then restart After Effects. If AE lists a font as a "substitute", it is NOT installed (the scripts check this).
3. **Python 3.11** and, in a terminal (keep caches off C:, see below):
   ```
   pip install numpy pillow torch torchaudio whisperx faster-whisper
   ```
   With an NVIDIA card install torch with CUDA from pytorch.org (transcription then takes about a minute). Put caches on F::
   set `HF_HOME`, `TORCH_HOME` and `PIP_CACHE_DIR` to folders in `F:\Adobe PR X Claude\_cache` before the first run.
4. **ffmpeg** on the PATH (`winget install Gyan.FFmpeg`).
5. **The Premiere connection** (Node.js LTS first):
   ```
   npm install -g adobe-premiere-pro-mcp
   premiere-pro-mcp --install-cep
   ```
   Restart Premiere, open `Window > Extensions > MCP Bridge (CEP)`, set its bridge folder to `%TEMP%\premiere-mcp-bridge`
   (for example `C:\Users\<you>\AppData\Local\Temp\premiere-mcp-bridge`), press Start. Register it for Claude Code (PowerShell):
   ```
   claude mcp add premiere-pro --scope user -e "PREMIERE_TEMP_DIR=$env:TEMP\premiere-mcp-bridge" -- premiere-pro-mcp
   ```
   Check with `premiere-pro-mcp --doctor`. (Or ask Claude: "set up the premiere-pro MCP server as in START HERE".)
6. **After Effects needs no extra plug-in.** Claude reaches it through Premiere (BridgeTalk) or with `tools\pipeline\ae\ae_run.ps1`.
   An After Effects MCP exists but was not used on Ryan's video.
7. **The sound effects** (soft whooshes, pops, UI clicks, count-up, typing, paper flip): copy the `sfx\` folder of the last Ryan project
   (ask the senior editor). The music is the senior editor's pick.
8. **Claude:** the Claude desktop app, Code tab (or the `claude` CLI). Open THIS folder as the session folder.

## 2. How to work in it

- Each video gets its own project folder on F: (camera file in `Footage\`, assets such as his thumbnails in `assets\`).
  `python tools\new_video.py tools\video.json` puts the scripts into its `_pipeline\` with the right paths.
- Before a session: Premiere open with the project and the MCP Bridge panel started; After Effects open (Claude opens the `.aep` only if AE is empty).
- **Start a video:** `/video-kickoff <project folder>`. Claude collects the brief, then works in checkpoints: drop list -> cut -> graphics
  plan -> build -> checks -> handover note. Say OK (or what to change) at each one.
- **Ryan's notes:** `/apply-review-notes` and paste the Frame.io comments, or give the PDF (Frame.io "print comments" to PDF - Ryan's two
  rounds came that way) and say which export they are on. Claude cannot sign in to Frame.io for you.
- **Before sending a draft:** `/qc-before-export`. Then ask for the export (settings: ask the senior editor; they are not recorded here).

## 3. Get the same results (what we learned the hard way)

- **Brand from day one:** white, black Inter, orange fills, soft shadows, Ryan on the right at 118 %. The first Template build used another
  look (light grey + lemon green, host centred) and everything had to be rebuilt after his first note.
- **Real UI, not boxes.** When he says YouTube, show YouTube - with his own footage inside. "Boxes and shapes" were rejected internally.
- **Slow camera.** The first real-UI camera was "very very rough, too fast": one move at a time, eased, long enough for the distance.
- **Numbers that look real** (views in the thousands, not tens of thousands; 1-2 hour tasks, not all week).
- **One thing in the middle.** Ryan: "too much stuff on screen may feel distracting".
- **Only what he says, only what the platform does.** He questions anything invented ("did I not mention the outro here?",
  "this isn't actually how booking a call works on YouTube").
- **Cuts must ripple every track** - the enhanced voice sits on its own track (A6) and drifts out of sync otherwise.
- **Tell Claude when you edited the timeline by hand.** It dumps and diffs anyway, but it helps.
- **Claude cannot listen.** It measures sound; listen to the joins, the SFX balance and the voice before Ryan does.
- **The senior editor's additions are sacred:** his zooms, black video, music, voice file. Claude must never re-lay a track he touched.

## 4. If something goes wrong

- "MCP Bridge is not running" during a long script: usually only a heartbeat timeout - the script still runs. Let Claude check the result.
  If Premiere crashed or the PC lost power, press Start Bridge in the panel.
- Premiere project will not open / is empty after a crash: the last save may be zeros. Open the newest file in
  `Adobe Premiere Pro Auto-Save\` and Save As a new `_V<n>` name (this happened on Template_V5).
- After Effects shows "Crash Repair Options": press Continue. AE crashing every few minutes even when idle: check the Windows
  Application log for `RuntimeInstaller.DLL` - that is Adobe licensing; sign in to Creative Cloud / reinstall AE, scripts are not the cause.
- Text renders in Times / a wrong font: Inter is not installed (or only as a substitute). Install it, restart AE, rebuild the comps in place.
- A graphic goes blank before its end in Premiere: the comp got longer in AE (Dynamic Link keeps the old length) - re-import that comp.
- Premiere hangs while Claude transcribes: a GPU job is filling the video memory. Stop it, save, and run transcription with the apps closed.

## 5. What is in here

| Path | What |
|---|---|
| `CLAUDE.md` | the rules and the order of work Claude follows |
| `.claude\skills\` | Ryan's style, real-UI motion, the Premiere/AE pipeline, sound design, the team SOP and general motion skills |
| `.claude\commands\` | `/video-kickoff`, `/apply-review-notes`, `/qc-before-export` |
| `tools\` | `new_video.py`, `video.example.json`, `pipeline\` (all scripts of the Template video), `data_examples\`, `README.md` (map) |
| `templates\` | the kickoff brief, the handover note |
| `examples\` | the Template video's handover note: what the output looks like |
