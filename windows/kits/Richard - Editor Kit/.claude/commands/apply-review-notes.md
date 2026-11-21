---
description: Apply a batch of review notes (the senior editor's or Richard's) to a Richard edit, in the safe order, and report note by note
argument-hint: "[pasted notes with timecodes + which version / render they were made on]"
---

Apply these review notes: $ARGUMENTS

Follow the rules in `richard-channel-style` (and its `references/review-notes-log.md`). In short:

1. **Where notes come from:** so far only from the senior editor, in chat, often with a timecode ("0:00:11 add something at the bottom
   when he says this") and sometimes with "I also made changes to the timeline". Client notes from Richard: none yet - if they arrive by
   Frame.io, email or a link behind a login, never type a password; ask me to paste or export them. Ask which version / render the
   timecodes are on.
2. **Read every note first,** then map each one onto the current timeline (my hand edits move later times: dump the timeline and diff it
   with the last dump). Show a numbered table: note, time in the note, time now, comp it concerns, what you will do. Group notes that are
   the same problem and **fix it everywhere** (rev 2 "fix all"). If a note conflicts with the skill (a shadow, a pop sound, a new font or
   colour, a photo with no licence), say so and ask. Newest note wins over older rules - log both.
3. **Check the apps:** which Premiere project / sequence and which .aep are open. Never fire a second script while one may still run.
4. **Back up by version:** Premiere Save As the next `_V` number (`PR\Richard_V13.prproj` ...), never overwrite; keep the sequence name.
   Rebuilt comps keep their name and length to update through Dynamic Link; a comp that gets longer or is redesigned gets a new suffix
   (`_v3`) and is placed fresh. Keep the .aep lean and close AE's save dialog before importing.
5. **Order:** cuts first (all tracks), then graphics (edit `cues_spec.json` or a one-off build script, rebuild only those comps), then
   sound (move existing clips; never re-add one I removed).
6. **What usually goes wrong:** scenes that are flat for the first seconds; entrances too slow; the same words in an overlay and the next
   scene; my timeline changes leaving word-timed scenes late (Video 1: ~0.47 s after 0:54 - ask before re-syncing); `app.project.save()`
   hanging Premiere (use saveAs or ask me to press Ctrl+S).
7. **Check** every changed spot on AE frames (and on frames composited on the A-roll for overlays): every element on his word, off his
   face, brand colours / fonts only.
8. **Report** note by note: done / answered / needs me. Update the project's `_axis\HANDOVER.md` with a section per round (quote the note,
   what was done, newest file). If a note is a new rule or repeats an old one, add it to `review-notes-log.md`. Say what was checked on
   frames and that nobody has listened. No render unless I ask.
