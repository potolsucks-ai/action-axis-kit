---
description: Apply a batch of Phil's / the reviewer's notes to the edit, in the safe order, and report note by note
argument-hint: "[pasted notes, or a review link + which export they are on]"
---

Apply these review notes: $ARGUMENTS

Follow "A review round" in the `ai-premiere-ae-pipeline` skill. In short:

1. **Read every note first.** If a review page needs a login, do not type any password: ask me to paste the comments or to sign in
   myself in the browser pane, then read the page read-only. Note which export the timecodes are on.
2. **Map each note** onto the current timeline (earlier cuts move later timecodes) and to the line / comp it concerns. Show me a numbered
   table: note, export time, time now, comp or clip, what you will do. Where a note is ambiguous, say how you read it. If a note needs
   something I must supply (a photo, a price, a map detail, a licence), ask now. Never fill in a price or fact Phil did not say. Group notes
   that are the same problem and fix it everywhere it occurs. Wait for my OK only if something is ambiguous or needs an asset.
3. **Check every fix against `phil-channel-style`.** If a note asks for something the rules forbid (a shadow, a typewriter, a new colour),
   say so and ask; the newest instruction wins once confirmed, and the handover note records the exception.
4. **Make sure you may use the apps:** which projects Premiere and After Effects have open; if I am working in another project, ask before
   switching. Back up the `.prproj` and `.aep` with the date (never overwrite).
5. **Dump the timeline and diff** with your last dump. My hand edits are kept.
6. **Cuts first** (last to first), then graphics, then sound. A comp that gets longer gets a new suffix and a fresh import (Dynamic Link
   length cache). Place only the comps you changed; check the clip after each re-placed comp.
7. **Check** every changed spot on frames exported from the Premiere timeline; check that no graphics clip runs past its comp; run
   `fontCheck()` on rebuilt comps.
8. **Save under a new name**, update the handover note (a section per round: note, what was done, time now), and report to me note by
   note: done / answered / needs me. Say what was checked by frames and what nobody has listened to. Do not export unless I ask.
9. If the same kind of note comes a second time, propose it as a new rule for `phil-channel-style` (I decide).
