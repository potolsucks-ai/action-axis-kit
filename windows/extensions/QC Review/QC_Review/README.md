# QC Review

Local Frame.io-style review page for editors. Notes on an exported video, or live on the Premiere Pro /
After Effects timeline with no export.

- Open: Premiere / AE > Window > Extensions > QC Review (starts everything by itself),
  or double-click "QC Review.bat" (Windows) / `python3 -I server.py` (Mac) and go to http://localhost:8765
- Keys: Space play/stop, arrows 1 frame, C note, Ctrl+Enter save, P pin, D draw, A arrow, B box, I/O range
- Notes: Done / Reply / Edit / Delete on each note; your name (top of the list) goes on notes and replies.
- Live share: 🔗 Share in the panel (Premiere mode) gives a secret link; the lead watches the Program Monitor live
  and comments. Stop sharing = link dead.
- Then tell Claude: "check my QC notes and fix them" (see CLAUDE_GUIDE.md). Claude reads
  `<project folder>/_axis/review/notes_<sequence>.json` by itself - no copy-paste.
