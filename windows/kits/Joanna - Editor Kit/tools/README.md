# Tools - map by stage

`offer\` = the real scripts of "How to Make an Offer So Good Clients Feel Stupid Saying No" (code only; no media, no data). They assume the
project layout `<root>\_work\{cut,gfx,illus}` and are copied there by `new_video.py`. **Current** = used in the final state (rev 9);
**older** = kept for reference (earlier revisions), don't start from them.

## A-roll (`offer\cut\`)

| Script | Stage | Status |
|---|---|---|
| `cpu_tx.py` | CPU faster-whisper transcript for QC | current |
| `keeps.py` | keep list: phrase ranges, last clean take per retake (Offer content!) | current, rewrite per video |
| `build_cuts.py` | keep list -> word-accurate, frame-snapped `cuts.json` | current |
| `tighten.py` | Silero VAD: dead air > 0.3 s to ~0.2 s, word edges protected -> `segs.json` | current |
| `faces2.py` | YuNet face track on proxies (framing / punch-ins) | current |
| `plan_cams2.py` | camera plan: A / A-punch 115 % / B; B while she writes; angle switch at removed pauses | current |
| `make_batches2.py` | batches for V1 (A + A1), V2 (B), V3 (B backup), `motion.json` | current |
| `place.jsx` | Premiere: place a batch (globals `BATCH_PATH`, `SEQ_ID`) | current |
| `spk.py` | ECAPA speaker check: finds the producer's voice in kept pieces | current |
| `compare_render.py`, `tx_compare.py` | prove the cut: audio windows / no lost words | current |
| `push_in.jsx` | constant 0.55 %/s push-in on every V1/V2 clip | current |
| `place_sfx2.jsx` | sound pass from `sfx_events.json` (A2-A5) | current |
| `plan_cams.py`, `make_batches.py`, `faces.py`, `spk_probe.py` | first versions | older |
| `duck.jsx` | ducks pauses -15 dB - **rejected** ("I told you to remove silences") | don't use |
| `cut_pauses.jsx`, `check_cuts.jsx` | silence cutting on a scratch sequence - stopped by the editor; deleted real words when driven by Whisper times | older, needs VAD-based cuts |

## Graphics data (`offer\gfx\`)

| Script | Stage | Status |
|---|---|---|
| `align_fa.py` | CTC forced alignment (torchaudio MMS_FA, CPU) of words on the timeline audio | current |
| `map_clock.py` | old clock -> the editor's edited timeline: `words_new.json`, `steps_new.json`, `aroll_cuts.json` | current |
| `gen_spec3.py` | the spec: execs `body.py`, `illus_scenes.py`, `ui_scenes.py`, `redesign.py`, `captions.py`, `post3.py` -> `spec3.json`, `cues3.json` | current |
| `body.py`, `redesign.py`, `illus_scenes.py`, `ui_scenes.py`, `captions.py` | the scenes of the Offer video (examples of every pattern) | current, rewrite per video |
| `post3.py` | snap to A-roll cuts, close gaps, captions, first-visible frame, min lengths | current |
| `gen_spec.py`, `illus.py` | rev 1-4 spec | older |
| `sfx_match.py`, `sfx_pick.py` | match SFX candidates to the reference's own SFX stem | current (method) |

## After Effects (`offer\gfx\ae\`)

| Script | Stage | Status |
|---|---|---|
| `lib_j.jsx` | brand + primitives (text, line, pill, rect, count, image, string, ease, reveal, push) | current |
| `kit2.jsx` | composites: roadmap2, dots, people, browser, gauge | current |
| `build_spec.jsx` | generic interpreter: spec scene -> comp (all element types incl. `bar`, groups, cameras) | current |
| `run_groups.jsx` | rebuild the comps in `out/only_groups.json` inside each small `ae/V3/<group>.aep`, save | current |
| `frames.jsx` | QC PNGs from `out/frames.json` -> `stills/qc` | current |
| `make_splits.jsx` | split a big master .aep into small per-group projects | current (once per video) |
| `list_comps.jsx`, `test_kit.jsx` | helpers | current |
| `run_build.jsx`, `run_v3*.jsx`, `run_split.jsx`, `run_c05.jsx`, `run_u.jsx`, `run_illus.jsx`, `stills*.jsx`, `make_illus_aep.jsx`, `open_v3_frames.jsx` | earlier runners | older |

## Premiere placement (`offer\gfx\ppro\`)

| Script | Stage | Status |
|---|---|---|
| `snapshot_timeline.jsx` | timeline -> JSON (global `SNAP_OUT`); run before every placement | current |
| `place3.jsx` | import from the group .aep into `_AE_GFX3` and place all cues (V5/V6/V7) | current |
| `place_one.jsx` | import + place one comp (`P_N`, `P_AEP`, `P_TI`, `P_T0`, `P_T1`); refuses a busy slot | current |
| `place_cta.jsx` | the one-off it was generalised from | older |
| `place_gfx.jsx`, `place_sfx.jsx` | rev 1-4 placement / the rejected stinger SFX | older |

## Illustrations (`offer\illus\`)

`charcoal.py` (rembg cut-out photo -> rubbed-charcoal figure), `blue3d.py` (constructed shaded blue objects), `illus2.py` (blue-ify a photo
object; batch of the Offer scenes), `blue_parts.py` (torn-paper crayon parts). Sources: Pexels photos, credited in
`assets\illus\src\credits.txt`. rembg model cache on the project drive.

## Python packages

`numpy pillow soundfile faster-whisper torch torchaudio silero-vad rembg opencv-python pymupdf` (+ `speechbrain` for `spk.py`). ffmpeg on PATH.
