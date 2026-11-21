# Premiere Pro 2026 / After Effects 2026 scripting: traps and fixes

Collected on Cashflow, 9 Ways and 8 Levels (October 2026), plus the general traps the senior editor's other projects ran into that apply
here. Paths `F:\Adobe PR X Claude\...` are from the senior editor's machine.

## Bridge and apps

- **"MCP Bridge is not running" during a long call** is a heartbeat timeout, not an app error: the script usually ran. Check its result
  (clip counts, a log file, `X.check()`) before re-sending anything. After a PC crash on Cashflow every second call reported it and had run.
- **Stop on real app errors while the senior editor is watching**: save to a new `_V` name and report the exact error text. On an unattended
  overnight run the senior editor asked for: log the error, fix or skip after 3 tries, keep going.
- **After Effects crashed every few minutes (Oct 2026) in `RuntimeInstaller.DLL`** (Adobe licensing, exception 0xc0000005), also at idle, not
  because of the scripts. Check `Get-WinEvent` (Application, Id 1000) for the faulting module before blaming a script. Fix is on the install /
  licence side (valid Creative Cloud sign-in, reinstall through the Creative Cloud app). Until then: AE MCP panel closed, one BridgeTalk batch at
  a time, save after each.
- **GPU (8 GB):** speech recognition on CUDA while Premiere and AE were open filled the card and Premiere hung for ~10 minutes. Default: run
  GPU jobs with the Adobe apps closed (transcription took about a minute), or on CPU while they are open. If the senior editor asks for GPU
  with the apps open: save first, keep VRAM under ~6.5 GB (`nvidia-smi`), kill the job if the bridge stops answering.
  faster-whisper on 8 GB: `int8_float16`, batch 4 (batch 16 fp16 ran out); import `torch` before `faster_whisper` (puts the CUDA DLLs on the path).
- **whisperx** was gone after the PC reset (installing it would pull torch 2.8): the 8 Levels engine uses faster-whisper + torchaudio MMS_FA.
  The older `transcribe.py` files of Cashflow / 9 Ways need whisperx.
- **Keep C: empty:** model weights and pip / Hugging Face / torch caches go to `F:\Adobe PR X Claude\_cache` (set `HF_HOME`, `TORCH_HOME`,
  `PIP_CACHE_DIR`, or junctions).
- The MCP `add_track` tool inserted a track at the TOP (the dialogue moved to A2). Add tracks with QE: `qe.project.getActiveSequence().addTracks(...)`
  at the bottom.

## Premiere

- **Premiere snaps source in-points to the sequence frame grid** (25 fps) and floors 60 fps source frames first, so clips can land one frame
  early: aim at the middle of the first source frame at or after the grid time (`AR.src` in `ppro/aroll.jsx`), verify in-points, extend
  1-frame-short clips to the next clip.
- Audio-only media: project-item in-points snap unpredictably; set each placed piece's in-point and end from its twin afterwards (`DS.fix`).
- `trackItem.move()` moves ONE item; its linked partner does not follow. Ripple by hand track by track (`SR.shift`), each clip moved once.
- QE razor: `qe.project.getActiveSequence().getVideoTrackAt(i).razor("HH:MM:SS:FF")`; QE audio track indices can differ from DOM indices:
  map them by their clips before razoring.
- Clip volume: `Volume > Level` value = `10^((dB - 15) / 20)` (0 dB = 0.17783).
- Several projects open: `app.project` is the one with focus; a step can land in the wrong project. Check the path first.
- Track items: `remove(false, false)` does not ripple. Disabled clips (`disabled = true`, Shift+E by hand) are decisions: never re-enable.
- Exporting frames for checks: QE `exportFramePNG("HH:MM:SS:FF", "<backslash path>.png")`; slow with many Dynamic Link comps (a batch makes
  the bridge time out but finishes: poll for the files).

## Dynamic Link

- **Dynamic Link caches a comp's length.** A comp rebuilt LONGER keeps its old length in Premiere and renders empty past it: rebuild it under a
  new name (or duplicate it in AE so it gets a new id), import and place the new one, re-place neighbours. Shorter is fine (trim the clip end).
- **Re-placing a comp that was rebuilt SHORTER** first overwrites with the stale longer length and eats the next clips on the track (9 Ways:
  B15 / B25 / B26 / B39). After re-placing a shortened comp, re-place every neighbour it reached.
