---
name: amboras-premiere-ae-pipeline
description: How Amboras videos are built in Premiere Pro 2026 and After Effects 2026 from Claude Code - premiere-pro MCP (execute_extendscript), AE via osascript DoScriptFile, Dynamic Link, track map, frame maths at 23.976, still/hold extraction, baked zooms, webcam PiP, Mosaic privacy, archive-not-delete, backups, frame-grab QC - and every trap that cost a round on Amboras 1 and 2. Use whenever you script, place, fix or verify anything in an Amboras Premiere or AE project.
---

# Amboras pipeline: Premiere + After Effects from Claude Code

The toolchain used on Amboras 1 and 2 (Oct–Nov 2026, macOS):
- Premiere Pro 26.5 (build 26.5.2x5) and After Effects 2026.
- Premiere is driven by the **premiere-pro MCP**. After Effects is driven by **osascript DoScriptFile** (the AE MCP was not used).

## 1. Project layout (copy it)
```
<Project>/
  Footage/            A-roll camera files (Sony, 23.976)
  Audio/              Shure mic WAV, Music/, SFX/
  Screen Recording/   his recordings (30 fps)
  Script + Editor Note/
  PR/  <name>.prproj, Scripts/, Assets/{Stills,Solids,Spotlight}, Mattes/
  AE/  <name>.aep, Scripts/, Assets/{Logos,Screens,CTA,...}
  _review/            data (transcripts, EDLs), frame grabs, previews
  _Backups/           dated .prproj/.aep + CHANGELOG.md
  Render/
```
The volume name on the senior editor's Mac is `1TB ` (with a trailing space), so quote every path.

## 2. Sequences and tracks
- `A-Roll` (or `Nested Sequence 01`) is the senior editor's camera nest:
  - V1 camera, V2 LUT layer, V3+ their Lumetri grade
  - A1 camera audio (muted), A2 Shure
  - **Never edit inside it.** Never grade unless they ask; the one exception so far was A2 Rev 02, done on a new V4 layer with the old one disabled.
- `Main` is the edit. All screen work is **Premiere-native on Main's own tracks**: no nests and no AE comps for screen work (senior editor rule, A2). AE is for hook, full-screen and overlay graphics only.
- The A2 track map (`tools/place/scr_lib.jsx` SC.T):

  | Track | Use |
  |---|---|
  | V1 | A-roll |
  | V2 | recordings |
  | V3–V13 | highlights |
  | V14–V17 | prompt covers |
  | V18–V20 | boxes / cards |
  | V21–V22 | privacy pixelate |
  | V23 | flashes |
  | V24 | PiP |
  | V25 | A-roll cutaways |
  | V26 | full-screen scenes |
  | V27 | AE overlays |
  | A1 | dialogue |
  | A2 | BGM |
  | A3–A7 | hook SFX |

- Privacy tracks always sit **under** the PiP.

## 3. Frame maths
- 23.976 fps. A frame lasts 1001/24000 s; frame f = f × 10594584000 ticks.
- **QE `exportFramePNG` reads timecode in 30-base labels** on these sequences. Convert, or the grab lands on the wrong frame.
- The MCP `export_frame(sequenceId, time, path)` is synchronous and safer.
- Screen recordings are 30 fps, so their source frame = floor(t × 30). Rounding leaves 1-frame holes that flash A-roll; check every joint.
- Times the senior editor gives you refer to *their* latest cut. Diff the autosave to map them.

## 4. Before every scripted change
1. **Diff the latest autosave** (`PR/Adobe Premiere Pro Auto-Save/`) against your last saved state. List every clip they changed by hand (trims, dissolves, disabled clips, PiP moves, removed effects) and exclude them from every script. If a note needs one of them, ask first. ("Do not touch my changes.")
2. Save their current state as its own backup. Then save a **new** dated backup in `_Backups/` (`<name>_<YYYYMMDD>_PhaseNN_<what>.prproj` and the matching `.aep`). Never overwrite an old backup. Log it in `_Backups/CHANGELOG.md`.
3. Read the live timeline. Never rebuild a sequence from old layout files.

## 5. Archive, never delete
Replaced clips and layers are **disabled and renamed `ARCHIVE <old name> (<round> #<note>, replaced by …)`**. Never delete clips, comps or files unless the senior editor asks. Helpers: `R2.arch` (`tools/revisions/scr_rev2.jsx`) and the ARCHIVE convention in `hk_rev3.jsx`.

