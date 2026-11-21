---
description: Apply a batch of Ryan's Frame.io notes (pasted, or a printed PDF) to the edit in the safe order, and report note by note
argument-hint: "[pasted notes, or the path of the Frame.io comments PDF + which export they are on]"
---

Apply these review notes: $ARGUMENTS

Follow "A client round" in the `ai-premiere-ae-pipeline` skill. In short:

1. **Read every note first.** Ryan's notes usually arrive as a Frame.io "print comments" PDF (pages are images: render them and read them;
   keep the Frame.io comment numbers and timecodes HH:MM:SS:FF). If I give a Frame.io link that needs a login, do not type any password: ask
   me to paste the comments or print them to PDF. Note which export (Frame.io version) the timecodes are on.
2. **Map each note** onto the current timeline (earlier cuts move later timecodes) and to the line / graphic it concerns. Show me a numbered
   table: comment #, export time, time now, Ryan's words, what you will do. Read each note against `ryan-channel-style` (most of his notes
   are one of its rules: realistic numbers, one focal object, true platform behaviour, only what he says, him on the right). Where a note is
   ambiguous, say how you read it. If a note needs an asset from him (a thumbnail, a title, a number), ask for it now. A note that is a
   question ("did I not mention the outro here?") gets an answer from the source, not a change. Group notes that are the same problem and
   fix it everywhere. Wait for my OK only if something is ambiguous or needs an asset; otherwise go on.
3. **Audio notes are the senior editor's** unless he says otherwise: report them; change only a level when Ryan asks for it, on the
   enhanced-voice track, without clipping (measure true peak).
4. **Make sure you may use the apps:** which projects Premiere and After Effects have open; ask before switching. Save As the next `_V<n>`
   and back up `.prproj`, `.aep` and `_pipeline` into `_backup\<date>_<round>\`.
5. **Dump the timeline and diff** with your last dump (`ppro\qc_dump.jsx`). My hand edits are kept and written into the build data.
6. **Cuts first** with `ppro\cut_range.jsx` (every track, last cut first), then re-derive `timeline.json`, `edit_words.json` and the scene
   windows; then graphics (rebuild in place), then sound (new cues, remove orphans, re-join split whooshes).
7. **Check** every changed spot on frames exported from the Premiere timeline; lip sync of the enhanced voice after any cut; run
   `py\lint_jsx.py` after editing scripts.
8. **Save**, add a section to `_edit_log.md` and to the handover note (a row per note: note, what was done, time now), and report to me note
   by note: done / answered / needs me. Say what was checked by frames and what nobody has listened to. Do not export unless I ask.
