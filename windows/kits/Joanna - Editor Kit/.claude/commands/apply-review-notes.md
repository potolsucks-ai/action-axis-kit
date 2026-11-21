---
description: Apply a batch of review notes (the senior editor's or the client's) to a Joanna Wiebe edit, in the safe order, and report note by note
argument-hint: "[pasted notes with timecodes + which render / version they were made on]"
---

Apply these review notes: $ARGUMENTS

Follow "A review round" in the `ai-premiere-ae-pipeline` skill and the rules in `joanna-channel-style`. In short:

1. **Read every note first.** Note which render / version the timecodes are on. If notes are behind a login, do not type any password: ask
   me to paste them. Screenshots with the note: compare them with the reference video's frames.
2. **Map each note** onto the current timeline (my ripples and deletions moved later timecodes: snapshot the timeline and map through
   source time) and to the scene (comp name) or cut it concerns. Show a numbered table: note, time in the note, time now, what you will do.
   Group notes that are the same problem and **fix it everywhere in the video**, not only at the timestamp. If a note conflicts with
   `joanna-channel-style` or her brand book (for example a beep, a shadow, a text animation), say so and ask. Wait for my OK only if
   something is ambiguous or conflicts; otherwise go on.
3. **Check the apps:** which projects Premiere and After Effects have open; if I am working in another project, ask before switching.
4. **Snapshot and diff** the timeline: my hand edits (ripples, deleted scenes, trims, moved sounds) are kept and written into the data.
5. **Cuts first** (all tracks), then graphics (change the scene in the Python spec, diff `cues3.json` so only the intended scenes change,
   rebuild only those comps in their small group .aep with the same names and durations; a longer comp needs a new name and re-placing),
   then sound (move existing clips; never re-add one I removed).
6. **Check** every changed spot on AE stills and on frames exported from the Premiere timeline; every element on her word; fix what looks
   wrong.
7. **Save**, update the handover note (a section per round: note, what was done, time now), and if a note is the second time I said
   something, add it to `joanna-channel-style\references\review-notes-log.md` as a rule. Report note by note: done / answered / needs me.
   Say what was checked on frames and that nobody has listened. Do not render unless I ask.
