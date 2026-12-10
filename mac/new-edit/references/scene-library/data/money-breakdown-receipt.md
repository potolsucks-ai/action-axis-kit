---
id: money-breakdown-receipt
name: Money breakdown / receipt / cost stack (waterfall)
category: data
kind: full
use_when: the host adds up or takes apart a sum of money step by step. "You make 100k, but after tax that's 68, then rent takes 24...", "the real cost of this car: 30k sticker, 6k interest, 4k insurance", "where every dollar of the course price goes", "my monthly bills come to 4,300", "revenue 1.2M, minus ads, minus staff, profit 180k"
avoid_when: one figure only (big-number-counter); shares of a whole where the total is not the point (allocation-split-bar, or bar-chart-build per Datawrapper); comparing two totals (before-after-comparison); more than 7 line items (group the small ones into "Other")
assets: each line item and amount as spoken, with signs (+/-) and the start and end totals; the real document when it exists (the real invoice, the bank statement, the pay slip, the Stripe payout, with private data blurred); the currency format of the client's audience
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- Datawrapper - "Waterfall charts: a guide" - https://www.datawrapper.de/blog/waterfall-charts-guide - no video - the core rules.
  - Use a waterfall for the journey between a start total and an end total, and when the total matters as much as the parts.
  - Group gains and losses and sort them by size, or keep spoken/time order.
  - Add subtotals at midpoints. Label every value, because floating bars share no baseline; once all bars are labelled, drop the gridlines and axis labels.
  - Use connector lines where positive and negative bars meet.
  - Use only three colours (gains, losses, neutral totals), with no legend needed. Avoid red/green pairs for colour-blind viewers.
- Financial Times - Visual Vocabulary (Chart Doctor README) - https://github.com/Financial-Times/chart-doctor/blob/main/visual-vocabulary/README.md - no video - the waterfall under flow, "typically budgets, including +/- components", and under part-to-whole, "useful when some components are negative".
- data.europa.eu - "Alternatives to pie charts" - https://data.europa.eu/apps/data-visualisation-guide/alternatives-to-pie-charts - no video - the waterfall handles negative values, which a pie cannot. Start with the starting value, add or subtract each component, and end with the final value.
- School of Motion - podcast with Estelle Caswell (Vox) - https://schoolofmotion.com/blog/estelle-caswell-vox-podcast - no video - show the statistic with its source material in context rather than as a bare number. Here that means the real invoice or statement wherever one exists (variant B).

## Look (1920x1080, 25 fps)
- Layout (waterfall, horizontal reading):
  - The start-total column comes first, then one column per item, then the end-total column last.
  - Column width 160 px, gap 80 px. With 5 items plus 2 totals, the chart spans x 160-1760 (7 x 160 + 6 x 80 = 1600 px). With fewer items, keep the same column and gap sizes and centre the group.
  - Zero baseline at y 880; the tallest value reaches y 300.
  - Item labels sit under the baseline at y 920 (28 px, maximum 2 words, wrap to 2 lines maximum).
  - Value labels sit 14 px above each floating bar, or below it for negatives.
  - Headline at x 120 / baseline y 180.
  - Connector lines: 2 px dashed (6/6) at 40 %, from each bar's end level to the next bar's start.
- Elements: stage; headline; baseline; start-total bar; one floating bar per item (anchor at the edge it grows from: the top for deductions, the bottom for additions); end-total bar; subtotal bars (optional); connector lines; value labels (signed: "-24k", "+6k"); item labels; source line; optional real-document layer (variant B).
- Type:
  - Headline: 56 px semibold, a statement ("100k becomes 31k").
  - Values: 38 px bold with tabular figures and signs (a minus sign, not a hyphen).
  - Totals' values: 48 px bold.
  - Item labels: 28 px medium, text-secondary.
  - Use currency symbols, with a thin space before "k" / "M" if the kit allows.
- Colour roles: totals and subtotals = text-primary (a solid neutral, dark on light stages); deductions = alert; additions = accent; connectors = text-secondary at 40 %. This is exactly three data colours.
- Depth: 2D, flat, square corners (0-4 px radius), no shadows. Variant B's paper receipt is the only object with a shadow.

## Motion (beat by beat, frames at 25 fps)
T0 = the onset of the starting amount; I1..In = the onset of each item's amount; TE = the onset of the result.

