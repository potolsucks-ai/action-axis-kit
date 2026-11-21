# Editor kit: Joanna Wiebe - long-form videos with Claude in Premiere and After Effects

This folder turns Claude Code into the setup that cut and animated Joanna Wiebe's "How to Make an Offer So Good Clients Feel Stupid Saying
No" in October 2026 (47 min, two cameras + whiteboard, 15 steps, ~85 After Effects graphics, 9 review rounds in three days). It holds the
working rules (`CLAUDE.md`), five skills, three slash commands, the real scripts, her brand book pages, reference frames, two templates and
an example handover note. Claude reads all of it automatically when you start it in this folder.

**Read this first about the client:** she hates AI slop. Every graphic must literally show the sentence she is saying, on her word, in a
small strict style (tan, dark, one blue or red accent; Montserrat ExtraBold; charcoal illustrations with one blue object; real UI).

## 1. One-time setup (Windows)

1. **Adobe Premiere Pro 2026 and After Effects 2026** (version 26; the scripts call After Effects as `aftereffects-26.0`), Media Encoder
   for renders. Sign in to Creative Cloud properly (a licensing fault crashed AE in October 2026 - see section 4).
2. **Fonts:** **Montserrat ExtraBold** (Google Fonts) and **Kazimir Text** Regular + Italic (Adobe Fonts), installed for all users; restart
   After Effects. The brand book also names Proxima Nova Condensed Bold and Avenir Medium (not used so far).
3. **Python 3.11** and, in a terminal:
   ```
   pip install numpy pillow soundfile faster-whisper silero-vad rembg opencv-python pymupdf speechbrain
   pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu121
   ```
   Keep model and pip caches off C: (`HF_HOME`, `TORCH_HOME`, `PIP_CACHE_DIR` on the project drive). The senior editor uses
   `F:\Adobe PR X Claude\_cache`.
4. **ffmpeg** on the PATH (`winget install Gyan.FFmpeg`).
5. **The Premiere connection** (Node.js LTS first):
   ```
   npm install -g adobe-premiere-pro-mcp
   premiere-pro-mcp --install-cep
   ```
   Restart Premiere, open `Window > Extensions > MCP Bridge (CEP)`, start it, then register it for Claude Code (PowerShell):
   ```
   claude mcp add premiere-pro --scope user -e "PREMIERE_TEMP_DIR=$env:TEMP\premiere-mcp-bridge" -- premiere-pro-mcp
   ```
   Check with `premiere-pro-mcp --doctor`.
6. **After Effects** is reached from Premiere by BridgeTalk; no AE MCP is needed. Keep the AE window open on the video's project.
7. **Audio files** (approved SFX + the hook music) and **her brand book PDF** live in the last project (`Joanna\assets\sfx\final2`,
   `Joanna\assets\bgm`, `Joanna\Guideline`). Ask the senior editor; the kit holds the pages as images and the method, not the audio.
8. **Claude:** the Claude desktop app, Code tab (or the `claude` CLI). Open THIS folder as the session folder.

## 2. How to work in it

- Each video gets its own project folder (`Footage\`, `Guideline\`, `ref\`, `pr\`, `ae\`, `assets\`, `_work\`). Premiere sequence `Main`,
  **23.976 fps**.
- Before a session: Premiere open on the project with the MCP Bridge panel started; After Effects open.
- **Start a video:** `/video-kickoff <project folder>`. Claude collects the brief, copies the scripts (`tools\new_video.py`), then works in
  checkpoints: cut > hook > body > check > (sound on request) > handover note. Say OK or what to change at each one.
- **Notes:** `/apply-review-notes` + paste them with timecodes and the render / version they are on. Claude applies each note to the whole
  video, not only at the timestamp.
- **Before sending:** `/qc-before-export`. Renders only when you ask (Media Encoder, Dynamic Link live, no pre-render).

## 3. Get the same results (what we learned the hard way)

- **Match her reference video, not generic "YouTube style".** Most early notes were "look how the reference does it": smooth S-curve motion,
  plain text that just appears per word, constant slow push-in on the A-roll, the hook opening on A-roll + caption.
- **"It doesn't match her words" is the most common note.** Claude uses forced-aligned word times and literal visuals; when you see a scene
  that could illustrate any sentence, say so - it gets rebuilt.
- **Edit the timeline by hand whenever you like** - Claude snapshots and diffs before placing anything and keeps your edits (it did this
  five times on Offer). Just say "I made changes".
- **Name the exact moment:** "17:32 we need animation here of turbo mode" got a speed dial that is "dialed up" on her words.
- **Sound follows her brand book page 13**, not web advice: swooshes, risers, UI; never beeps, clangs, cash register. Keep it quiet - the
  reference-matched levels were "too loud".
- **Claude cannot listen.** It measures and checks frames. Listen to the cut joins, SFX and music yourself.
- **Say "stop" any time** - it stops and tells you the backup.

## 4. If something goes wrong

- Premiere freezes on import of graphics: it was importing from a big .aep. Graphics must Dynamic Link from the small per-group projects
  (`ae\V3\...`); close AE's save dialog first.
- "MCP Bridge is not running" during a long step: a timeout; the step usually finished. Claude checks before re-running.
- A graphic shows "Media offline" after a rebuild: delete that item from bin `_AE_GFX3` and re-import it from the small .aep.
- After Effects crashes at random: Windows Event Viewer > AfterFX.exe with `RuntimeInstaller.DLL` = Adobe licensing, not the scripts;
  sign in again / reinstall AE.
- An AE dialog is open: every script waits until you close it.
- Premiere hangs while Claude transcribes: GPU full - close the transcription or the Adobe apps.

## 5. What is in here

| Path | What |
|---|---|
| `CLAUDE.md` | the rules and the order of work Claude follows |
| `.claude\skills\joanna-channel-style\` | her style, scene kit, motion, sound, every review note, brand book pages, reference frames |
| `.claude\skills\` (others) | the Premiere/AE pipeline, sound design, the team SOP, motion craft |
| `.claude\commands\` | `/video-kickoff`, `/apply-review-notes`, `/qc-before-export` |
| `tools\` | `new_video.py`, `README.md` (map), `offer\` = the real scripts by stage |
| `templates\` | the kickoff brief, the handover note |
| `examples\` | the Offer video's handover note |
| `BEST VIDEO TYPES.txt` | what this kit works best on |
