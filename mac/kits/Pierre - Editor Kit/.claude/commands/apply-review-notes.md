---
description: Apply a batch of Pierre's (or the senior editor's) review notes to the edit, in the safe order, and report note by note
argument-hint: "[pasted notes, or which export they were made on]"
---

Apply these review notes: $ARGUMENTS

Follow "A review round" in the `ai-premiere-ae-pipeline` skill. In short:

1. **Read every note first.** If the notes are behind a login (Frame.io), do not type any password: ask me to paste them or to sign
   in myself. Note which export the timecodes are on. Pierre's timecodes have been 10-40 s off the working timeline before.
2. **Map each note** to the words he says and the comp it concerns (if the export came from a re-cut sequence, dump that sequence's
   cut list and map through it). Show me a numbered table: note, export time, time now, what you will do, and where you moved a note
   to the spoken word. Check each note against `pierre-channel-style` (`15_review_rounds.md` - has this come up before?). If a note
   needs an asset I must supply (a photo, a video to preview), ask now. Group notes that are the same problem and fix it everywhere.
   Wait for my OK only if something is ambiguous or needs an asset.
3. **Make sure you may use the apps:** which projects Premiere and After Effects have open; if I am working in another one, ask first.
   Back up: Save As my current state as its own `_V`, copy the .aep to `ae\<name>_BACKUP_before_<round>_<date>.aep`, back up the
   scene scripts you will change.
4. **Inventory the timeline** (read-only) and compare with your last one. My deletions, disables, my own comps and my Premiere
   scale/position are decisions: keep them, copy my transforms for new cards.
5. Change comps I edited **in place** in AE (no rebuild over my work); build new comps with the engine; disable, never delete,
   what a fix replaces, and log it in `data\removed_for_scenes.txt`. One AE batch per message.
6. Place new comps, set clip ends explicitly, add SFX for new movements and disable cues of disabled comps.
7. **Check** every changed spot on Premiere stills. Save As the next `_V`, add the round to `_edit_log.md`, `_STATE.md`,
   `_DYNAMIC_LINK_GUIDE.md` and the handover note, then report note by note: done / moved (to which time and why) / needs me.
   If a note is likely to come back on the next video, propose adding it to `pierre-channel-style` (`15_review_rounds.md` and
   the rules). Do not export unless I ask.
