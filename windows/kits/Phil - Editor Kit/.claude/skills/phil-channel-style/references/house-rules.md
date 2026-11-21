# House rules (the senior editor's rules for every client) and how they apply to Phil

These rules come from review notes on many videos. They apply to Phil unless Phil's own rules say otherwise.
**Phil's rules win** on colours, fonts, frame rate, density and anything stated in `phil-channel-style`. Where Phil overrides a house rule,
the line below says so.

## Cutting

1. **Refine the A-roll before any graphics.** Remove pauses, retakes, false starts, fillers and doubled words. Tight jump cuts, but
   **never cut a word before it finishes**. Auto-transcripts invent doubled words: check the waveform (or re-transcribe the window)
   before dropping a "double".
2. **Hooks are fast:** tight pauses, every word still finishes.
3. **Hand edits are deliberate.** The client's or editor's own timeline changes (ripple trims, deletions, added SFX, adjustment layers)
   are kept. Re-time graphics to them; never revert them.

## Graphics

4. **A graphic starts on an A-roll cut**, where its footage clip begins, never mid-shot. The key reveal inside the comp still lands on
   the spoken word: run the build through the lead-in so it lands on the word.
5. **Never empty, never static.** The scene's structure is visible in its first frames; something keeps moving (for Phil: the slow
   `drift` on photos and maps, counters, route draw-ons). A full-screen scene cuts back to the host about 3 s after its last reveal.
6. **No gaps:** graphics and B-roll butt each other. No 1-frame flashes of the host between two scenes.
7. **Density.** House default: a graphic at least every ~10 s, but only on important lines (a later house note said "too much
   animation" on another channel). **Phil:** the delivered Video 2 had something besides Phil talking about every 8 s (about 118
   graphics + B-roll events in 16 minutes). Follow Phil's measured density, still on lines that matter.
8. **Practical and literal:** show the thing being said (a map, a price range on a track, a real photo, a checklist verdict) instead of a
   card with a sentence. Keep widgets small (about half the frame width or less) when they sit over the host.
9. **No shadows** on any graphic (cards, PiP, tiles, name bars). Hairline borders instead. Phil's v2 removed every shadow v1 had.
10. **Minimal Apple-style text:** soft rise with a slight blur-to-sharp, one line at a time. Never letter-tracking or spread-in
    animation, never typewriters, never per-letter effects. For Phil this is the `pe()` rise.
11. **Hierarchy:** kicker / section tag > title > one sub line > visual. **Text never overlaps** another element.
12. **Never show the same words twice** (a title plus a caption of the same line). Keep one.
13. **Sync:** each element appears on the word that names it. Titles appear only when said. Never show a worked example or a number
    the speaker does not say.

## Motion

14. Smooth and unhurried: soft ease-in **and** ease-out, no snappy 5-frame pops. Element moves last about 1 s or more
    (Phil: 30 frames).
15. Camera moves (only if a client allows them): one at a time, strong ease with a fast middle, at least 1.2 s, no wobble, hold still after
    the last beat. **Phil:** v2 used no camera moves on graphics, only the slow `drift` layer. Ask before adding camera moves.
16. No bounce / overshoot, no shake, no flash, no zoom-through, no glitch.

## Captions

17. Captions, when a client wants them, are plain white text: no shadow, no stroke, no box, no colour highlight, editable in Premiere.
    **Phil:** no captions (the delivered cut had none). On-screen words come only from the graphics.

## Process

18. **Most recent instruction wins.** A new note from the editor or client overrides these files for that video.
19. **Save every working version under a new name** (`_V2`, `_V3` ... or a dated backup); never overwrite the previous project file.
20. **If information is missing** (a brand detail, a price, a timecode), say so and leave a placeholder. Never invent it.
21. **App errors:** while the editor is watching, stop at the first real Premiere / After Effects error, save to a new version and report
    the exact error text. On an unattended run the editor asked for ("continue overnight"), log the error, fix or skip after 3 tries, keep
    going. "MCP Bridge is not running" during a long script is usually a timeout, not an error: check before re-sending.
22. **GPU:** on an 8 GB graphics card, speech-to-text on the GPU while Premiere and After Effects are open can freeze Premiere. Save the
    project first, check free video memory (`nvidia-smi`), stay well under the limit, and stop the job if the bridge stops answering.
    If in doubt, close the apps or run on the CPU.
23. **Keep C: empty.** Downloads, model caches and big outputs go to the project drive.
