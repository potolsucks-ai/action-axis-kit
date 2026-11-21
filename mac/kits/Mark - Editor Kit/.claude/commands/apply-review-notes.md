---
description: Apply a batch of review notes (the senior editor's or the client's) to a Mark Edler edit, in the safe order, and report note by note
argument-hint: "[pasted notes with timecodes + which version they were made on]"
---

Apply these review notes: $ARGUMENTS

Follow "A review round" in the `ai-premiere-ae-pipeline` skill and the rules in `mark-channel-style`. In short:

1. **Read every note first.** Note which version / export the timecodes are on. If notes are behind a login, do not type any password: ask
   me to paste them.
2. **Map each note** onto the current timeline (silence ripples and trims move later timecodes; use the saved time maps) and to the scene
   (comp name) or cut it concerns. Show me a numbered table: note, time in the note, time now, what you will do. Where a note is ambiguous,
   say how you read it. Group notes that are the same problem and fix it everywhere it occurs. If a note conflicts with
   `mark-channel-style` (for example it asks for lime green, a shadow or an entrance animation), say so and ask. Wait for my OK only if
   something is ambiguous or conflicts; otherwise go on.
3. **Check the apps:** which projects Premiere and After Effects have open; if I am working in another project, ask before switching.
4. **Export the timeline and diff** it with the last export. My hand edits (trims, deletions, disabled / re-enabled clips, moved or removed
   SFX) are kept and written into the data.
5. **Cuts first** (on all tracks at once, never razoring the music), then graphics (rebuild only the comps named, in place; a comp that gets
   longer needs a new name), then SFX (move existing clips; never re-add one I removed), then re-check facecam lip-sync where comps moved.
6. **Check** every changed spot on frames exported from the Premiere timeline, plus AE stills; fix what looks wrong.
7. **Save As the next `_V` number**, update the handover note (a section per round: note, what was done, time now), and if a note is the
   second time I said something, add it to `mark-channel-style\references\review-notes-log.md` as a rule. Report to me note by note:
   done / answered / needs me. Say what was checked on frames and that nobody has listened. Do not export unless I ask.
