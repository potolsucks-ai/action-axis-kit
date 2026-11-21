# tools/: reusable scripts from Amboras 1 and Amboras 2

These are copies of the real scripts used on the two delivered videos, plus the analysis tools from the old amboras-style skill and the house motion kits.
- Code only: no footage, renders, caches, `.prproj`/`.aep` or venvs.
- They were scanned for secrets: no API keys, tokens, passwords or e-mails. Machine-specific and session paths were replaced with `/PATH/TO/...`, `./ocrb` or `ffmpeg`.

**Every script still contains the old project's paths, sequence names, track numbers and frame numbers.** Read the "change before use" table, and ask Claude to adapt a script to your project before running it.

## Setup
```bash
python3 -m venv venv && venv/bin/pip install -r tools/requirements.txt
```
- ffmpeg must be on PATH.
- **AE scripts load the house motion kit from `~/.claude/skills/smooth-motion/smooth_kit.jsx`.** Either copy `.claude/skills/house-smooth-motion/` to `~/.claude/skills/smooth-motion/`, or change that `$.evalFile` line to the kit's absolute path.
- **OCR helper:** `ph.py` calls a compiled `ocrb` binary that was not kept. Build it from the Swift sources (macOS, Xcode CLT), then set `OCRB` in `ph.py` to its path:
  ```bash
  swiftc -O tools/graphics/ocr/ocr.swift -o tools/graphics/ocrb
  ```
  `words.swift` and `ocrpx.swift` are the word-box and pixel variants.
- **Premiere chain:** copy the Premiere scripts into your project's `PR/Scripts/` in one flat folder, then set `__D` in `chain.jsx` to that folder. The scripts are `place/*.jsx`, `place/main_chain/*.jsx`, `graphics/scr_a1_callouts.jsx`, `graphics/scr_spot.jsx` and `revisions/scr_rev*.jsx`. `chain.jsx` loads them by name, in order.

## Scripts by stage

