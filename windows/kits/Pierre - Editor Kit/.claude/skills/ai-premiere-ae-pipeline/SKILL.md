---
name: ai-premiere-ae-pipeline
description: How Claude drives Adobe Premiere Pro 2026 and After Effects 2026 for Pierre's long-form videos (allegory1 project) - the Premiere MCP bridge, After Effects through BridgeTalk from Premiere, the build pipeline (transcribe, paper edit, cut, framing, scenes as code, Dynamic Link placement, SFX, subtitles, checks, export), safe review rounds, and every trap that cost hours. Use before any step that touches Premiere or After Effects, and whenever something in them behaves unexpectedly.
---

# Driving Premiere and After Effects (Pierre pipeline)

Versions used: **Premiere Pro 2026 (26.0, build 72)** and **After Effects 2026** (26.0, then 26.5 because 26.0 kept crashing in its
licensing DLL). Premiere MCP bridge 1.2.8 (CEP panel). Scripts are in `tools\` (map: `tools\README.md`).

## The connection

- **Premiere:** the premiere-pro MCP. Check once per session with `verify_premiere_connection`. Most tools are behind
  `search_tools` / `invoke_tool`; real work uses `invoke_tool execute_extendscript` with `{"script": "(function(){ try { $.evalFile(new File('<path>')); return <CALL>; } catch(e){ return 'ERR '+e+' line '+e.line; } })();"}`.
  **Always an IIFE with `return`**: a bare statement returns "undefined" but still runs (it created a duplicate test comp once).
- **After Effects:** reached from Premiere by BridgeTalk: `ppro\aerun.jsx` -> `aeRun(path, sec)` (blocking, short jobs) or
  `aeAsync(path, outPath)` (AE writes `RUNNING ...` then `DONE ... | result` to a file; poll it with `ae\wait_out.ps1`, `waitb.sh`).
  The AE **window** must be open on the right project (a windowless AfterFX is only the Dynamic Link server).
  BridgeTalk target: `aftereffects-26.0` on V1, plain `aftereffects` after the 26.5 install.
- **Not used:** the After Effects MCP panel (its timer never fired, results came back as the literal text `undefined` because
  another script replaced AE's global JSON, and AE crashed whenever the panel was open) and `AfterFX.exe -r` (never ran).
  Keep the AE MCP panel closed.

## Rules for the apps

- **One AE batch per message.** Several BridgeTalk jobs queued at once crashed AE four times ("( 0 :: 42 )"). Send the next batch
  only after the previous one says DONE; each batch script saves the .aep at its end.
- **Save Premiere with `app.project.saveAs(<new backslash path>)` to a NEW `_V` name** (check it does not exist). `save_project`
  over an existing file raised the modal "The project file has been modified since last save" and blocked Premiere for hours.
- **Long calls:** after timeline edits Premiere redraws a long timeline for ~5 s and the bridge heartbeat stops; the MCP then says
  "MCP Bridge is not running" although the script finished. Keep calls short (< ~2.5 s for edits, < 45 s anyhow), park the
  timeline panel on another sequence for bulk placement, and read the real result with `lastresp.ps1` / `waitresp.ps1`.
  Check for dialogs with `watchdog.ps1` (read-only).
- **Exports block Premiere's script thread** (a 30-min Dynamic Link render took ~2 h). Do not send other calls meanwhile; poll the
  output file. A call that timed out during an export may still execute later.
- **QE DOM** (effects, transitions, razor) works on the ACTIVE sequence only: guard each QE script on the active sequence name.
- **GPU:** 8 GB card. faster-whisper on CUDA with Premiere + AE open froze Premiere for 10+ min. Save first, keep VRAM under
  ~6.5 GB (`nvidia-smi`), kill the job if the bridge stops; or reuse existing word JSONs mapped through the timeline.
- **When the editor is watching**, stop at the first real app error, save to a new version and report the exact text. When they
  hand over for the night, log the error, try up to 3 times, skip and continue. Never click a dialog's button for them unless asked.
- AE crashes: check Windows Application log (Event Id 1000) for the faulting module before blaming scripts
  (V1/V2: RuntimeInstaller.DLL = Adobe licensing; fix = sign in to Creative Cloud / reinstall AE).

## The pipeline (one video)

1. **Recon + backup.** List sequences, tracks, media, fps; duplicate the client's sequence as `..._BACKUP`; Save As `_V0_BACKUP`
   then `_V1`. Smoke test: create/delete a test comp in AE by BridgeTalk, save the .aep, import a test comp into Premiere by
   `app.project.importAEComps(aep, [name], bin)`, export one frame, clean up (`smoke_*.jsx`, `check_*.jsx`).
2. **Transcribe** the source (faster-whisper large-v3 + WhisperX alignment; `py\transcribe_src.py`, `fmt_transcript.py`).
3. **Paper edit** (`data\paper_edit.txt`: best take per line, structural moves, profanity cuts, `@FIX` timings) -> `py\build_cut.py`
   -> `cut.json` -> `py\make_plan.py` -> `ppro\cut_plan.jsx` -> `ppro\assemble_v2.jsx` (place, verify, crossfade). Cut points in
   measured pauses (`references/cut-and-dialogue.md`). QA: render the cut's audio, re-transcribe, diff (`py\qa_cut.py`); target
   similarity ~0.98 with every diff explained.
4. **Dialogue:** processed offline with ffmpeg and written back as a new media file whose video stream is copied bit-identical
   (`footage\..._dialogue_vN.mov`), relinked with `changeMediaPath` - Premiere's audio-effect parameters are only exposed normalized.
5. **The editor approves the cut.** Re-read the timeline (`ppro\read_timeline.jsx`) every time before timing graphics: they trim it.
   Re-time words to the real timeline (`py\edit_words_actual.py`, `retime_v2.py`).
6. **Mockups** of key scenes for approval, then **scenes as code** (`references/scenes-as-code.md`): AE engine + one batch file
   per ~4 scenes, dry-run in Node (`test\mock_ae2.js`), build in AE one batch at a time, stills (`ae\snap.jsx`), fix, rebuild.
7. **Place** with `ppro\place_v2.jsx` / `place_all.jsx` (Dynamic Link, bin `_AE_COMPS`); verify every clip against the plan
   (`verify_save.jsx`); Save As the next `_V`.
8. **SFX** from the AE key events (`ae\read_events.jsx` -> `py\sfx_plan.py` -> `ppro\place_sfx.jsx`, `check_sfx.jsx`, `sfx_gain.jsx`;
   `py\sfx_mixcheck.py` for levels).
9. **Subtitles** (`py\subs_v2.py`/`subs_v3*.py` -> SRT -> caption track).
10. **Check** on Premiere frames (`ppro\export_frames.jsx`) and a review render (`qa_export.sh`: black frames, freezes, drop-outs,
    loudness). Update `_STATE.md`, `_edit_log.md`, `_DYNAMIC_LINK_GUIDE.md`.

## A review round (the safe order)

1. Back up: Save As the editor's current state as its own `_V` (untouched), copy the .aep to `ae\<name>_BACKUP_before_<round>.aep`,
   back up the scene scripts you will change.
2. Inventory the timeline (`ppro\inventory.jsx`, read-only) and compare with your last one: the editor's deletions, disables,
   new comps and Premiere transforms are decisions - keep them.
3. Map every note to the words (client timecodes come from a re-cut export; V1 needed `data\edit4_cutlist.txt` -> `client_map.json`).
4. Change scenes **in place** when the editor has edited the comp (`fix16.jsx` pattern) instead of rebuilding over their work.
   Replaced items are **disabled, not deleted**, and listed in `data\removed_for_scenes.txt`.
5. A comp that got longer keeps its old length in Premiere: set the clip end explicitly or re-import (Dynamic Link caches length).
6. SFX for every new movement; disable cues of disabled comps.
7. Stills of every changed spot, Save As next `_V`, log the round, report note by note (done / moved / needs you).

## References

- `references/adobe-gotchas.md` - every Premiere / AE scripting trap met on Pierre's videos, with the fix.
- `references/cut-and-dialogue.md` - paper edit, cut points, crossfades, framing, loudness, the muffled-mic restore.
- `references/scenes-as-code.md` - how the AE scene engines are built, named, timed, dry-run and placed.
