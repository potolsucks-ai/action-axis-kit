---
id: quote-testimonial
name: Quote or testimonial from a real person
category: story
kind: full
use_when: the host repeats what a named person said or wrote, or a client/customer result. "Warren Buffett said ...", "One of my students wrote to me: ...", "Paul Graham said Sam is extremely good at becoming powerful", "A reader told me this changed how she ...", "In his shareholder letter he wrote ...", "Our client Sarah said ...".
avoid_when: the quote is a social post and the platform matters (use social-post-real and show the real post UI); the quote is from an article and the outlet matters more than the speaker (headline-article-highlight); there is video of the person saying it (play the clip); the speaker cannot be named or sourced (no invented testimonials, ever).
assets: the exact quoted words with the source (publication, book, letter, post, interview, and the date); a real photo of the person (press photo, their own profile photo) or the client's real customer photo with permission; the publication logo when the quote comes from press.
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- Vox - "Why cheating is allowed on game shows" - https://www.youtube.com/watch?v=Fv5SvRVds_w - 3:20-3:22 - a pull quote taken from a period article. The quote is set in a serif, right of centre, on a near-black stage, with the archival photo dimmed down on the left. The quote marks are part of the typeset text, not a giant decorative glyph. It is static while he reads it.
- Magnates Media - "The INSANE Truth About OpenAI" - https://www.youtube.com/watch?v=dsDcQmJHwQc - 21:48-21:52 - a real quote shown as its real source (a post with the author's avatar, name and handle) on a smoked dark panel. Only the quoted sentence, "Sam is extremely good at becoming powerful", carries a yellow highlight. The panel fades out over about 2 seconds at 21:52.
- Ali Abdaal - "The 9-5 Trap, Explained" - https://www.youtube.com/watch?v=vghv2DLGvVg - 1:16-1:18 - a quoted headline restyled into the channel's card. The outlet logo (CNBC) sits in small type above the serif quote. The key phrase "4,000 layoffs" has a soft accent-tint highlight, and a byline row runs below. This is the attribution pattern: source on top, words big, byline small under.
- School of Motion - "10 Tiny Typography Decisions" - https://schoolofmotion.com/blog/tiny-typography-decisions-motion-graphics - no video - one primary versus secondary relationship (quote big, attribution small), and no stacked weights, outlines and shadows.

## Look (1920x1080, 25 fps)
- Layout: a two-column split.
  - Portrait column: x 120-760, y 140-940 (640 x 800), the real photo of the speaker, cropped so the eyes sit on the upper-third line (y 410).
  - Quote column: x 880-1760. The quote block's top line starts at y 300. The attribution is 56 px under the last quote line.
  - Leave x 760-880 empty. The bottom band, y 960-1080, stays empty.
  - For a client testimonial with no portrait, the quote column becomes x 240-1440 and a small 160 x 160 round photo sits left of the attribution.
- Elements:
  1. Stage.
  2. Portrait: the real photo, desaturated 30-60 % so it never fights the words, with a 1 px hairline frame at 12 %.
  3. Opening quote mark: the serif's own glyph at 1.0 x the quote size, hanging outside the left text edge (hanging punctuation), in the accent colour.
  4. Quote text: one layer per sentence.
  5. Attribution line: name.
  6. Source line: role or publication and the date.
  7. Optional: the publication logo at 40 px height above the quote, as in Ali's CNBC card.
- Type:
  - Quote: editorial serif, regular or italic, 60 px for up to 18 words, 52 px for 19-30 words. Leading 1.18. Maximum 30 characters per line, broken by meaning.
  - Attribution: clean sans, 30 px medium, text-primary.
  - Source line: sans, 24 px regular, text-secondary, sentence case. No all caps and no tracking.
  - Highlight: only the 3-7 words that matter, as a solid highlight band behind the text.
  - More than 30 words means cut the quote and show the rest as a document (document-page-highlight).
