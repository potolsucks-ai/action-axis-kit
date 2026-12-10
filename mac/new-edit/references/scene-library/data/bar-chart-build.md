---
id: bar-chart-build
name: Bar chart that builds on the words
category: data
kind: full
use_when: the host walks through 2-5 values of the same kind, one after another. "In 2021 we made 80k, then 140k, then 410k", "rent is 1,800, food 600, the car 450", "Facebook ads converted at 1 %, Google at 2.4 %, email at 6 %", "year one, year two, year three", "the top three costs are..."
avoid_when: a single figure (big-number-counter); the values are shares of one total (allocation-split-bar); the point is the order or rank of many items (ranking-top-n); the point is a trend over many time points (line-chart-annotated); more than 5 bars are needed (cut to the top 3-5 or change the scene)
assets: the values and category names exactly as spoken; real logos or real product photos for the category labels when the host names brands or apps (never generic icons); source name if the data is external
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- Online Journalism Blog - "Showing charts on video? Here are two essential techniques to make them effective" (2026-06-23) - https://onlinejournalismblog.com/2026/06/23/showing-charts-on-video-here-are-two-essential-techniques-to-make-them-effective/ - no video - the video-chart rules used here. Cut to a top 3 or 5, not a top 10. Use one strong colour for the focus bar and make everything else grey or pale. Label bars directly and drop the legend. Remove anything that is narrated or will be added later by animation. Add motion last. The "wipe" technique (bars growing up or out) is credited there to an Economist TikTok (I did not open that clip).
- Financial Times - Visual Vocabulary (Chart Doctor README) - https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md - no video - the magnitude rules: a column chart "must always start at 0 on the axis", horizontal bars suit long category labels, and paired bars are hard to read beyond two series.
- School of Motion - podcast with Estelle Caswell (Vox) - https://schoolofmotion.com/blog/estelle-caswell-vox-podcast - no video - the "visual evidence first" mindset. Statistics are shown with their source and context, not as a bare number, and the "look at this" reveal is her named trick.
- Bart_VFX - "The Only Movement You Need To Learn | After Effects" - https://www.youtube.com/watch?v=I3nEgsPc0mQ - whole video - the entrance timing (short distance, speed peak hard left) and the 2-frame offsets.

## Look (1920x1080, 25 fps)
- Layout: the chart area is x 120-1800 by y 300-900. The headline sits top-left at x 120, baseline y 196. The baseline (zero line) is a 2 px line at y 860, from x 120 to 1800. Bars sit on it.
  - Vertical bars (3-5 bars, short labels such as years): bar width 160-200 px, gap 0.6 x the bar width, and the whole group centred between x 120 and x 1800. The tallest bar's top is at y 340.
  - Horizontal bars (long labels, brands): labels are right-aligned at x 520, bars run from x 560 to a maximum of x 1640, bar height 72 px, gap 40 px, and the group is vertically centred between y 300 and y 900.
  - Leave the top-right corner (x 1200-1800, y 80-260) empty. A note callout lands there if the host comments on one bar.
- Elements: stage; headline text (a statement, not a topic); baseline line; one shape layer per bar (a rectangle path whose anchor is the bottom edge, or the left edge for horizontal bars); a value label per bar; a category label per bar (text, or a real logo at a 56 px height); optional source line; optional note callout (a 2 px leader line plus 28 px text).
- Type:
  - Headline: 60 px semibold, sentence case, maximum 8 words, one line. It states the finding: "Email beat ads six to one", not "Conversion rates".
  - Value labels: 44 px bold with tabular figures, 16 px above the bar top (or 16 px right of the bar end), in the same colour as the bar.
  - Category labels: 30 px medium, text-secondary, 20 px under the baseline.
  - Source line: 20 px at 60 % opacity, bottom-left at x 120 / y 1000.
  - No y-axis and no gridlines when every bar carries a value label (Datawrapper/OJB rule: labels replace axes).
- Colour roles: non-focus bars = neutral data (grey, mid-lightness); the one focus bar = accent; a negative or bad bar = alert. Only one bar is ever accent.
- Depth: 2D, flat fills, square corners or a 4 px radius maximum. No shadows on bars, no 3D extrusion, no gradients.

