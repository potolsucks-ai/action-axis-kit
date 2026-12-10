---
id: definition-term
name: Definition of a term
category: story
kind: full
use_when: the host stops to define a word the viewer may not know, or a word he uses in a special way. "Cash flow is simply the money that moves in and out", "What's a Roth IRA? It's ...", "Inflation just means your money buys less", "There's a word for this: lifestyle creep", "In tax law this is called a 1031 exchange", "Deflation is the opposite".
avoid_when: the term is common and the host does not pause on it (caption or nothing); the definition is really a process (step-process) or a cycle (framework-diagram); the definition is an official text that should be seen as a document (document-page-highlight with the real page); there is no clear one-sentence definition in the host's words.
assets: the term exactly as spoken; the definition in the host's words (or the official definition with its source: law, regulator, dictionary, standard); optionally one real image or document behind it (the real law page, the real form, archival B-roll).
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- Vox - "Why cheating is allowed on game shows" - https://www.youtube.com/watch?v=Fv5SvRVds_w - 6:00-6:04 - an official definition shown as type. "47 U.S. Code § 509 - Prohibited practices in contests of knowledge, skill, or chance" is set in a white serif, centred, in three lines over archival footage that is darkened behind it. It is held still, long enough to read twice. The source (the code section) is part of the line itself.
- Johnny Harris - "How Money Actually Works" - https://www.youtube.com/watch?v=XXpqejgnaB0 - 61:36 - the source label habit: a small "Source: Federal Reserve" sits bottom-left on the real report page. Every borrowed definition or figure carries its source on screen in small type.
- Vox - "Why can't prices just stay the same?" - https://www.youtube.com/watch?v=NLtnm_bRzPw - 2:21-2:23 - a key word dropped over the existing picture (the loop dims and "IF" lands). Use this when the term is defined against a diagram already on screen (variant C).
- School of Motion - "10 Tiny Typography Decisions" - https://schoolofmotion.com/blog/tiny-typography-decisions-motion-graphics - no video - "pick the first thing viewers should read": the term first, the definition second, and the source last and smallest.

## Look (1920x1080, 25 fps)
- Layout: a dictionary-entry lockup on a left-aligned grid. Left edge x 200; the block is vertically centred around y 540.
  - Term: baseline y 430.
  - Label line (part of speech or category, e.g. "noun", "tax term"): 22 px under the term's baseline, at x 200.
  - Definition: starts at y 560, column width x 200-1300 (maximum 1100 px).
  - Source line: 48 px under the last definition line.
  - Right zone x 1360-1760: empty, or one real image (the real form, a real photo of the thing) at 400 x 500, cropped, desaturated 40 %.
  - The bottom band, y 940-1080, stays empty.
- Elements:
  1. Stage, with a 4 % paper grain on light stages.
  2. Term text layer.
  3. Label line layer (small sans, often with a pronunciation or "noun").
  4. Hairline rule, 2 px, from x 200, 640 px long, at y 500, in text-primary at 25 %.
  5. Definition text, one layer per sentence.
  6. Source line.
  7. Optional real image in the right zone.
- Type:
  - Term: editorial serif, 120 px, regular, tracking -20, sentence case (not caps). Maximum 3 words. If the term is longer, use 96 px.
  - Label: clean sans, 26 px italic or regular, text-secondary.
  - Definition: sans, 44 px regular, leading 1.3, maximum 42 characters per line, maximum 3 lines (about 25 words). The 1-3 words that carry the meaning are in medium weight or accent colour (one method only).
  - Source: sans, 22 px, text-secondary at 70 %.
- Colour roles: background = stage; term = text-primary; rule = text-primary at 25 %; definition = text-primary; key words = accent; label and source = text-secondary.
- Depth: 2D, flat. For variant B, the footage behind is darkened with a 55 % black solid, not blurred.

## Motion (beat by beat, frames at 25 fps)
Frame 0 = the cut. T = the spoken term; D1..Dn = the definition words; S = the end of the definition.

| Frame | What happens |
|---|---|
| 0 | Stage, hairline rule and label are visible. The rule is already drawing: Trim Paths end 30 -> 100 % over 16 frames, out influence 0 at speed, in influence 84 %. |
| T (often frame 0-6) | The term enters as one block (not by letters): Position y +40 -> 0 over 18 frames and Opacity 0 -> 100 over 6 frames, whip-in, in influence 84 %. If the host says the term before the cut, it is already landed on frame 0 and only settles (Position y +8 -> 0). |
| D1 | The definition reveals by words on transcript times: Opacity 0 -> 100 over 5 frames, Position x +20 -> 0 over 10 frames, ease in 70 / out 85. |
| key words | They land in the accent colour (or medium weight) when spoken. No extra highlight shape. |
| S + 4 | The source line fades in: Opacity 0 -> 100 over 8 frames. No movement. |
| S + 6 | The term gives way: it steps down from text-primary to text-secondary over 10 frames, so the eye ends on the definition. |
| hold | Hold until 30 frames after S, or longer if the host keeps explaining. The camera drift carries the hold. |
| exit | Hard cut to A-roll. Or, when the next scene is the term's diagram, the term moves to the new layout's title position (Position and Scale, 18 frames, 70/70) and everything else fades out over 6 frames. |

- Easing: term and rule use the whip-in with an 84 % landing. Words use 70/85. The transform into the next scene uses 70/70 (the "mid graph").
- Stagger: by spoken words only. Rule first, then term, then definition, then source: this order is fixed.
- Camera: CAM null, Scale 100 -> 102 % and Position x 0 -> -10 px across the scene, linear.
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: treat it like a printed dictionary or legal entry: large serif term, small label, plain sans definition, source last. The viewer reads it like a page.
- DO: show the official wording and its source when the definition is official (Vox shows the code section itself).
- DO: keep it to one sentence of 25 words or fewer. Longer explanations become a diagram or a process.
- DO: carry the meaning with 1-3 accent words, not a box.
- DON'T: a rounded card with "DEFINITION" in tracked caps, a book icon, and the term in a gradient.
- DON'T: a typewriter effect on the definition, or the whole paragraph fading in at once.
- DON'T: a phonetic line invented by AI. Include pronunciation only from a real dictionary.
- DON'T: blur the footage behind (darken it instead; house rule).

## 3 variants (so two uses in one video never look the same)
- Variant A, "dictionary entry" (above): light stage, left grid, optional real image right.
- Variant B, "official text over footage" (Vox 6:00): no stage. Real B-roll or archival footage darkened with a 55 % black solid. The term or code reference and the definition are set centred, white serif, 56 px, maximum 3 lines, in one block. The block enters line by line on the voice (each line Position y +24 -> 0, 14 frames). The footage keeps playing with its own slow 100 -> 104 % push.
- Variant C, "term on the diagram": when a diagram is already on screen, do not cut. The diagram dims to 30 % over 6 frames; the term (120 px serif) lands in its centre and the definition (40 px sans) sits under it. After the definition, both fade over 8 frames and the diagram returns to 100 %.

## SFX
- Frame 0: soft paper slide (light stage) or soft low air (dark stage), -26 dB.
- Term landing: a light, short UI tick or a muted wood tap, -24 dB.
- No sound on the words, and never pop sounds.
