---
id: list-build
name: List or checklist that builds item by item
category: story
kind: full
use_when: the host names 3-6 things of the same kind, one after another, or recaps them. "There are three reasons: corporate restructuring, private equity, and AI", "Who gets rich off the poor? Tax credit skimmers, housing, corporate middlemen ...", "You need four things: an LLC, a bank account, a bookkeeper and a CPA", "Here's the checklist", "So to recap ...".
avoid_when: the items happen in order and each one leads to the next (step-process); the items form a structure such as a cycle or pyramid (framework-diagram); the items are values to compare (bar-chart-build); only 2 items (myth-vs-fact or before-after-comparison); more than 6 items (show the top 5 and say "and more", or split into two scenes); the list sits beside the host as an overlay (use real/overlay-side-panel-list).
assets: the item words exactly as spoken; for each item that is a real company, app, product or document: the real logo, photo or screenshot (never a generic icon).
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- Johnny Harris - "How Money Actually Works" - https://www.youtube.com/watch?v=XXpqejgnaB0 - 110:43-110:45 - a recap list on an off-white paper stage. The heading is "Who gets rich off the poor". The numbered items (1 Tax credit skimmers, 2 Housing, 3 Corporate middlemen, 4 Medicaid dentists, 5 Dialysis clinics) each have a thin hairline rule underneath. The last line is still a black redaction bar: the item not yet covered stays hidden instead of being shown early. It is held for about 3 seconds, then the cut goes back to the host.
- Ali Abdaal - "The 9-5 Trap, Explained" - https://www.youtube.com/watch?v=vghv2DLGvVg - 1:16-1:20 - a list that accumulates. Each reason first gets its own card ("Reason 3: AI automates your job" with the real CNBC headline). At 1:20 the three reasons sit stacked as compact rows (small accent label "Reason 1/2/3", icon, serif title), with the host panel on the right.
- Ali Abdaal - "Brutally Honest Advice About Productivity in 26 Minutes" - https://www.youtube.com/watch?v=BNRfzI6E1Es - 9:47-9:49 - a count preview. Three numeral tiles appear on the word "three" before the items are named, so the viewer knows how long the list is.
- School of Motion - "10 Tiny Typography Decisions" - https://schoolofmotion.com/blog/tiny-typography-decisions-motion-graphics - no video - "fit the copy before styling it". Each item is 1-4 words, and what can move to another frame moves.

## Look (1920x1080, 25 fps)
- Layout: a left column list on a paper-like stage, host panel optional on the right.
  - Heading: x 200, baseline y 230, maximum width 1100 px.
  - Rows: from y 330 down, row pitch 104 px for 5 rows or 120 px for 3-4 rows. The list block is vertically centred in y 300-940.
  - Index number: right-aligned at x 260.
  - Item text: starts at x 300.
  - Hairline: under each row, x 200-1240, 1 px, text-primary at 18 %, 28 px below the baseline.
  - Optional real logo or thumbnail: 56 px high, at x 1160-1240, right-aligned in the row.
  - Host panel (optional): x 1440-1800, y 300-760.
  - Keep x 1240-1440 empty, plus the bottom band y 960-1080.
