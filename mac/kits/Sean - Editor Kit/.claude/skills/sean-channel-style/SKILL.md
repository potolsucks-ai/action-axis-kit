---
name: sean-channel-style
description: Sean's channel look and every review rule learned on his long-form videos - trading coach, "7 Years of Brutal Trading". Dark brand (Black / Charcoal / Forest / Simply Green 52E700 / Off White), Montserrat + Inter, practical motion graphics on the spoken word, plain Off White key-line captions, subtle whoosh/hit/pop SFX, 1080p 25 fps YouTube export. Use it when planning, cutting, building, checking or revising ANY video for Sean or his trading / coaching / prop-firm content - scene ideas, lesson cards, storyboards, mockups, After Effects builds, captions, SFX, music, export - and as the reviewer pre-flight before a draft goes out. Triggers on "Sean", "the trading video", "7 Years", "lesson card", "TPT code SOA". Not for other clients.
---

# Sean: channel style and review rules

Learned on "7 Years of Brutal Trading" (17-18 October 2026: overnight build, then three rounds of the senior editor's notes), plus the
user's standing house rules for every client. These rules beat skill defaults.
Where a rule came from a review note, `references/review-notes-log.md` gives the note, the date and the video.

**Read first when you start:** `references/review-notes-log.md` (what the reviewer actually said, and the house rules).

## Who Sean is (for on-screen copy)

Futures day-trader on prop-firm accounts and 1-on-1 trading coach, seven years of trading, calm "brutal honesty" tone, B2B-professional
positioning. Audience: aspiring and struggling traders. Claims, stories, approved lesson-card titles and CTA copy are in
`references/sean-content-bank.md`. Never print a number he did not say; never "improve" his numbers; no financial-advice framing.

## The look (7 Years, the brand sheet)

- **Five colours only** (`references/brand-colors.md`): Black `#0A0B0A`, Charcoal `#1C201C`, Forest `#173D18`, Simply Green `#52E700`,
  Off White `#F3F4EF`. Simply Green marks the one thing that matters; **losses and the "wrong" side are Off White, never red** (there is no red
  in the palette). No other tints, no blue, no amber, no lime `#D9FB67`.
- **Stage:** Black solid + radial Gradient Ramp, (960, 430) Charcoal to (2110, 1190) Black, on every full-screen scene.
- **Fonts** (`references/typography.md`): Montserrat ExtraBold for headlines and big numbers, Inter for everything else (kickers Inter Bold
  caps +220 tracking, captions Inter Bold 56 px). On the build PC Montserrat was **not installed**, so 7 Years shipped with Inter ExtraBold
  standing in; the AE library switches to Montserrat by itself on the next rebuild once it is installed. Install it.
- **Depth:** hairline borders (2-3 px), **no shadows, no glows, anywhere**.
- **Practical visuals, not cards:** charts, gauges, phones, receipts, scales, grids, timelines, meters - 37 approved scene patterns in
  `references/scene-patterns.md`, with real settled frames in `assets/reference-frames/`.
- **Motion** (`references/animation-language.md`): smooth and unhurried; house ease 55 % out / 80 % in, exits 65/65; entrances 12-16 frames;
  slow push-in 100 -> 106 % on every full-screen scene; something always moves (float 4 px / 3.4 s, pulse ring, playhead). No overshoot,
  bounce, shake, flash, zoom-through, glitch, whip pan.
- **Text:** (entrances: see "Density and entrances" below - the house rule now wants elements instant on the word) soft fade-up with a slight blur-to-sharp, word by word on Sean's words (one layer marker per word). Never letter-tracking /
  spread-in, typewriters or per-letter effects. Hierarchy kicker > title > one sub line > visual; text never touches another element.

## Layouts that worked (7 Years)

- **Hook (0:00-0:30, fast):** opens on Sean with a key-line caption; proof stats (weekly P&L bars "$10,000 per week", coached-trader avatar grid
  "+$10K / mo"), the brutal stat (98 % dot grid), roadmap (9-node track + 3 topic chips).
- **Lesson card at every lesson start:** 9-node tracker (done Forest + green stroke, active green + pulse ring, future dim outline), card
  1480 x 460 r36 Charcoal with a 5 px Simply Green border, kicker `LESSON 0N`, Montserrat title. Soft hit under a whoosh as it lands.
- **Full-screen practical scenes (V2)** for numbers, comparisons, processes, consequences. Typically 4-12 s; cut back to Sean about 3 s after
  the last reveal (trim the Premiere clip; the comp can stay longer).
- **Small widgets beside Sean (V3, left third, x ~370-390):** speech bubble, price tag, sparkline card, small gauge, Instagram-style post card,
  video card. Never over a full-screen scene.
- **CTA pill**, bottom centre, 900 x 120: "1-on-1 coaching with Sean / Apply: first link in the description"; "Code SOA at TPT / Link in the
  description"; end screen "My full trading strategy" video card, space kept on the right for YouTube's end-screen element.
- **Screen-share demos stay as recorded** (OBS screen + small facecam): no full-screen graphic inside them. On 7 Years they were 2:43-7:05,
  13:21-14:46, ~23:29-24:00, 25:50-29:16 (`tools\7years\data\screen_ranges_edit.json`).

## Content rules

- Script is the source of truth for order; the hook is word for word, the rest are beats. If a scripted line was never recorded (7 Years:
  the Lesson 9 sub-hook), put the card on the nearest real line and list it in the handover.
- **Use his spoken numbers, not the script's** (7 Years: the script said "$6,000 on resets", he said "six to $10,000" - the graphic shows $10,000).
- **Prospect theory:** he says a loss weighs "100 times" more; on screen say only "A loss weighs more than a win of the same size".
- Illustrative values (signal tickets, "+$12,480 today", gauge readings, risk slices, "$60,000 a year" from $5,000/month) must read as part of a
  metaphor, never as his data. List them in the handover.

## Cut, captions, sound, music, export

- **A-roll:** last complete take of each line unless an earlier one is clearly cleaner; fillers, false starts, chatter out; every pause over
  0.3 s closed to a 0.1-0.2 s breath (7 Years: 0.06 s before a word, 0.10 s after); never clip a word; hook tight. Whisper invents doubled
  words ("support support"): check the envelope before dropping a "double". Jump cuts are normal; no punch-in zooms or shakes.
- **Captions:** key lines only, about one per 1-2 minutes on 7 Years (Revision 3 added more to fill gaps). Inter Bold 56 px, Off White, bottom
  centre (baseline y ~935), one line, **no box, no shadow, no stroke, no colour highlight**. Never the same words twice on screen (a title and
  a caption of the same line): keep one.
- **SFX:** soft whoosh on every full-screen entrance (loudest point 3 frames after the cut, alternate two files), soft low hit under the
  whoosh on lesson cards (peak ~frame 6), soft pop on widgets and CTA pills. Nothing on plain A-roll cuts or captions. No meme sounds, no
  risers in the body, no dings or cash registers. Peaks 21 dB under the dialogue's typical level (house value; range 18-24). Tracks: A1
  dialogue, A2 whooshes, A3 hits + pops. Method: `sound-design` skill.
- **Music:** one calm instrumental bed, ~22-26 dB under the voice, ducked 3-4 dB more under the hook, changes only at section breaks. **No
  music was laid on 7 Years** by the build: who picks it and from where - ask the senior editor.
- **Export:** 1920 x 1080, 25 fps (the OBS source is 30 fps), H.264 VBR 2-pass ~16 Mbps target / ~24 max, AAC 48 kHz 320 kbps, dialogue around
  -14 LUFS, true peak <= -1 dBTP (`references/platform-youtube.md`). Only when asked. Exact file naming: ask the senior editor.

## Density and entrances (house rules override the older 7 Years note)

- 7 Years (18 Oct): "many times he is just talking with no animations" -> that video was filled to a graphic at least every ~10 s
  (`references/pacing-editing.md` and `dos-and-donts.md` still describe that density).
- The user's later standing house rules (24 Oct, for every client) replace it: **animate only important lines and the moments when the
  speaker's eyes go down** (reading notes, writing, showing something) - not every beat. When there are too many, disable the extras
  rather than delete them.
- Same date: **"animate exactly what he says"** - each element appears ON the word that names it (for a number, cue the end of the word
  before it: digit word times are unreliable), titles only when said, no entrance fades / slides / pops ("we don't want any in
  animation"); never show a worked example he does not say. Growing bars, counters, line draws and fade-outs still animate.
- Most recent instruction wins: follow these unless the editor says otherwise for a video, and say which you followed in the handover.

## Reviewer pre-flight (run on frames exported from the Premiere timeline before the first export)

1. Every graphic starts on an A-roll cut (or butts the previous graphic inside one take); its reveals land within 1-2 frames of the spoken
   word; elements appear on the word that names them (numbers: cue the end of the word before the digit - digit times are unreliable).
2. No 1-frame flashes of Sean between two full-screen scenes; no A-roll clip under 8 frames; no gaps.
3. No scene empty at its start; nothing static for more than ~2.5 s; full-screen scenes cut back ~3 s after the last reveal.
4. Graphics on the important lines and eyes-down moments (house rule); no graphic over the screen-share demos.
5. Only the five brand colours, no red for losses, no shadows, no glows; Montserrat installed and used (or
   the fallback listed in the handover); no substituted fonts.
6. Captions plain Off White, one line, no box / shadow / stroke / highlight; never the same words twice on screen.
7. Text never overlaps an element; one idea per scene; no number on screen that Sean did not say (illustrative ones listed).
8. A-roll: no pause over 0.3 s, no clipped word, no leftover retake, all script checkpoints in order.
9. SFX under the voice (peaks ~21 dB below), nothing on plain cuts; music (if any) at bed level; dialogue around -14 LUFS.
10. Export 1920 x 1080, 25 fps, H.264, watched (or flagged as not listened to) end to end.

## Delivering ideas (no app access, or before a build)

Static 1920 x 1080 frames plus After Effects production notes in the exact format of `references/mockup-format.md` (start from
`assets/mockup-template.svg`; example `assets/example-mockup-98pct.svg`). Never an animated preview. Starter prompts for juniors:
`references/starter-prompts.md`.

## References

| File | When |
|---|---|
| `references/review-notes-log.md` | every note the reviewer gave on Sean's videos and the rule it became |
| `references/brand-colors.md`, `references/typography.md` | any colour or text |
| `references/animation-language.md` | easing, timing table, expressions (word reveal, counter, float, pulse ring, playhead) |
| `references/scene-patterns.md` | which scene for which line; 37 practical scenes; widgets |
| `references/pacing-editing.md` | A-roll rules, density, captions, SFX, music |
| `references/platform-youtube.md` | sequence and export settings |
| `references/sean-content-bank.md` | claims, the 9 lessons, CTAs, stories, illustrative numbers, cautions |
| `references/dos-and-donts.md` | the junior hand-over checklist |
| `references/mockup-format.md`, `references/starter-prompts.md` | static frames + AE notes; prompts |
| `assets/reference-frames/` | 15 real settled frames from the 7 Years edit (see its README) |
