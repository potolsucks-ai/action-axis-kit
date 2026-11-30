# QC Review (Action Axis edition, 2026.11.30-axis1)

Frame.io inside Premiere Pro (and After Effects). You stop the playhead, press **C**, type the note, **Ctrl+Enter**.
The note is saved to disk with its exact frame and timecode, and Claude reads it from the project folder by itself:
no exporting, no copying timestamps into the chat.

## What it does
- **Live mode** (Premiere / After Effects button): the panel follows the app's playhead. Notes are on the real
  sequence / comp timeline. Clicking a note moves the app's playhead there. A frame grab with your arrow / box /
  pin drawn on it is saved with each note. It never edits your project (no markers, no clips touched).
- **Video file mode**: review an exported file from the Files tab (same notes, same keys).
- **Frame.io-style tools**: pin, draw, arrow, box, in/out range notes, Done / Reopen, **Reply**, Edit, Delete
  (deleted notes are kept in the file's trash), your name on every note.
- **Live share**: a secret link so a lead editor can watch the Program Monitor and comment (Windows; Mac needs
  `brew install cloudflared`). Their comments land in the same notes.
- **For Claude**: every save writes `<project folder>/_axis/review/notes_<sequence>.json` (+ `.md`).

## Install (once)
Close nothing yet. Then:

**Windows** - in this folder, in PowerShell:
```
powershell -ExecutionPolicy Bypass -File install.ps1          (add -NoShare to skip the live-share download)
```
It copies the tool to `%USERPROFILE%\QC_Review`, the panel to
`%APPDATA%\Adobe\CEP\extensions\com.actionaxis.qcreview`, and sets **PlayerDebugMode** (Adobe only loads unsigned
panels with it) in `HKCU\Software\Adobe\CSXS.9` ... `CSXS.13` = `1`. By hand that is, per version N = 9-12 (13 too):
```
reg add HKCU\Software\Adobe\CSXS.N /v PlayerDebugMode /t REG_SZ /d 1 /f
```
**macOS** - in Terminal, in this folder:
```
bash install_mac.sh
```
It copies the tool to `~/QC_Review`, the panel to
`~/Library/Application Support/Adobe/CEP/extensions/com.actionaxis.qcreview`, and runs
`defaults write com.adobe.CSXS.N PlayerDebugMode 1` for N = 9-13 (log out/in if the panel still does not show).

Both need **Python 3.8+** (python.org; on Windows tick "Add python.exe to PATH"). ffmpeg is optional (exact fps /
start timecode of exported videos).

Then **quit and reopen Premiere Pro / After Effects** (first install only) and open
**Window > Extensions > QC Review**. Dock it next to the Program Monitor.
After Effects also needs: Edit > Preferences > Scripting & Expressions > "Allow Scripts to Write Files and Access Network".

Updating: run the installer again, then close and reopen the panel. Notes are never touched by an update.

## How you use it
1. Open the project, open the sequence, open the QC Review panel, pick **Premiere** at the top.
2. Put your name in the small box above the notes list (once).
3. Stop on a frame, **C**, type, **Ctrl+Enter**. Optional before saving: **P** pin, **D** draw, **A** arrow,
   **B** box, **I / O** for a range. **← →** one frame, **Space** play/stop in Premiere, **[ ]** previous/next note.
4. Done? Tell Claude: **"check my QC notes and fix them"**. Claude marks each one done after the fix; you see it
   go green in the panel.
5. The **Copy** button copies the list as text if you ever want to paste it somewhere else.

If the top bar shows **⚠ tc**, Premiere displays a different timecode than QC Review computed for that frame: the
note still keeps the exact frame, but tell Claude.

## For Claude: where the notes are and the JSON schema
Run the kit reader first:
```
python aa_review_notes.py "<project>" --open-only          # HH:MM:SS:FF  [open]  text  (author)  #id
python aa_review_notes.py "<project>" --sequence "Main" --json
python aa_review_notes.py "<project>" --sequence "Main" --done 003,007
```
Files it reads (first match per sequence):
1. `<project folder>/_axis/review/notes_<sequence>.json` - project folder = the nearest folder at or up to 3 levels
   above the `.prproj` that has an `_axis` folder, else the `.prproj` folder. Exported-video notes are copied here
   too when the video sits under such a folder. `index.json` maps each source file to its copy.
2. The panel's own files (the truth, the copy is rebuilt from them on every save):
   live `<prproj folder>/_qc_live/<project> - <app> - <sequence>.live.qc.json` (picked by sequence ID, so a
   renamed sequence keeps its notes), exported video `<video>.qc.json`. Each has a `.bak` (previous save),
   `<name>_qc/history/<date>.json` (last save of each day, 30 days) and `trash` (deleted notes).
3. `~/QC_Review/latest.json` points to the last saved sheet (`axis_json`, `notes_json`, `notes_md`).

Schema `qc-review-notes/1`:
```json
{
  "schema": "qc-review-notes/1", "tool": "QC Review", "tool_version": "2026.11.30-axis1",
  "updated": "2026-11-30T12:52:48.112Z",
  "source": {"kind": "premiere | ae | video", "project": "F:/Proj/PR/Edit_V3.prproj", "sequence": "Main v2",
             "sequence_id": "9f1c...", "video": null, "notes_file": "F:/Proj/PR/_qc_live/....live.qc.json"},
  "timebase": {"fps": 29.97, "fps_exact": 29.97002997, "fps_nominal": 30, "drop_frame": true,
               "start_frame": 107892, "start_tc": "01:00:00;00", "ticks_per_frame": 8475667200,
               "ticks_per_second": 254016000000},
  "counts": {"open": 2, "done": 1, "total": 3},
  "notes": [{
    "id": "002", "sequence": "Main v2",
    "tc": "01:00:01;00", "tc_out": "01:00:02;00",
    "frame": 30, "frame_out": 60, "seconds": 1.001, "seconds_out": 2.002,
    "ticks": 254270016000, "ticks_out": 508540032000,
    "author": "Owner", "text": "cut the pause", "status": "open",
    "created": "2026-11-30T10:00:00.000Z", "updated": "2026-11-30T10:00:00.000Z",
    "image": "F:/Proj/PR/_qc_live/..._qc/002_01-00-01-00_a1b2.png", "pin": {"x": 0.4, "y": 0.3, "c": "#ff4d4f"},
    "has_drawing": true, "source": null,
    "replies": [{"id": "1", "author": "Editor", "text": "done in V4", "created": "..."}]
  }]
}
```
- `tc` = what Premiere shows (start timecode added; `;` before frames = drop-frame). `frame` = 0-based from the
  sequence's first frame and is the truth; `seconds` = real time from the first frame (23.976 / 29.97 exact);
  `ticks` = Premiere ticks from the sequence start - use `seconds` / `ticks` for clip placement.
- To close a note, change `status` and set a newer `updated` in `source.notes_file` (the reader's `--done` does
  this atomically, with a `.bak`). The panel merges per note by `updated`, so it will not reopen it.
- QC Review does not write Premiere markers (it never edits the project), so there is no marker fallback.

## Files in this package
`install.ps1` (Windows), `install_mac.sh` (macOS), `SETUP_PROMPT.md` (drag into Claude to install for you),
`QC_Review/` (server + pages + panel in `cep_panel/`), `tests/` (run without Premiere:
`python -I tests/test_timecode.py`, `node tests/test_timecode.js`, `python -I tests/es3_scan.py`,
`python -I tests/test_server.py`; `tests/fake_premiere.py` stands in for the panel).
