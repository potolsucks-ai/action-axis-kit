---
description: Apply a round of Amboras Frame.io review notes in place - map timecodes, ask about unclear notes, back up, fix, verify on timeline frames, archive-not-delete, new markers last.
argument-hint: <path to the Frame.io PDF or pasted notes>
---

Apply the review notes in: $ARGUMENTS

1. Load `amboras-channel-style` and `amboras-premiere-ae-pipeline`. Read `references/conflicts-and-decisions.md` and the previous round's handover or changelog.
2. Read every note:
   - For a PDF, render the pages with PyMuPDF in a venv and read the text plus the frame thumbnails.
   - Number the notes and quote each one exactly.
   - Mark who wrote it: **esa = client**, Action Axis = agency QC. Translate romanised Bangla notes, keeping the original.
3. Map each note's timecode to the live timeline:
   - Diff the latest Premiere autosave against your last saved state.
   - List the clips the senior editor changed by hand. **Never touch them**; ask if a note needs one.
4. Make a table: note | what he wants | where (frames) | plan | clear / unclear / conflicts with a rule. Unclear or conflicting notes (e.g. one asking to highlight a prompt, or for a heavy zoom) go to the senior editor as questions. **Stop and wait** for answers on those. Fix the clear ones only after the backup in step 5.
5. Back up first:
   - Save the senior editor's autosave state, plus a new dated `.prproj` and `.aep` in `_Backups/`. Never overwrite an old backup.
   - Log it in `_Backups/CHANGELOG.md`.
6. Fix each note **in place**:
   - Edit existing clips and layers; never rebuild linked comps.
   - Replaced items: disable and rename "ARCHIVE … (<round> #n)".
   - Animation: house curve + `SM.audit`.
   - If the senior editor asked for a preview, render only that range to `_review/` and wait for "apply it".
7. Verify every fix on **Premiere timeline frame grabs** at the note time ±12 f. Also re-check the neighbouring clips, sync, PiP and privacy around it.
8. Run the "re-check every previous note" part of `/qc-before-export`.
9. Close the round:
   - Remove the old review markers (never restore ones the senior editor removed).
   - Add one ranged marker per note, **last**, named "<ROUND> #n …", with a comment saying what changed.
   - Save, back up under a new name, and update the changelog.
   - Report per note: fixed / left (why) / needs the senior editor. Include the backup names.
