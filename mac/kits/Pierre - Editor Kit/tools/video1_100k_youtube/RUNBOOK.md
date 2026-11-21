# RUNBOOK — resume after the Premiere dialog is cleared

All Premiere calls: `invoke_tool execute_extendscript` with `{"script": "(function(){ try { <LOADS>; return <CALL>; } catch(e){ return 'ERR '+e+' line '+e.line; } })();"}`
`<LOADS>` = `$.evalFile(new File('F:/Adobe PR X Claude/allegory1/_pipeline/ppro/assemble_edit.jsx'));` (+ `layout_circle.jsx`, `place_layers.jsx`, `audio_chain.jsx`, `hook_framing.jsx`, `aerun.jsx` as needed). Keep each call < 45 s.

## 0. Health
1. `verify_premiere_connection` → `list_sequences`.
2. Check `Allegory1_100kMonthYouTube_01_V1.prproj` mtime changed (the dialog's save went through).

## 1. Phase 1 assembly → V1
1. If `Pieree_EDIT` missing: `duplicate_sequence` Pieree → `Pieree_EDIT` (clearContents true). If present but not empty: remove its clips or rename it `Pieree_EDIT_old`.
2. `set_sequence_settings` Pieree_EDIT → width 1920, height 1080, frameRate 25.
3. Tracks: need 7 video + 7 audio → `search_tools add_track` / `add_tracks`, then name them (`rename_track`): V1 MIRO · V2 UNDER · V3 AROLL · V4 MATTE · V5 RINGS · V6 GFX · V7 TITLE · A1 DIALOGUE · A2 MUSIC (empty) · A3–A5 SFX · A6–A7 OBS_MIC (muted).
4. `AS.info()` → `AS.place(0,40)`, `AS.place(40,80)` … until 419 (`PLAN.length`). Check after the first chunk that clip durations match (out point exclusive). Fix with ±1 frame if needed.
5. `AS.motionFromPlan(2,"AROLL",0,400)` and `AS.motionFromPlan(0,"MIRO",0,200)`.
6. Mute A6/A7 (`audioTracks[5].setMute(1)`, `[6]`).
7. Sync check: `AS.syncAt(35)`, `AS.syncAt(200)`, `AS.syncAt(1200)` → d(miro-aroll) and d(audio-video) must be 0.00 f.
8. `save_project` → verify mtime → done = **V1 clean trim**.

## 2. Phase 2 hook → V2
1. `save_project_as` `Allegory1_100kMonthYouTube_01_V2`.
2. `aeRun('F:/Adobe PR X Claude/allegory1/_pipeline/ae/build_hook.jsx', 45)` → fix any real-AE errors (match names / properties), re-run.
3. `PL.importComps(["SCENE01_Hook","TITLE_A","TITLE_B","TITLE_C"])` → `PL.placeComps([["SCENE01_Hook",0,5],["TITLE_A",29.04,6]])`.
4. `HF.apply()` (hook A-roll pushes).
5. `PL.importSfx()` → `PL.placeSfx(0,23)` (hook cues).
6. `export_frame` at 0.5, 1.6, 4.9, 12.6, 16.2, 20.8, 28.0, 29.3 s → compare with `_review/hook_storyboard.jpg`.
7. Export `_review/Allegory1_100kMonthYouTube_V2_2026-10-09_REVIEW_HOOK.mp4` (0–32 s, low-res). Save.

## 3. Phase 3 layout → V3
`save_project_as …_V3` → `LC.importGfx()` → `LC.buildRange(0..3)` → `LC.arollRange(0..3)` (read the logged TMK param names; adjust `Matte` value if needed) → export frames at 35, 200, 1000, 1650 s vs `_review/mock_body_layout.jpg` → save.

## 4. Phase 4 impacts + body SFX → V4
`save_project_as …_V4` → `aeRun(build_impacts.jsx, 45)` (if timeout: set `IMPACT_ONLY` in chunks) → `PL.importComps([...27 names from impacts_spec.json])` → `PL.placeComps([[name, t0, 5], ...])` → `PL.placeSfx(23, 85)` → save every 5 placements.

## 5. Audio → V5
`AC.apply(0,110)`, `AC.apply(110,220)`, `AC.apply(220,330)` → export audio → `ffmpeg -i x -af ebur128=peak=true -f null -` → adjust `AC.GAIN_DB` so integrated ≈ −14 LUFS, TP < −1 dB.

## 6. QA + exports
SOP final-check list; `export_sequence` low-res `…_V5_2026-10-09_REVIEW_FULL.mp4`; update `_MORNING_REPORT.md`.
