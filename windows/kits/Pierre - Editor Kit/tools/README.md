# Tools

Code only (no media, renders, caches, projects or venvs), copied from the allegory1 project:

- `video1_100k_youtube\` = `allegory1\_pipeline\` (Video 1: ae, ppro, py, test, PowerShell helpers, `RUNBOOK.md`, `_gfx\` circle
  matte / ring / shadow PNGs). Backup copies (`*_before_*`, `*_dark_backup*`) and generated output (`data\`, `ae\out\`) left out.
- `video2_content_team\` = `allegory1\V 2\_pipeline\` (Video 2: ae + ae\parts, ppro, py, test, wait scripts; `assets\hook_dotgrid.png`).
- `data_examples\` = small data files that show the formats: V1 scene plan (`scenes_final.json`), V1 impact spec, V1 client-note map,
  V2 placement list and clip dump.

They are working examples to copy and adapt, not a packaged app. Scene files describe those videos' scenes; engines, Premiere
scripts and audio/SFX/subtitle tools are reusable. **Video 2's pipeline is the newer one: start from it.**

## Before you run anything: hard-coded paths and names

| What | Where it appears | Change to |
|---|---|---|
| `F:/Adobe PR X Claude/allegory1/...` (V1 root, `_pipeline`, `_sfx_used`, `ae`, `Footage`, `_proofs_png`) | ~850 places, most in generated `ppro\sfx_*.jsx` | the new video's folder |
| `F:/Adobe PR X Claude/allegory1/V 2/...` | V2 scripts | the new video's folder |
| `F:\Adobe PR X Claude\whisperx\.venv\Scripts\python.exe` | docs / how scripts were run | your venv |
| `C:/Users/nayee/AppData/Local/Temp/premiere-mcp-bridge` and `.../Temp/claude/...` scratch folders | `lastresp.ps1`, `waitresp.ps1`, `watchdog.ps1`, a few py | your `%TEMP%` |
| `D:/Botanica v4 520+ SFX ...` | `video2_content_team\py\sfx_index.py` | your Botanica V4 folder |
| `F:/New folder (2)/Adobe Premiere Pro 2026/` | `video2_content_team\ppro\export_v2.jsx` (export presets) | your Premiere install |
| `C:/Windows/Fonts/Inter-SemiBold.ttf`, `consola.ttf`, user font folder | storyboard / mockup drawing in py | your font paths |
| sequence names `Pieree_EDIT`, `Pierre_500KContentTeam_02_EDIT`, project `Pieree.aep`, `Pierre 2.aep`, sequence ids | ppro/ae scripts | the new names (take projects/sequences by name, never `app.project` blindly) |
| BridgeTalk target `aftereffects-26.0` (V1) / `aftereffects` (V2) | `ppro\aerun.jsx` | `aftereffects` |

Run Python with `-I` and the video's `_pipeline` folder as working directory. Premiere scripts are loaded with
`$.evalFile(...)` inside an IIFE through `execute_extendscript`.

## By stage (V2 paths unless marked V1)

**Recon, backup, smoke test**
- `ae\smoke_info.jsx`, `smoke_comp.jsx`, `smoke_clean.jsx`; V1 `ae\check_a1_create.jsx` ... `check_c2_cleanup.jsx`, `ae\probe_ae.jsx` (API + fonts).
- `ae\open_project.jsx` - opens the .aep only if AE shows an empty Untitled project. `ae\v1_inspect.jsx` - read-only style study of
  an earlier .aep (palette, type, easing) into JSON.
- `ppro\aerun.jsx` - `aeRun` / `aeAsync` (Premiere -> AE by BridgeTalk). V1 `ae\wait_out.ps1`, V2 `waitb.sh`, `waitone.sh` - wait for an AE result file.
- V1 `watchdog.ps1` (dialogs + bridge heartbeat), `lastresp.ps1`, `waitresp.ps1` (the real answer after a heartbeat stall). Read-only.

**Transcribe and paper edit**
- `py\transcribe_src.py` (faster-whisper), `fmt_transcript.py` (merge with WhisperX times -> words.json + readable TC transcript).
- `py\envelope.py`, `envpeek.py` (10 ms loudness, pauses), `retx_clip.py` (beam-5 re-check of a window), `inspect_word.py`, `lines_idx.py`.
- `py\build_cut.py` (paper edit -> frame-accurate cut.json), `cut_decisions.py` (moves, profanity, claims -> md), `cut_diff.py`.
- V1 `py\paperedit.py`, `qa_audio.py`, `inspect_edit.py`, `probe_gaps.py`, `gen_plan.py`.

**Cut and framing in Premiere**
- `py\make_plan.py` -> `ppro\cut_plan.jsx`; `ppro\assemble_v2.jsx` (ASM.place / verify / frame / xfade / clear).
- `py\face_track.py` (face position per clip), `py\render_cut_audio.py` (offline render of the cut), `py\qa_cut.py` (proof checks).
- `ppro\read_timeline.jsx` (dump V1/A1 after the editor's changes) -> `py\edit_words_actual.py` / `retime_v2.py` (words on the real timeline), `words_at.py`.
- V1 `ppro\assemble_edit.jsx`, `xfade.jsx` (QE crossfades), `hook_framing.jsx`, `layout_circle.jsx` (face circle with Track Matte Key + `_gfx\`),
  `camfull.jsx` (full-frame host copies), `inventory.jsx` (read-only timeline inventory), `clean_old.jsx`.

**Dialogue**
- `py\chain_test.py` (try ffmpeg chains: LUFS, peak, LRA). V1 `ppro\audio_chain.jsx`, `py\render_dialogue48.py`, `render_preview_audio.py`.
- Muffled lav: `py\muffle_scan*.py`, `muffle_words2.py`, `tilt_timeline.py`, `ltas.py`, `retake_search.py`, `verify_retakes.py`, `alt_takes.py`,
  `plan_swaps.py`, `restore_lib.py` + `restore_all.py` / `restore_pass2.py` / `restore_pass3.py`, `local_check.py`, `demo_*.py` (A/B files).

**Graphics (After Effects)**
- Engine: `ae\v2_lib.jsx` (palette, ease, CTRL_ null, tokens, `L.CUT`, `L.NOSTEP`), `ae\kit2.jsx`, `ae\ui_kit.jsx` (real Slack / phone /
  browser / dashboard pieces), `ae\aroll_master.jsx` from `py\make_aroll_master.py` (the A-roll replica for host cards).
- Scenes: `ae\scenes_hook.jsx` (H01-H07), `scenes_b1..b11.jsx` (S08-S36), `scenes_steps.jsx` (STEP01-06), `ae\parts\*.jsx`
  (Slack scenes, dashboard chrome, creator chips, counter). `run_chain*.jsx` = several batches in one call (do NOT use: one batch per message).
- In-place fixes: `ae\fix16.jsx` (patches comps the editor touched). Probes: `probe_*.jsx`. Stills: `ae\snap.jsx`, `py\sheet.py`.
- Mockups / storyboards: `py\sb_lib.py` (V2), V1 `py\hook_storyboard.py`.
- Dry run: `node test\mock_ae2.js ae\scenes_bN.jsx` (V1: `test\mock_ae.js`, `nofade_test.js`).
- V1 data-driven engine: `ae\build_scenes.jsx` + `ae\lib.jsx` (own JSON serializer), `py\scenes_spec.py` -> `data\scenes_final.json`,
  `scenes_extra*.py`, `scenes_rev*.py`, `scenes_place*.py`, `remap_spec.py`; `ae\build_hook.jsx`, `build_impacts.jsx` (older dark cards),
  `build_portrait.jsx`, `nofade_lib.jsx` (no-fade patch), `build_subs.jsx` (old AE subtitles).
- V1 board (Miro): `py\miro_scan.py`, `board_shots.py`, `board_static.py`, `board_plan.py`, `board_frames.py`; `ppro\board_cam.jsx`,
  `board_apply.jsx` (camera keys on board clips), `ae\build_board_hl.jsx` + `ppro\board_hl_place.jsx` (dim-and-outline highlights).

**Placing in Premiere**
- `ppro\place_v2.jsx` (import by Dynamic Link + place), `place_all.jsx` (re-place from a placement list, clip ends explicit),
  `read_gfx.jsx` (dump V2/V3), `verify_save.jsx` (check every clip, then Save As), `export_frames.jsx` (stills).
- V1 `ppro\place_layers.jsx`, `scenes_place*.jsx`, `impacts_place.jsx`.

**Sound**
- `py\sfx_index.py` (Botanica index: duration, onset, peak time), `ae\read_events.jsx` (read-only key events of every comp),
  `py\sfx_plan.py` (cue list), `ppro\place_sfx.jsx`, `check_sfx.jsx`, `sfx_gain.jsx`, `py\sfx_mixcheck.py` (levels vs dialogue).
- V1: `py\sfx_cues.py`, `sfx_body_v2.py`, `sfx_scenes*.py`, `sfx_rev*.py` -> generated `ppro\sfx_*.jsx`.

**Subtitles**
- `py\subs_v2.py` (SRT from mapped words), `subs_v3.py` + `subs_v3_build.py` (re-transcribe the edited audio inside the stretches,
  no-gap SRT), `subs_v3_range.py` / `subs_v3_build_range.py` (one extra stretch), `ppro\read_subs_gfx.jsx`. V1 `py\subs.py`.

**Check and deliver**
- `ppro\export_v2.jsx` (script exports, presets), V1 `qa_export.sh` (black frames, freezes, drop-outs, loudness on a render),
  V1 `py\render_preview_video.py` (ffmpeg preview of a planned cut, not the Premiere edit).

## What each tool needs
Windows; Premiere Pro 2026 + After Effects 2026; Python 3.11 with numpy, Pillow, scipy, faster-whisper, whisperx, torch (+CUDA);
ffmpeg/ffprobe on PATH; Node.js (mock dry runs); the premiere-pro MCP; Inter installed; Botanica V4 for sound.