## 6. After Effects
- Run scripts with `osascript -e 'tell application "Adobe After Effects 2026" to DoScriptFile "<abs path>.jsx"'`.
  - A result of "1" means the script died.
  - Write logs to `AE/Scripts/*_log.txt`; AE can't write reliably to /private/tmp.
  - Set `File.lineFeed = "Unix"`.
- Wrap scripts in `app.beginUndoGroup` + try/catch + `app.beginSuppressDialogs`. An uncaught error leaves a modal that blocks scripting. To recover: quit AE, move the SentryIO-db `*.run` file, relaunch.
- ExtendScript is ES3: `var` only, no `JSON`.
  - **Implicit array → string conversion crashes AE silently.** Always `.join()`.
  - `OR`/`AND`/`NOT` as variable names are parse errors.
  - `$.global` persists between runs. `saveFrameToPng` is async.
  - After `addProperty` on shape Contents, re-fetch sibling properties.
- **Never rebuild or re-run a whole-comp build script on a comp that is already linked.** Edit its layers in place. Each rebuild leaves solids behind and breaks Dynamic Link. Builders throw if the comp exists.
- **Dynamic Link caches comp length.** If a comp's length changes, change it in AE and re-trim the Premiere clip. If Premiere still serves stale frames, lay a fresh instance and disable (ARCHIVE) the old one.
- Import comps into Premiere with `app.project.importAEComps(aepPath, [compName], bin)`.
- **Animation:** load `house-smooth-motion` and `ae-smooth-animation`, build with `SM.keys`, then run `SM.audit` (`tools/qc/audit_linked.jsx`).
- Card shadows: Gaussian Blur "Repeat Edge Pixels" off, 140 px comp margin.
- After a session, remove the solids and items your scripts left unused. `tools/qc/ae_cleanup.jsx` has a dry-run mode; **run the dry run and ask before deleting**.

## 7. Premiere traps (each cost a round)
- `execute_extendscript` through the MCP: wrap the code as `(function(){ … return x; })()`. Each call starts fresh, so load the library first with `tools/place/chain.jsx`.
- **`overwriteClip` of a still at its default duration wipes the track** (stills are minutes long). Set the item's in/out first, then read neighbours back. Placing stills can also overwrite a few frames past their end.
- `overwriteClip` lands copies **one source frame early**. After placing a duplicate (e.g. a privacy copy), set its in/out to the V2 clip's exact ticks.
- Overwriting the A-Roll nest onto a video track also drops its audio onto the matching audio track. Remove the duplicates immediately.
- Premiere moves Position linearly between keys, so the A-roll shows at the frame edge mid-zoom. Use fixed-point zooms (`N5.zoomAt`), baked per frame on the house curve.
- **Never put Crop on an adjustment layer.** It blacks out the whole composite in playback, PiP included, even though frame grabs look fine.
- In Premiere 26, plain "Gaussian Blur" is a FilmImpact effect that didn't blur. Use **Mosaic** (privacy standard) or "Gaussian Blur (Legacy)".
- Effects render in the order added.
- Rounded Crop crops symmetrically about the clip centre, and Offset breaks it. For odd shapes, use pre-cut PNG mattes.
- `app.project.saveAs()` switches the open project to the new path. For backups, copy the file or save back.
- A 1-frame extract can shift a neighbouring zoom clip's in-point (one moved 415 f). Re-check overlays after any ripple.
- **Ripple safely:** one op per call, one track per call, save after each op, and work from the end backwards. A loop over ~1,800 clips crashed Premiere and lost work. For ripple deletes across all tracks, use QE `sequence.extract()` with in/out.
- After any retime or slip of a V2 clip, re-sync its privacy copy to the same source frame.
- `trackItem.move(Time)` shifts a clip and keeps its in/out. QE `addTracks(n, idx, 0)` inserts **at** idx.

## 8. Verify without rendering
- Check work with **Premiere timeline frame grabs** at the exact frames: `export_frame`, or `tools/qc/dump_clips.jsx` for clip lists.
- `SC.grab` frames land ~8 f late. Check motion numerically with `getValueAtTime`.
- Some faults only show in playback (Crop on an adjustment layer). When you rely on grabs, say so.
- **Render only when asked**, or for a preview the senior editor must approve. Previews: set in/out, `exportAsMediaDirect` with H.264 Match Source High bitrate, then reset in/out.

## 9. Close every round
- Remove the old review markers (the senior editor may have cleared theirs; never restore what they removed).
- **Add the new markers last:** one ranged marker per note, named `<ROUND> #<n> …`, with a comment saying what changed.
- Save, back up under a new name, and update `_Backups/CHANGELOG.md`.
- Report per note what changed, what was left and why, and the backup names.
