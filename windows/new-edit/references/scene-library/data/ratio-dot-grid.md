---
id: ratio-dot-grid
name: Percentage / ratio as a unit grid ("1 in 100")
category: data
kind: full
use_when: the host gives a share, a rate or odds that the viewer should feel as people or things. "Only 1 in 100 startups gets funded", "8 out of 10 day traders lose money", "4 % of channels get 90 % of the views", "one in three of you watching", "just 12 % finish the course"
avoid_when: the percentage is a growth rate or return (use big-number-counter or line-chart-annotated); the value is not a whole-number share of a group; the share is tiny with a huge base ("0.003 %", where the grid would need 30,000 units; use big-number-counter with a comparison caption instead); several categories split one total (allocation-split-bar)
assets: the share as spoken and what one unit stands for (one person, one company, one dollar); optionally a real photo or crowd image for variant C; source name
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- data.europa.eu - Data Visualisation Guide, "Alternatives to pie charts" - https://data.europa.eu/apps/data-visualisation-guide/alternatives-to-pie-charts - no video - the waffle chart is "usually considered the best alternative" to a pie: a 10 x 10 grid of coloured cells where each cell = 1 % of the total. The unit-chart variant lets each cell be one real item.
- Storytelling with Data - "What is a unit chart?" - https://www.storytellingwithdata.com/blog/what-is-a-unit-chart - no video - keep every symbol the same size; say what one unit stands for (one symbol might be one person or half a million); unit charts remind viewers the data is people; dense unit charts were animated piece by piece in live presentations because they are hard to take in at once.
- Financial Times - Visual Vocabulary (Chart Doctor README) - https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md - no video - "gridplot" for percentages, best with whole numbers. Isotype only with whole numbers.
- Online Journalism Blog - "Showing charts on video?..." - https://onlinejournalismblog.com/2026/06/23/showing-charts-on-video-here-are-two-essential-techniques-to-make-them-effective/ - no video - the highlight technique (one strong colour on the focus, grey everything else) and the removal technique (hide elements to strip back to the focus).

## Look (1920x1080, 25 fps)
- Layout:
  - For "N in 100": a 10 x 10 grid with 44 px units and a 20 px gap, so the grid is 620 x 620 px. It sits at x 1060-1680 / y 230-850 (the right half). The statement text sits left at x 120-900, vertically centred on y 540.
  - For "1 in 10" / "1 in 3": a single row of 10 (or 3) units at 96-140 px each, centred, y 420-560, with the statement under it at baseline y 760.
  - For "1 in 1,000": start on the 10 x 10 grid, then zoom out (see variant B).
  - Keep 120 px margins.
- Elements: stage; the unit grid as ONE shape layer with a Repeater (2 repeaters: x and y), or 100 precomp instances if each must change colour individually (preferred for highlights); highlighted units = a duplicate grid layer masked to the highlighted cells; statement text; unit key ("each dot = 1 startup", 24 px); source line.
- Unit shape: plain squares (4 px radius) or circles. Use a person silhouette only when units really are people **and** the client kit has a drawn person glyph. Never emoji, and never mixed sizes.
- Type:
  - Statement: 72 px semibold, maximum 3 lines of maximum 4 words each, with the key figure inline in accent ("Only **1 in 100** gets funded").
  - Unit key: 24 px regular, text-secondary, 24 px under the grid, left-aligned to it.
  - Source line: 20 px at 60 %, bottom-left.
- Colour roles: base units = neutral grey at 35 %; highlighted units = accent (or alert if the share is the bad outcome); the statement uses text-primary with the figure in accent.
- Depth: 2D, no shadows, no gradients, no 3D tilt of the grid.

## Motion (beat by beat, frames at 25 fps)
W1 = the onset of the base ("100 startups", "of all traders"); W2 = the onset of the share ("only one", "eight out of ten").

