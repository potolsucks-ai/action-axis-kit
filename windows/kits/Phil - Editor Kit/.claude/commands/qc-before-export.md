---
description: Check a Phil edit like the client's reviewer would, on frames from the Premiere timeline and on the mix, before anything is exported
argument-hint: "[optional: only this stretch, e.g. 5:00-7:30]"
---

Run the pre-export check on the current sequence $ARGUMENTS. Do not change anything until you have reported; then fix what I approve.

1. Export frames from the Premiere timeline: every graphic's first, middle and last frame; every cut between a comp and Phil or B-roll;
   one frame every 10 seconds of plain talking head. Do not judge from After Effects snapshots.
2. Go through the reviewer pre-flight in `phil-channel-style`, then the mistakes checklist in `long-form-video-editor`
   (`references\delivery.md`). For each problem give the time, what is wrong, which rule it breaks, and the fix.
3. Brand: only the five colours, one orange accent per idea, only the two fonts (`fontCheck()` / `tools\inspect\aep_scan.py` on the `.aep`),
   no shadows, glows, vignettes, typewriters, pops, wipes.
4. Facts: every place name, price and number on screen against the transcript of what Phil says. List any you cannot match.
5. Timing: every comp starts on an A-roll cut; no 1-9 frame flashes of Phil between comps or B-roll; each `pe()` rise lands on its word.
6. Cuts: every dialogue join has its 2-frame crossfade; no join inside a word (level at each cut point, re-transcribe doubtful ones).
7. Sound: an audio-only export (Waveform Audio preset). Phil's voice on top, whoosh / hit / slide under it, music only under the hook and
   ending with it, no clipping.
8. Graphics clips: none longer than its comp (blank tail), no "Media offline", every chapter has its Opener and section tags.
9. Runtime against the client's target.
10. Report in a table ordered by how much a viewer would notice. Then ask which to fix.
