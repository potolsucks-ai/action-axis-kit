# Sean - "7 Years of Brutal Trading" - Editor handover (example of the output)

Written for this kit from the project's `PROGRESS_LOG.md` (17-18 October 2026). Project folder `F:\Adobe PR X Claude\7 years if brutal trading\`.

Status 18 Oct 2026, after Revision 3: open `7 Years.prproj`, sequence **`Main_v2`** (30:51.36, 25 fps, 1920 x 1080). The original sequence
`Main` (one clip, 56:51) is untouched. 111 After Effects comps in `AE\7 Years.aep`, all Dynamic-Linked; 94 SFX. Not exported. Nobody has
listened (no audio playback on the build machine): every check below is measured. Backups: `7 Years_BACKUP_2026-10-18_0042.prproj`,
`AE\7 Years_BACKUP_2026-10-18_0042.aep`.

## Needs your attention
1. **Lesson 9's sub-hook was never recorded** ("Lesson #9 is the one thing every trader who makes it has..."). The Lesson 9 card sits on
   "no matter what you are trading ... you need to be disciplined" (29:50). Record a pickup if you want the line.
2. **Montserrat is not installed**, so display text uses Inter ExtraBold. Install Montserrat and run `_pipeline\ae\build_all.jsx` in After
   Effects (File > Scripts > Run Script File): the comps rebuild in place with Montserrat.
3. **Listen to 4 tight edits** where a removed filler / false start touched the next word with no silence: 13:36, 16:52, 18:24, 23:27.
4. **SFX levels are set by measurement, not by ear.** Check at low volume; if the whooshes vanish, raise A2 by ~3 dB.
5. The four screen-share demos (2:43-7:05, 13:21-14:46, ~23:29-24:00, 25:50-29:16) are as recorded (OBS screen + small facecam). No framed
   screen stage was built for them.

## Judgment calls to review
- Retakes: the **last complete take** of each line unless an earlier one was cleaner; every removed take is listed with its source time and
  reason in `PROGRESS_LOG.md` (Phase 1).
- Hook: the script says "Today I make around $10,000 a week trading"; the kept take says "...per week as a day trader".
- Prospect theory: Sean says a loss feels "100 times" worse (research says ~2x). Audio as spoken; the graphic says only "A loss weighs more
  than a win of the same size".
- Lesson 8: script "$6,000 on resets", Sean "six to $10,000": the receipts graphic counts to $10,000.
- The Matt Gray reference kit's light stage and lime accent were translated to the brand's dark palette; losses in Off White (no red).
- Numbers on screen he does not say outright: "$60,000 a year" (from $5,000/month), the example signal tickets (BUY NQ @ 18,250 ...),
  "+$12,480 today", the 1 % / 25 % risk slices, the 20 % / 95 % gauge readings - all illustrative.
- Transcription on CPU (faster-whisper small.en + wav2vec2 forced alignment): Premiere and AE were open, and CUDA work while they are open
  had hung this machine before.

## How it was built

**Phase 1 - A-roll** (56:51 -> 30:52, 344 clips). Words re-timed by forced alignment (8033 / 8109 aligned). Drops by word id in
`data\drops.txt`; fillers removed automatically; every pause > 0.25 s closed to a ~0.16 s breath (0.10 s after a word + 0.06 s before the
next). Cut points from the 10 ms envelope (the recording is gated: silence is digital zero). Four whisper "doubles" were one word
("support support", "video, video", "nobody Everybody") and were kept; "be be" was real and hand-timed (`data\wordfix.json`).

**Phase 2 - A-roll QA**, five rounds (`py\qa.py`, on the timeline exported from Premiere):

| Round | Found | Fix |
|---|---|---|
| 1 | 98 one-frame gaps | 30 fps source in a 25 fps sequence: Premiere floored mid-frame out-points; out-points now rounded up and overwritten by the next clip |
| 2 | 4 silences > 0.3 s, 35 hot edges | span edges from speech islands in the envelope, not whisper times |
| 3 | 10 "doubles" | forced alignment; 4 were whisper hallucinations of one word |
| 4 | real repeats missed by the first transcript | "especially mentally and psychologically" x2, "I'll hit a refresh for you" x2, two more |
| 5 | 4 untranscribed 7-frame islands | a stray "Yeah.", two breaths, a lip click cut (`data\cutsrc.txt`); everything re-timed |

**Phase 3 - graphics.** First build 46 comps (Matt Gray layouts on the brand palette, short front-loaded eases), then three rounds of notes:

