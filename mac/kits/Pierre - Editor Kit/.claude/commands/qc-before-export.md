---
description: Check a Pierre edit like his reviewer would, on frames from the Premiere timeline and on the mix, before anything is exported
argument-hint: "[optional: only this stretch, e.g. 5:00-7:30]"
---

Run the pre-export check on the current sequence $ARGUMENTS. Do not change anything until you have reported; then fix what I approve.

1. Export stills from the Premiere timeline (`ppro\export_frames.jsx`, backslash paths, existing folder): every comp's first, middle
   and last frame, the frame before and after every scene cut, every STEP card, and one frame every 10 s of plain talking head.
   Do not judge from After Effects snapshots alone.
2. Go through the **reviewer pre-flight** in `pierre-channel-style` and `references\10_dos_donts.md`, then the agency mistakes list
   in `long-form-video-editor` (`references\delivery.md`). For each problem: time, what is wrong, which rule, the fix.
3. Host: centred in every card/circle/PiP, on the top layer, face and hands never covered; no blank first frame; no fades on host
   scenes; no 1-2 frame camera flashes at scene edges.
4. Text: pointers only, no commas or full stops, "$" on money, names spelled right, no claim number without sign-off, nothing
   overlapping a label, one card at a time.
5. Subtitles: only on full-frame host stretches, no gaps, no missing words, never with a key-line caption.
6. Sound: an audio-only export (Waveform Audio 48 kHz) and `ffmpeg -af ebur128=peak=true`: about -14 LUFS, true peak below -1 dBTP;
   SFX under the voice (`py\sfx_mixcheck.py`); no file twice in a row. Say clearly that nobody has listened yet if that is true.
7. Media: no offline clips, no Dynamic Link clip longer than its comp, no test In/Out points left on the sequence, fonts not
   substituted in AE. On a review render run `tools\video1_100k_youtube\qa_export.sh` (black frames, freezes, drop-outs, loudness).
8. Report in a table ordered by how much a viewer would notice, each item PASS / FIX / NOT VERIFIED. Then ask which to fix.
