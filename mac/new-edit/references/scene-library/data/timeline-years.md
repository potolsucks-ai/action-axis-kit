---
id: timeline-years
name: Timeline / years
category: data
kind: full
use_when: the host walks through dated events or a span of years. "In 2015 I quit my job, in 2017 I lost everything, by 2020 we had 40 staff", "it took 7 years", "from the 2008 crash to today", "Amazon was founded in 1994, went public in 1997", "my first 1,000 days"
avoid_when: only one date (put it in the caption of another scene); the events have no real time spacing worth showing; values change continuously (line-chart-annotated); more than 6 events in one go (split it into two scenes or summarise)
assets: the dates and the event label in the host's words; a REAL photo or screenshot for each event that has one (the first office, the old website on the Wayback Machine, the newspaper headline, the person at that age); source for historical facts
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- The Eclectic Light Company - "Marking Time: making good timelines" - https://eclecticlight.co/2016/03/14/marking-time-making-good-timelines/ - no video - the timeline rules used here. Earliest on the left. Space time evenly ("time is universally agreed as proceeding at a uniform pace"), and do not compress the quiet years. Show events with duration as spans with perpendicular start and end ticks. Use small markers with leader lines to images. Label enough years to read, not every year.
- Source / OpenNews - "Bloomberg's dataview" - https://source.opennews.org/articles/bloombergs-dataview/ - no video - moving between scenes by changing the visible time range, so the graphic slides along "one boundless chart". Highlight time periods along the x-axis to match the note text. This is the camera model for the long-track variant.
- School of Motion - podcast with Estelle Caswell (Vox) - https://schoolofmotion.com/blog/estelle-caswell-vox-podcast - no video - archival research done to find a real visual for each fact; images that match the narration. Holding on one image can beat heavy motion; "transitions mean nothing".
- Financial Times - Visual Vocabulary (Chart Doctor README) - https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md - no video - the "Priestley timeline" when date and duration are key; the "circle timeline" for discrete values of varying size.

## Look (1920x1080, 25 fps)
- Layout:
  - Horizontal track: a 2 px line at y 640 running beyond both frame edges, so the timeline continues off screen.
  - Year ticks: 2 px x 16 px, below the line, with year labels at y 690.
  - Event markers: a 14 px dot on the line.
  - Event cards: a real image plus a caption, above the line, with a 2 px leader line from the dot to the card's bottom edge.
  - Card size: 480 x 300 px image area, caption 16 px under the image, and the card's bottom at y 560.
  - Only the current event and its neighbours are on screen. The track is laid out at a fixed scale (for example 1 year = 360 px) and the camera travels along it.
  - Leave y 80-200 clear, except an optional running "year" readout at the top-left (x 120, baseline y 180).
- Elements: stage; track line (one long shape layer); year ticks and labels (a shape layer + text layers, one every 1, 2 or 5 years so 4-6 labels are visible); event dots; leader lines; real image layers (with a 1 px border at 10 % text-primary); caption text layers; optional span bars (a 10 px thick bar on the track with 2 x 20 px end ticks) for periods ("2017-2019: debt"); optional running year counter.
- Type:
  - Year labels: 28 px medium with tabular figures, text-secondary. The current year is 40 px bold text-primary.
  - Event caption: 34 px semibold, maximum 5 words, sentence case. An optional second line is 24 px regular text-secondary (place or detail), maximum 6 words.
  - Running year readout: 120 px bold with tabular figures (variant B).
- Colour roles: track and past ticks = text-secondary at 40 %; the travelled part of the track = text-primary; the current dot = accent; past dots = text-primary; a span of a bad period = alert at 60 %, a good period = accent at 60 %.
- Depth: 2.5D optional. Cards at z -60, track at z 0, a 50 mm camera, so the cards shift slightly against the track during camera moves (subtle parallax). Card shadow: distance 8 px, softness 36 px, opacity 15 %. Nothing else casts a shadow.

## Motion (beat by beat, frames at 25 fps)
E1..En = the onset of each spoken date or event.