- Comps placed on a video track drop their (silent) audio onto an audio track and can overwrite SFX there: `place_ae.jsx` removes it.
- If Premiere still shows old numbers after a rebuild, its render cache is stale (Sequence > Delete Render Files).
- Quitting the After Effects window while Premiere uses the comps can take them offline; leave AE open, or relink the items to the .aep.

## After Effects scripting

- AEP and file paths in .jsx must use forward slashes (backslashes got eaten and broke `importAEComps`).
- AE reads .jsx without a BOM as Latin-1: non-ASCII characters (check marks, arrows, dashes) as `\uXXXX`, or draw them as shapes.
- An inline `//` comment inside a generated one-line script swallowed the rest of the line (Cashflow: an animation never ran): use `/* */`.
- `catch (e)` then a later `var e` in the same function breaks; adding a property to a shape group invalidates earlier references (re-fetch);
  parent children BEFORE keying the parent.
- Colour properties take ONE ease value (not one per dimension).
- **Fonts:** a missing Plex Mono weight falls back silently, in AE and through Dynamic Link. Check `getFontsByPostScriptName(...)` and
  `isSubstitute` before every build (`ae/fontcheck.jsx`, `run_hook.jsx` does it). Plex Mono 2.5.0 PostScript names differ (`-SmBld`, `-Medm`,
  `IBMPlexMono`): `A.ps()` in `lib.jsx` resolves them. A "Resolve Fonts" or any modal dialog blocks BridgeTalk until it is closed.
- Mark's comps are light (Cashflow's `run_all.jsx` rebuilt all 69 in about 70 s). On heavier projects one long AE run got slower and
  slower: if a run drags, split it into batches of about 5 comps, save after each, purge caches.
- Rebuilding comps in place leaves old solids in the project: `app.project.consolidateFootage()` / `removeUnusedFootage()` now and then.
- AE "Crash Repair Options" dialog on start: press Continue.
- `$.evalFile` returns the last expression; for long jobs use `aeAsync` + the out file, never wait without a timeout.
- `data/pen_marks.txt` is appended by every build: clear it before a full rebuild, or the SFX script places marker strokes twice.

## Data and timing

- Speech recognition invents doubled words and drifts word times near long pauses; it pins a segment's first word early. Confirm doubles by
  re-transcribing a narrow window; take cut edges from the loudness envelope; use forced alignment (wav2vec2 / MMS_FA) for word times.
- Digit word times are unreliable: cue a number at the END of the word before it.
- After the senior editor edits the timeline: export it again (`ppro/export_timeline.jsx`) before any rebuild; specs read it.
- After changing start / end overrides (`data/close_gaps.json`), re-run the spec BEFORE building (Cashflow's first rebuild used a stale spec).
- Python `round()` rounds .5 to even, ExtendScript `Math.round` rounds up: build lists from what was written, not from recomputed frames.

## Joanna project (Oct 2026)

- **importAEComps from a big .aep freezes Premiere** (62 MB / 2,134 items; also when AE has the file open and is saving). Split comps into
  small per-group projects (`ae/V3/Joanna_V3_<group>.aep`, 4-7 MB): import takes under 1 s. Never stack a second script while one runs.
- **Rebuilding comps can leave Dynamic Link items offline** in Premiere: delete those bin items and re-import from the small .aep, re-place.
- Rebuild **in place with the same comp name and duration** and the Premiere clip updates by itself (B13, T01 on Offer).
- `$.evalFile` through the MCP returns "undefined": have the script write a log file.
- QE `exportFramePNG` silently writes nothing if the folder does not exist; create it first. Sequence is 4K, so frames are 3840 x 2160.
- `seq.clone()` switches the active sequence to the clone; switch back before the next step.
- Text layers parented to a group null: position expressions are in the PARENT's space - add offsets to the sibling layer's position, not
  to comp coordinates.
- Audio clip volume: Premiere's Level value = 10^((dB - 15) / 20) (0 dB = 0.1778).
- BridgeTalk `aftereffects-26.0` may answer from the headless Dynamic Link instance if the AE window is closed.
- GPU (8 GB): faster-whisper / demucs on CUDA hang Premiere when both run; transcribe with the apps closed or on CPU.
