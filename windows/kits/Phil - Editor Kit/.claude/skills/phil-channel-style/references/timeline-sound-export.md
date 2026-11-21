# Phil: timeline, pacing, B-roll, sound, music, captions, export

Measured from the delivered sequence `Phil_Video2_v2_Under18` in `Phil_Video2_v2.prproj` (read with `tools\inspect\prproj_inventory.py`).

## Sequence

- **3840 x 2160, 29.97 fps** (frame = 8475667200 ticks), square pixels. Saved by Premiere Pro 26.5 (2026) on macOS.
- Delivered length **16:15.57**. The client's target was **under 18 minutes**. The first full rebuild (`Phil_Video2_v2_Rebuild`) ran 30:46.74;
  `Phil_Video2_v2_Under18_prev` (16:34.49) was the copy kept before the last pass.
- Sequence names in Video 2: `Main` (raw 53:14 layout), `..._Rebuild` (first full cut), `..._Under18_prev` (copy before a big change),
  `..._Under18` (delivered). Keep this habit: a `_prev` copy before each big change.

## Source footage (Video 2)

- `Footage/A-Roll.MP4`: Phil on camera, about 53 minutes raw. Proxies existed (`Proxies/A-Roll_Proxy.mov` etc.).
- `Footage/B-Roll a.MP4` and `B-Roll b.MP4`: together they run the whole length of the A-roll and sit in sync with it in the `Main`
  sequence (and are cut clip-for-clip with it in v1's `A-Roll Refined`). In the v3 demo sequence they are intercut with the A-roll on V1
  while A1 stays on the A-roll sound, and one v2 backup is named `before-angle2-track`. So they are **most likely a second camera angle of
  Phil**; earlier notes call them drive / walk B-roll. Without the footage this cannot be confirmed: **ask the senior editor.**
- Extra B-roll used inside AE comps: `B-Roll Video (CC licensed)/` (neighborhood clips named by area: `qa_`, `ws_`, `mag_`, `lfp_`, `bot_`,
  `iss_`, `mp_`, `nw_`, `e_` for the Eastside, `concept_` for lifestyle), `B-Roll Web (free licensed)/` (Wikimedia-style photos), and
  `Real example/` (full YouTube videos: Kerry Park, Queen Anne drive, downtown walk, light rail, a university drone tour, a Tacoma walk,
  a "SOLD" listing video). **The licence for the `Real example` clips is not recorded: ask before reusing them.**

## Track layout (delivered)

| Track | Content |
|---|---|
| V1 | A-roll, 190 clips (a jump cut about every 5 s) |
| V2 | 49 inserts from `B-Roll a` (41) / `B-Roll b` (8), 0.9-13 s each, most 2-5 s |
| V3 | 67 full-screen AE comps via Dynamic Link from `Phil_Video2_v2.aep` |
| V4 | 2 overlay comps: `901_CTA_LowerThird_CTA_A` at 7:01 and `902_Outro_LowerThird_CTA_A` at 16:07 |
| A1 | A-roll sound, 192 clips, cut with the picture; 2-frame centred crossfades on the joins (Constant Power / Custom Fade) |
| A2 | SFX: 30 x `whoosh_v2.wav`, 7 x `hit_v2.wav`, 2 x `slide_v2.wav` |
| A3 | empty in the delivered cut (the Rebuild had 17 clips here: sound carried by Photo / Cutaway comps) |
| A4 | music: `ES_My Moon and Your Sun - Hampus Naeselius_3.mp3` (Epidemic Sound), 0:00-0:21.02, **hook only** |

No Speech Enhance or other effect was found on the dialogue: Phil's voice is the camera's own sound. Do not add processing unless asked.

## Pacing and density

- A-roll cut tight (pauses, retakes, stumbles out), every word finishes.
- Something on screen besides Phil talking about every 8 s: graphics + B-roll together about 118 events in 16 minutes.
- Graphics start on A-roll cuts; full-screen scenes run 2-31 s (long Tiers / Range scenes sit under a whole price passage).
- B-roll and graphics butt each other; a B-roll insert often bridges two graphics.

## Hook (0:00-0:21)

PreviewGrid 0:01.50-0:04.80 -> Phil -> AreaMap 0:07.47-0:09.68 -> B-roll 0:09.68-0:11.11 -> FitTiles 0:11.11-0:16.08 -> Range 0:16.08-0:18.82
-> Pick 0:18.82-0:21.05 (the last three butted). The music ends at 0:21.02, with the hook.

## Sound effects (sparse, about 2.4 per minute)

- **Whoosh** (0.43 s) starts about 0.17 s before a full-screen comp's first frame, on most (not all) scene entrances.
- **Hit** (0.57 s) on each chapter Opener's number landing (7 in Video 2).
- **Slide** (0.40 s) on photo-strip moves inside Photo scenes.
- No pops or clicks on every element, no risers. Well under the voice.
- The three files were made for this client (`SFX/rebuild_v2/`). Their source pack is not recorded: ask the senior editor for them.
- v1 used three long pre-mixed WAVs (`SFX_Hook.wav`, `SFX_Transitions.wav`, `SFX_Pops.wav`) laid across the whole timeline. v2 replaced
  them with one clip per cue, which can be moved when the cut changes. Keep one clip per cue.

## Captions

None. The delivered cut has no subtitles; on-screen words come only from the graphics.

## Export

No export preset is stored in the project and the delivery file is not in the archive. Suggested default: match the sequence (3840 x 2160,
29.97 fps), H.264 high bitrate for YouTube 4K, AAC 48 kHz. **Ask the senior editor** for the bitrate, the file name and where it was
delivered before the first export.
