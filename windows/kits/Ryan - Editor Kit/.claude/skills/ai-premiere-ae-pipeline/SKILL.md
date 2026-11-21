---
name: ai-premiere-ae-pipeline
description: How to drive Adobe Premiere Pro 2026 and After Effects 2026 from Claude Code for a Ryan talking-head edit - the Premiere MCP bridge, running After Effects scripts through Premiere (BridgeTalk) or ae_run.ps1, the build pipeline used on the Template video (transcript, word-id drops, RMS-edged cut, A-roll placement, graphics from word ids, Dynamic Link placement, SFX from build cues, checks), applying a client round safely (ripple cuts on every track), and the traps that cost hours. Use before any step that touches Premiere or After Effects, and whenever they behave unexpectedly.
---

# Driving Premiere and After Effects (Ryan pipeline)

Scripts: `tools\pipeline\` (map in `tools\README.md`). Set them up for a new video with `python tools\new_video.py tools\video.json`.

## The connection

- **Premiere**: the Premiere MCP (`premiere-pro` server) and its CEP panel "MCP Bridge (CEP)" in Premiere (`Window > Extensions`), bridge
  folder `%TEMP%\premiere-mcp-bridge`. Once per session: `verify_premiere_connection`. Scripts go through the MCP's ExtendScript tool
  (find it with `search_tools` "extendscript"; it was `execute_extendscript` with `{script: "..."}` on this setup). Wrap scripts in
  `(function(){ ...; return "result"; })()` - a bare multi-statement script returns "undefined". Load files with
  `$.evalFile(new File("F:/.../x.jsx"))` and then call their functions (`AR.place(0, 60)`, `PA.place(list, 1)`, `SX.place(0, 40)`).
- **"MCP Bridge is not running"** on every second long call is a heartbeat timeout, not a failure: the script still runs. Do not re-send;
  check the result (clip counts, the script's output file), then `verify_premiere_connection`. If the panel really stopped (after a crash
  or power loss its heartbeat file is zeroed), ask the senior editor to press Start Bridge.
- **After Effects** (2026, `C:\Program Files\Adobe\Adobe After Effects 2026\Support Files\AfterFX.exe`), two ways:
  1. From Premiere: `ppro\aerun.jsx` -> `aeAsync(scriptPath, outPath)` sends the AE script by BridgeTalk (target `aftereffects-26.0`) and
     returns at once; AE writes `RUNNING <time>` then `DONE <time> | <result>` into `outPath`. Poll with `ae\wait_out.ps1`.
  2. Without Premiere: `powershell -File ae\ae_run.ps1 -Script <jsx> -Out <txt>` (AfterFX.exe -s into the open AE), same result file.
  The AE **window** must be open on the right project (`ae\aeproj.jsx` tells which). `ae\open_aep.jsx` opens the project only if AE is
  empty and clean. Never switch AE to another project while the senior editor has unsaved work in it - ask.
- One BridgeTalk batch at a time, save after each (`ae\save_aep.jsx` saves only if the open project is the right one). AE 26 on the senior
  editor's PC crashed in Adobe's licensing DLL (RuntimeInstaller.DLL), not in the scripts; if AE crashes, check the Windows Application
  log (event 1000, faulting module) before blaming a script.
- The AE MCP (`AfterEffectsMCP`) was NOT used on the Template video; everything ran through BridgeTalk / `ae_run.ps1`.

## The pipeline (one video)

1. **Transcribe** (GPU): `py\transcribe.py` (WhisperX large-v3 + wav2vec2 alignment -> `data/words.json`, `rms10ms.npy`), cross-check
   `py\transcribe2.py` (faster-whisper, unbatched). `py\flat.py` -> `words_flat.json` + `transcript_ids.txt` (one id per word).
2. **Pick drops**: write `data/drops.txt` (word-id ranges: retakes, false starts, fillers, swearing; keep the later complete take) and
   `data/cuts.txt` (sub-word stutters in source seconds, found with `py\chars.py`, a wav2vec2 character timeline). Show the senior editor
   the drop list before cutting.
3. **Cut**: `py\cut.py build` -> `ppro\plan.jsx` + `data/keep.json`. Edges come from the 10 ms RMS envelope, never from word end times
   (`references\cut-points.md`). `py\cut.py report` prints every join. Proof: `py\qa_cut.py` renders the planned audio and re-transcribes
   it (missing / extra words at joins); `py\qa_win.py t1 t2 ...` for doubtful joins.
4. **Place the A-roll**: `ppro\aroll.jsx` (`AR.backup()` clones `Main` to `Main_RAW` once, `AR.clear()`, `AR.place(i0, i1)` in chunks,
   `AR.check()` = start, length and source in-point of every video AND audio clip, 0 gaps). Then framing (118 % at (0.546, 0.5)).
5. **Word times on the edit**: `ppro\export_timeline.jsx` -> `data/timeline.json`; `py\edit_words.py` -> `data/edit_words.json`.
6. **Graphics**: scenes in `ae\build_hook.jsx` / `ae\build_premium*.jsx` (data-driven from word ids, kit `ae\ui.jsx` + `ae\lib.jsx`);
   run wrappers `ae\run_*.jsx` build a list of comps and save review stills to `_review\<dir>`; contact sheets `py\sheet_plain.py <dir>`.
   Check stills before placing. Lint first: `py\lint_jsx.py`.
7. **Place graphics**: `ppro\place_ae.jsx` (`PA.importComps(names)`, `PA.place([[name, start, end], ...], trackIndex)`) on V2.
8. **Sound**: see `sound-design`.
9. **Check** on Premiere timeline frames (QE `exportFramePNG`, backslash path ending in .png), `ppro\qc_dump.jsx` (every clip, state,
   framing) and the pre-flight in `ryan-channel-style`.

## A client round (the safe order)

1. Save As a new version (`Template_V<n+1>.prproj` style; never overwrite) and back up the `.aep` and `_pipeline` into `_backup\<date>_<round>\`.
2. Read every note; map export timecodes onto today's timeline (earlier cuts move later times).
3. Dump the timeline (`qc_dump.jsx`) and diff with the last dump: the senior editor edits too (adjustment-layer zooms, Black Video, music,
   the enhanced voice). Keep his work; never clear or re-lay a track he has touched.
4. **Cuts first**, from the LAST to the first: `ppro\cut_range.jsx` `CR.cut(t1, t2)` razors EVERY track and ripples, so the enhanced voice
   (A6), graphics, SFX and music stay in sync. Then re-derive `timeline.json`, `edit_words.json` and the scene windows, and re-join any
   whoosh split by a cut.
5. **Graphics**: rebuild only the touched comps, in place (same name + length). A comp that changed length: re-import and re-place that one.
6. **Sound**: cues for new movements, remove orphans.
7. Frames at every changed spot, save, handover note, report what was checked and what nobody has listened to.

## References

- `references\adobe-gotchas.md` - traps met on this pipeline and their fixes.
- `references\cut-points.md` - how the cut sets edges that never clip a word.
