---
id: line-chart-annotated
name: Line / growth chart with annotation
category: data
kind: full
use_when: the host describes change over time and one moment in it. "It was flat for three years, then it exploded", "the market dropped 34 % in March 2020", "my channel was stuck at 2k subs until this video", "inflation peaked in 2022", "this is what compounding looks like after 30 years"
avoid_when: only 2-3 data points (use bar-chart-build or before-after-comparison); there is no time axis; the point is a ranking; there is no real data behind the curve (never invent a curve shape for a real claim; use a clearly schematic sketch and say so)
assets: the real series (CSV or values read off the real source); the date and value of each annotated moment; optionally a real screenshot of the original chart (TradingView, YouTube Studio, Stripe, FRED) for variant B; source name
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- The Pudding - "We tracked what happens after TikTok songs go viral" - https://www.youtube.com/watch?v=S1m-KgEpoow - 06:04 (timestamp given by the Online Journalism Blog article below; I opened the page but did not watch the frame) - a line chart wiping left to right on the narration.
- Flourish - "Masters series: John Burn-Murdoch's step-by-step animated line chart" - https://flourish.studio/blog/masters-reveal-line-john-burn-murdoch/ - no timestamp (it replicates his FT tweet video) - the FT build: past lines go light grey and recede, the current line is the strong colour, the header text takes the same colour as the highlighted line, the build is step by step with a dynamic y-axis, and a shaded area between two lines carries an annotation on the last step.
- Source / OpenNews - "Bloomberg's dataview" - https://source.opennews.org/articles/bloombergs-dataview/ - no video - Bloomberg's scene method: each scene changes the visible time range and domain, so the chart slides "around one boundless chart". De-emphasise series by lowering opacity, highlight time periods along the x-axis, and use short, tweet-length notes per scene.
- Online Journalism Blog - "Showing charts on video?..." - https://onlinejournalismblog.com/2026/06/23/showing-charts-on-video-here-are-two-essential-techniques-to-make-them-effective/ - no video - lists the wipe, reveal (points, then trend line, then highlighted area), annotation with an arrow or circle, zoom, and pan.

