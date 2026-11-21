# Editor kit: Phil's videos with Claude in Premiere and After Effects

This folder turns Claude Code into the setup that edited **Phil Video 2** ("8 Seattle neighborhoods I'd buy in": a 16-minute 4K
neighborhood guide with 67 After Effects graphics, rebuilt once from v1 to the client-approved v2). It holds the working rules (`CLAUDE.md`),
four skills, three slash commands, Phil's real scripts, two templates and an example handover note. Claude reads all of it automatically
when you start it in this folder.

Phil is a Seattle real-estate agent and an Action Axis client. Read `.claude\skills\phil-channel-style\SKILL.md` once yourself: it is
the client's look and rules on two pages.

## 1. One-time setup (Windows)

1. **Adobe Premiere Pro 2026 (26.5 or later) and After Effects 2026.** Video 2 was saved by Premiere 26.5 and After Effects 2026
   (both on macOS). Older versions cannot open those projects. Install through the Creative Cloud app and sign in: on the senior editor's
   PC, After Effects crashed every few minutes because of a licensing component until it was installed and licensed properly.
2. **Fonts** (install for all users, then restart the Adobe apps):
   - **Archivo Narrow** (Bold is the one used; PostScript name `ArchivoNarrow-Bold`) - free from Google Fonts.
   - **IBM Plex Mono** (Regular; `IBMPlexMono-Regular`) - free from Google Fonts or IBM's GitHub.
   - Note: the delivered v2 After Effects file uses **Menlo** (a Mac-only font) for its mono labels. Ask the senior editor which mono font
     is approved before you build; until then use IBM Plex Mono.