| Frame | What happens |
|---|---|
| 0 | The track and the year labels around E1 are on screen. The camera is already moving (see the camera row). The first event's dot and leader are present; its card is mid-entrance (frame 0 = 40 % opacity). No empty frame. |
| E1 | Card 1: Opacity -> 100 over 6 frames and y +30 -> 0 over 19 frames, 12/88. The caption follows 3 frames later with the same move. The dot fills from outline to solid accent over 6 frames. |
| E1 -> E2 | The travelled track draws: a duplicate track line in text-primary, Trim End following the camera, linear. The camera travels to the next event's x position. The travel time is the time between the spoken dates, with a minimum of 15 frames and 70/70 influence. If the gap is long in years, the track and ticks scroll past at an even rate; never jump-cut years away. |
| E2 | Card 2 enters as card 1 did. Card 1 recedes: Opacity 100 -> 50 % and Scale 100 -> 92 % over 12 frames, linear. It stays readable as context until it leaves frame. |
| span word | Span bar: Scale X 0 -> 100 % from the start tick over the spoken duration (15-30 frames), linear. The end tick appears when the span completes. A span label (30 px) sits centred above it. |
| En + 50 | Hold on the last event for at least 50 frames. |
| exit | Optional pull-back: the camera zooms out (Scale 100 -> 45 % over 30 frames, 70/70) to show the whole journey with all dots lit, then hard cut. |

- Easing: card entrances use 12/88; camera travel uses 70/70 (a mid graph, starting slowly from rest and stopping softly at the date); track draw and spans are linear.
- Stagger: image first, caption +3 frames, dot fill +0. Each event goes only on its spoken date.
- Camera: a 2.5D camera, or a 2D CAM null with Position X. It is never still: it continues to creep +20 px per second during holds. For travel between events, use one continuous move per gap with no stop-and-go inside a gap.
- Running year counter (variant B): Source Text = Math.round(slider), keyed to the same times and easing as the camera, so the year rolls as the camera travels.
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: put a real image on every event (the first office, the old website, the headline). Caswell's archival-evidence rule.
- DO: keep the time scale honest, with equal distance per year, so a seven-year struggle visibly takes seven times longer to travel than one year.
- DO: use spans with end ticks for periods, and dots for moments (Eclectic Light).
- DO: run one continuous camera along one long track (Bloomberg's "one boundless chart"), so the viewer always knows where they are in time.
- DO: keep captions to 5 words. The host tells the story.
- DON'T: use a vertical zig-zag of rounded cards with icons (rocket, lightbulb, trophy) alternating left and right.
- DON'T: make each year a separate card that fades in on a blank screen with the same typing animation.
- DON'T: give dots a glow and the line a gradient; don't draw a "road" with a car.
- DON'T: space events evenly regardless of their dates.
- DON'T: show 15 events in 10 seconds with tiny text.

## 3 variants (so two uses in one video never look the same)
- Variant A, "Track with cards": a horizontal track with the camera travelling and the real images above it, as above.
- Variant B, "Rolling year": no visible track. A huge running year readout sits at the left (x 120, baseline y 600, 200 px), and the year rolls with tabular figures as time passes. On each event, a real photo (1100 x 620 px at the right, x 700-1800) cuts or crossfades in over 6 frames, with a 34 px caption under it. Best for a personal story with strong photos.
- Variant C, "Span bars": a Priestley-style chart. Several horizontal spans stacked (one row each: "job", "side business", "debt"), 40 px tall rows, 24 px gaps, years along the bottom. Spans grow on their words; the overlap between them is the story. Best for "I was doing X while Y".

## SFX
- Camera travel between events: one soft, long whoosh or air pass (15-25 frames), at least 18 dB under the voice, only on travels longer than 20 frames.
- Each event card: a soft paper slide, or no sound. Use a UI tick only on the first and last event.
- Rolling year (variant B): a soft mechanical counter texture under the roll, at least 20 dB under the voice. No pops, no clock-tick loop.
