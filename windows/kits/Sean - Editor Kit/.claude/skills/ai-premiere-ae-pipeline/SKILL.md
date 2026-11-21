---
name: ai-premiere-ae-pipeline
description: How Sean's videos were driven from Claude Code in Premiere Pro 2026 and After Effects 2026 - the Premiere MCP bridge (execute_extendscript), After Effects reached by BridgeTalk from Premiere, the data-driven pipeline (transcribe + forced alignment, drop list, cut plan, cue sheet anchored to spoken words, AE templates, Dynamic Link placement, SFX cues, QA), the safe order for a review round, and the traps that cost hours. Use before any step that touches Premiere or After Effects on a Sean video, and whenever either app behaves unexpectedly.
---

# Driving Premiere and After Effects (Sean's pipeline)

The scripts are in `tools\7years\` (the 7 Years build: 111 comps on Sean's dark brand). Map: `tools\README.md`. They are working examples
to copy into the new project's `_pipeline\` and adapt, not a packaged app: every script has the old project's paths and sequence names
hard-coded.

## The connection

- **Premiere:** the Premiere MCP server and its CEP panel "MCP Bridge (CEP)" (`Window > Extensions`). Once per session:
  `verify_premiere_connection` with `launchIfNeeded: false`. Then run ExtendScript through
  `invoke_tool` with name `execute_extendscript` and `{"code": "..."}`. The pattern used on every call:
  `$.evalFile(new File("F:/.../_pipeline/ppro/sv_edit.jsx")); SV.place(0, 55);` - load a library, call one function, return a short string.
  Keep each call well under ~45 s (batch placements: 55 clips per `SV.place` call on 7 Years).
- **After Effects:** reached from Premiere by BridgeTalk (`ppro\aerun.jsx`). Use `aeAsync(jsx, outFile)`: it returns at once; AE writes
  `RUNNING ...` to the out file, then `DONE <time> | <result>`. Poll the file from outside until it starts with `DONE` or `BT_ERROR`.
  The BridgeTalk target is `aftereffects-26.0`; change it if the AE version differs. The AE window must be open on the right project.
  The After Effects MCP panel was not used for builds (see the AE crash note below); keep it closed.
- Several Premiere projects can be open: take sequences by name (`SV.seq("Main_v2")`), and check `app.project.path` before writing.

## The pipeline (one video)

1. **Backups + a working copy.** Clone the sequence (7 Years: `Main` untouched, work in `Main_v2`) or Save As a new `_V` project.
   Back up `.prproj` and `.aep` before the first edit.
2. **Transcribe** the source (`py\transcribe.py`): faster-whisper for words (7 Years: large-v3 was too slow on CPU, so small.en was used;
   `transcribe_medium.py` is the medium variant), then wav2vec2 forced alignment for exact word times (`py\align.py` uses whisperx, which
   is no longer installed on the build PC; any wav2vec2 aligner, e.g. torchaudio MMS_FA, does the job). Also writes the 10 ms RMS envelope
   used for every cut edge. GPU: see "GPU" below.
3. **Choose the takes:** `py\cut.py review` -> a word-id transcript; `cut.py cands` -> retake candidates; write `data\drops.txt` (word-id
   ranges + reason) and `data\cutsrc.txt` (hand cuts in source seconds). Keep the last complete take unless an earlier one is cleaner.
4. **Build the cut:** `cut.py build` -> `data\keep.json`, `ppro\plan.jsx`, `data\edit_words.json`. Edges come from the envelope, never from
   whisper times. Place with `ppro\sv_edit.jsx` (`SV.clearAroll`, `SV.place(i0, i1)` in batches, `SV.check`).
5. **QA the cut** before any graphics: `py\qa.py audio | transcribe | text`: gaps, silences > 0.3 s, sound at cut edges, leftover doubles in a
   fresh transcript of the EDITED audio, every script checkpoint in order. Repeat until clean (7 Years took five rounds).
6. **Cue sheet** (`py\cues.py`, exec'd by `py\gfx.py`): one cue per graphic, anchored to spoken phrases with `find("phrase", after)`; gfx.py
   snaps each start back to the A-roll cut that contains it and shifts the inner times, writes `data\gfx_spec.json`. Re-cut = re-run gfx.py.
   Cue only the important lines and eyes-down moments (house rule), each element on the word that names it.
7. **Build in AE** (`ae\build_all.jsx`, optional `ONLY = [...]`; `lib.jsx` + `builders*.jsx` templates). Comps are rebuilt IN PLACE under the
   same name so Dynamic Link stays valid; `lib.jsx` resets each comp's work area (Dynamic Link plays the work area). Stills:
   `ae\stills.jsx`, `vis_stills.jsx`, `seq_stills.jsx` -> `review\`; `py\static_check.py` finds empty starts and static stretches.
8. **Place:** `ppro\place.jsx` (`PL.importSome` in batches - ~100 comps in one `importAEComps` call outlasts the bridge;
   `PL.placeComps`, `PL.checkComps`). V2 full-screen, V3 overlays.
9. **SFX:** `py\sfx.py` levels copies of the source files to 21 dB under the dialogue's median 100 ms level and writes `data\sfx_cues.json`
   from the spec (whoosh peak at start + 3 f, hit at + 6 f on lesson cards, pop at + 1 f / + 12 f); `PL.importSfx`, `PL.placeSfx`, `PL.checkSfx`.
10. **Final checks:** `py\final_check.py` (short A-roll clips, flashes between graphics, brand colours in the stills), Premiere frame exports
    of the composite, then the reviewer pre-flight in `sean-channel-style`.

## A review round (the safe order)

1. Back up `.prproj` and `.aep`; Save As the next `_V` number (or a new sequence). Read every note first.
2. **Export the live timeline** (`SV.export()`) and compare it with your last export. Differences are the editor's work: adopt them
   (`py\sync_timeline.py` rewrites keep.json, edit_words.json and plan.jsx from the live V1, keeping `*_before_user_edit.*` copies).
   A failing `SV.check` usually means a hand edit, not a bug.
3. Cuts first, then graphics (`cues.py` -> `gfx.py` -> `build_all.jsx` with `ONLY`), then placement, then SFX.
4. A comp that gets **longer** must be **renamed** (new name, fresh import): Premiere's Dynamic Link caches each comp's length. Shorter is
   fine - trim the clip end. Re-placing a rebuilt comp can overwrite its neighbours: check them after.
5. When asked for fewer graphics, disable (not delete) the comps and their SFX. Never switch a disabled clip back on yourself.
6. Check every changed spot on Premiere frame exports; save; update the handover note; report note by note, saying what nobody listened to.

## Traps (met on 7 Years and the user's other edits)

- **"MCP Bridge is not running" during a long call** is a heartbeat timeout: the script usually keeps running. Wait, then check (clip
  count, a check function) before retrying, or you place things twice. On 7 Years every second long call did this.
- **30 fps source in a 25 fps sequence:** Premiere floors mid-frame out-points -> 98 one-frame gaps on 7 Years. `cut.py` rounds out-points
  up and lets the next clip overwrite. Verify in-points after placing.
- **Whisper word times drift near pauses and it hallucinates doubled words** ("support support", "video, video" were ONE word). Use the
  forced-aligned times and the envelope; re-transcribe a window before dropping a "double". Untranscribed islands (a stray "Yeah.", breaths,
  lip clicks of ~7 frames) are only found by looking at the envelope.
- **Gated recordings:** silence is digital zero, so the envelope is a reliable speech detector (threshold -52 dB on 7 Years; check a new
  recording's noise floor first).
- **ExtendScript:** forward slashes in paths; ES3 only; `eval` is used to read JSON inside AE/Premiere scripts (fine through BridgeTalk and
  execute_extendscript; the AE MCP rejects scripts containing `eval`).
- **Adding tracks:** use QE `addTracks` (`PL.ensureTracks`) so new tracks go at the bottom.
- **Fonts:** check before every build (`ae\probe.jsx`): a missing font silently falls back. Montserrat was missing on 7 Years (Inter stood in).
- **After Effects 2026 crashes** on the build PC were in `RuntimeInstaller.DLL` (Adobe licensing), not in the scripts: check
  `Get-WinEvent` Application Id 1000 for the faulting module before blaming a script. Until fixed: one BridgeTalk batch at a time, save after
  each (the build library saves at the end).
- **GPU:** an 8 GB card is shared by Premiere, AE and CUDA models. Running faster-whisper large-v3 on CUDA with both apps open once hung
  Premiere for ~10 minutes. Either transcribe with the apps closed, run on CPU (7 Years used small.en on CPU + alignment: large-v3 on CPU was
  ~3 h), or - the newest instruction from the senior editor - use the GPU but save first, keep VRAM under ~6.5 GB (`nvidia-smi`) and kill the
  job if the bridge stops answering. Ask which they want.
- **Errors while the editor is watching:** stop at the first real app error, save to a new version, report the exact text. On an overnight
  run they asked for: log it, fix or skip after 3 tries, keep going.

## References

- `references\data-files.md` - what each data file holds and which script writes / reads it.