| Stage | Script | What it does | Needs |
|---|---|---|---|
| **analysis** | `analysis/analyze.sh` | analyses a reference or a render: 540p proxy, contact sheets, cut signal, bursts, **EBU R128 loudness**, mlx-whisper word transcript | ffmpeg, venv |
| | `analysis/signal.py`, `colors.py`, `rows.py`, `bbox.py`, `camera.py`, `strips.py` | per-frame cut detection, callout colour counts, frame rows at cuts, element bbox (pop curves), virtual camera, frame strips | cv2, numpy |
| **transcribe** | *(no script)* | used: `mlx_whisper` CLI, model `mlx-community/whisper-large-v3-turbo`, word timestamps, language en, temperature 0, on 16 kHz mono from ffmpeg. The same call is in `analyze.sh` and `qc/cut_qa.py` | mlx-whisper |
| **cut** | `cut/edl2.py` + `cut/spec.example.txt` | word timings + cut spec + 5 ms envelope → frame-exact EDL; removes fillers and doubles, trims silence (−58 dB, max 0.26 s) | numpy; **you must make `env5ms.npy`** (5 ms dB envelope of the dialogue; no generator survived) |
| | `cut/place_xf.jsx` | lays the EDL frames onto V1/A1 of `Main` with 2 f Constant Power crossfades, self-checks | Premiere + QE |
| **place** | `place/scr_lib.jsx` | core Premiere helper `SC.*`: frames/ticks, import, put clip, Motion/Crop/effects, track lanes, stills, highlights, covers, markers, grabs | Premiere |
| | `place/chain.jsx` | loads the whole Premiere library (each MCP call starts fresh) | – |
| | `place/scr_main_place.jsx` | `MP.*`: baked zooms, webcam PiP copies with Rounded Crop, 118 % punch-ins | scr_lib |
| | `place/scr_ab_build.jsx` | A/B section build: Mosaic privacy `AB.pix`, box, highlight, typing covers. Its helpers are used everywhere | scr_lib, scr_main_place |
| | `place/scr_pixelate.jsx` | turns every privacy blur into the standard Mosaic 96/80/20 | scr_lib, scr_ab_build |
| | `place/scr_cutaways.jsx` | full-frame A-roll cutaways where he looks at camera | a head-pose window list (the Apple Vision pose script was not kept) |
| | `place/scr_fs_place.jsx` | places AE full-screen comps on V26 and disables (not deletes) what they replace | Premiere |
| | `place/still.sh` | exports the exact 30 fps source frame of a recording as `B_mmss_ff.png` | ffmpeg |
| | `place/amb_snap.jsx` | (AE) shifts or retimes a comp so its clip lands on an A-roll cut | AE |
| | `place/examples/scr_r2_build.jsx` | worked example of a full body section on Main: real recording, exact holds, word-synced highlights | chain |
| | `place/main_chain/*` | the other files `chain.jsx` loads (round builds, house-curve keys `N3.house`, dB helper `N4.db`, fixed-point zoom `N5.zoomAt`) | chain |
| **graphics** | `graphics/ae/hk_lib.jsx` | AE helper `HK.*`: palette, cards, pills, text, riseIn/settleIn, board, camera, orange wipe; house curve | smooth_kit |
| | `graphics/ae/bd_lib.jsx` | body overlay helpers `BD.*` | hk_lib |
| | `graphics/ae/hk_wipes_v2.jsx` | orange band wipes on the measured curve | hk_lib |
| | `graphics/ae/examples/hk_v3_hook_a1style.jsx` | full hook build in the approved style (pattern) | hk_lib |
| | `graphics/ae/examples/snap_smooth7.jsx` | screenshot snaps, final approved form (pattern) | hk_lib |
| | `graphics/ae/examples/fs_muse_v3.jsx` | full-screen explainer scene (pattern) | hk_lib |
| | `graphics/ae/examples/bd_r3_overlays.jsx` | outro recap + CTA copy (pattern) | bd_lib |
| | `graphics/ae/examples/amb_build.jsx`, `v5_tease.jsx` | Amboras 1 explainer/outro builder and LATER IN THE VIDEO tease (patterns) | smooth_kit, v4_lib |
| | `graphics/ae/amb_run.jsx`, `amb_textevo.jsx`, `amb_tracking.jsx`, `amb_reveal.jsx` | A1 runner; word-reveal text animator; tracking −50 + re-spacing; prompt reveal | AE |
| | `graphics/ae/cta_extract.jsx` | copies a CTA comp out of a **scratch copy** of an old .aep | AE |
| | `graphics/ae/amboras_ae_presets.jsx` | measured reference presets (16/93). **Reference only; the house curve wins** | AE |
| | `graphics/ae/smooth_kit.jsx`, `smooth-lib.jsx` | house motion `SM.*` + `SM.audit`; graph-editor library + `qc()` | AE |
| | `graphics/scr_spot.jsx` + `spot_mattes.py` | yellow spotlight highlights (dim 45 % + `#F0DD1B` frame) in Premiere | scr_lib, cv2, ffmpeg |
| | `graphics/scr_a1_callouts.jsx` | restyles boxes to the A1 standard (red box; **not used now; one yellow colour**) | scr_lib |
| | `graphics/stills_clean.py` | clean-plates held stills so no live UI shows in a freeze | numpy, ffmpeg |
| | `graphics/ph.py`, `wb.py`, `ocr/*.swift` | phrase and word boxes on a still (to place highlights) | ocrb, ffmpeg |
| **sound** | `sound/scr_hook_audio.jsx` | hook SFX grammar + BGM at −30 dB with a 1 s fade | chain; your SFX/BGM files |
| **QC** | `qc/cut_qa.py` | re-transcribes the cut in windows, diffs it with the expected text, finds pops and repeats | mlx-whisper |
| | `qc/dump_clips.jsx` | dumps every enabled clip in a frame range | scr_lib |
| | `qc/audit_linked.jsx` | `SM.audit` on every comp Premiere links | smooth_kit |
| | `qc/grab_frames.jsx` | saves PNG frames of comps | AE |
| | `qc/qc_upscale.jsx`, `qc_text_dump.jsx`, `v4_lib.jsx` | flags upscaled images; dumps all on-screen text for a spelling check | AE |
| | `qc/ae_cleanup.jsx` | lists or removes comps no linked comp uses. **Dry run first; delete only if the senior editor asks** | AE |
| **revisions** | `revisions/scr_rev1.jsx`, `scr_rev2.jsx` | Frame.io round fixes on Main: `RV.*` helpers, `R2.arch` ARCHIVE-not-delete, crop-to-web-page preset | chain |
| | `revisions/hk_rev3.jsx` | AE-side round: edits in place, ARCHIVE layers, keeps Dynamic Link | hk_lib |
| | `revisions/amb_cutcomp.jsx` | after a dialogue cut, shifts every key after frame A by N and shortens the comp | AE |

The most useful order for a new video:
1. `analyze.sh`
2. whisper
3. `edl2.py`
4. `place_xf.jsx`
5. `cut_qa.py`
6. `scr_lib` / `scr_main_place` / `still.sh`
7. `hk_lib` + hook pattern + `hk_wipes_v2`
8. `scr_spot` / `scr_pixelate`
9. `scr_hook_audio`
10. `audit_linked` / `grab_frames`
11. `scr_rev2` / `hk_rev3` for rounds

## Change before use (hard-coded values)

**Shared by all Amboras 2 Premiere scripts:**
- sequence name **`Main`**
- 23.976 (`SC.TPF = 10594584000`) and 3840x2160 (`scr_lib.jsx` lines 8–10)
- recordings at 30 fps
- every frame number is a frame of the Amboras 2 locked cut

**Amboras 1 scripts** point at `/Volumes/1TB /Action Axis/Amboras/AE/...`, a folder that no longer exists.

