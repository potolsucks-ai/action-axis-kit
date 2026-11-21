---
description: Check a Ryan edit the way Ryan would, on frames from the Premiere timeline and on the mix, before anything is exported
argument-hint: "[optional: only this stretch, e.g. 5:00-7:30]"
---

Run the pre-export check on the current sequence $ARGUMENTS. Do not change anything until you have reported; then fix what I approve.

1. Dump the timeline (`ppro\qc_dump.jsx`): V1 / audio in sync, no gaps or overlaps, no clips under 3 frames, nothing offline or
   unexpectedly disabled, every V1 clip at 118 % / (0.546, 0.5) (or a documented exception), every graphic starting on an A-roll cut,
   no graphics clip longer than its comp.
2. Export frames from the Premiere timeline (QE `exportFramePNG`): every graphic's first, middle and last frame, every cut between a
   full-screen scene and him, and one frame every 10 seconds of plain talking head. Do not judge from After Effects stills.
3. Go through the reviewer pre-flight in `ryan-channel-style`, then the mistakes checklist in `long-form-video-editor`
   (`references\delivery.md`). For each problem give the time, what is wrong, which rule (or which earlier Ryan note) it breaks, and the fix.
4. Text: every on-screen word spelled as he says it, no typos, no punctuation in captions, readable for long enough, inside its container,
   not overlapping anything; fonts are real Inter (`ae\font_check2.jsx`).
5. Motion: render or scrub the scenes with camera moves; flag any pan that looks fast (peak above about 100 px per frame at 4K) or two
   camera moves at once.
6. Cuts: no join inside a word (level at each cut; re-transcribe doubtful ones); the enhanced voice in sync at start, middle and end.
7. Sound: an audio-only export (Waveform Audio preset) - his voice level and true peak (no clipping), SFX under it, no orphan SFX, music
   only where the senior editor put it.
8. Report in a table ordered by how much Ryan would notice. Then ask which to fix. Export only when asked, with the settings the senior
   editor gives.
