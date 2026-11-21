---
name: ai-premiere-ae-pipeline
description: How Mark Edler's videos are built by Claude in Adobe Premiere Pro 2026 and After Effects 2026 - the Premiere MCP bridge, After Effects through BridgeTalk, the data pipeline (transcript, drop list, tight cut, specs, AE builds, Dynamic Link placement, SFX, silence ripple, dialogue levelling), the time bases, applying review rounds safely, and the traps that cost hours. Use before any step that touches Premiere or After Effects on a Mark video, and whenever something in them behaves unexpectedly.
---

# Driving Premiere and After Effects (Mark's pipeline)

The engine is the code in `tools\` (map: `tools\README.md`). The newest and recommended one is `tools\eight_levels\`; `nine_ways\` and
`cashflow\` are earlier versions kept as examples. `python tools\new_video.py tools\video.json` copies an engine into a new project
folder and rewrites its hard-coded paths.

## The connection

- **Premiere:** the `premiere-pro` MCP server (npm package `adobe-premiere-pro-mcp`, 1.2.8 on the senior editor's machine) and its CEP panel
  `Window > Extensions > MCP Bridge (CEP)` with the bridge folder `%TEMP%\premiere-mcp-bridge`, started.
  - Once per session: `verify_premiere_connection` with `launchIfNeeded: false`.
  - Real work: one `execute_extendscript` call (through `search_tools` / `invoke_tool`) per step, loading a pipeline file and calling one
    function, wrapped so it returns a string:
    `(function(){ $.evalFile(new File("F:/.../_pipeline/ppro/aroll.jsx")); return AR.place(0, 50); })()`
  - Long calls (placing 50+ clips, razoring every track) make the bridge answer "MCP Bridge is not running" while the job still runs. Do
    NOT re-send: wait, then check (clip counts, `AR.check()`, `SR.check()`), then `verify_premiere_connection`. A re-sent `SR.shift` moves
    clips twice.
- **After Effects:** reached from Premiere by BridgeTalk (`ppro/aerun.jsx`): `aeAsync(<ae script>, <out file>)` returns at once; AE writes
  `RUNNING ...` into the out file and replaces it with `DONE ... | <result>` (or `AE_EVAL_ERROR ...`). Poll the file
  (`powershell -File _pipeline\ae\wait_out.ps1 -Out <file> -TimeoutSec 240`). Target `aftereffects-26.0`.
  The After Effects **window** must be open on the right project (a windowless `AfterFX.exe -m` is only the Dynamic Link server).
- **After Effects MCP** (`AfterEffectsMCP`, Dakkshin/after-effects-mcp with its `mcp-bridge-auto.jsx` panel) is installed but optional; the
  builds did not need it. It rejects scripts that contain `eval`. While AE is crash-prone, keep its panel closed.
- Paths inside .jsx strings: forward slashes (`F:/Adobe PR X Claude/...`). Shell heredocs eat backslashes; write .jsx with the Write / Edit
  tools.
- Several Premiere projects can be open: check which one is active before a step that writes (`app.project.path`), and never switch the
  senior editor's view or project without asking.

## The pipeline (one video, `eight_levels` engine)

Run Python from the project folder with the kit's Python. Every script names its inputs and outputs in its header docstring.

1. **Transcribe** (GPU, Adobe apps closed, or CPU): `py/transcribe.py` -> `data/words.json`, `words_flat.json`, `rms10ms.npy`,
   `transcript_ids.txt` (faster-whisper large-v3 batched + torchaudio MMS_FA forced alignment). `py/transcribe2.py` = unbatched cross-check.
2. **Drop list:** write `data/drops.txt` (word-id ranges, one per line, each with a `#` comment: retakes, false starts, stutters, fillers).
   `python py/cut.py build` -> `ppro/plan.jsx`, `data/keep.json`, `data/keep_report.txt`; `python py/cut.py report` prints every join.
   `py/qa_cut.py` renders the planned audio and re-transcribes it. **Checkpoint: the senior editor approves the cut.**
3. **Place the cut** (Premiere, `ppro/aroll.jsx`): `AR.backup()` (sequence `Main_RAW`), `AR.clear()`, `AR.place(0, 50)`, `AR.place(50, 100)`
   ..., `AR.check()`; Save As `<Video>_V1.prproj`.