3. **Python 3.11** and, in a terminal:
   ```
   pip install numpy pillow scipy faster-whisper torch torchaudio
   ```
   (With an NVIDIA card, install torch from pytorch.org with CUDA; transcription is much faster. The `tools\inspect\` scripts need nothing
   beyond Python itself.) Point the caches at the project drive, not C: (`HF_HOME`, `TORCH_HOME`, `PIP_CACHE_DIR`).
4. **ffmpeg** on the PATH (`winget install Gyan.FFmpeg`).
5. **The Premiere connection** (Node.js LTS first):
   ```
   npm install -g adobe-premiere-pro-mcp
   premiere-pro-mcp --install-cep
   ```
   Restart Premiere, open `Window > Extensions > MCP Bridge (CEP)`, set its bridge folder to `%TEMP%\premiere-mcp-bridge`
   (for example `C:\Users\<you>\AppData\Local\Temp\premiere-mcp-bridge`), press Start. Then register it for Claude Code (PowerShell):
   ```
   claude mcp add premiere-pro --scope user -e "PREMIERE_TEMP_DIR=$env:TEMP\premiere-mcp-bridge" -- premiere-pro-mcp
   ```
   Check with `premiere-pro-mcp --doctor`. (Or ask Claude: "set up the premiere-pro MCP server as in START HERE".)
6. **The After Effects connection (optional).** Claude can run After Effects scripts through an After Effects MCP server (`run-script`),
   through Premiere (BridgeTalk), or you run them yourself with `File > Scripts > Run Script File...`. How the After Effects MCP was
   installed on the senior editor's machine is not written down: **ask the senior editor** if you want it. In After Effects, turn on
   `Edit > Preferences > Scripting & Expressions > Allow Scripts to Write Files and Access Network`.
7. **Phil's media.** The archive (`F:\Archive\PR copy`, `F:\Archive\AE copy`) holds the project files only: no footage, sound effects or
   music. Get the media from the senior editor (Phil's external drive) and follow section 3.
8. **Claude:** the Claude desktop app, Code tab (or the `claude` CLI). Open THIS folder as the session folder.

## 2. How to work in it

- Keep this folder as your workspace: put each video's project folder inside it (`Phil Video 3\` with the footage, `SFX\`, `AE\`, `Exports\`).
  Build scripts go to `_claude_build\<Video>\`.
- Before a session: Premiere open with the project and the MCP Bridge panel started; After Effects open on the video's `.aep`.
- **Start a video:** `/video-kickoff Phil Video 3`. Claude collects the brief, checks fonts and tools, then works in checkpoints:
  drop list -> cut -> graphics plan -> build -> checks -> handover note. Say OK (or what to change) at each checkpoint.
- **Client notes:** `/apply-review-notes` and paste the notes (say which export they are on). Claude cannot sign in for you.
- **Before sending a draft:** `/qc-before-export`. Then ask for the export (settings: ask the senior editor; they are not recorded for Phil).

## 3. The old project was made on a Mac: relinking

Video 2's projects point at `/Volumes/1TB /Action Axis/Phil/Phil Video 2/...` (note the space after `1TB`). To open it on Windows:

1. **Copy** the project files out of `F:\Archive` first. Never open or save the archive copies in place.
2. Put the media in the same folder layout on your drive (`Footage`, `Proxies`, `SFX\rebuild_v2`, `AE`, `B-Roll Video (CC licensed)`,
   `B-Roll Web (free licensed)`, `Real example`), same file names.
3. Open the `.aep` copy in After Effects first, relink (`File > Dependencies > Find Missing Footage`, then `Replace Footage`), Save As.
4. Open the `.prproj` copy in Premiere; in the Link Media dialog press Locate and point at the first file (others follow); locate the `.aep`
   at its new path for the graphics; Save As.
5. Run `python tools\inspect\prproj_inventory.py <your copy.prproj>` to confirm the new paths.

Full steps and the list of every folder: `.claude\skills\ai-premiere-ae-pipeline\references\relink-mac-project.md`.

## 4. Get the same results (what we learned the hard way)

- **Ask for the target length first.** Video 2 was cut from about 30 minutes to 16:15 to get under the client's 18 minutes, after the
  graphics were built: a lot of rework.
- **Approve the cut before graphics.** A cut found later moves every graphic and sound.
- **Smooth and calm, not flashy.** v1 had shadows, typewriters, vignettes, fast pops and whip-outs; the client-approved v2 removed every one.
  Don't bring them back.
- **Show the real thing.** v2 swapped text cards for maps, price ranges, real photos and B-roll. Every price and fact on screen must be one
  Phil says.
- **Rename a comp when its length changes.** Premiere keeps the old length of a same-named comp and plays blank after it.
- **One sound clip per cue.** v1's pre-mixed sound beds could not follow a re-cut.
- **Send notes all at once,** say which export the timecodes are from, and say the scope ("every Opener"). The second time you give the
  same note, make it a rule.
- **Tell Claude when you edited the timeline by hand.** It checks anyway, but it helps.
- **Claude cannot listen.** It checks frames and measures sound; listen to joins and the hook music before the client does.
- **It does not generate images.** Photos, footage and maps come from the client or licensed sources; keep a note of every licence.

## 5. If something goes wrong

- "MCP Bridge is not running" / a script times out: long jobs usually still finish. Check the result first, then press Start in the panel.
- After Effects shows "Crash Repair Options" on start: press Continue.
- After Effects crashes again and again, even when idle: look in Windows Event Viewer > Application for the faulting module. If it is an
  Adobe licensing DLL, sign in to Creative Cloud and reinstall After Effects from the Creative Cloud app; send one script batch at a time.
- Premiere freezes while Claude transcribes: the graphics card is full. Stop the transcription, save, and transcribe with the apps closed.
- Graphics show "Media offline" in Premiere after After Effects was closed: ask Claude to relink them to the `.aep`.
- A graphic goes blank before its end: the comp got longer in After Effects; rebuild it under a new suffix and swap the clip.
- Labels look wrong or a "missing fonts" notice appears: install the fonts above and restart After Effects; run
  `python tools\inspect\aep_scan.py <project.aep>`.

## 6. What is in here

| Path | What |
|---|---|
| `CLAUDE.md` | the rules and the order of work Claude follows |
| `.claude\skills\` | Phil's style (`phil-channel-style`), the team SOP, the Premiere / AE pipeline, sound design |
| `.claude\commands\` | `/video-kickoff`, `/apply-review-notes`, `/qc-before-export` |
| `tools\` | Phil's After Effects scripts (`ae\`), two read-only project checkers (`inspect\`), `README.md` (map) |
| `templates\` | the kickoff brief, the handover note |
| `examples\` | Phil Video 2's handover note, reconstructed from the archived projects |