| File | What to change |
|---|---|
| `scr_lib.jsx` | `SC.ROOT = "/Volumes/1TB /Action Axis/Amboras/Amboras 2/"`; the **track map** (lines ~116–123: `SC.T`, `SC.LAST=22`, `SC.T.cut=24`, `SC.T.ov=26`); bins "PR Assets/Solids/Stills/Screen Recordings"; recording `Screen Recording/2026-10-16 Dr Squatch Full Store Rebuild - Amboras - 4K.mp4`; red `[200,0,1]` |
| `chain.jsx` | `__D` folder; the load list |
| `scr_main_place.jsx` | `MP.PROMPT=[1067,1560,1.8]` view; PiP track and values (scale 45, pos 3406/1682, crop 25.81/27.89/7.31/2.16, roundness 11); **line ~162 removes all clips on A3**, which is dangerous if A3 is used |
| `scr_ab_build.jsx` | `AB.FILE="Screen Recording/drsquatchdotsabtest.mp4"`; view presets; frames 12691–15017 |
| `scr_pixelate.jsx`, `scr_a1_callouts.jsx`, `dump_clips.jsx` | sequence `Main` |
| `scr_spot.jsx`, `spot_mattes.py` | `SP.LIST` box frames; matte folder `…/Amboras 2/PR/Assets/Spotlight/`; box rects; web-page x ≥ 1155 |
| `scr_cutaways.jsx` | `CA.V=24` (V25); `CA.WIN` frame windows |
| `scr_hook_audio.jsx` | `Audio/` file names and dB table; `HA.EV` hook event frames (0–1321); BGM fade 1297–1321; tracks A2–A7 |
| `scr_fs_place.jsx` | `FS.LIST` comps and frames; ROOT; tracks V26/V27 |
| `scr_rev1.jsx`, `scr_rev2.jsx` | whole files are frame-specific examples; reuse the helpers at the top. `scr_rev2.jsx` redefines the global `R2` (clashes with `scr_r2_build`); `R2.PAGE` crop preset; sequence `A-Roll` |
| `place_xf.jsx` | `E=[[878,1008],…]` frame list; project item `A-Roll`; sequence `Main` |
| `edl2.py`, `cut_qa.py` | data folder; `words2.json`, `env5ms.npy`, `nest16k.wav`; FPS 24000/1001; silence thresholds −58/−64 dB |
| `still.sh` | recording path; output `…/Amboras 2/PR/Assets/Stills`; `~/.local/bin/ffmpeg` |
| `stills_clean.py` | stills folder; still names and rects |
| `hk_lib.jsx` | smooth_kit path; `HK.ROOT="/Volumes/1TB /Action Axis/Amboras/Amboras 2/AE/"`; palette (keep) |
| `bd_lib.jsx` | hk_lib path; `BD.REC` recordings folder; HL `#ECE922` and red `#C80001` (old values; use `#F0DD1B`) |
| `hk_v3_hook_a1style.jsx`, `hk_wipes_v2.jsx`, `fs_muse_v3.jsx`, `snap_smooth7.jsx`, `bd_r3_overlays.jsx`, `hk_rev3.jsx` | lib and log paths; comp names (`HK00_Hook_Master`, `HK02_Articles` …, `FX_SnapA1Smooth_03966`, `CTA_LinkedComp03`, `OT_Outro`); Main frames; wipe frames 388/646/719/726/953/958/1295 |
| `audit_linked.jsx`, `ae_cleanup.jsx` | the `LINKED` comp lists (17 / 23 A2 comps); log path |
| `grab_frames.jsx` | output folder `…/Amboras 2/_review/phase11/ae/` |
| `cta_extract.jsx` | scratch copy path `/PATH/TO/SCRATCH/A1_copy.aep`; comp "Amboras Linked Comp 03"; output `AE/Assets/CTA/` |
| `amb_build.jsx`, `amb_run.jsx`, `amb_cutcomp.jsx`, `amb_snap.jsx`, `amb_textevo.jsx`, `amb_reveal.jsx`, `amb_tracking.jsx`, `v5_tease.jsx`, `qc_upscale.jsx`, `qc_text_dump.jsx` | stale A1 root `/Volumes/1TB /Action Axis/Amboras/AE/` and `…/AE/scripts/`; cfg files (`run_cfg.txt`, `cutcomp_cfg.txt`, …); comp names S01–S13, `TEASE_StoreClone_051`, `TXT_S04_AgenticCommerce`; footage `Screen Record/RidgeCloner.mp4`; `qc_text_dump` comp list `/PATH/TO/used_comps.txt` |
| `analyze.sh` | `PY=venv/bin/python` |
| `ph.py` | `OCRB` path to your built binary |

**Private data:** `place/main_chain/scr_r1_build.jsx` and `scr_notes3.jsx` pixelate an inbox and an activity panel by rectangle on still `M_0524_09`. The code holds no private text. Never copy the stills themselves.
