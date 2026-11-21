# Premiere Pro / After Effects scripting: traps and fixes

Collected by the senior editor across many edits (Premiere 2025-2026, After Effects 2025-2026, mostly on Windows). Phil Video 2 itself
was made on a Mac; the Phil-specific traps come first.

## Phil-specific

- **Dynamic Link caches comp length per comp.** A comp made longer in AE still plays at its old length in Premiere (blank after it), even
  after re-import, refresh or relink. Give the rebuilt comp a new name (Phil's suffixes `_u18f`, `_u18g` ...), import it, swap the clip.
  Shorter comps are fine: trim the clip end. Check every graphics clip: clip duration <= comp duration.
- **`mkComp()` in `phil_lib.jsx` empties a same-named comp** before rebuilding. Rebuilding by accident wipes hand changes in AE.
- **Non-integer frame rate (29.97).** Premiere snaps in / out points to the sequence frame grid; clips can land a frame early. Aim for the
  middle of a frame and check in-points after placing. Frame maths: `frame = 1001/30000 s`.
- **Fonts substitute silently.** A missing font renders as a substitute through Dynamic Link too. Check fonts (`fontCheck()`,
  `tools\inspect\aep_scan.py`) before every render; the v2 `.aep` already contains `Menlo-Regular`.
- **Mac paths** (`/Volumes/1TB /...`, note the space) in projects and in `ae_run.jsx`. See `relink-mac-project.md`.

## Premiere

- **Several projects open:** `app.project` (and `qe.project`) is only the one with focus, and `activeSequence` can belong to another
  project. Take the project from `app.projects` by name and sequences by name.
- **"MCP Bridge is not running"** often appears during jobs longer than about 40 s although the job runs to completion. Do not re-send:
  check the job's own log or output files, then `verify_premiere_connection`.
- `verify_premiere_connection` with `launchIfNeeded: true` may start a different Premiere version if several are installed. Start the right
  one yourself and verify with `launchIfNeeded: false`.
- `app.project.save()` can pop a "no write access" alert that hangs the bridge on some machines; `saveAs(<path>)` is safer.
- `trackItem.remove()` does not ripple and removes only that one item (linked audio stays); `trackItem.move()` moves only that item.
  To take time out: remove the audio transitions at the joins, move every later clip last-first, re-add the crossfades.
- `insertClip` behaves like an overwrite here (no ripple).
- QE audio track indices are not always the DOM indices (QE can skip a track). Map tracks by their clips before razoring.
- Frame export: `qe.project.getActiveSequence().exportFramePNG("HH:MM:SS:FF", path)` wants a Windows backslash path ending in `.png`. It can
  take many seconds per frame with many Dynamic Link comps; poll for the files.
- Premiere blends Dynamic Link overlays in linear light: semi-transparent dark bars read lighter than in AE. Use solid fills.
- Quitting the After Effects window while Premiere has the project open can take every Dynamic Link comp offline. Fix: for each offline
  item whose media is the `.aep`, `item.changeMediaPath(<aep path>, true)`. Or keep AE open.
- A hand-made ripple trim on a dialogue join deletes its crossfade. Check every A1 join.
- ExtendScript has no `Array.indexOf`; a bare multi-statement script returns `undefined` (wrap in a function and return a string).
- After cutting and moving Dynamic Link clips, one clip can render stale content; removing it and placing the same item again fixes it.
  Look at frames after every ripple.

## After Effects

- **One long script run gets slower and slower.** Build about 5 comps per run, one undo group per comp, `app.purge(PurgeTarget.ALL_CACHES)`
  between comps, save at the end of each run.
- A running AE script cannot be stopped from outside; only killing AE stops it (unsaved work is lost).
- On start after a crash AE shows "Crash Repair Options": Continue keeps plugins and preferences.
- **AE crashing every few minutes, even at idle:** check the Windows Application log (Event Id 1000) for the faulting module before blaming
  the scripts. On the senior editor's PC it was Adobe's licensing component (`RuntimeInstaller.DLL`); the fix is a valid Creative Cloud
  sign-in and a reinstall through the Creative Cloud app. Until then send one batch at a time and save after each.
- A "Resolve Fonts" or other modal dialog blocks BridgeTalk until closed. Wrap `app.open()` in `app.beginSuppressDialogs()` /
  `app.endSuppressDialogs(false)`.
- AE reads `.jsx` files without a BOM as Latin-1: write non-ASCII characters (curly quotes, dashes, check marks) as `\uXXXX` escapes.
- Adding a property to a shape group invalidates earlier references to its properties ("Object is invalid"): fetch them again.
- Parent layers before keyframing the parent (parenting keeps the current visual position).
- A Gaussian Blur on a shape layer that is scaled or partly off-frame can clip into a hard band; check blur-to-sharp entrances near edges.
- Rebuilding comps in place leaves old solids behind: end a build with `consolidateFootage()` and `removeUnusedFootage()`.
- A BridgeTalk body with two `$.evalFile` calls stops silently at the first that throws: one try / catch and one `DONE` line per script.
- `saveFrameToPng` can still be writing when the log says DONE; wait a moment before reading the PNG.
- The AE window is not always on the project you need. Ask it (`app.project.file.fsName`, `app.project.dirty`) before a build; never close
  a project with unsaved work of the editor's.

## Shell and files

- Shell heredocs can eat backslashes in generated code: use forward slashes in `.jsx` paths, or write the file with the editor tool.
- Media paths containing `&` can break XML imports; work through plain-named copies.
- Do not print huge generated data files into the conversation (one enormous line floods the context).
- Keep caches, downloads and models off C: (point `HF_HOME`, `TORCH_HOME`, `PIP_CACHE_DIR` at the project drive).
