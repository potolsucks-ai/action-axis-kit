# Colours: Mark Edler, CPA

Source: the client's brand brief (received 2026-10-17; image in `../assets/client-brand-brief.png`), plus the derived tints the builds use
(`tools\eight_levels\ae\lib.jsx`, object `A.C`). Use these for Mark only, and bring no other client's colours in.

## Brand palette (from the brief)

| Name | HEX | Role in the builds | Rules |
|---|---|---|---|
| Warm White | `#F5F2EA` | **Stage** (every full-screen scene) | Soft radial: centre `#FAF8F2`, edges `#EAE4D7` (Gradient Ramp on the `BG_STAGE` solid). Never pure white `#FFFFFF`. |
| Deep Teal | `#0E2425` | **Ink**: titles, body text, lines, node borders, arrows | Main text colour on the stage. |
| Emerald | `#2D6A5B` | **Positive / secondary**: list numbers, positive bars, flow arrows, dark pills with white text | The "good" colour. |
| Lamp Amber | `#E0A458` | **The one highlight**: focus card fill, pills, check discs, highlighted bar, CTA arrow disc | Always Deep Teal text on it, never white. One highlighted thing per moment. |
| Red Pen | `#B3261E` | **Pen marks and negatives**: kicker label + dot, circles, underlines, strikes, X marks, stamps ("Taxed twice") | Drawn like a pen on paper. Do not flood a scene red. |
| Walnut | `#5A3E2B` | Secondary text: labels, sub-labels | Smaller, quieter text only. |
| Mint | `#E3EEDD` | Soft tint (first row of the brief's swatches) | Rare: behind a positive group. |

## Derived tints used in the builds

| Name in `A.C` | HEX | Use |
|---|---|---|
| `card` | `#FBFAF6` | cards, boxes, phone / UI surfaces, with a 2 px `#DDD5C6` hairline (3 px Deep Teal for diagram nodes) |
| `slot` | `#DDD5C6` | hairlines, empty bar tracks |
| `stageLo` | `#EAE4D7` | bar track, stage edge |
| `accText` | `#A8702C` | amber text on light (rare) |
| `negSoft` | `#EBC4BF` | soft red tint (gauge "over" zone, rare) |

In spec data and some builder code a colour key is still called `"lime"`: it is a leftover name and maps to `C.acc` = Lamp Amber.
Never put a real lime colour back.

## Rules

- **Accent = Lamp Amber + Red Pen.** Lemon Green `#ADF802` was requested on the client side for the 9 Ways hook and dropped by the senior
  editor the same day (2026-10-19). Never lime or lemon green for Mark.
- Red = the pen and real negatives (wrong advice, a second tax, a loss). Positives are Emerald or Amber.
- Text on Amber = Deep Teal. Text on Emerald = white. Text on the stage = Deep Teal (titles) or Walnut (secondary).
- Captions over the host are plain white `#FFFFFF`.
- No gradients on elements (only the stage's soft radial), no glows, **no drop shadows**.

## Not in the brief copy we have

The brief image shows only colours and typography. Tone of voice, mood board, setting and competitors were never captured. Do not invent
them: ask the senior editor.

Other brief items that are known (quoted in the edit logs): music "ambient, minimal piano"; sound effects "marker on paper, cap clicks,
page turns".
