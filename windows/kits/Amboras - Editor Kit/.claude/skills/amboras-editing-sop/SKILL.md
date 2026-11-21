---
name: amboras-editing-sop
description: Step-by-step operating procedure for an Amboras video, from footage and script to delivered revisions - ingest, word-timed transcript, A-roll cut and QA, locked cut, screen-recording sync, graphics plan and test frames, build, QC, handover, Frame.io revisions. Use at the start of every Amboras video and at each checkpoint.
---

# Amboras editing SOP

The order of work and the stop-and-wait checkpoints are in `CLAUDE.md`. This file is the **how** for each step.

## 1. Ingest and brief
- Expect:
  - A-roll: 1–3 Sony files at 23.976
  - his screen recordings: 30 fps, one long build plus shorter ones
  - a Shure WAV
  - the **script + editor note PDF**. Italic lines are edit directions, and source timecodes are given.
- Read the script's directions word for word. They say which recording, which timestamp, which send, and what must **not** be claimed. Example, A2: "Do not claim a winner or conversion lift."
- **Index the recordings:** what happens when, and **private ranges**. Run OCR at 1 fps (macOS Vision, `tools/graphics/ocr/*.swift`), then skim a contact sheet (`tools/analysis/analyze.sh`).
  - Write `_review/screen_index.md` with private ranges marked "never use".
  - That index will hold private text, so it stays in the project and is never shared.
- Fill `templates/kickoff-brief.md`, then **stop for approval**.

## 2. Transcript and take picks
- Transcribe the Shure audio:
  - pull it as 16 kHz mono with ffmpeg
  - run mlx-whisper `mlx-community/whisper-large-v3-turbo` with word timestamps, language en, temperature 0
  - Apple Silicon only. See `tools/README.md`.
- **Take picks:** keep the last clean take by default. Mark fumbles, retakes, fillers, throat clears, laptop glances, lines aimed at the editor, and sign-in or private chatter.
- Write the cut spec, one kept line per row as `time|first words|last words|tag` (`tools/cut/spec.example.txt`), then **stop for approval**.

## 3. A-roll cut and QA
- Build the EDL from the words + spec + a 5 ms loudness envelope with `tools/cut/edl2.py`.
  - It removes fillers and doubles.
  - Silences over 0.26 s are cut to ~0.11 s.
  - **You must generate `env5ms.npy` yourself.** No generator script survived; it is a 5 ms dB envelope of the 16 kHz dialogue.
- Lay it on V1/A1 of `Main` with 2 f crossfades (`tools/cut/place_xf.jsx`).
- QA with `tools/qc/cut_qa.py`: windowed re-transcription diffed against the expected text, joint pops and repeated trigrams. Repeat until clean (A2 needed 8 passes).
- Pace was ~198–214 wpm on A1. The senior editor usually re-cuts and **locks** the cut themselves. From then on the timeline is theirs; work only on top of it.

## 4. Graphics plan and test frames
- Write one row per sentence:

  `time | VO (exact) | picture (A-roll wide / punch / full-screen / screen + PiP, crop) | element → trigger word → frame | highlight / snap / tease | privacy | SFX (hook only)`

- Hook: follow `references/hook-formula.md` for structure, but use the house motion and the client's newer reference style:
  - cream board, real articles and screenshots in orange-framed cards, orange band wipes, a LATER IN THE VIDEO tease
- Mark every number and claim that needs sign-off.
- Build **2–4 test frames** (hook board, one screen + PiP + highlight, one tease) and compare them side by side with `assets/reference-frames/`, then **stop for approval**.

## 5. Build
- **Hook and overlays (AE):** use `tools/graphics/ae/hk_lib.jsx` and the patterns in `tools/graphics/ae/examples/`. Dynamic-link them into `Main` (V26/V27).
- **Screen work (Premiere, on Main):**
  - recordings on V2 at real speed
  - exact-frame stills for holds (`tools/place/still.sh`), cleaned of live UI (`tools/graphics/stills_clean.py`)
  - sends on the spoken word
  - gentle baked zooms (`scr_main_place.jsx`, `scr_notes5.jsx`)
  - yellow page spotlights (`scr_spot.jsx` + `spot_mattes.py`)
  - Mosaic privacy (`scr_pixelate.jsx`)
  - PiP copies (`MP.*`)
  - full-frame A-roll cutaways where he looks at camera (`scr_cutaways.jsx`; needs a head-pose list)
- **Typing:** real typing if recorded. If not, build a custom typing animation in the field (his exact words), then the real send and result.
- **Snaps:** exact count, A1 FX09 look (`snap_smooth7.jsx`).
- **Sound:** hook SFX + BGM only (`amboras-sound`).
- Run `SM.audit` on every comp. Save and back up after each section.

## 6. QC on Premiere timeline frames
- Run `/qc-before-export` (the `references/preflight-checklist.md` list) on real timeline grabs. Don't render unless asked.
- Fix, re-grab, and list anything you couldn't verify by grab.

## 7. Handover
- Fill `templates/handover-note.md`. It covers:
  - versions and what was built
  - tracks, backups and the changelog
  - gaps and placeholders (file + timestamp)
  - claims needing sign-off
  - choices made and what was left open
- The senior editor exports and masters unless they ask you to.

## 8. Revisions (Frame.io PDFs)
Run `/apply-review-notes`:
1. Read the PDF (render pages with PyMuPDF in a venv) and number every note.
2. Map each timecode to the current cut by diffing the autosave.
3. Classify each note: clear / unclear (ask) / conflicts with an earlier rule (ask).
4. Back up, then apply in place, archive-not-delete. Preview the risky ones first if the senior editor asks ("show me a preview first").
5. Verify each fix on timeline frames at the note ±12 f.
6. Replace the old markers with new ones per note, added last. Update the changelog and memory, and report.

Unclear notes cost a full round three times on Amboras 1. **Ask, don't guess.**
