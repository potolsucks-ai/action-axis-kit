# Premiere Pro 2026 / After Effects 2026 traps met on Pierre's videos

Paths like `C:\Users\nayee\...` and `F:\New folder (2)\...` are from the machine these were learned on.

## Premiere
- `save_project` over an existing file -> modal "The project file has been modified since last save. Do you wish to continue?";
  every later call times out. Use `app.project.saveAs(newBackslashPath)`; read back name/path/exists.
- `execute_extendscript` returns a value only from an IIFE with `return`; bare statements run but return "undefined".
- "MCP Bridge is not running" after long or timeline-heavy calls = heartbeat stall, not a failure. The real answer is in the newest
  `%TEMP%\premiere-mcp-bridge\response-*.json` (`lastresp.ps1`).
- `export_frame` -> "Illegal Parameter type" when the output folder does not exist; "Unknown error exception" with forward-slash
  paths. Use backslash paths and an existing folder.
- `set_sequence_settings` reports "accepted but did not apply: pixelAspectRatio" when it already was 1:1 - not a failure.
- `add_track` audio "below" inserted at the TOP and shifted every audio track; fixed with QE `removeAudioTrack(0)` + `addTracks(...)`.
- Track names are settable (`track.name = ...`).
- Placement: `Sequence.overwriteClip(item, ticks, vIdx, aIdx)`; at 25 fps one frame = 10160640000 ticks. Python banker's rounding
  vs JS `Math.round` put 4 clips 1 frame early: round with `floor(x + 0.5)` everywhere.
- Audio effects: parameters only exposed normalized (Highpass cutoff 0.25 = 1495 Hz), no unit setter -> process dialogue offline.
  Clip volume = `10^((dB-15)/20)`.
- **Track Matte Key (Premiere 26):** `Matte:` is 1-based (2 = V2); the matte track is hidden automatically; a muted matte track
  bypasses the key; the matte is read after opacity; the matte is mapped onto the clip's own 4K frame BEFORE Motion (so a 3840 px
  matte PNG at position (0.5, 314/1080) scale 100 was needed for V1's face circle).
- The editor's circle look used Opacity masks, which scripts cannot edit: for "camera full screen" a full-frame copy of the clip was
  laid on a higher track (Lumetri values copied) instead of touching theirs.
- Captions: `Sequence.createCaptionTrack(srtItem, 0, CAPTION_FORMAT_SUBTITLE)` works; caption style and "Graphic" clip text are not
  scriptable (Source Text returns garbage).
- Dynamic Link bin items keep the OLD duration after a comp gets longer: set each clip's end explicitly (`place_all.jsx`) or
  re-import under a new name.
- Test In/Out points left on a sequence (`setInPoint/setOutPoint`) silently shorten later exports: clear them.
- Exports: `exportAsMediaDirect` blocks the script thread; the "Encoding <sequence>" window and 0-byte temp files are normal.

## After Effects (through BridgeTalk)
- Several BridgeTalk jobs at once, or the AE MCP panel open -> crash "( 0 :: 42 )". One batch per message.
- AE 26.0 crashed every few minutes in RuntimeInstaller.DLL ("CloudProjectsLoginHelper ... entitlementExpired: true"): a licence
  problem, fixed by signing in again / installing 26.5.
- Another installed script replaced the global `JSON` with a broken copy (`JSON.stringify({a:1})` -> undefined): pipeline scripts
  use their own serializer (`ae\lib.jsx`) and never touch the global.
- Shape paths offset by the comp centre when the layer sits at (960,540): set the shape layer Position to [0,0] (`abs()`).
- Gaussian Blur glows rendered hard-edged through Dynamic Link: use a solid + feathered mask (`softGlow()`).
- Re-fetch shape properties after adding siblings (references go invalid). `allCaps` is read-only: uppercase the string.
- Key a parent null only AFTER parenting the children, and set rotation/scale on the parent after parenting (AE compensates the
  children otherwise: tiles came out at 143 %).
- Precomps used as tokens were 30 s long and vanished after 30 s: make shared precomps long (600 s) with their layers stretched.
- `"text " + new Date()` -> "Object of type Date found where a Number ... is needed": use `.toString()`.
- .jsx files without BOM are read as Latin-1: escape non-ASCII characters as `\uXXXX`.
- Importing another .aep read-only into the open project works for style studies (`v1_inspect.jsx`); do not save it into the project.
- Open a project by script only if the current one is an empty Untitled project (`open_project.jsx`): never discard real work.

## Windows / environment
- The AE MCP bridge folder: Documents redirected to OneDrive made the panel and the server look in different folders; a junction
  was tried and undone. Not needed for this pipeline.
- Emoji in Botanica file names broke imports: copy used files with ASCII names.
- Python for the pipeline: the WhisperX venv, run with `-I` (`F:\Adobe PR X Claude\whisperx\.venv\Scripts\python.exe -I`).
- Big files, caches and models go to F:, never C: (studio rule).
