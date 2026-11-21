# Joanna Wiebe - How to Make an Offer So Good Clients Feel Stupid Saying No - Editor handover (example)

Status Oct 30, 2026: the current project is `Joanna\pr\Joanna_V2.prproj`, sequence `Main` (46:30, 23.976 fps). Not rendered for this
round (earlier check renders: `Joanna\render\Joanna_V2_Main_1080p*.mp4`). Nobody has listened to the rev 9 sound pass. Newest round first.

## Rev 9 - scenes and sound (Oct 29-30)

| Note | Done |
|---|---|
| "I made changes to the timeline" (x3: ripples of 3.5 s and 10 s, B11 and U04 deleted) | Snapshots tl_user2-5; every placement mapped through source time; deleted scenes not re-added |
| 13:40 "we need a CTA, link is in the description" | CTA_worksheet_s3 on V6, 13:38-13:43: card rises, blue pill "LINK IN THE DESCRIPTION" on "description" |
| 17:32 "we need animation here of turbo mode" | T01_turbo_dial_s3 on V5, 17:18-17:37: speed dial, needle revs on "hear about this turbo mode", sweeps to TURBO on "dialed up" |
| B13 "super flat, improve this fast, do it in After Effects" | Rebuilt in place (same name / length): bars 1x -> 2x on "twice the results", 1x -> 1.5x on "1.5 times the price", "the math is just good" |
| "Add SFX but make a copy first; follow the client's guideline; BGM from Pixabay, hook only, one track" | Backup `Main_backup_preSFX_1029`; brand book p13; A2 Pixabay 613585 0:00-0:51; A3 42 swooshes; A4 15 step risers; A5 3 UI clicks |
| "SFX are too loud" | Clip gain: swooshes -7 dB, risers -9 dB, UI -4 dB |

## Rev 5-8 - whole-video pass + hook scenes (Oct 29)

Forced-aligned word clock; every scene re-timed to her words; graphics snapped to A-roll cuts; captions bigger with halo and reference
spacing; constant bottom gradient (55 %); hook rebuilt (dot matrix 1 %, 70,000 + people grid, roadmap intro, three cards on a camera
canvas); roadmap step scenes like the reference; truck billboard drives in; "grab a sheet of paper" only; money map from her board.
Silence cutting was started on a scratch sequence and stopped by the editor (backup = Main).

## Open these

- Premiere: `pr\Joanna_V2.prproj`, sequence `Main` (`Main_SYNC_original` = synced stack, `Main_backup_preSFX_1029` = before sound,
  `Main_rev6` = abandoned silence-cut scratch, can be deleted).
- After Effects: `ae\V3\Joanna_V3_<group>.aep` (hook, rm1-5, body, illus, ui, caps). The 49 MB `Joanna_V3_gfx.aep` master is NOT the
  Dynamic Link source.

## Timeline

| Track | What |
|---|---|
| V1 / V2 / V3 | A cam C0756 / B cam (whiteboard) / B backup disabled - 0.55 %/s push-in on all |
| V4 | `aroll_bottom_shade3.png` across the sequence |
| V5 / V6 / V7 | 52 full scenes / 26 captions + overlays / 4 scenes pushed in over V5 |
| A1 | dialogue (A cam mic), pauses ducked -15 dB in rev 5 (editor preferred cuts; still in place) |
| A2 / A3 / A4 / A5 | hook music / swooshes / step risers / UI clicks |

## Not done / open

- Silences: the editor wanted them cut, not ducked; the cut pass was stopped. The rev 5 ducking keyframes are still on A1.
- Music beyond the hook: none (by request).
- Export settings for the final render: ask the senior editor (Media Encoder, Dynamic Link live).

## Fonts

Montserrat ExtraBold, Kazimir Text Regular / Italic. No substitutions found in the last builds.

## Where the files are

`Joanna\_work\gfx` (spec3.json, cues3.json, words_new.json, out\v3_groups.json), `Joanna\_work\cut` (tl_user*.json snapshots,
sfx_events.json), `Joanna\assets` (illus, ui, logos, sfx\final2, bgm), credits in `assets\illus\src\credits.txt`.
