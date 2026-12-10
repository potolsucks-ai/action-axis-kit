---
id: before-after-comparison
name: Before vs after / A vs B comparison
category: data
kind: full
use_when: the host contrasts two states or two options with numbers or facts. "I used to work 70 hours, now I work 25", "index fund 7 %, savings account 0.5 %", "renting vs buying", "my first thumbnail vs my last", "the old funnel converted 1.2 %, the new one 4.8 %"
avoid_when: three or more options (bar-chart-build or ranking-top-n); a single figure; a qualitative opinion with no concrete difference to show; the two things are visually identical (the scene then has nothing to show)
assets: both values with units, as spoken; real images of A and B whenever they exist (the old and new thumbnail, the two product photos, the two app screens, the house photo vs the apartment photo); the label for each side in the host's words
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- Financial Times - Visual Vocabulary (Chart Doctor README) - https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md - no video - the slope chart "works if data can be reduced to two or three points" (change over time), and is also listed under ranking for showing change between categories. Paired bars are fine for two series but hard to read beyond two. Diverging bars handle positive vs negative.
- Entrepreneur - "The iPhone 6 Presentation Shows Apple Still Rocks With Slides" - https://www.entrepreneur.com/article/237457 - timestamp not verified - nine words over ten slides, with the rest real photos and video. The comparison is carried by the real product, not by text.
- Online Journalism Blog - "Showing charts on video?..." - https://onlinejournalismblog.com/2026/06/23/showing-charts-on-video-here-are-two-essential-techniques-to-make-them-effective/ - no video - the strong colour goes on the focus element and grey on the rest; fade the focus back when the story moves to the whole.
- dnyxstudios / Danny - "apple shape morphing in after effects (full breakdown)" - https://www.youtube.com/watch?v=K6ok5xiwX8Q - whole video (title verified, channel name per the agency's study notes) - 6-frame position + opacity moves on a strong ease-in-out curve (cubic-bezier 0.71, 0, 0.29, 1), elements staggered by 1-2 frames, and one shared container that morphs between states. Used here for the A-to-B morph.

## Look (1920x1080, 25 fps)
- Layout: two equal columns with a centre gutter.
  - Column A: x 120-900. Column B: x 1020-1800. The gutter is x 900-1020, and it holds a 2 px vertical divider (text-secondary at 25 %) from y 300 to y 860, or nothing.
  - The side labels sit at baseline y 260, left-aligned to their column.
  - With real images, each column holds an image at y 300-740 (780 x 440 px) and the value under it at baseline y 900, 120 px.
  - Without images, the values are 160 px at baseline y 600.
  - The headline is optional and sits at x 120 / baseline y 180 when used. Usually the host's line is the headline, so leave it out.
- Elements: stage; side label A/B (text); value A/B (text, counter-ready); real media A/B (photo or screenshot, 1 px border at 10 % text-primary, 0-8 px radius); a delta text ("4x", "-45 h") placed in the gutter or under B; divider line.
- Type:
  - Side labels: 36 px medium, text-secondary, sentence case ("Before", "Now", "Index fund").
  - Values: 160 px bold with tabular figures, units at 55 % size.
  - Delta: 56 px bold, accent (alert if worse).
  - Maximum 3 words per label.
- Colour roles: side A (the old or worse option) = text-secondary, or neutral grey on its value; side B (the point) = text-primary, with the value's unit or delta in accent. If B is the worse one, B takes alert. Exactly one side is emphasised.
- Depth: 2D for numbers. The real images get one soft shadow (distance 10 px, softness 40 px, opacity 15 %), the only shadow in the scene.

## Motion (beat by beat, frames at 25 fps)
WA = the onset of A's value or word; WB = the onset of B's value or word; WD = the onset of the word that states the gap ("four times", "half").

| Frame | What happens |
|---|---|
| 0 | Side A is fully on screen: label + image + value (if the host already started on A), or label A only, with its value counting in at WA. Column B is empty but its label is present at 40 % opacity, so the frame is balanced and the viewer knows a second side is coming. |
| WA | Value A counts or fades in. Opacity 0 -> 100 over 6 frames, y +24 -> 0 over 19 frames, influence 12/88. Image A arrives with the same move, 2 frames earlier. |
| WB - 4 | Label B goes 40 -> 100 % over 6 frames. |
| WB | Image B and value B make the same entrance as A, mirrored from the right (x +40 -> 0), over 19 frames, 12/88. If both values are numbers, value B counts from A's value to B's value over 25 frames (10/90), which makes the difference physically visible. |
| WB + 10 | Side A recedes: its value and image go to 55 % opacity and desaturate (Tint 60 %) over 10 frames, linear. |
| WD | The delta appears in the gutter or under B: Opacity 0 -> 100 over 6 frames and Scale 96 -> 100 % over 15 frames, 12/88. Optional: a 2 px accent bracket draws from value A to value B (trim 0 -> 100 %, 12 frames). |
| hold | At least 50 frames. |
| exit | Hard cut. Or, if the next beat develops B, push into column B: CAM null Scale 100 -> 135 % and Position centring B over 20 frames (70/70), while A slides out left. |

- Easing: entrances use 12/88. Shared-container morphs (variant C) use 71/71, which is the cubic-bezier 0.71, 0, 0.29, 1 shape. Recedes are linear.
- Stagger: the image leads its value by 2 frames, and the label leads by 4 frames. Each side enters only on its own words.
- Camera: a CAM null drifts Scale 100 -> 102 % over the scene. In variant B, the camera slides 960 px sideways instead.
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: show the real things side by side (the old vs new thumbnail, the real app screens), with the number under each.
- DO: emphasise only one side. The old side recedes to grey the moment the new side lands (OJB: grey the rest).
- DO: let B count from A's value, so the viewer watches the gap open instead of reading two static numbers.
- DO: spell out the delta ("4x") in one place, on the word the host uses for it.
- DO: give both columns the same grid, baseline and sizes, so the comparison is fair and calm.
- DON'T: use a red X on the left and a green tick on the right, with "BEFORE" / "AFTER" pills.
- DON'T: use two glossy cards with drop shadows, a "VS" badge with a lightning bolt in the middle, and a split diagonal background.
- DON'T: show both sides at once on frame 0 with identical weight, so the eye does not know where to go.
- DON'T: use sad and happy stock emoji or generic icons instead of the real objects.
- DON'T: use different scales for the two bars or images, which is a dishonest comparison.

## 3 variants (so two uses in one video never look the same)
- Variant A, "Two columns": the layout above.
- Variant B, "Slide across": the stage is a 3840 px wide strip with A on the left half and B on the right half. The CAM null moves X by -1920 px over 20 frames (70/70) on WB, so the viewer travels from A to B. A thin, persistent element (the label or unit) stays fixed across the move as an anchor.
- Variant C, "Same frame morph": one shared container (an image frame or bar) holds A. On WB it morphs into B in place: Size, Position and the source image are crossfaded over 6-8 frames, 71/71, with the A content track-matted to the container. The value counts from A to B. Best for "same thing, changed" (a revenue bar, a schedule, a body of text getting shorter).

## SFX
- WB: one soft whoosh (8-12 frames) under the B entrance or the slide-across, at least 15 dB under the voice.
- WD: one low, soft hit or a clean metallic click on the delta.
- No pops, and no "error buzz / success ding" pair for worse/better.
