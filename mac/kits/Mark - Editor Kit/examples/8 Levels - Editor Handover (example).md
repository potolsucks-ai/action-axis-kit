# Mark Edler, CPA - "The 8 Levels of Business in 12 Minutes" - Editor handover (example, written from the edit log)

Status 2026-10-24: the current project is `PR\8 Levels_V7.prproj`, sequence `Main` (about 10:42 after your trims, 25 fps). AE project
`AE\8 Levels.aep`. Not exported. Waiting for review. Nobody has listened (dialogue levelling and SFX checked by measurement only).

## The video
- Recording: `Footage\2026-10-23 16-53-13.mp4`, 1080p 60 fps, 24:59 (speech starts at 54 s). Script `Script\Script.docx`: 8 talking points
  + an e-book lead magnet after level 3. The recording follows its own wording: hook > intro (CPA, 200+ M&A deals) > disclaimer > "work with
  me" > levels 1-8 > e-book "Exit Ready" plug after level 3 > outro.
- An earlier recording of the same topic is in `F:\Adobe PR X Claude\8 Levels` (paused): its audio was clipped at -9 LUFS, muddy and gated,
  so it got an offline repair chain and a nest-based audio swap (`tools\eight_levels_first_take\`). The new take is clean, only quiet.

## What was built
| Track | What |
|---|---|
| V1 / A1 | tight A-roll (231 pieces at V1, 11:34; 10:46 after the silence ripple; 260 clips after) - A1 camera audio DISABLED in V7 |
| V2 | HOOK_01-07 + B01-B47 (Dynamic Link); 21 body comps disabled in V4 (still there) |
| A2 / A3 / A4 | SFX: page turns + paper flips / cap clicks / marker strokes (252 placed, 99 disabled with their comps, 14 extra clicks disabled in V6) |
| A6 | the levelled dialogue (`audio\dialogue_leveled_16.wav`) cut exactly like A1 |

- Hook (0-37.24 s): HOOK_01_OPEN host + captions + red-pen underline "eight levels"; HOOK_02_LADDER 8-step staircase ($0 struck at level 1,
  "$ millions" circled at level 8); HOOK_03_NAMETAG CPA licence card + 200+ M&A deals counter + Buyers <-> Sellers; HOOK_04_ROADMAP 8 level
  cards (names blurred, revenue bands sharp); HOOK_05_DISCLAIMER host + disclaimer sheet with red-pen ticks; HOOK_06_CTA "Work with Mark"
  card + bobbing arrow; HOOK_07_JUMP level 01 unblurs (you disabled it in V6).
- Body: per level a roadmap beat (`TPL.level`), "what it looks like", the hard part, "what it's worth" (`TPL.price`: Revenue / SDE / EBITDA
  chip, the multiple range he says), how to reach the next level; e-book CTA B20; outro B47 over the host (comment card, Subscribe, links).
  Numbers on screen = what he says (level 4: 2-3x SDE, $1-3M; level 7: 5-10x, 20x at zero rates; level 8: 10-15x).

## Rounds (newest first)
| Version | Note | Done |
|---|---|---|
| V7 | "sometimes it's low, sometimes it's high" | Phrase-level rider + gentle compression to -14 LUFS (spread 8.9 > 2.2 dB); new A6 with the A1 cuts (258/258 exact); A1 disabled; all 279 SFX +11 dB. You imported the WAV when the script import hung. |
| V6 | B16 late; "we don't want any in animation in any animations"; B40 no "10 million"; "animate exactly what he says"; B42 late; B47 host + elements; "a lot of animations isn't synced to the text" | Placement was in sync; the comps were not: cues sat on the word after the thing shown, titles came before they were said, entrances took ~0.5 s. Now: no entrances (instant on the word), every enabled scene re-cued word by word, examples he never says removed, B47 new over-host outro. 65 SFX moved onto the new cues. Your edits kept: 8 A-roll trims, end 642.04, B04/B07/B09/B30 re-enabled, HOOK_07 off. |
| V5 | "a lot of silences throughout the video, we need to remove them" | 216 pauses (48.9 s) rippled out on all tracks; re-transcription: same 2722 words. Placed timeline now `data/timeline_now.json`; comps and specs in pre-silence time. |
| V4 | "too much animations ... only add animation when he is talking something important or he is writing or showing something, his eyes is down; just disable the other useless animations" | Eyes-down moments found from 1 fps head crops; 26 body comps kept (8 level beats, 8 worth scenes, key moments), 21 comps + 99 SFX disabled. Body graphics 97 % > 53 % of the time. |
| V3 | - | Body (47 comps) + 216 body SFX. |
| V2 | - | Hook (7 comps) + 36 hook SFX. IBM Plex Mono reinstalled after the PC reset (official 2.5.0 release). |
| V1 | - | Drop list (12 ranges), tight cut, re-transcription clean. |

## Choices worth knowing
- SFX targets were set 5.5 dB lower than Cashflow's because the recording was quieter (-25.6 LUFS); after the V7 levelling they went up 11 dB.
- The MCP's add-track tool inserted a track at the top (dialogue moved to A2): removed; tracks are now added at the bottom with QE.
- Host-only gaps of 1.2-6.1 s between graphics are deliberate beats.

## Not done / open
- Your review of V7. Not exported. No music track. Nobody has listened.
