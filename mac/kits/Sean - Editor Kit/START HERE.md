# Editor kit: Sean's long-form videos with Claude in Premiere and After Effects

This folder turns Claude Code into the setup that cut and animated Sean's "7 Years of Brutal Trading" (56:51 raw -> 30:51, 344 cuts,
111 After Effects graphics, 94 sound effects, three rounds of notes). It holds the working rules (`CLAUDE.md`), four skills, three slash commands, the real scripts,
two templates and an example handover note. Claude reads all of it when you start it in this folder.

**Before your first Sean video, read** `.claude\skills\sean-channel-style\SKILL.md` and its `references\review-notes-log.md`. The house rules there
(animate only important lines and eyes-down moments, each element on its word) replace the denser 7 Years style.

## 1. One-time setup (Windows)

1. **Adobe Premiere Pro 2026 and After Effects 2026.** 7 Years was built in Premiere 26.0 with After Effects 2026
   (26.0); Premiere 26.5.2 is also installed on the build PC. Older versions are untested. If you have a different After Effects version, the BridgeTalk target in
   `ppro\aerun.jsx` (`aftereffects-26.0`) must match it.
2. **Fonts:**
   - **Montserrat** (Google Fonts, free) - headlines and big numbers. It was NOT installed on the build PC, so 7 Years shipped with Inter
     ExtraBold standing in. Install it before you build.
   - **Inter** (Google Fonts, free) - everything else, captions included.
   Install for all users if you can, then restart After Effects.
3. **Python 3.11** and, in a terminal:
   ```
   pip install numpy pillow faster-whisper torch torchaudio
   ```
   With an NVIDIA card install torch / torchaudio from pytorch.org with CUDA (the build PC had torch 2.6.0+cu124, faster-whisper 1.2.1).
   Keep model and pip caches off C: (set `HF_HOME`, `TORCH_HOME` and `PIP_CACHE_DIR` to a folder on your project drive) - transcription
   models are large.
4. **ffmpeg** (with ffprobe) on the PATH: `winget install Gyan.FFmpeg`.
5. **The Premiere connection** (Node.js LTS first). The build PC used the "MCP Bridge (CEP)" panel (bundle `com.mcp.premiere.cepbridge`),
   set up as in the team's reference kit:
   ```
   npm install -g adobe-premiere-pro-mcp
   premiere-pro-mcp --install-cep
   ```
   Restart Premiere, open `Window > Extensions > MCP Bridge (CEP)`, set its bridge folder to `%TEMP%\premiere-mcp-bridge`, press Start.
   Register it for Claude Code (PowerShell):
   ```
   claude mcp add premiere-pro --scope user -e "PREMIERE_TEMP_DIR=$env:TEMP\premiere-mcp-bridge" -- premiere-pro-mcp
   ```
   Check with `premiere-pro-mcp --doctor`. If the package name has changed, ask the senior editor.
6. **After Effects** needs no extra connection: Claude sends After Effects scripts from Premiere by BridgeTalk. An After Effects MCP panel
   exists on the build PC but was not used for builds (it was kept closed while After Effects was crashing); you do not need it.
7. **Sound effects:** the soft whooshes, soft hit and soft pop came from other projects' `sfx\` folders (see `tools\README.md`). Ask the
   senior editor for the team's SFX folder and its path.
8. **Claude:** the Claude desktop app, Code tab (or the `claude` CLI). Open THIS folder as the session folder.

## 2. How to work in it

- Keep each video in its own project folder on the project drive (`<Video>\` with `Footage\`, `PR\` or the `.prproj`, `AE\`, `Script\`,
  `SFX\`). Claude creates `<Video>\_pipeline\` (py, ae, ppro, data, review) from `tools\`.
- Before a session: Premiere open with the project and the MCP Bridge panel started; After Effects open on the video's `.aep`.
- **Start a video:** `/video-kickoff <Video folder>`. Claude collects the brief, sets up the pipeline, then works in checkpoints: take picks
  -> cut + QA -> graphics plan -> build -> checks -> handover note. Say OK (or what to change) at each checkpoint.
- **Notes:** `/apply-review-notes` and paste the notes, saying which version or export they are on.
- **Before sending a draft:** `/qc-before-export`. Then ask for the export.

## 3. Get the same results (what we learned the hard way)

- **Graphics start on the A-roll cut**, never two seconds into a shot. This was the most repeated note ("you did it again").
- **Animate the important lines, not every beat.** 7 Years was first sent back for too few graphics ("he is just talking"); the user's
  later house rule for every client is "only important lines and eyes-down moments", each element on the word that names it.
- **Approve the cut before graphics.** Every later cut moves every graphic and sound; Claude re-syncs, but it costs time.
- **Tell Claude when you edited the timeline by hand.** It exports the timeline and keeps your edits anyway, but it helps.
- **Ask for "disable" rather than "delete"** when you want fewer graphics; you can switch them back on with Shift+E.
- **Send notes all at once**, with the version they are on, and describe the result you want.
- **The second time you give the same note, make it a rule** - Claude adds it to `review-notes-log.md`.
- **Claude cannot listen.** It measures levels and checks frames; listen to the tight joins, the SFX and the dialogue before the client does.
- **Use his spoken numbers, never invent one,** and keep the "100x" prospect-theory claim off the screen.

## 4. If something goes wrong

- **"MCP Bridge is not running" / a call times out:** long scripts keep running. Wait until Premiere is idle, then ask Claude to check
  (clip count) before anything is re-run. If the panel really stopped, press Start in it.
- **A graphic stops early or shows the old length:** the comp got longer in After Effects and Premiere cached the old length. Ask Claude to
  rename and re-import it.
- **After Effects crashes every few minutes, even when idle:** on the build PC this was Adobe's licensing component (`RuntimeInstaller.DLL`),
  not the scripts. Sign in to Creative Cloud and reinstall After Effects through the Creative Cloud app; meanwhile run one build batch at a time.
- **Premiere freezes while Claude transcribes:** the GPU is full. Stop the Python job; transcribe with Premiere and After Effects closed or on CPU.
- **Wrong font in the comps:** the font is not installed (After Effects substitutes silently). Install it, restart After Effects, ask Claude
  to rebuild.
- **Clips land one frame early / one-frame gaps:** source and sequence frame rates differ (30 or 60 fps source in a 25 fps sequence); the
  scripts already handle it - tell Claude where you see it.

## 5. What is in here

| Path | What |
|---|---|
| `CLAUDE.md` | the rules and the order of work Claude follows |
| `.claude\skills\` | Sean's style and review rules, the Premiere / After Effects pipeline, sound design, the team's long-form SOP |
| `.claude\commands\` | `/video-kickoff`, `/apply-review-notes`, `/qc-before-export` |
| `tools\` | the real scripts of 7 Years, `README.md` (map by stage + every hard-coded path) |
| `templates\` | the kickoff brief, the handover note |
| `examples\` | a handover note written from the 7 Years edit |