| Frame | What happens |
|---|---|
| 0 | The headline (or, better, no headline yet), the baseline and the start-total bar are on screen at full height if the host has already said it. If not, the bar is at 20 % height and grows on T0. No empty frame. |
| T0 | Start bar: Size Y -> full over 15 frames from the baseline, 12/88. Its value counts with it via a slider. |
| I1 | Connector 1 draws from the start bar's top to the item column (trim 0 -> 100 %, 6 frames, linear). Then the floating bar grows **downward** from that level for a deduction (or upward for an addition) by the item's amount, over 12 frames at 12/88. The signed value label fades in on the bar's last 6 frames. The item label fades in with the connector. |
| I2..In | Each item runs the same move on its own spoken amount. The rhythm is only as fast as the speech. |
| subtotal word | Subtotal bar (if the host says "so after tax you've got 68"): it rises from the baseline over 12 frames, in the total colour. |
| TE | End total: the bar rises from the baseline to the final level over 15 frames, 12/88. Its value counts from the start total down (or up) to the result over 25 frames (10/90), so the loss is felt. At the end, the headline appears (Opacity 0 -> 100 over 6 frames) if it was held back. |
| TE + 10 | The biggest deduction (if the host singles it out) keeps its alert colour, and all other item bars dim to 45 %, over 10 frames. |
| hold | At least 60 frames. Money scenes need reading time. |
| exit | Hard cut. |

- Easing: bars use 12/88; connectors are linear; the total count uses 10/90.
- Stagger: connector -> bar +6 frames -> value +6 frames. Items appear only on their spoken amounts.
- Camera: a CAM null pans Position X -60 px across the scene (left -> right reading direction) plus Scale 100 -> 102 %, linear.
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: show the journey from the start number to the end number. Every bar hangs off the previous one, so the viewer sees where the money went (Datawrapper / FT waterfall).
- DO: use three colours only (totals neutral, losses alert, gains accent), with signed labels on every bar and no axis.
- DO: count the final total down from the start, so the loss is felt rather than just read.
- DO: show the real invoice, pay slip or statement where it exists, with the line items highlighted (variant B).
- DO: group the small items into "Other" and keep 3-7 bars.
- DON'T: show money falling from the sky, piles of coins, dollar-sign icons flying into a wallet, or a "ka-ching".
- DON'T: use a generic receipt graphic with fake store text and a zig-zag edge, made in shapes.
- DON'T: draw rainbow-coloured slices in a pie for a budget that includes losses.
- DON'T: put each item on its own rounded card stacking up with a bounce.
- DON'T: show a red/green-only colour code without signs.

## 3 variants (so two uses in one video never look the same)
- Variant A, "Waterfall": horizontal floating bars, as above.
- Variant B, "Real document": the host's real invoice, statement or pay slip (blurred personal data) as a scanned image or screenshot, 900 px wide, centred, with a soft shadow (8 px / 36 px / 15 %).
  - On each item's word, a highlight bar (accent at 25 %, Multiply) wipes across that real line (Scale X 0 -> 100 % from the left, 8 frames, 12/88), and the camera (CAM null) glides to centre that line (Position Y, 20 frames, 70/70, Scale 100 -> 130 %).
  - At the end, pull back to the full document and underline the total line with a 4 px accent line (trim, 10 frames).
- Variant C, "Running stack" (beside the host, overlay kind): a vertical list in the empty side of the frame (box x 1080-1800, 40 px clear of the head, measured per shot).
  - Each line item types in as a row: name left (32 px), amount right-aligned at x 1760 (32 px with tabular figures), and a 1 px divider at 15 % under each row.
  - Rows enter on their words: Opacity 0 -> 100 over 6 frames, y +16 -> 0 over 15 frames, 12/88.
  - At the end, a 2 px rule draws (trim, 8 frames) and the total row counts up (25 frames, 10/90) in 44 px bold.
  - Add a scrim behind the list: the background role, 0 -> 60 % over 700 px.

## SFX
- Each deduction: one soft, dry tick or paper-slide, the same sound each time, at least 18 dB under the voice. Use none for very fast lists.
- Final total count: a soft mechanical counter texture under the count, cut on the landing.
- Total landing: a soft low hit.
- Variant B: a soft paper slide when the document enters. No cash-register, no coin, no pop.