- Elements:
  1. Stage with a 4-6 % paper grain.
  2. Heading text (a statement or the host's question).
  3. One index-number layer per row.
  4. One item text layer per row.
  5. One hairline per row.
  6. Redaction bars: one black rectangle per not-yet-spoken item, as wide as that item's text will be, 40 px high.
  7. Optional real logos.
  8. Optional host panel.
- Type:
  - Heading: editorial serif, 64 px, sentence case, maximum 7 words.
  - Index: sans or mono, 34 px, tabular figures, text-secondary.
  - Item: sans medium, 46 px, maximum 4 words, one line each.
  - The current item may be in accent; past items are text-primary; the heading steps down to text-secondary once item 1 lands.
- Colour roles: stage = paper surface; heading and items = text-primary; index = text-secondary; current item tick or index = accent; redaction bars = text-primary at 90 % (ink black); hairlines = text-primary at 18 %.
- Depth: 2D, flat. No cards, no shadows and no checkmark badges in circles.

## Motion (beat by beat, frames at 25 fps)
Frame 0 = the cut. H = heading words; I1..In = the audio onset of each item.

| Frame | What happens |
|---|---|
| 0 | Stage, heading, all hairlines and all index numbers are visible, and every item is a redaction bar. The full shape of the list is readable on frame 1, so the viewer sees "5 things" before hearing them (the Johnny Harris device). The group is already settling: Position y +20 -> 0 over 24 frames, 0/84. |
| H | If the heading is spoken on screen, it reveals by words instead (Opacity 0 -> 100 over 5 frames, x +20 -> 0 over 10 frames). |
| I1 - 2 | Row 1: the redaction bar wipes off to the right (Scale X 100 -> 0 % with its anchor at the right edge, 8 frames, 0/80) while the item text reveals by words from the left under it (TextEvo, Opacity 0 -> 100 over 4 frames, x +16 -> 0 over 10 frames, 70/85). The index number turns accent over 6 frames. |
| I1 + 10 | Optional real logo for row 1: Opacity 0 -> 100 over 6 frames, Scale 94 -> 100 % over 14 frames, 0/84. |
| I2 | Row 1's index goes back to text-secondary over 8 frames; row 2 runs the same reveal. Rows go strictly in spoken order. |
| ... | Repeat to In. An item the host saves for later stays redacted. |
| In + 30 minimum | Hold the full list at least 30 frames (Johnny Harris holds about 75). |
| exit | Hard cut to A-roll. Or zoom into the next item to be discussed (Scale 100 -> 180 % centred on that row, 20 frames, 70/70) into its own scene. |

- Easing: entrances are a whip-in with an 84 % landing. Bar wipes are 0/80. Zoom transitions are 70/70.
- Stagger: only the spoken onsets. Never a fixed 10-frame cascade. Items never appear before they are said (Richard's rule: "do not reveal later points early").
- Camera: CAM null, Scale 100 -> 102 % over the scene, linear. Optional: a small drift down the list, Position y -6 px per item (12 frames, 50/50) so the current row sits nearer the optical centre for 5-6 item lists.
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: show the length of the list from frame 1 (index numbers plus redaction bars), then fill it on the voice.
- DO: keep it typographic: numbers, words and hairlines on paper. The structure is the design (Johnny Harris 110:43).
- DO: use real logos or thumbnails when the items are real things.
- DO: give the list the host's own heading wording, as a statement or his question.
- DON'T: five identical rounded cards sliding in one after another on a timer, each with a generic icon in a coloured circle.
- DON'T: green checkmarks bouncing in, or emoji bullets.
- DON'T: all items appearing at once while the host is still on item 1.
- DON'T: a "TOP 5" kicker in tracked caps above the heading.

## 3 variants (so two uses in one video never look the same)
- Variant A, "redacted ledger" (above): paper, index numbers, redaction bars wipe off on the word.
- Variant B, "card per item, then recap stack" (Ali 1:16-1:20): each item first gets a full-scene beat of its own (often a real headline or photo, built with other recipes). On the recap line, the items return as compact rows (88 px high, a small accent label "Reason 1" in 22 px sans, the title in 40 px serif) stacked in the left two thirds. The rows rise in on the spoken recap, 6 frames apart only if the host lists them fast.
- Variant C, "count first" (Ali 9:47): N numeral tiles on the count word (see chapter-title variant B). Each tile flips to its item name when that item is spoken: the numeral moves up 40 px and drops to 50 % as the item word rises under it (16 frames).

## SFX
- Each item reveal: a quiet paper slide or a soft pencil stroke (variant A), or a soft UI tick (variant B), -28 dB. Keep it consistent within one list, and drop the sound if items come faster than every 20 frames.
- Final item: no special "ding".
- Never pop sounds.
