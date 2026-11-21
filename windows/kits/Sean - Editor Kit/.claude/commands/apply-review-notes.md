---
description: Apply a batch of review notes to a Sean edit, in the safe order, and report note by note
argument-hint: "[pasted notes, with the version / export they are on]"
---

Apply these review notes: $ARGUMENTS

Follow "A review round" in the `ai-premiere-ae-pipeline` skill. In short:

1. **Read every note first.** If a link needs a login, do not type any password: ask me to paste the notes or sign in myself. Note which
   version or export the timecodes are on.
2. **Map each note** onto the current timeline (earlier cuts and silence ripples move later timecodes) and to the line / comp it concerns.
   Show me a numbered table: note, its time, time now, what you will do. Group notes that are the same problem and fix it everywhere it
   occurs. If a note repeats one already in `sean-channel-style\references\review-notes-log.md`, say so - it means the rule was missed.
   Wait for my OK only if something is ambiguous; otherwise go on.
3. **Make sure you may use the apps:** which projects Premiere and After Effects have open; if I am working in another project, ask before
   switching. Save As the next `_V` number of the `.prproj` (never overwrite) and back up the `.aep`.
4. **Export the live timeline and diff** with your last export. My hand edits (trims, deletions, re-enabled or disabled clips, removed SFX)
   are kept and written into the data (`py\sync_timeline.py`).
5. **Cuts first**, then graphics (rebuild only the comps the notes touch; rename any comp that gets longer), then placement, then SFX.
   When asked for fewer graphics, disable - do not delete.
6. **Check** every changed spot on frames exported from the Premiere timeline; run the static / colour / flash checks on rebuilt comps.
7. **Save**, add the note-by-note table to the handover note (a section per round), add any new rule to `review-notes-log.md` (date, note,
   rule), and report to me: done / answered / needs me. Say what was checked by frames and what nobody has listened to. Do not export unless I ask.
