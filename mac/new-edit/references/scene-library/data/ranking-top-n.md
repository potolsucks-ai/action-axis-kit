---
id: ranking-top-n
name: Ranking / leaderboard / top-N
category: data
kind: full
use_when: the host names an order. "The three richest people are...", "number one is...", "out of every platform, YouTube pays the most", "we went from 9th to 2nd in our category", "the top 5 countries for remote workers"
avoid_when: the order does not matter, only the sizes (bar-chart-build); there is a single winner with no list (big-number-counter); the list is a set of tips rather than a ranking (that is a story/list scene, not data); more than 5 entries would need to be readable
assets: the ranked items with values (if any) as spoken; a REAL logo, photo or portrait for each entry (company logo, person photo, product shot, country flag only if the entry is a country); source and date of the ranking
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- Financial Times - Visual Vocabulary (Chart Doctor README) - https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md - no video - ranking is its own job: an ordered bar makes ranks "much easier to read". A lollipop shows rank and value. A slope chart shows how ranks change over time or between categories. A dot strip plot shows ranks across multiple categories.
- Flourish - "Enhance your data storytelling with animated charts" - https://flourish.studio/blog/animated-charts/ - no video - the bar chart race is the format for "competition between groups or changes in rank" over time (needs cumulative data), and the line chart race for momentum and rank shifts. Break the story into steps to give viewers "enough time to make sense of what they see".
- Online Journalism Blog - "Showing charts on video?..." - https://onlinejournalismblog.com/2026/06/23/showing-charts-on-video-here-are-two-essential-techniques-to-make-them-effective/ - no video - on video, cut to a top three or five instead of a top ten; label directly; make the focus a strong colour and everything else grey.
- Bart_VFX - "The Only Movement You Need To Learn | After Effects" - https://www.youtube.com/watch?v=I3nEgsPc0mQ - whole video - keep consecutive moves in the same direction and break that rule only on purpose for contrast (used for the "climb" moment).

## Look (1920x1080, 25 fps)
- Layout: a leaderboard of 3-5 rows, left-aligned in the grid.
  - Rank numeral column: x 120-260, right-aligned at x 240.
  - Media column: x 290-410, a 120 x 120 px real logo or photo, centred in a 120 px box.
  - Name: x 450, left-aligned.
  - Value bar (optional): from x 1000 to a maximum of x 1640, 20 px tall.
  - Value number: 16 px right of the bar end.
  - Row pitch 140 px. Row centres for 5 rows: y 290 / 430 / 570 / 710 / 850. For 3 rows: y 360 / 540 / 720, with a 180 px pitch.
  - Headline (optional) at x 120 / baseline y 160.
  - Leave the right 160 px empty.
- Elements: stage; one precomp per row (rank numeral, media, name, optional bar, value), so a row can move as one unit; headline; source + date line; optional row divider lines (1 px, text-secondary at 15 %, full width x 120-1800).
- Type:
  - Rank numerals: 96 px bold with tabular figures, text-secondary at 60 %. The focus row's numeral is text-primary.
  - Names: 48 px semibold, maximum 3 words.
  - Values: 40 px medium with tabular figures.
  - Headline: 56 px semibold, a statement.
  - No "#" symbol, no medals, no trophy icons.
- Colour roles: rows = text-primary on the stage; the value bars of non-focus rows = neutral grey; the focus row (the one the host is talking about) = an accent bar plus an accent value; dropped or falling entries = alert only if the host frames the fall.
- Depth: 2D. Logos and photos get a 1 px border at 10 % and no shadow. No podium, no 3D steps.

## Motion (beat by beat, frames at 25 fps)
R1..Rn = the onset of each spoken entry. Hosts usually count down (5 -> 1) or up (1 -> 3); build in **spoken** order, but always place each row in its final rank slot.

| Frame | What happens |
|---|---|
| 0 | The headline and the empty rank numerals (all slots, at 25 % opacity) are on screen, so the viewer sees "there are 5" from frame 1. |
| R1 | Row enters in its slot: media Opacity 0 -> 100 over 6 frames and x -30 -> 0 over 19 frames (12/88); name +2 frames, same move; the numeral goes 25 -> 100 % over 6 frames. Value bar: Scale X 0 -> value over 15 frames from its left edge, 12/88, starting when the name lands; the value number counts with it. |
| R2..Rn | Each row enters on its own spoken entry, with the same move and the same direction (from the left), so the rhythm is repeated. |
| focus word | When the host lands on the one that matters ("...and number one, by a mile..."), all other rows dim to 45 % over 10 frames, linear, and the focus bar and value turn accent over 6 frames. |
| climb (if a rank changes) | Re-rank: the moving row slides vertically to its new slot (Position Y, 20 frames, 70/70) while the rows it passes shift one slot the opposite way (Position Y, 20 frames, 70/70, starting 3 frames later). The numerals stay fixed, because they are slots and do not travel. The moving row's bar grows in the same move. This is the deliberate direction break. |
| hold | At least 50 frames after the last row or the climb. |
| exit | Hard cut. Or push into the focus row (CAM Scale 100 -> 160 % centred on the row, 20 frames, 70/70) and cut to the real thing (the company's site, the person's photo full-frame). |

- Easing: row entrances use 12/88; value bars use 12/88; re-rank slides use 70/70; dims are linear.
- Stagger: inside a row, media -> name +2 -> bar +4. Between rows, the spoken word only.
- Camera: a CAM null drifts Position Y -16 px and Scale 100 -> 102 % over the scene, linear. Never rotate.
- Bar chart race (variant B) only if the data is a real time series: one keyframe per year, 25 frames per year, linear value interpolation, re-rank slides of 12 frames at 70/70 each time the order flips, and a running year readout of 120 px at the bottom-right.
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: keep a fixed slot grid. The numerals stay put, and entries fill or move between slots, so rank is always readable.
- DO: use real logos and portraits at a consistent size inside equal boxes (show the real thing, not an icon).
- DO: show only 3-5 entries, as the OJB rule says, and let the host's words build the list.
- DO: make the rank change itself the motion. A row physically climbing past others says more than any title.
- DO: dim the rest when the host names the one that matters.
- DON'T: use gold, silver and bronze medals, trophies, crowns, podiums or confetti.
- DON'T: put each entry on a big rounded card that flips in with a 3D rotation.
- DON'T: use a "#1" in a glowing badge or a pill, or "TOP 5" in tracked caps.
- DON'T: show ten tiny rows to "be thorough".
- DON'T: reveal everything on one fixed stagger regardless of the speech.

## 3 variants (so two uses in one video never look the same)
- Variant A, "Leaderboard rows": the fixed slot list with optional bars, as above.
- Variant B, "Race / climb": a real time series bar chart race, or a single entry climbing from its old rank to its new one, with the year readout. Use it only when the host talks about movement over time.
- Variant C, "Slope": two columns, "then" (x 520) and "now" (x 1400). Each entry is a 14 px dot in both columns with its name, joined by a 3 px line. Lines draw left -> right (trim 0 -> 100 %, 15 frames, linear) on the words. The focus entry's line is accent and the rest are grey at 40 %. Best for "we went from 9th to 2nd".

## SFX
- Each row entry: a soft, short tick or paper-slide, the same sound each time, at least 18 dB under the voice. On 5 rows, use it only on rows 1 and 5 (or the focus row), so the sound stays sparse.
- Climb / re-rank: one soft whoosh matching the slide (15-20 frames).
- Focus landing: a soft low hit. No pops, no fanfares, no applause.
