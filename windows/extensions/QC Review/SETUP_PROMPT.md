# Set up QC Review on this PC

**Claude: the user dragged this file and `QC_Review_Setup.zip` into the chat. Please install (or update) QC Review
for them, following the steps below. Keep your messages short and simple; the user may write Bangla/Banglish -
answer in the same language. Ask before anything marked (ASK).**

QC Review is a Frame.io-style review tool for video editors, running on this PC (http://localhost:8765):
- Notes (timecode, text, pin, arrow, box, pen drawings) on an exported video, or LIVE on the Premiere Pro /
  After Effects timeline without exporting, through a "QC Review" panel inside Premiere / AE.
- **🔗 Share**: a secret internet link (Cloudflare tunnel) so a lead editor can watch the Premiere Program Monitor
  live, play / pause / jump, and comment. Only while the editor shares; nothing is uploaded or stored online.
- Notes are saved to disk, so Claude can read and fix them later ("check my QC notes and fix them"). Live notes
  also land in `<project folder>/_axis/review/notes_<sequence>.json` for the Action Axis pipeline
  (`aa_review_notes.py "<project>" --open-only`).

## Steps

1. **Find the zip.** Use the path of `QC_Review_Setup.zip` the user attached. If you only have this .md, look in
   `%USERPROFILE%\Downloads`. Extract it to a new empty folder, e.g. `%TEMP%\QC_Review_Setup_extract`, with
   PowerShell `Expand-Archive -Force`. Read `QC_Review\VERSION.txt` in it (the new version). (The zip has `install.ps1`, `install_mac.sh` and `QC_Review\` at its top level.)
2. **Already installed?** If `%USERPROFILE%\QC_Review\VERSION.txt` exists, this is an UPDATE: tell the user
   "updating from <old> to <new>". Their notes, links and settings are kept.
3. **Read `install.ps1` before running it.** Tell the user in a few short lines what it does:
   - stops an older QC Review server if one is running (only QC Review's own)
   - copies the tool to `%USERPROFILE%\QC_Review`
   - installs the "QC Review" panel to `%APPDATA%\Adobe\CEP\extensions\com.actionaxis.qcreview`
   - sets `PlayerDebugMode = 1` under `HKCU\Software\Adobe\CSXS.9` to `CSXS.13` (lets Premiere / AE load
     unsigned panels; many editor panels need this, and it may already be set)
   - downloads `cloudflared.exe` (Cloudflare's official tunnel program, about 55 MB, from github.com/cloudflare,
     signature checked) into `%USERPROFILE%\QC_Review\bin`, used only when the user clicks 🔗 Share.
     Add `-NoShare` to skip it.
   (ASK) for a yes before running it.
4. **Check Python.** It needs Python 3.8+ (`python --version`). If it is missing, tell the user to install it from
   python.org with "Add python.exe to PATH" ticked, then continue. Don't install it for them.
5. **Run the installer** from the extracted folder:
   `powershell -ExecutionPolicy Bypass -File "<extracted>\install.ps1"`  (macOS: `bash "<extracted>/install_mac.sh"`, then `brew install cloudflared` only if they want live share)
   Add `-WithFrameio` if the user wants to import Frame.io comment PDFs (installs `pymupdf`).
   It must end with "Server test OK - version <new>". If not, read the message:
   - "Something else already answers on port 8765": the QC Review panel (or an old copy) is open and running the
     server. Ask the user to close the QC Review panel in Premiere / AE, then run the installer again.
   - Anything else: read the error and fix it.
6. **Make Claude remember it.** If `%USERPROFILE%\.claude\CLAUDE.md` doesn't already have a "QC notes" line,
   (ASK) then add this line (create the file if needed, keep everything already in it):
   ```
   - QC notes: when I say "check my QC notes" / "fix my QC notes", follow %USERPROFILE%\QC_Review\CLAUDE_GUIDE.md (start from %USERPROFILE%\QC_Review\latest.json).
   ```
7. **Tell the user what to do next** (the installer's last line says which):
   - First install: save your work, **fully close and reopen** Premiere Pro and After Effects (they only load new
     panels at start), then **Window > Extensions > QC Review**. Dock it next to the Program Monitor.
   - Update: just **close the QC Review panel and open it again**. No Adobe restart.
   - After Effects only: **Edit > Preferences > Scripting & Expressions > tick "Allow Scripts to Write Files and
     Access Network"**. The user ticks this themselves.
8. **Test together** once the panel is open in Premiere:
   - `curl -s http://localhost:8765/api/ping` shows `"version": "<new>"`.
   - `curl -s "http://localhost:8765/api/live/state?app=premiere"` (or `app=ae`) shows their sequence / comp name and
     frame. If it says "Open the QC Review panel…", the panel isn't open in that app yet.
   - Ask them to stop the playhead somewhere, press **C** in the panel, type a test note, press **Ctrl+Enter**.
     Read `%USERPROFILE%\QC_Review\latest.json` and the notes file it points to, and confirm you see the note.
     They can delete it with the X button.
9. **Finish with a short how-to:**
   - Panel: **Space** play/stop in the app, **← →** move 1 frame, **C** write a note, **Ctrl+Enter** save,
     **P** pin, **D** draw, **A** arrow, **B** box, **I / O** mark a range, **[ ]** previous / next note.
     Clicking a note moves the app's playhead there.
   - Top switch: **Video file** (review an exported video from the Files tab), **Premiere**, **After Effects**.
   - **🔗 Share** (Premiere mode) for a lead editor:
     1. Click 🔗 Share. A share bar with the link appears, and a "QC Live Share" tab opens in the browser
        (must be **Chrome or Edge**; otherwise open `http://localhost:8765/share/sender` in Chrome).
     2. In that tab: **Start capture** > **Entire screen** > turn on **"Also share system audio"** > Share.
     3. Drag a box around only the video picture of the Program Monitor. Keep the Program Monitor visible on screen.
     4. **Copy** the link from the share bar and send it. The lead opens it, clicks **▶ Start review**, can play /
        pause / jump (this moves the editor's playhead, nothing else) and comment. Comments appear in the panel.
     5. PC + Premiere + the "QC Live Share" tab must stay open. **Stop sharing** = the link stops working.
     6. Slow internet: pick a lower **Quality** in the share tab (pick less than the internet's upload speed).
   - When done reviewing: tell Claude **"check my QC notes and fix them"**.

## Notes for Claude
- Don't install or change anything not listed above. Don't change Adobe preferences yourself.
- If ports 8765 / 8766 are used by another program, tell the user. Don't kill unknown processes.
- Uninstall (only if the user asks): close the panel, delete `%APPDATA%\Adobe\CEP\extensions\com.actionaxis.qcreview`
  and `%USERPROFILE%\QC_Review` (that also deletes `latest.json`/`links.json`; notes live next to the videos and
  projects, in `*.qc.json`, `*_qc` folders and `_qc_live` folders).
- How to handle notes later: `%USERPROFILE%\QC_Review\CLAUDE_GUIDE.md`.
