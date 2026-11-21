# Data files of the pipeline (7 Years layout, `_pipeline\data\`)

| File | Written by | Read by | Holds |
|---|---|---|---|
| `src.json` | `py\transcribe.py` | `align.py`, `cut.py`, `words.py` | whisper segments + words, SOURCE seconds |
| `src_aligned.json` | `py\align.py` | `cut.py` (preferred over src.json) | the same words re-timed by forced alignment (`a=0` = kept whisper time, e.g. digits) |
| `src_rms10ms.npy`, `src16k.f32` | `transcribe.py` | `cut.py`, `qa.py`, `diag.py` | 10 ms loudness envelope; 16 kHz mono source audio |
| `review.txt`, `cands.txt` | `cut.py review` / `cands` | you | word-id transcript one phrase per line; retake candidates |
| `drops.txt` | you | `cut.py build` | `i0-i1  # reason` word-id ranges to remove (kit copy: the real 7 Years list) |
| `cutsrc.txt` | you | `cut.py build` | extra cuts in source seconds (stray "Yeah.", breaths, a lip click) |
| `wordfix.json` | you | `cut.py` | hand-set word times (7 Years: the real "be be" repeat) |
| `keep.json`, `../ppro/plan.jsx`, `edit_words.json`, `build_report.txt` | `cut.py build` | `sv_edit.jsx`, `gfx.py`, `qa.py` | kept pieces; Premiere plan `[srcIn ticks, srcOut ticks, editIn frame]`; word times on the EDIT timeline |
| `timeline.json`, `timeline_now.json` | `SV.export()` in Premiere | `qa.py`, `sync_timeline.py` | the A-roll as Premiere has it (`[editStart, editEnd, srcIn]`) |
| `screen_ranges_edit.json` | found by comparing facecam framing per second | `cues.py` | the OBS screen-share demo ranges (no full-screen graphics inside) |
| `gfx_spec.json`, `gfx_log.tsv`, `snap_log.txt` | `py\gfx.py` (exec's `cues.py` + `cues_rev3.py`) | `ae\build_all.jsx`, `ppro\place.jsx`, `sfx.py` | one cue per comp: name, type, start, dur, track, params (times inside a cue relative to its start) |
| `sfx_cues.json`, `sfx_log.tsv` | `py\sfx.py` | `PL.placeSfx` | `{file, t, track, gain_db}` per cue |
| `qa_*.txt/json` | `py\qa.py` | you | QA results per round |

Large data (transcripts, envelopes, audio dumps) is NOT in the kit; it is regenerated per video.
