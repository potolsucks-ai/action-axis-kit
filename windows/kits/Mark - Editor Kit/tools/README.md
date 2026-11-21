# Tools

The real build code of Mark Edler's videos (code and small configs only: no footage, renders, caches, audio, .prproj or .aep). It is a working
engine to copy and adapt, not a packaged app: the spec and builder files describe each video's own scenes and are rewritten per video;
the libraries, cut, placement, SFX and ripple scripts are reusable.

| Folder | Video | Status |
|---|---|---|
| `eight_levels\` | the 8 Levels of Business in 12 Minutes (24 Oct 2026, V7) | **newest engine - start here** (post-reset: faster-whisper + MMS_FA, Plex Mono 2.5.0 names, no-entrance mode, word-exact recue, dialogue rider) |
| `nine_ways\` | 9 legal ways to pay less tax (19 Oct 2026, V9) | the template-library engine (`TPL.*`), silence ripple; needs whisperx for its transcription |
| `cashflow\` | If you don't know cash flow (16-17 Oct 2026, V21) | first engine: REF/NOW time bases, gap closing, snap-to-cuts, the practical number visuals (`viz_lib`, `viz2_lib`), SFX layers |
| `eight_levels_first_take\` | the earlier 8 Levels recording (Oct 2026, paused) | audio repair of a clipped recording, nest-based audio swap, refine-from-a-looser-cut |

## Start a new video

1. Make the project folder (camera file in `Footage\`), create the Premiere project with sequence `Main` (1920 x 1080, 25 fps) and an empty
   AE project.
2. Copy `video.example.json` to `video.json` and fill it in (project root, .aep name, engine, camera file name).
3. `python tools\new_video.py tools\video.json --dry-run`, then without `--dry-run`. It copies the engine into `<root>\_pipeline\`, rewrites
   the old project root, .aep name and camera file name, and lists every file that still describes the old video (rewrite those).
4. Copy the prepared SFX .wav files (`page_a/b/c`, `cap_a/b`, `marker_1..4`) from the last Mark project's `sfx\` folder into `<root>\sfx\`.

## Hard-coded things to know

- Every script carries its project root as an absolute path (`F:/Adobe PR X Claude/<video>/...`); `new_video.py` rewrites them. Check
  anything it reports.
- Sequence name `"Main"` (Cashflow: `"Cashflow"`), camera item name, AE BridgeTalk target `"aftereffects-26.0"` (`ppro/aerun.jsx`; change
  for another AE version), font PostScript names (`ae/lib.jsx`).
- `ppro/silence_ripple.jsx` `SR.SKIP_A` = the music track index never razored (9 Ways: 5 = A6; 8 Levels: -1, no music).
- `eight_levels\ppro\dialogue_swap.jsx`: the original had a single-backslash path (broken escapes in a JS string); this copy uses forward slashes.
- `sfx\sfx_brief_pick.json` holds the SFX source paths on the senior editor's drives (`D:/Botanica v4 ...`, `F:/1000 sfx by WoneX/...`).
- Python ran from `F:\Adobe PR X Claude\whisperx\.venv`; that venv broke in the PC reset. Install the packages from START HERE.
- In spec data the colour key `"lime"` is a legacy name for the amber accent (`C.acc`). `A.softShadow` exists in `lib.jsx` but must not be
  used (no shadows).

## By stage (`eight_levels\`; the same names exist in `nine_ways\` unless marked)

**Transcribe** (GPU with the Adobe apps closed, or CPU)
- `py/transcribe.py` - faster-whisper large-v3 batched + torchaudio MMS_FA alignment -> `data/words.json`, `words_flat.json`, `rms10ms.npy`,
  `transcript_ids.txt`. (9 Ways / Cashflow versions use whisperx.)
- `py/transcribe2.py` - unbatched cross-check -> `data/words_fw.json` (catches merged retakes; settles "doubled" words).

**Cut the A-roll**
- `data_examples/drops.txt` - the drop list format (word-id ranges with comments).
- `py/cut.py build | report` - tight cut from the loudness envelope -> `ppro/plan.jsx`, `data/keep.json`, `keep_report.txt` (hook params tighter).
- `py/qa_cut.py [cpu]` - renders the planned audio, re-transcribes, diffs.
- `ppro/aroll.jsx` - `AR.backup()` (Main_RAW), `AR.clear()`, `AR.place(i0, i1)`, `AR.check()`.
- Cashflow: `py/cutlist.py`, `py/edges.py`, `py/qa_audio.py`, `ppro/cf_edit.jsx` (same idea, first version).

**Timeline data**
- `ppro/export_timeline.jsx` - the placed timeline -> `data/timeline.json` (re-export after every change).

**Graphics (After Effects, Dynamic Link)**
- `ae/lib.jsx` - theme tokens (`A.C`), fonts (`A.ps`), easing (`A.EIN` / `A.EOUT`, `A.SPEED`), `A.STATIC`, `A.NOIN`, shapes, text, `A.pen`
  (red pen), `A.counter`, comp reuse (keeps Dynamic Link), placed-time maps.
- `ae/parts.jsx` (8 Levels) - host re-cut, `appleIn`, kicker, cumulative roadmap grid, staircase, price tags, pills, icons.
- `py/hook_spec.py` -> `data/hook_spec.json`; `ae/build_hook.jsx`, runner `ae/run_hook.jsx` (font check first).
- `py/body_spec.py` (+ `py/recue.py`, word-exact cues) -> `data/body_spec.json`; `ae/build_body.jsx` (`TPL.*` templates), runner `ae/run_body.jsx`.
- `ae/run_*`, `ae/stills*.jsx` - one-off runners and still exports into `_review\` (examples of how each round was run).
- `ae/fontcheck.jsx`, `ae/probe.jsx`, `ae/wait_out.ps1` (poll an AE result file).
- `ppro/aerun.jsx` - `aeRun` / `aeAsync`: run an AE script from Premiere by BridgeTalk.
- `ppro/place_ae.jsx` - `PA.importComps(names)`, `PA.place([[name, start, end]], vIdx)`, `PA.list(vIdx)`.
- `ppro/anim_select.jsx` (8 Levels) - disable chosen comps + their SFX (the density rule); list in `data_examples/anim_select.json`.
- Cashflow extras: `ae/viz_lib.jsx`, `ae/viz2_lib.jsx` (practical number scenes), `ae/full_lib.jsx` (full-screen stage + facecam PiP),
  `ae/build_banger.jsx` (host scenes built in AE), `py/snap_cuts.py` (graphics onto A-roll cuts), `py/close_gaps.py` + `ppro/close_gaps.jsx`
  (no gaps), `ae/check_fps.jsx`, `ae/check_static.jsx`.

**Sound**
- `py/sfx_hook.py`, `py/sfx_body.py` -> `ppro/sfx_hook.jsx`, `ppro/sfx_body.jsx` (cue lists); `ppro/place_sfx.jsx` (`SX.importAll`, `SX.place`,
  `SX.list`, `SX.clear`). Cashflow: `py/sfx_cues.py`, `py/sfx_more.py`, `py/sfx_brief.py` (the three layers it went through).
- `py/audio_rider.py`, `py/audio_level.py`, `ppro/dialogue_swap.jsx` (8 Levels) - level a wandering dialogue and swap it in on the A1 cuts.
- `eight_levels_first_take\py\audio_fix.py` - repair a clipped / muddy / gated recording; `swap_audio.py` + `ppro\swap_audio.jsx` - line up a
  better dialogue file by cross-correlation and relink it through a nest sequence; `refine.py`, `report.py`, `ppro\refine.jsx` - refine a
  looser cut built on a nest; `transcribe2.py` - chunked decode that resists hallucination loops on bad audio.

**Silences on a built timeline**
- `py/silence_scan.py`, `py/silence_cut.py` -> `data/silence_cuts.json`; `ppro/silence_ripple.jsx` (`SR.razor`, `SR.del`, `SR.shift`,
  `SR.music`, `SR.check`, `SR.map`).

## What the tools need

Windows; Premiere Pro 2026 and After Effects 2026; Python 3.11 with numpy, faster-whisper, torch + torchaudio (CUDA build for the GPU),
Pillow (review sheets); whisperx only for the older engines; ffmpeg on PATH; Node.js and the Premiere MCP (see START HERE); IBM Plex Mono
installed (all weights).
