# Tools

`pipeline\` is the complete script set of Ryan's Template video (code only: no footage, renders, caches, `.prproj` / `.aep`, venvs or
sound files). It cut the A-roll, built 7 hook and 18 body graphics in After Effects, placed them in Premiere, laid about 200 sound cues
and applied two client rounds. It is a working example to copy and adapt, not a packaged app: the scene builders describe the Template
video's scenes and are rewritten for each new video; the library, kit, placement, cut and check scripts are reusable.

## Start a new video

1. Copy `video.example.json` to `video.json` and fill in the new project folder and AE project name.
2. `python tools\new_video.py tools\video.json --dry-run`, then without `--dry-run`. It copies `pipeline\` into `<project>\_pipeline\`,
   rewrites the hard-coded project root, and lists every file that still mentions Template content.
3. Copy the SFX `.wav` files (names in `pipeline\sfx_info.json`) from the last Ryan project's `sfx\` folder - ask the senior editor.

### Hard-coded paths (what `new_video.py` rewrites and what it does not)

- Almost every script hard-codes `F:/Adobe PR X Claude/template/` (forward slashes; `A.ROOT` in `ae\lib.jsx`, `R` / `D` / `ROOT` in the
  Python files, file paths in `ppro\*.jsx`). `ae\ae_run.ps1` and `ppro\place_01b.jsx` use the backslash form. All are rewritten.
- NOT rewritten, check by hand: the AE program path in `ae\ae_run.ps1` (`C:\Program Files\Adobe\Adobe After Effects 2026\...`), the BridgeTalk
  target `aftereffects-26.0` in `ppro\aerun.jsx`, the sequence name `"Main"` (many ppro scripts), `Footage/*.mp4` (the first .mp4 found),
  the music file on A5 (the senior editor's `D:\Music` library; `ppro\music_body.jsx` only extends an existing clip), and the Template
  project file names inside one-off scripts (`place_01b.jsx` saves as `Template_V9.prproj`).
- Some code comments name the senior editor's earlier projects (Cashflow, 9 Ways, the Pierre video / allegory1, 7 Years): the pipeline
  and the SFX palette were carried over from them. They are history, not instructions.
- The Template project used a Python venv at `F:/Adobe PR X Claude/whisperx/.venv` that later broke; the system Python 3.11 with the
  packages from START HERE works for everything.

## By stage

**Transcribe (GPU; save and close Premiere / AE first, or watch VRAM)**
- `py\transcribe.py` - WhisperX large-v3 + wav2vec2 alignment of the camera file -> `data/words.json`, `audio16k.npy`, `rms10ms.npy`.
- `py\transcribe2.py` - second pass with faster-whisper (no carried context, VAD) -> `data/words_fw.json` to catch merged retakes.
- `py\flat.py` - one id per word -> `data/words_flat.json` + `data/transcript_ids.txt` (pick drops from this).
- `py\chars.py t0 dur` - wav2vec2 character timeline of a stretch (stutters, mis-aligned short words).

**Cut**
- `data/drops.txt` (word-id ranges) and `data/cuts.txt` (sub-word cuts in source seconds) - examples in `data_examples\`.
- `py\cut.py build | report` -> `ppro\plan.jsx` (`PLAN` = [source frame, duration, sequence frame] at 25 fps) + `data/keep.json`.
  Thresholds HI / LO at the top: measure them per recording.
- `py\qa_cut.py [cpu]` - renders the plan's audio and re-transcribes it; `py\qa_win.py t1 t2 ...` - doubtful joins.
- `ppro\aroll.jsx` - `AR.backup()` (Main -> Main_RAW once), `AR.clear()`, `AR.place(i0, i1)`, `AR.check()`. `ppro\plan_v4.jsx` is an older plan (example).
- `ppro\cut_range.jsx` - `CR.cut(t1, t2)`: ripple-delete a range on EVERY track (keeps the enhanced voice, graphics, SFX, music in sync).
  Run cuts from the last to the first.

**Word times on the edit**
- `ppro\export_timeline.jsx` -> `data/timeline.json` (V1 pieces + every comp on V2+). `py\edit_words.py` -> `data/edit_words.json`.

**Graphics (After Effects)**
- `ae\lib.jsx` (`PL` / `A`) - brand colours (`A.C`), Inter font picking, comp / wrap helpers (1920 inner comps wrapped 200 % into 4K),
  text, shapes, `A.shadow`, pills, kicker, icons, host precomps (`A.hostComp`, lip-synced from timeline.json), word times (`A.ws(id)`).
- `ae\ui.jsx` (`UI` / `U`) - the real-UI kit: eases, camera rig, windows, Docs / Notion / Notes, YouTube logo, cursor + click, morph card,
  phone feeds, cue log. See the `real-ui-motion` skill.
- `ae\build_hook.jsx` - the 7 hook scenes (windows from word ids -> `data/hook_scenes.json`; optional `HOOK_ONLY`).
- `ae\build_premium.jsx` (BODY_01, 02) and `ae\build_premium2.jsx` (BODY_01B, 03-17) - the body scenes (optional `PREMIUM_ONLY`), read
  their windows from `data/body_scenes.json`. Format: `[name, start, end, overlay 0/1]` (see `data_examples\body_scenes.json`).
- `ae\build_body.jsx` - the FIRST (box-style) body build, superseded. Keep it for its `DEF` table: it computes the body windows from word ids
  and writes `data/body_scenes.json`. Running it also rebuilds the old box comps, so for a new video write the windows table from it
  without building, or ask the senior editor how the windows were re-derived after the round-2 cuts (not recorded).
- Run wrappers: `ae\run_premium1.jsx`, `run_premium2.jsx` (globals `P2` list, `P2TAG` cue file tag, `P2DIR` stills folder), `run_all_premium.jsx`,
  `run_rev2_*.jsx`, `run_rev3*.jsx` (a whole client round), `run_batchA-E.jsx`, `run_h*.jsx`, `run_body.jsx`, `run_hook_stills.jsx` - examples.
- Stills: `ae\stills.jsx` (global `STILLS = [[comp, sec], ...]`, `STILLS_DIR`), `stills_hook*.jsx`, `stills_rev2_hook.jsx`, `stills_fontcheck.jsx`;
  contact sheets `py\sheet_plain.py <dir>` (plain), `py\sheet.py` / `py\sheet_body.py` (overlays over the host - their framing is the OLD
  centred one; update to 118 % / 0.546 before relying on them).
- Preview render: `ae\render_preview.jsx` (global `PREVIEW`) -> silent H.264 in `_review\preview\`; mux the dialogue with ffmpeg.
- Housekeeping / checks: `ae\open_aep.jsx`, `save_aep.jsx`, `aeproj.jsx`, `info*.jsx`, `font_info.jsx`, `font_check2.jsx` (real fonts, not
  substitutes), `gpu_info.jsx` (Mercury GPU), `dbg_layer.jsx`, `dbg_still.jsx`, `run_dbg.jsx`.
- `py\lint_jsx.py` - run after every edit: finds `// comment` lines that swallowed code.
- Run AE scripts: from Premiere `ppro\aerun.jsx` (`aeRun` blocking, `aeAsync` + poll `ae\wait_out.ps1`), or `ae\ae_run.ps1` without Premiere.

**Premiere placement**
- `ppro\place_ae.jsx` - `PA.importComps(names)` (Dynamic Link, bin `_AE_COMPS`), `PA.place([[name, start, end]], vIdx)` (sets exact ends).
- `ppro\place_body.jsx` - all body comps from `body_scenes.json`; `ppro\place_01b.jsx` - one added comp in a gap (pattern for single adds).
- `ppro\qc_dump.jsx` -> `data/qc_timeline.json`: every clip of Main (times, in/out, enabled, offline, V1 framing). Diff it before any change.

**Sound**
- `py\sfx_hook.py` -> `ppro\sfx_hook.jsx` (hook cues, generated); `py\sfx_body.py` -> `ppro\sfx_body.jsx` (first body plan, superseded);
  `py\sfx_premium.py` -> `ppro\sfx_premium.jsx` (body cues from the builds' cue logs, generated).
- `ppro\place_sfx.jsx` (`SX.importAll`, `SX.place`, `SX.clear` - careful, it removes all palette clips), `ppro\place_sfx_prem.jsx`
  (`PREM.clearBody`, `PREM.place`, `PREM.check`), `ppro\check_sfx_body.jsx` (read-back).
- `pipeline\sfx_info.json` - duration, peak time and loudness of each SFX file (used to align whoosh peaks and set gains).
- `ppro\music_body.jsx`, `ppro\music_fix1.jsx` - extending a song across the body at its own quiet breaks (the senior editor later removed
  the body music; only use when asked).

**Data examples (`data_examples\`)**: `hook_scenes.json`, `body_scenes.json` (V11 windows), `drops.txt`, `cuts.txt`, `premium_sfx_REV3.json` (a cue log).

## What each tool needs

Windows; Premiere Pro 2026 and After Effects 2026; Python 3.11 with numpy, Pillow, torch + torchaudio (CUDA), whisperx, faster-whisper;
ffmpeg on PATH; Node.js and the Premiere MCP (see START HERE); Inter installed (both the Inter 4 statics and the Google "Inter 18pt" statics
are accepted).
