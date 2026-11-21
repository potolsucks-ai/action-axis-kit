# Premiere Pro 2026 / After Effects 2026 scripting: traps and fixes

Met on the Template video (Ryan) and on the senior editor's earlier projects with the same pipeline.

## Bridge and apps

- "MCP Bridge is not running" during long calls (> about 40 s) is a heartbeat timeout; the script keeps running. Check its output, do not re-send.
- After a crash or power loss the bridge heartbeat file is zeroed and the panel needs "Start Bridge" by hand.
- A `.prproj` save that is interrupted (crash / power loss) can leave a file of zeros: Template_V5 was lost that way and rebuilt from
  Premiere's Auto-Save (`Adobe Premiere Pro Auto-Save\`, gzip XML). Always Save As a new version name; keep the previous one.
- `app.project.save()` can pop a "no write access" alert and hang the bridge; use `app.project.saveAs(<backslash path>)`.
- Several projects can be open: take sequences by name (`Main`) from `app.project.sequences`; check which project is open before changing anything.
- Never run CUDA jobs (WhisperX, alignment) with Premiere and AE open on an 8 GB card: Premiere went "Not Responding" for 10 minutes. Save,
  close the apps or check `nvidia-smi` headroom (stay under about 6.5 GB), and kill the job if the bridge stops answering.
- AE scripts run by BridgeTalk from Premiere need the AE GUI window (a windowless `AfterFX.exe -m` is only the Dynamic Link server).
  AE started by script may show "Crash Repair Options": press Continue.
- AE keeps global variables between script runs: reset them at the top of a wrapper (`UI = undefined; P2 = null; ...`).
- A BridgeTalk body with two `$.evalFile` calls stops silently at the first one that throws: give each its own try / catch and DONE line.

## ExtendScript

- An inline `// comment` placed mid-line silently drops the rest of that line (it happened four times): `py\lint_jsx.py` catches it.
- Git-Bash heredocs mangle backslashes (they wrote real carriage returns into JS strings): write scripts with a file editor / Python, and use
  forward slashes in JSX paths. Exports and `exportFramePNG` want Windows backslash paths ending in the extension.
- AE reads `.jsx` without a BOM as Latin-1: escape non-ASCII characters as `\uXXXX`.
- No `Array.indexOf` in ExtendScript; `catch (e)` followed by a later `var e` in the same function breaks.
- AE: adding a stroke / fill to a shape group invalidates earlier references into it ("Object is invalid"): re-fetch. Parent children
  before keying the parent's scale or position. Children of a 100 px null are positioned in its space.
- AE `saveFrameToPng` finishes after the script says DONE: wait a few seconds before reading the last PNG.
- AE lists a missing font as a substitute (`isSubstitute`): check fonts with `app.fonts.getFontsByPostScriptName()` and ignore substitutes.

## Premiere timeline

- Footage at a non-integer rate (29.9985 fps) in a 25 fps sequence: set in-points land 40 ms early unless aimed at the middle of the
  first source frame (`AR.snap()`).
- `trackItem.remove()` does not ripple and `trackItem.move()` moves only that one item (the linked partner stays): remove and move each
  track yourself - that is what `cut_range.jsx` does across ALL tracks.
- Dynamic Link keeps a comp's old length if it gets longer in AE: rebuild in place at the same length, or re-import and re-place that comp.
- `overwriteClip` of an audio item can floor the in-point by one frame: set `TrackItem.inPoint` afterwards (music continuation on Template).
- Premiere audio keyframes are in media time (`clip.inPoint.seconds + offset`). Clip Volume Level = 10^((dB - 15) / 20).
- Premiere blends Dynamic Link overlays in linear light: shades and soft shadows look weaker than in AE - judge them on Premiere frames.
- QE `exportFramePNG` can take about 20 s per frame with many Dynamic Link comps; batches outlive the bridge timeout, poll for the PNGs.
- Mercury GPU (CUDA) renderer can be set by script (`qe.project.setRenderer`); AE's renderer too (`ae\gpu_info.jsx`).

## Checks that caught real problems

- Read back every placement (clip count, start, end, in-point, gain) instead of trusting the call's answer.
- Compare the first frame of each graphic with the A-roll cut it should start on.
- After a ripple cut: lip sync of the enhanced voice at the start, middle and end; whooshes split by the cut; graphics that ended up
  straddling the cut.
