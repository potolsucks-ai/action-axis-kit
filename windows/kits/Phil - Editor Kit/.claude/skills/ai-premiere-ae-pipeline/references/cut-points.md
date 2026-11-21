# Cut points that never clip a word

A cut inside a word is the flaw a reviewer notices first. Speech-recogniser word times are not cut points: they are loose by 0.1-0.3 s,
end words before a trailing "s", and can be 0.4 s off around a restart. The senior editor's renders were stopped once for exactly this
("cuts in between words, looks super bad"). The method that fixed it:

1. **Words:** faster-whisper (large-v3) for the text, then forced alignment (torchaudio MMS_FA or wav2vec2) on the dialogue track you
   actually use, for exact word times.
2. **Cut point:** in about 0.12 s before the first word, out about 0.18 s after the last word, or the middle of the gap when the
   neighbouring word is closer. Then print the loudness curve (10-20 ms steps) at every cut and put the cut in the dip.
3. **Frame rounding:** cut points snap to video frames (33.4 ms at 29.97). Test the frame-rounded in / out, not the decimal values.
4. **Proof:** level at every in / out (above about -38 dB means it is still on sound) and a re-transcription of the joined lines, compared
   with the intended text. Re-transcribe doubtful joins alone.
5. **Hidden repeats:** whisper drops false starts and fillers. A greedy CTC decode (wav2vec2) plus a 5-10 ms level trace shows what is really
   said. Do not force-align the text you assume is there.
6. **Words that run into each other** with no gap: keep both rather than cut inside one.
7. **Crossfade:** a 2-frame centred audio crossfade (Constant Power) on every dialogue join; Phil Video 2 had them on A1.
8. **Fixing a clipped word later** without disturbing the timeline: roll the cut into the silent head of the next clip; ripple only what is
   still missing.

GPU: transcription on CUDA while Premiere and After Effects are open can freeze Premiere on an 8 GB card. Save first and watch the free
video memory, or close the apps, or run on the CPU.
