---
id: allocation-split-bar
name: Part-of-whole / allocation (split bar, waffle or blocks, never a pie)
category: data
kind: full
use_when: the host splits one whole into shares. "I put 60 % in index funds, 30 % in property, 10 % in crypto", "70 % of our revenue is coaching", "use the 50/30/20 budget rule", "two thirds of my time goes to admin", "the founders own 40 %, investors 35 %, staff 25 %"
avoid_when: the shares do not add to a whole; one share only (ratio-dot-grid); there are negative parts (money-breakdown-receipt); the order or size comparison matters more than the whole (bar-chart-build); more than 5 categories (group the rest into "Other")
assets: each category name and share as spoken (they must sum to 100 %, or the remainder becomes "Other"); real logos or photos when categories are brands or assets (the real fund, the real property photo, the real app); the total amount if spoken
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- data.europa.eu - Data Visualisation Guide, "Alternatives to pie charts" - https://data.europa.eu/apps/data-visualisation-guide/alternatives-to-pie-charts - no video - the waffle (a 10 x 10 grid, each cell = 1 %) is "usually considered the best alternative". A stacked bar used for proportions suffers from the shifting baseline. A treemap works for hierarchy: highlight the categories you want to emphasise in colour and grey out the rest. A donut is still a part-to-whole chart: keep the slice count low.
- Financial Times - Visual Vocabulary (Chart Doctor README) - https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md - no video - the part-to-whole list: a proportional stacked bar ("works if data isn't too complicated"), a pie ("difficult to accurately compare the size of the segments"), a donut (the centre can hold a total), a treemap (hard with many small segments), and a gridplot (percentages, whole numbers).
- Datawrapper - "Waterfall charts: a guide" - https://www.datawrapper.de/blog/waterfall-charts-guide - no video - a pie or donut only works when the shares are near 25 %, 50 % or 75 %. If the total matters less than the parts, a bar chart compares the parts better. For simple breakdowns, put the largest category first.
- Online Journalism Blog - "Showing charts on video?..." - https://onlinejournalismblog.com/2026/06/23/showing-charts-on-video-here-are-two-essential-techniques-to-make-them-effective/ - no video - for video, even a pie can be cut to two slices. Reduce colours (focus strong, rest grey), label directly, no legend.

## Look (1920x1080, 25 fps)
- Layout (default: one 100 % split bar, the pro replacement for a pie):
  - The bar runs x 120-1800 (1680 px = 100 %), 140 px tall, top at y 470.
  - Segments are separated by 6 px gaps (the stage shows through). There are no outlines.
  - Each segment's label sits above its segment, left-aligned to the segment's left edge: the share is 64 px bold at baseline y 430, and the category name is 30 px medium text-secondary at baseline y 380.
  - Segments narrower than 160 px move their label below the bar (y 660) with a 2 px leader line.
  - Headline at x 120 / baseline y 196.
  - Optional total under the bar: "of $250k", 36 px, at y 720.
  - The lower third (y 760-1000) stays empty.
- Elements: stage; headline; one shape layer per segment (a rectangle anchored at its left edge); per-segment share text (counter-ready) and name text; optional real logo or photo per segment (88 px tall, sitting inside the segment at its left + 24 px when the segment is wider than 300 px); total text; source line.
- Type:
  - Shares: 64 px bold with tabular figures, "%" at 55 %.
  - Names: 30 px medium, maximum 3 words.
  - Headline: 56 px semibold, a statement ("Most of it sits in one fund").
  - No legend box.
- Colour roles:
  - Largest or focus segment = accent.
  - Other segments = neutral data at stepped lightness (for example, text-primary at 55 %, 35 % and 20 %). That is one hue, stepped, never a rainbow.
  - "Other" = text-secondary at 15 %.
  - A risky share = alert only if the host frames it as risky.
- Depth: 2D, flat, 0-4 px radius on the outer bar ends only. No shadows, no 3D, no gloss.