- Colour roles: background = stage; portrait = desaturated photo; quote = text-primary; quote mark and highlight band = accent (highlight band at 35-45 % opacity under dark text, or solid accent with inverted text as in Vox 2:52); attribution = text-primary; source = text-secondary.
- Depth: 2D. The portrait may sit 0.5 % forward on a slow parallax (see Camera). No drop shadow on text and no glass panel.

## Motion (beat by beat, frames at 25 fps)
Frame 0 = the cut. Q1 = the first quoted word in the audio; K = the first key-phrase word; E = the end of the quote.

| Frame | What happens |
|---|---|
| 0 | Stage and portrait are visible. The portrait is already moving: Position x -40 -> 0 and Scale 104 -> 100 % over 30 frames (out influence 0 at speed, in influence 84 %). The quote mark is visible at full opacity. |
| 0 to Q1 | The attribution and source lines are already visible at 100 %, so the viewer knows who is speaking before the words come. This is the reverse of the AI default, which reveals the name last. |
| Q1 | The quote sentence reveals by words on the transcript times: Opacity 0 -> 100 over 5 frames, Position x +24 -> 0 (from the right) over 12 frames, ease in 70 / out 85. |
| K | The highlight band grows left to right behind the key phrase. The band is a shape layer with its anchor at the left edge, Scale X 0 -> 100 % over 10-12 frames, in influence 80 %. It reaches each word just as that word is spoken. For multi-line phrases, each line's band starts when the previous one ends. |
| after K | The rest of the quote dims to text-secondary over 10 frames, so the highlighted phrase is what stays in the eye. |
| E + 25 minimum | Hold. Use the larger of 25 frames or (quote words x 3) frames. |
| exit | Cut to A-roll on the next sentence. Or a 10-frame exit: the quote column moves Position x 0 -> -30 with Opacity 100 -> 0 (out 70 / in 0), while the portrait holds and fades last over 6 frames. |

- Easing: entrances are a whip-in with an 84 % landing. The highlight is 0/80. The exit accelerates away (out 70, in 0).
- Stagger: by spoken words only. The highlight follows the speech, not a timer.
- Camera: one CAM null. Scale 100 -> 103 % across the whole scene, linear, with the portrait layer moving 1.3 x the camera (a slight parallax).
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: show the real person (real photo) and the real source (outlet logo or post) every time. A quote without a source looks invented.
- DO: set the quote in a serif with hanging quote marks, as a reader would see it in print (Vox 3:20).
- DO: highlight only the phrase that matters and dim the rest, as with Magnates' single highlighted sentence.
- DO: put the attribution in small sans under the words, quiet, and on screen from the start.
- DON'T: a giant 400 px decorative quote mark, a centred italic quote on a gradient, and the name in tracked caps with a line on each side.
- DON'T: invented five-star rows, stock headshots or made-up testimonial names.
- DON'T: typewriter text, or a whole paragraph appearing at once with no link to the voice.
- DON'T: glass or blurred cards with a glow edge around the quote.

## 3 variants (so two uses in one video never look the same)
- Variant A, "portrait + serif" (above).
- Variant B, "real source in place" (Magnates 21:48): no restyling. Show the real post, letter or interview transcript as captured, at 1.6 x scale, on a dark smoked stage with a 30 % black scrim. The highlight band grows on the quoted sentence only. The camera pushes 100 -> 106 % over the scene and the panel fades out over 12 frames.
- Variant C, "over the A-roll" (for a client testimonial while the host talks): the host stays full frame. The quote sits in the empty side zone, never over the head: a 760 px wide text block, 48 px serif, with a feathered corner scrim (black 45 %, 500 px feather) behind it. A small round customer photo (120 px) sits beside the attribution. The text enters by words from the right; the scrim fades in first over 10 frames.

## SFX
- Frame 0: soft paper slide or a soft air whoosh, -26 dB.
- Highlight band: a quiet marker stroke sound under the band growth (10-12 frames), -28 dB. Use it at most twice per video.
- Never pop sounds and never a "ding" for testimonials.