## Look (1920x1080, 25 fps)
- Layout: the plot area is x 200-1720 by y 280-860. The headline sits top-left at x 120, baseline y 196. The x-axis labels sit at y 900. 3-5 y gridlines are allowed here; they are 1 px at 15 % opacity, with labels at x 120 right-aligned to x 180, 24 px. The right edge of the plot (x 1720-1800) is kept free for the end-of-line value label.
- Elements: stage; headline; gridlines (a shape layer, one group per line); x-axis labels (4-6 maximum, for example years only); the data line (a shape path with 6 px stroke, round caps, round joins); an optional area fill under the line (accent at 12 % opacity, masked to follow the line's reveal); a "head" dot at the line's leading end (14 px circle, accent); the end value label; annotation(s): a period highlight band, or a 2 px leader line with 28-30 px note text; source line.
- Type:
  - Headline: 60 px semibold, a statement ("Nothing for 3 years, then 40x").
  - Axis labels: 24 px regular, text-secondary.
  - End value: 44 px bold with tabular figures, accent, 16 px right of the head dot.
  - Annotation: 30 px medium for the text and 24 px regular for the date. Maximum 6 words.
- Colour roles: the line and head dot = accent; any context or comparison lines = neutral grey at 50 %; gridlines = text-secondary at 15 %; a highlight band = accent at 10 % or text-primary at 6 %; a drop or crash segment may switch to alert only if the host frames it as bad.
- Depth: 2D. No shadow on the line and **no glow under the line** (the classic AI "neon line" look).

## Motion (beat by beat, frames at 25 fps)
W = the audio onset of the spoken words.

| Frame | What happens |
|---|---|
| 0 | The stage, headline, gridlines and x-axis labels are on screen. The first 5-10 % of the line is already drawn (Trim Paths End = 6 %), with the head dot sitting at its end. There is no empty frame. |
| W "flat / started" -> next cue | Line draw: Trim Paths End 6 % -> (point of the change) over the time it takes the host to say that part, usually 25-50 frames. Use **linear** interpolation on Trim End during a draw, so time reads at an even pace. If it is eased, the steep part of the data looks faster than it is. |
| head dot | Position is tied to the path end with the expression `thisComp.layer("Line").content("Path 1").path.pointOnPath(thisComp.layer("Line").content("Trim Paths 1").end/100)` (on the dot, parented to the plot), or it is keyframed to match. The end label follows the dot and counts with it via a slider. |
| W "then / until / exploded" | The draw speed changes with the voice: the remaining part draws over 20-30 frames, still linear. If the y-range must grow (the exploding part goes off the chart), scale the whole plot group's Y from 100 % to fit over 20 frames with 70/70 influence while the line draws (the FT "dynamic y-axis"). The gridline labels re-count. |
| W annotation word | Annotation, option 1: a band rect over the period (Scale X 0 -> 100 % from its left edge, 12 frames, 12/88) at 10 % accent. Option 2: a 2 px leader line from the point to the note (trim 0 -> 100 %, 10 frames), then the note text (Opacity 0 -> 100 over 6 frames, y +12 -> 0). The note sits in the empty space above or below the line and never crosses it. |
| W comparison | Optional: a comparison line ("the S&P did this") draws in neutral grey at 50 %, linear, after the main line is finished. |
| hold | Hold at least 50 frames after the final annotation. |
| exit | Hard cut, or a Bloomberg-style slide: animate the plot group's X position and the x-range to the next time window (25 frames, 70/70) when the next beat is the same chart. |

- Easing: draws are linear. Camera and chart-range moves use 70/70. Annotations and labels use 12/88 entrances.
- Stagger: the annotation comes only on its word, never automatically at the end of the draw.
- Camera: a CAM null follows the head dot loosely. Position follows the head with a 15 % lag, a maximum of 80 px of travel, plus Scale 100 -> 104 % over the draw. It never whips or shakes. For variant C, see below.
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: draw the line at the speed of the voice, linear, so the viewer feels the flat years as long and the jump as sudden.
- DO: use one accent line and grey context. The colour tells the viewer which line is the story (Burn-Murdoch / FT).
- DO: label the line end directly with a value that counts as it draws. No legend.
- DO: annotate the one moment the host names with a band or a short leader line and 3-6 words of text (OJB, Bloomberg notes).
- DO: use real data, and put the real source line on screen.
- DON'T: draw a neon line with a glow and a gradient area fill that fades to transparent on a dark grid. That is the stock "AI finance" chart.
- DON'T: draw a generic upward zig-zag that is not the real data.
- DON'T: ease the whole draw with Easy Ease, so the start and end crawl and the middle rushes.
- DON'T: show dense gridlines, both axes fully labelled, tick marks every month, and a legend box.
- DON'T: shake the camera or whip-zoom on the spike.

## 3 variants (so two uses in one video never look the same)
- Variant A, "Clean plot": the layout above, on a flat stage.
- Variant B, "Real chart, annotated": the real screenshot of the chart (TradingView, YouTube Studio analytics, Stripe) fills the frame at 1600 px wide, centred, in a plain 1 px frame (no device mock-up). A 6 px accent line is traced over the real curve on the words (a pen path, linear Trim End). The rest of the screenshot dims to 50 % brightness except a feathered window around the annotated period. The annotation note sits off the screenshot's busy area.
- Variant C, "Ride the line": the chart is 2.5x wider than the frame (x 0-4800). A 3D camera (50 mm, chart at z 0) tracks the head dot as it draws, keeping it at x 1250 in frame. At the end, the camera pulls back over 30 frames (70/70) to reveal the whole curve at once, then the annotation lands.

## SFX
- Line draw: a soft, continuous pen or marker scratch, or a light "drawing" texture, under the draw only, at least 18 dB under the voice, cut when the draw stops.
- Annotation: one soft UI tick when the note appears.
- Range rescale or spike: one low, soft hit at the moment the y-axis expands. No riser longer than 20 frames, and no pops.