## Motion (beat by beat, frames at 25 fps)
S1..Sn = the onset of each spoken share, in spoken order (usually the largest first; if not, still place segments in largest-first order left -> right, so the layout is stable).

| Frame | What happens |
|---|---|
| 0 | The headline (or nothing yet) and an empty 100 % "track" are on screen: the full bar outline area at neutral 10 % fill. The viewer sees the whole before it is divided. No empty frame. |
| S1 | Segment 1 fills from the left edge: Scale X 0 -> share over 15 frames, 12/88. Its share label counts 0 -> value over the same 15 frames (10/90), and its name fades in over 6 frames, 2 frames before the count ends. |
| S2..Sn | Each next segment grows from the previous segment's right edge + 6 px, with the same move on its own word. The last segment snaps exactly to x 1800; build the segment widths from the real shares so the sum is exactly 1680 px minus the gaps. |
| focus word | All segments except the focus one go to 45 % over 10 frames, linear. The focus share label scales 100 -> 108 % over 15 frames (12/88), then holds. No bounce. |
| total word | The total text fades in under the bar (6 frames). |
| hold | At least 50 frames. |
| exit | Hard cut. Or the "zoom into a segment" move for a follow-up beat: the CAM null scales so the focus segment fills the frame width (20 frames, 70/70), then cut to the real asset inside it (the actual fund page, the actual property). |

- Easing: segment growth uses 12/88; label counts use 10/90; dims are linear; camera moves use 70/70.
- Stagger: segment -> name fades in at +9 frames; each segment only on its spoken share.
- Camera: a CAM null drifts Scale 100 -> 102 % centred on the bar, linear over the scene.
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: replace the pie with a 100 % split bar or a 10 x 10 waffle. Lengths and counted cells read far better than angles (data.europa.eu, FT).
- DO: show the empty whole first, then divide it on the words, so the "out of everything" idea is visible before any number.
- DO: use one hue stepped in lightness for the parts, with the accent only on the share the host cares about.
- DO: put the largest first, label directly above each segment, and use no legend (Datawrapper, OJB).
- DO: use real logos or photos inside segments when the parts are real things.
- DON'T: use a 3D pie with exploded slices, gradients and a drop shadow.
- DON'T: use a donut ring with a glowing stroke and a percentage counting in the middle, which is the default AI "dashboard" widget.
- DON'T: use rainbow segment colours plus a legend box in the corner.
- DON'T: let segments pop in with bounce, all on one fixed stagger.
- DON'T: show shares that do not add to 100 %, or segment widths that are not proportional.

## 3 variants (so two uses in one video never look the same)
- Variant A, "Split bar": one horizontal 100 % bar, as above. The default, and the best fit for 2-5 parts.
- Variant B, "Waffle": a 10 x 10 grid (44 px cells, 20 px gaps, 620 x 620 px at x 1060-1680, y 230-850). Cells fill per category in reading order: 1 frame per cell inside a category, and each category starts on its spoken word. Each category is a stepped-lightness tone, with the focus category in accent. Labels sit on the left at x 120-900 as a direct-labelled list (share 64 px + name 30 px per row, rows 120 px apart), each row coloured with its own swatch dot (16 px). Best when the shares are whole percentages.
- Variant C, "Blocks / treemap": the frame area itself is the whole. A 1680 x 760 px rectangle (x 120-1800, y 200-960) is divided into proportional rectangles (squarified layout, 6 px gaps). Each block slides open from the previous split on its word (Size, 15 frames, 12/88), and holds a real photo of the thing (the property, the fund's logo on a surface tile) plus a share label at its top-left + 24 px. Best for "where the money sits", with 3-4 large parts.

## SFX
- Each segment growth: a soft, short swish (6-8 frames), the same family each time, rising slightly in pitch, at least 18 dB under the voice.
- Focus moment: one soft low hit or a clean metallic click.
- Waffle fill: a very soft tick texture at least 20 dB under the voice, or silence. No pops.
