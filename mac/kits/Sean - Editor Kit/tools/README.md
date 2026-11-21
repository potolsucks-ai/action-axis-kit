# Tools

`7years\` is a copy of the real scripts from `F:\Adobe PR X Claude\7 years if brutal trading\_pipeline\` (code and small config /
example data only - no media, renders, transcripts, caches, `.prproj` or `.aep`). It is a working example to copy into a new project's
`_pipeline\` and adapt, not a packaged app.

Run Python from the project's `_pipeline\` folder (some scripts use relative `data/` paths). Premiere scripts are run through the Premiere
MCP: `invoke_tool` -> `execute_extendscript` with `{"code": "$.evalFile(new File('<path>/ppro/sv_edit.jsx')); SV.info();"}`. After Effects
scripts are sent from Premiere with `aeAsync()` in `ppro\aerun.jsx`; poll the out file until it starts with `DONE` or `BT_ERROR`.

## Hard-coded paths and names (change all of them for a new video)

Every script carries the old project's absolute paths. Search for `F:/Adobe PR X Claude/` and `F:\\Adobe PR X Claude\\`:
- `F:/Adobe PR X Claude/7 years if brutal trading/` (in 33 files), the sequence name `Main_v2` and clip name `2026-10-17 10-45-55.mp4`
  (`ppro\sv_edit.jsx`), the AE project `AE\7 Years.aep` (`ppro\place.jsx`), the frame rates `SEQ_FPS, SRC_FPS = 25, 30` (`py\cut.py`).
- `py\sfx.py` - SFX sources in other projects: `F:/Adobe PR X Claude/If you dont know cash flow/sfx/whoosh_soft_a.wav`, `whoosh_soft_c.wav`,
  `pop_soft.wav` and `F:/Adobe PR X Claude/allegory1/V 2/sfx/ImpactHit_Hit_Impact_No_FX_1.wav`. Ask the senior editor for the team's SFX folder.
- `ae\ref_frames.jsx` - writes to `F:/Adobe PR X Claude/skills-for-juniors/sean-video-style/assets/reference-frames/_raw/` (it made the
  kit's reference frames; not needed for a new video).
- `ppro\aerun.jsx` - BridgeTalk target `aftereffects-26.0`: match the installed After Effects version.
- Generated files the scripts load but which are NOT in the kit (rebuilt per video): `ppro\plan.jsx` (by `cut.py build`), all transcripts,
  envelopes and timelines in `data\`.

## By stage

**Transcribe**
- `py\transcribe.py` - faster-whisper on the source -> `data\src.json` + 10 ms envelope + 16 kHz audio (7 Years ran small.en on CPU;
  `transcribe_medium.py` is the medium-model variant). `py\align.py` - whisperx wav2vec2 forced alignment -> `data\src_aligned.json`
  (whisperx was later removed from the build PC; replace it with another wav2vec2 aligner, e.g. torchaudio MMS_FA).
  `py\words.py` - print words around a time.

**Choose takes and cut**
- `py\cut.py review | cands | build` - word-id transcript, retake candidates, then the cut from `data\drops.txt` + `data\cutsrc.txt`
  (kit copies are the real 7 Years lists, as examples) -> `keep.json`, `ppro\plan.jsx`, `edit_words.json`. `data\wordfix.json` = hand-set word times.
- `ppro\sv_edit.jsx` - in Premiere: `SV.clearAroll()`, `SV.place(i0, i1)` (batches of ~55), `SV.check()`, `SV.export()` (timeline ->
  `data\timeline.json`), `SV.save()`.
- `py\diag.py` - envelope picture around flagged cut edges.

**QA the cut**
- `py\qa.py audio | transcribe | text` - gaps, silences > 0.3 s, sound at cut edges, leftover doubles in a fresh transcript of the edited
  audio, script checkpoints in order.
- `py\sync_timeline.py` - adopt the editor's hand edits from `data\timeline_now.json` into keep / words / plan (keeps `*_before_user_edit.*`).

**Graphics (After Effects)**
- `py\cues.py` (+ `py\cues_rev3.py`, exec'd at its end) - the cue sheet, one cue per graphic anchored to spoken phrases.
  `data\screen_ranges_edit.json` - the screen-share demo ranges kept free of full-screen graphics.
- `py\gfx.py` - runs the cues, snaps each start back to its A-roll cut, renumbers in time order -> `data\gfx_spec.json` (kit copy = the
  real 111-cue spec, as an example) + `gfx_log.tsv` + `snap_log.txt`.
- `ae\lib.jsx` - theme (the five brand colours), fonts (Montserrat if installed, else Inter), easing, push-in null, word-marker reveals,
  work-area reset, save. `ae\builders.jsx`, `builders2.jsx`, `builders3.jsx` - the templates (lesson card, 98 % dots, roadmap, P&L bars,
  avatars, gauges, charts, phone, receipts, scale, losing streak, meters, checklists, versus, CTA pill, video card, bubbles, posts ...).
- `ae\build_all.jsx` - builds every cue (or `ONLY = [...]`) in place and saves. `ae\run_*.jsx` - the actual run files used per round
  (examples of `ONLY` lists + stills). `ae\cleanup_stale.jsx`, `cleanup_tests.jsx` - remove comps no longer in the spec / test comps.
- `ae\stills.jsx`, `vis_stills.jsx`, `seq_stills.jsx` - PNG checks into `review\`; `ae\probe.jsx` - project + font check; `probe_caps.jsx`.
- `py\static_check.py` - empty starts and 2.5 s+ static stretches (push-in compensated). `py\final_check.py` - short clips, flashes, brand colours.

**Place in Premiere**
- `ppro\place.jsx` - `PL.ensureTracks`, `PL.importSome(i0, i1)` (Dynamic Link import in batches), `PL.placeComps`, `PL.checkComps`,
  `PL.importSfx`, `PL.placeSfx`, `PL.checkSfx`, `PL.setGain`, `PL.reset` (empties V2/V3/A2/A3 - only on a full rebuild).
- `ppro\aerun.jsx` - `aeRun()` (blocking, short scripts) and `aeAsync()` (long builds; poll the out file).

**Sound**
- `py\sfx.py` - levelled SFX copies (-21 dB under the dialogue) + `data\sfx_cues.json` (kit copy = the real 7 Years cues) from the spec.

## What the tools need

Windows; Premiere Pro 2026 and After Effects 2026; Python 3.11 with numpy, Pillow, faster-whisper, torch + torchaudio (whisperx only for
`py\align.py`); ffmpeg / ffprobe on PATH; Node.js and the Premiere MCP (see START HERE); Montserrat + Inter installed.