## Motion (beat by beat, frames at 25 fps)
Frame 0 = the cut. W1..Wn = the audio onset of each value as it is spoken.

| Frame | What happens |
|---|---|
| 0 | The stage, the headline and the baseline are already on screen (no empty frame). The baseline settles with Scale X 96 -> 100 % over 15 frames, speed peak left. |
| W1 | Bar 1 grows: rectangle Size Y (or Scale Y with a bottom anchor) 0 -> value over 15 frames. Key 1 outgoing influence 12 %, key 2 incoming influence 88 %. |
| W1 + 0 | Bar 1's category label fades in: Opacity 0 -> 100 over 6 frames. |
| W1 + 9 | Bar 1's value label appears when the bar reaches about 80 % of its height. Opacity 0 -> 100 over 6 frames, y +12 px -> 0. It either counts up with the bar (the same slider) or simply fades in at the final value. Fade it in if the bars are fast; count it if the host lingers on it. |
| W2...Wn | Each next bar runs the same move on its own spoken word. The distance between bars is whatever the speech gives; never use a fixed 10-frame stagger. |
| focus word | When the host says the word that makes one bar the point ("...but email..."), every other bar and its labels go from their colour to neutral grey at 45 % opacity over 10 frames. The focus bar's fill changes to accent over 6 frames. This is the "fade the rest" move from OJB. |
| optional | Note callout: a 2 px leader line draws from the focus bar's top to the empty top-right corner (trim path 0 -> 100 % over 10 frames), then the 28 px note fades in over 6 frames. |
| hold | Hold the finished chart for at least 40 frames after the last value. |
| exit | Hard cut to A-roll on a sentence end. Or, if the next scene is also a chart, keep the baseline and morph the bars into the next scene's bars (Size + Position, 15 frames, 70/70 influence) rather than cutting. |

- Easing: bar growth uses 12/88 (a fast start and a long settle). The grey-out and colour changes are linear over 10 frames. Morphs between charts use 70/70, which is the "mid graph" shape.
- Stagger: driven only by the spoken words. If two values are spoken within 8 frames of each other, give the second one a +4 frame offset so the eye can follow.
- Camera: a CAM null parents everything and drifts Position x -12 px plus Scale 100 -> 102 % over the scene, linear. No rotation and no 3D.
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: write the headline as the finding, so the viewer knows what to look for before the bars grow.
- DO: start bars at a true zero baseline and keep honest proportions (FT: columns start at 0).
- DO: label values directly at the bar end, without axes or gridlines (OJB, Datawrapper).
- DO: make one bar the accent and turn the rest grey on the word that makes it the point.
- DO: grow each bar on its own word, so the chart is built by the host's sentence.
- DON'T: grow all the bars at once with a fixed stagger and a bouncy overshoot.
- DON'T: use rainbow bars with a different colour per category plus a legend.
- DON'T: use rounded "pill" bars, gradient fills, drop shadows or 3D columns.
- DON'T: put the chart inside a rounded card that floats on a blurred background.
- DON'T: use a topic title ("REVENUE GROWTH" in tracked caps) instead of a statement.
- DON'T: show 8-12 bars with tiny labels. Cut to the 3-5 that the host actually names.

## 3 variants (so two uses in one video never look the same)
- Variant A, "Columns": vertical bars on the baseline, as above. Best for years and periods.
- Variant B, "Rows with real logos": horizontal bars that grow left -> right. Each row starts with the real brand logo (56 px tall) or a real product photo crop (72 x 72 px). The bar grows from x 560. The value label sits 16 px past the bar end and travels with it.
- Variant C, "Unit stack": each bar is built from stacked real objects or equal blocks (for example 10 k = one 40 px block with a 6 px gap). The blocks stack up on the word, at 2 frames per block and 6 frames per block entrance. Use it when the values are small whole numbers; the FT notes that isotype works only with whole numbers.

## SFX
- Each bar growth (W1..Wn): a short, soft rising swish of 6-8 frames under the growth, at least 15 dB under the voice. Use the same sound family for every bar, but pitch each one slightly up (+1 semitone per bar) so the sequence climbs.
- Focus moment: one low, soft hit or a soft UI tick on the colour change.
- No pops, and no sound on the labels.
