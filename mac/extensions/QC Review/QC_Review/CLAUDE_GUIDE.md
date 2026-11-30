# QC Review - guide for Claude

The editor / owner reviews in a local Frame.io-style page (http://localhost:8765): on an exported video file, or
LIVE on the Premiere Pro / After Effects timeline (no export) through the "QC Review" panel
(Window > Extensions > QC Review). Every note is saved to disk the moment it is written - no copy-paste needed.

## "Check my QC notes" / "fix my QC notes"
1. Action Axis kit: `python aa_review_notes.py "<project>" --open-only` (new-edit/scripts). It prints
   `HH:MM:SS:FF  [open]  note text  (author)  #id` per note, newest sequence first. `--json` for all fields.
   Without the kit: read `<project folder>/_axis/review/notes_<sequence>.json` (schema below), or start from
   `~/QC_Review/latest.json` (`axis_json`, `notes_json`, `notes_md`, `live`).
2. Open each note's `image` (frame with the reviewer's arrow / box / pin burned in).
3. Give the editor a short numbered list of the OPEN notes first, then fix exactly what each note says.
4. After a note is fixed: `aa_review_notes.py "<project>" --sequence "<name>" --done 003,007`
   (or set `"status": "done"` and a newer `"updated"` in `notes_json`). The panel shows them green.
   Never edit the `_axis/review` copy by hand only - it is rewritten from `notes_json` on every save.

## Files
| file | what |
|---|---|
| `<project folder>/_axis/review/notes_<sequence>.json` | Claude's copy, schema `qc-review-notes/1` (live notes; exported-video notes too when the video sits under a folder with `_axis`) |
| `<project folder>/_axis/review/notes_<sequence>.md` | same, readable |
| `<prproj folder>/_qc_live/<project> - premiere - <sequence>.live.qc.json` | the truth for live notes (the panel's own file) |
| `<video>.qc.json` / `.qc.md` | the truth for notes on an exported video |
| `*.qc.json.bak`, `*_qc/history/<date>.json` | previous version / daily snapshots; deleted notes sit in `trash` inside the file |

## Note fields (`notes[]`)
| field | meaning |
|---|---|
| `id` | note number (Frame.io # for imported notes) |
| `tc`, `tc_out` | timecode as the app shows it: sequence start timecode included, `;` before frames = drop-frame |
| `frame`, `frame_out` | 0-based frame from the first frame of the sequence / comp / video (the truth) |
| `seconds`, `seconds_out` | real seconds from the first frame (23.976 handled exactly) - use these for timeline maths |
| `ticks`, `ticks_out` | Premiere ticks from the sequence start (254016000000 per second) |
| `author`, `text`, `status` (`open`/`done`), `created`, `updated` (ISO UTC) | |
| `replies` | `[{id, author, text, created}]` |
| `image`, `pin`, `strokes` / `has_drawing` | frame grab PNG with the drawing; pin `{x, y}` and strokes in 0-1 coordinates |
| `source` | e.g. `Live share (Lead)` or `Frame.io #12` |

`timebase`: `{fps, fps_exact, fps_nominal, drop_frame, start_frame, start_tc, ticks_per_frame, ticks_per_second}`.

## Other things the editor may ask
- "Import these Frame.io comments": `python -I ~/QC_Review/import_frameio.py COMMENTS.pdf VIDEO.mp4` (needs pymupdf).
- The server: `~/QC_Review/QC Review.bat` (Windows) or `python3 -I ~/QC_Review/server.py`; the panel starts it itself.
- Live link problems: the QC Review panel must be open in that app. AE also needs Edit > Preferences >
  Scripting & Expressions > "Allow Scripts to Write Files and Access Network".
- Live share notes from the lead have `author` and `source: "Live share (<name>)"`; treat them like any other note.