4. **Timeline export:** `ppro/export_timeline.jsx` -> `data/timeline.json` (A-roll pieces + every comp clip). Re-export after every change
   anyone makes; all specs read it.
5. **Hook:** `py/hook_spec.py` -> `data/hook_spec.json`; AE: `ae/run_hook.jsx` (font check, then `ae/build_hook.jsx` with `ae/lib.jsx` +
   `ae/parts.jsx`); stills with `ae/stills*.jsx` into `_review/`; Premiere: `ppro/place_ae.jsx` `PA.importComps([...])` +
   `PA.place([[name, start, end], ...], 1)` on V2. **Checkpoint: hook review.**
6. **Body:** `py/body_spec.py` (it runs `py/recue.py` for word-exact cues) -> `data/body_spec.json`; AE `ae/run_body.jsx`; place on V2 / V3.
7. **SFX:** `py/sfx_hook.py`, `py/sfx_body.py` -> `ppro/sfx_hook.jsx`, `ppro/sfx_body.jsx` (each defines a global `SFX` cue list);
   Premiere: load `ppro/place_sfx.jsx` (it loads the hook list into `SFX`); for the body also `$.evalFile` `ppro/sfx_body.jsx` after it
   (replaces `SFX`); then `SX.importAll()`, `SX.place(0, 40)`, `SX.place(40, 80)` ..., `SX.list()`. Red-pen marks come from
   `data/pen_marks.txt` (written by the AE build). `SX.clear()` removes every clip of the SFX files, including the senior editor's: list
   first.
8. **On request:** fewer animations (`ppro/anim_select.jsx` disables the comps + their SFX listed in `data/anim_select.json`); silence
   removal (`py/silence_cut.py` -> `data/silence_cuts.json`, then `ppro/silence_ripple.jsx` `SR.razor(0, 40)` ... `SR.del()`,
   `SR.shift(t0, t1)` track by track, `SR.music()`, `SR.check()`); dialogue levelling (`py/audio_rider.py`, `py/audio_level.py`, then
   `ppro/dialogue_swap.jsx` `DS.prep()`, `DS.place()`, `DS.fix()`, `DS.check()`, `DS.sfx(db)`).
9. **Check** on frames exported from the Premiere timeline (QE `exportFramePNG`, backslash path ending in .png) and on AE stills; then
   Save As the next `_V` number and update the handover note.

## Time bases (read this before moving anything)

- **Source time:** word times in `words*.json` are seconds of the camera file.
- **Edit time (REF):** the timeline the specs were built on (`data/timeline.json`). AE comps are built in this time.
- **After a silence ripple** the placed timeline is a new time base (`data/timeline_now.json`); comps on V2 are razored pieces with
  in-points, so rebuilding a comp in AE in place stays in sync. `SR.map(sec)` maps old to new time.
- **The senior editor's trims** move things too: export the timeline again (Cashflow kept `timeline25_ref.json` = REF and
  `timeline25.json` = NOW, mapped by `CF.toRef()` in `lib.jsx`; 8 Levels saved `timeline_user.json`).
- After any clip move or trim on V2: re-export the timeline, re-run the spec, rebuild, then judge the facecam lip-sync.

## A review round (the safe order)

1. Back up: Save As the next `_V` number in Premiere; the AE project is saved by every build. Read all notes first; map their timecodes onto
   the current timeline (earlier ripples moved things).
2. Export the timeline and diff it with the last export: the senior editor's trims, deletions, re-enabled or disabled clips and added SFX are
   decisions. Write them into the data, never revert them.
3. **Cuts first** (rippled on all tracks), then graphics (rebuild only the comps named, same names, same lengths where possible), then SFX
   (move existing clips onto new cues; never re-add what the senior editor removed), then check.
4. Report note by note: done / answered / needs the senior editor. Say what was checked on frames and that nobody has listened.

## References

- `references\adobe-gotchas.md` - every Premiere / After Effects trap met on Mark's videos (and the general ones that apply), with the fix.
- `references\cut-points.md` - how the tight cut is made and proved.
