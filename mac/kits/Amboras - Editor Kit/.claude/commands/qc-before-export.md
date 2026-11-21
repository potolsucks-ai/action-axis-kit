---
description: Run the Amboras reviewer pre-flight on Premiere timeline frames before any upload or export - screen = speech, highlights, zooms, privacy, cut, audio, graphics, motion audit, previous notes.
argument-hint: [frame range or "full"]
---

Run the Amboras pre-flight QC on: $ARGUMENTS (if empty: the full Main sequence)

1. Load `amboras-channel-style` and open `references/preflight-checklist.md`.
2. **Don't render.** Collect evidence from the live timeline:
   - Clip dump of every track (`tools/qc/dump_clips.jsx`): look for gaps, 1-frame slivers, disabled or ARCHIVE items in range, and doubled audio clips.
   - Frame grabs with the MCP `export_frame`: every send, highlight, zoom, snap, tease, card exit and privacy region, at the frame and ±12 f.
   - AE: `tools/qc/audit_linked.jsx` (SM.audit on every linked comp), `qc_upscale.jsx`, and `qc_text_dump.jsx` for spelling and "E-commerce" casing.
   - Audio: the integrated loudness of the dialogue, and stretches > 3 dB off the average.
   - The cut: re-transcribe in windows (`tools/qc/cut_qa.py`) to find repeats and clipped words.
3. Re-check **every note from the previous round(s)** one by one, on the frame.
4. Report the checklist with ✅ / ❌ / "can't verify by grab" for every line, with frame numbers and grab paths for each ❌.
5. Don't fix anything in this command. List the fixes and ask the senior editor which to do.