| Frame | What happens |
|---|---|
| 0 | The statement's first words are already set (left side), and the full grid is on screen at 35 % grey. Frame 0 is never empty. If the host builds the base on purpose ("imagine 100 people"), use the fill-in below instead, starting with the first row already visible. |
| W1 (optional fill-in) | The grid fills row by row: each row's 10 units go Opacity 0 -> 100 and Scale 60 -> 100 % over 8 frames, with 1 frame between units and 3 frames between rows. A full 100 takes about 40 frames. Keep this only if the host gives it time. |
| W2 | Highlight: the highlighted units change grey -> accent at 100 % over 6 frames, staggered 2 frames each, in reading order (top-left onward). With 1 unit, that one unit scales 100 -> 115 -> 100 % over 12 frames (12/88 then 70/70) **once**, with no bounce loop. |
| W2 + 6 | The non-highlighted units dim further, 35 % -> 20 %, over 10 frames, linear. This is the OJB "removal" move: the 99 fade back and the 1 is all that is left to look at. |
| W2 (text) | The statement's figure ("1 in 100") switches to accent on the same frame as the units. |
| key word | The unit key fades in (6 frames) only when the host defines the unit, or 20 frames after W2 if they never do. Every unit grid needs its key. |
| hold | At least 50 frames. |
| exit | Hard cut. Or the "ratio flip" for the next beat: the highlighted units slide together into one row (Position, 15 frames, 70/70) while the rest fade to 0 over 10 frames. |

- Easing: unit entrances use 12/88; colour changes are linear; position regroups use 70/70.
- Stagger: 1-2 frames between units, always in reading order (left -> right, top -> bottom), never random and never centre-out. The agency rule is no random reveals.
- Camera: a CAM null drifts Scale 100 -> 103 % centred on the highlighted unit(s), linear over the scene.
- No motion blur. With 100 precomp layers, keep each precomp a single shape so the project stays light.

## Why it looks premium (and the AI-slop version to avoid)
- DO: show the base (all 100), then light up only the share. The dimmed majority is what makes "1" feel small.
- DO: use identical units, an even grid and gaps of exactly 0.45 x the unit size, so it reads as counting, not decoration.
- DO: say what one unit is ("each square = 1 startup"). Storytelling with Data: unit charts need their key.
- DO: write the share inline in the sentence, with the figure in accent and no separate percentage badge.
- DO: use real people imagery only when it is real (variant C), not clip-art crowds.
- DON'T: put "1%" in a donut ring or a progress circle with a glow.
- DON'T: use a grid of 100 emoji people or mixed cartoon avatars.
- DON'T: pop the highlighted units in with bounce and particles, or have dots fly in from random directions.
- DON'T: use a rainbow of categories inside the grid. One highlight colour only.
- DON'T: show percentages that do not map to whole units (for example 37.5 % on a 10 x 10 grid). Round and say "about", or change the base.

## 3 variants (so two uses in one video never look the same)
- Variant A, "Grid + sentence": the 10 x 10 grid on the right and the statement on the left, as above.
- Variant B, "Zoom out to 1,000": start on one highlighted unit filling the centre at 200 px. On the base word, the camera pulls back (CAM Scale 600 -> 100 % over 30 frames, 70/70) to reveal it as 1 of 1,000 units (a 40 x 25 grid of 24 px units with 10 px gaps) in grey. The single accent unit stays exactly where it was in frame space.
- Variant C, "Real crowd": a real crowd or real group photo (a conference, a graduating class, a trading floor) at full frame, desaturated to 20 % and darkened 40 %. On W2, one person (or the right share of people) is cut out (rotobrush or SAM mask, pre-made) and returns to full colour and brightness over 10 frames. The statement goes bottom-left in the scrim zone.

## SFX
- Fill-in: a very soft, quick tick texture for the row build, at least 20 dB under the voice. Skip it if it competes with the voice.
- W2 highlight: one clean metallic click or a soft low hit.
- No pops on the dots, ever, even though they "appear". Use the dim-down, not a sound, as the emphasis.
