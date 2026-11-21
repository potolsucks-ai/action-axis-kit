---
description: Check a Sean edit like the reviewer would, on frames from the Premiere timeline and on the mix, before anything is exported
argument-hint: "[optional: only this stretch, e.g. 15:00-20:30]"
---

Run the pre-export check on the current sequence $ARGUMENTS. Do not change anything until you have reported; then fix what I approve.

1. Export frames from the Premiere timeline (the real composite, not After Effects snapshots): every graphic's first, middle and last
   frame, every cut between a full-screen scene and Sean, and one frame every 10 seconds of plain talking head.
2. Go through the reviewer pre-flight in `sean-channel-style`, then the mistakes checklist in `long-form-video-editor`
   (`references\delivery.md`). For each problem give the time, what is wrong, which rule (or which dated review note) it breaks, and the fix.
3. A-roll: no gaps, no silence over 0.3 s, no sound at cut edges, no leftover retake in a fresh transcript of the edited audio, every script
   checkpoint in order (`py\qa.py audio | transcribe | text`, or `py\qa_cut.py`).
4. Graphics: every comp starts on a cut (or butts the previous one); reveals on the word; no empty start or 2.5 s+ static stretch
   (`py\static_check.py`); no A-roll clip under 8 frames and no flash between two full-screen scenes, brand colours only (`py\final_check.py`);
   no full-screen graphic inside a screen-share demo; no clip longer than its comp; no "Media offline"; no substituted fonts (`ae\probe.jsx`).
5. Density and sync: list every graphic that is not on an important line or an eyes-down moment (house rule), every element that does
   not appear on the word naming it, and any important line left without one.
6. Sound: an audio-only export - dialogue loudness (target about -14 LUFS, true peak <= -1 dBTP), SFX peaks about 21 dB under the voice,
   music (if any) at bed level, no clipping. Say plainly that nobody has listened if that is the case.
7. Export settings ready: 1920 x 1080, 25 fps, H.264 VBR 2-pass ~16 / ~24 Mbps, AAC 48 kHz 320 kbps.
8. Report in a table ordered by how much a viewer would notice. Then ask which to fix.