| Round | Note | Done |
|---|---|---|
| Revision 1 (18 Oct ~02:10) | "start an animation whenever the footage starts, not 2 seconds later" | `py\gfx.py` moves every comp start back to the cut where its footage begins and shifts inner times; 42 of 45 start on a cut, the other 3 butt the previous full-screen scene inside the same take (`data\snap_log.txt`) |
| | "subtitles design is very bad, the shadow isn't doing any good, keep all subtitles clean white" | captions plain Off White Inter Bold, no shadow / stroke / box / highlight, renamed `NN_*_Sub_*` |
| | "we need more creative practical animations, not just card and text" | new practical templates (`ae\builders2.jsx`): weekly P&L bars, coached-trader grid, 40-strategy year bar, indicator chart, balance drawdowns, education bar, $5K monthly payments, prospect-theory scale, losing streak + confidence meter, reset receipts, 80/20 split |
| Revision 2 (18 Oct ~14:40) | "very fast and look odd; we need ease in and out, smooth, eye pleasing" | short moves 2x longer, ease 55 / 80, word fades ~0.3 s, overlay exits 10 frames |
| | "nothing on the screen and after a while the elements come" | every scene's frame visible from its first frames; sequences run through the lead-in and land on the word |
| | "we don't want static screens ... accurate to the host's speaking" | push-in 100 -> 106 %, floats, pulse rings, playheads; full-screen clips end 2.8 s after the last reveal; static check: 21 of 33 scenes flagged before, 0 empty starts after |
| Revision 3 (18 Oct ~15:45) | "we need more animations, there are many times where he is just talking" | 66 new graphics (45 -> 111, `ae\builders3.jsx` + `py\cues_rev3.py`); plain talking outside demos 918 s -> 265 s; longest stretch 9.9 s |
| | (your hand edit) ripple-trimmed "if you trade supply and demand," at 1:45 | kept: `py\sync_timeline.py` re-synced the cut list and words to the live timeline; everything after 1:45 moved 1.4 s earlier |

**Phase 4 - SFX.** 94 cues: 68 soft whooshes on full-screen entrances (A2, peak 3 frames after the cut), 9 soft hits under the lesson
cards (A3, frame 6), 17 soft pops on overlays and CTA arrow circles (A3). Levelled files in `SFX\` (`*_-21dB.wav`), 21 dB under the
dialogue's median 100 ms level (-30.8 dB); clips at 0 dB.

**Final pass.** Audio sync 0 issues; brand colours 0 off-palette; no A-roll clip under 8 frames; no A-roll flash under 0.6 s between two
full-screen graphics; all hook lines and lesson sub-hooks 1-8 present in order.

## Timeline
| Track | What |
|---|---|
| V1 / A1 | A-roll, 344 clips from `2026-10-17 10-45-55.mp4` |
| V2 | full-screen practical scenes + 9 lesson cards (bin `_AE_COMPS`) |
| V3 | key-line captions, widgets beside Sean, CTA pills, video cards |
| A2 | soft whooshes |
| A3 | soft hits + pops |

## Graphics log (excerpt; the full log has one line per comp)
- 0:00.00 · V3 · 01_Hook_Title · caption · "This is seven years of brutal trading advice"
- 0:04.08 · V2 · 02_Hook_WeekPnL · weekbars · "$10,000 per week as a day trader"
- 0:11.52 · V2 · 04_Hook_98pct · dots · "98% of people who try trading never make it"
- 0:19.12 · V2 · 05_Hook_Roadmap · roadmap · "from picking a strategy to how much to risk ... the first two years"
- 0:28.96 · V2 · 06_L1_Card · chapter · "Lesson one is that every single trading strategy works"
- 15:11.60 · V3 · 51_CTA_Coaching · cta · "go into the first link in the description and apply"
- 24:13.20 · V2 · 95_L7_LosingStreak · streak · "39 losses in a row and then your last one's going to be a winner"
- 26:39.96 · V3 · 104_CTA_TPT_Code · cta · "if you use code SOA at TPT ..."
- 30:23.00 · V3 · 110_L9_Video_EndScreen · videocard · "there's a video popping up on the screen right here"

## How to change things
take choices `data\drops.txt` -> `py\cut.py build` -> `ppro\sv_edit.jsx`; graphics wording / timing `py\cues.py` -> `py\gfx.py` ->
`ae\build_all.jsx` -> `ppro\place.jsx`; SFX `py\sfx.py` -> `ppro\place.jsx`; QA `py\qa.py`. Review stills in `_pipeline\review\`.

## Not done
Watching the sequence in real time with sound. No music bed. No export.
