---
id: question-card
name: Question or hook question
category: story
kind: full
use_when: the host asks the viewer a question to think about, or poses the question the video or section will answer. "What do I want people to say about me at my funeral?", "Do I have full clarity about what the task requires?", "So why can't prices just stay the same?", "If you got laid off tomorrow, what would you do?", "How would you rate your own skills at making money?", "Here's the question nobody asks".
avoid_when: it is a rhetorical filler question answered in the next breath ("Why? Because ...", stay on A-roll); the question is the video title in the first seconds (open on the A-roll; never open a video on an animation); more than 18 words; the question names a real thing that can be shown (show it, with the question as a caption-style overlay).
assets: none (the exact transcript words with word times). The host's A-roll for the panel or overlay.
real_media: none
---

## References (2-4, REAL and VERIFIED - open each link)
- Ali Abdaal - "Brutally Honest Advice About Productivity in 26 Minutes" - https://www.youtube.com/watch?v=BNRfzI6E1Es - 8:14-8:17 - the model for the full-screen version. A small accent number circle ("5", then "6") sits top-left. Below it is a large serif question, left-aligned ("What do I want people to say about me / at my funeral?"), whose final phrase is in the accent colour. The next question replaces it on the same layout, with the number going up. Words arrive on the voice: at 8:15.5 only "What" is dark and "do" is still light grey, coming in. The host panel is on the right.
- Ali Abdaal - same video - https://www.youtube.com/watch?v=BNRfzI6E1Es - 2:17-2:20 - the overlay version. "Do I have full clarity about / what the task requires?" is set in a white serif over the A-roll, at the lower left of the frame. It builds on the voice (2:17 "...about / what the"; 2:18.5 complete) and is gone by 2:20, when the A-roll is clean again.
- Ali Abdaal - "The 9-5 Trap, Explained" - https://www.youtube.com/watch?v=vghv2DLGvVg - 13:27-13:29 - three numbered questions together as a set. Accent numeral circles, serif lines, and 1-3 key words per question in accent ("make money", "laid off tomorrow", "confident").
- School of Motion - "10 Tiny Typography Decisions" - https://schoolofmotion.com/blog/tiny-typography-decisions-motion-graphics - no video - line breaks follow meaning, and no small word stranded at a line end.

## Look (1920x1080, 25 fps)
- Layout: left-aligned question with plenty of air.
  - Number marker (optional): a 44 px circle at x 160-204, y 250-294.
  - Question block: x 160-1260. First baseline y 400. Maximum 3 lines.
  - Host panel: x 1440-1800, y 300-760, radius 18 px.
  - The space under the question, y 640-960, stays empty on purpose: it is where the viewer "answers".
  - Without a host panel, the block moves to x 240-1500 and starts at y 420.
- Elements:
  1. Stage.
  2. Number marker: accent circle with the numeral in on-accent colour, 24 px sans semibold.
  3. Question text: one layer, by words.
  4. Host panel.
- Type:
  - Question: editorial serif, regular, 76 px, leading 1.12, tracking -10, maximum 24 characters per line, broken by meaning ("What do I want people / to say about me / at my funeral").
  - The ending clause (the part that stings) is in the accent colour.
  - The question mark stays even for clients who ban commas and full stops. It is the scene. If the kit bans all punctuation, end the accent clause on its own line instead.
- Colour roles: stage = surface; text = text-primary; incoming word = text-tertiary for 4 frames; ending clause = accent; marker = accent fill.
- Depth: 2D. The only shadow is the host panel's soft shadow (12 % opacity, softness 40).

## Motion (beat by beat, frames at 25 fps)
Frame 0 = the cut, 4-8 frames before the question starts. W1..Wn = word onsets; E = the last word.

| Frame | What happens |
|---|---|
| 0 | Stage, host panel and number marker are visible. The marker is already moving: Scale 80 -> 100 % and Opacity 0 -> 100 over 8 frames (0/84). The panel settles: Position x +24 -> 0 over 20 frames. |
| W1..Wn | The question reveals by words on the transcript times: Opacity 0 -> 100 over 4 frames, Position y +24 -> 0 over 10 frames, 70/85. The colour goes text-tertiary -> text-primary over frames 2-8 of each word (Ali 8:15.5). The accent clause lands directly in accent. |
| E + 0 | The question mark arrives with the last word. No separate animation for it. |
| E + 2 | The camera starts a slow push: Scale 100 -> 104 % over the hold (linear), centred on the question block. The question "leans in" on the viewer. |
| hold | Hold 40-60 frames after E, longer than other text scenes: the pause is the point. If the host pauses too, keep his panel live so his face holds the silence. |
| next question | If another numbered question follows, do not cut. The question text leaves (Position y 0 -> -20, Opacity -> 0 over 6 frames, out 70 / in 0), the marker numeral rolls (old number y 0 -> -20 and out, new number y +20 -> 0 and in, 8 frames), and the next question builds on the same layout. |
| exit | Hard cut back to the host on his next sentence. The face answering the question is a strong cut. |

- Easing: the marker and panel use the whip-in with an 84 % landing; words 70/85; exits accelerate (out 70, in 0); the push is linear.
- Stagger: by spoken words only, left to right.
- Camera: the slow push during the hold only (no drift before the question is complete).
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: let the question build at the host's speaking pace, so it reads as being asked.
- DO: leave the empty space under it and hold. The silence is part of the design.
- DO: colour only the sting at the end of the question (Ali's "at my funeral?").
- DO: number questions in a series and reuse the same layout, so the series feels deliberate (Ali 8:14 -> 8:17).
- DON'T: a giant "?" glyph or a question-mark icon, a thinking-face emoji, or a pulsing circle.
- DON'T: the question centred in bold caps with each word scaling up from 0 %.
- DON'T: a "QUESTION" or "ASK YOURSELF" kicker label.
- DON'T: cut away before the viewer has time to read it twice.

## 3 variants (so two uses in one video never look the same)
- Variant A, "numbered question with panel" (Ali 8:14): as above.
- Variant B, "overlay on the A-roll" (Ali 2:17): the host stays full frame. The question sits lower-left (x 120-1000, baseline of the last line at y 900), white serif 64 px, never over the face or head. A soft corner scrim (black 0 -> 45 %, 600 px feather) sits behind it, never a blur. The scrim fades in first over 8 frames, words follow on the voice, and both fade out together over 8 frames on his next sentence. The scrim stays only as long as the text.
- Variant C, "question set" (Ali 13:27): 2-3 questions stacked with accent numeral circles (40 px), 48 px serif, key words in accent. Each question builds on its own words; the earlier ones step down to text-secondary when the next starts. Hold the full set 40 frames at the end.

## SFX
- Frame 0: nothing, or a very soft low air tone, -28 dB. Questions land best on silence or with the music ducked by a further 4-6 dB during the hold.
- Number change between questions: a single soft UI tick, -28 dB.
- Never pop sounds, never a "question" sting.
