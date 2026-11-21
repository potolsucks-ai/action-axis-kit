# Design rules (UI/UX) - every comp, every client

Editor note 2026-11-22: "Claude makes animation which does not align in the centre - the alignments are so bad. Follow UI/UX style, good design sense."
These rules are the minimum. A client kit can add to them; it never loosens them. `AX.designCheck(comp)` enforces the measurable ones and must say **DESIGN OK** before a comp is saved or imported.

## 1. Alignment (the #1 complaint)
- **Centred means exactly centred**: 0-2 px from the centre line, measured on the visible box, not the layer position. Text, icons and cards are centred with `AX.centerIn(layer, comp, "x")`, never by eye.
- **Text in a box sits exactly in the middle**: equal left/right padding (within 2 px) and equal top/bottom padding (optical: cap height centred, not descenders). Side padding is at least 0.5x the text height, top/bottom at least 0.35x.
- **Anchor point on the element's own centre** for anything that scales, rotates or pops (`AX.centerAnchor(layer)` before keying). An off-centre anchor makes a centred element drift off its spot while it animates - the most common cause of "the animation isn't centred".
- **One alignment per group**: a stack is either all left-aligned on one edge or all centred on one line. Never edges 3-10 px apart ("near-miss"), never a mix of centred and left text in one block.
- **Optical centring** for shapes whose weight is off-centre (play triangles, arrows, quote marks): nudge toward the heavy side by about 5 % of the width, and say so in a layer comment so the check's report is understood.
- Parent related layers to one null, and centre the null - not each child by hand.

## 2. Grid and spacing
- Work on an **8 px grid** (1080p; 16 px at 4K): positions, paddings, gaps and radii are multiples of 8.
- **Safe area**: every element at least 5 % inside the frame (96 px left/right, 54 px top/bottom at 1080p). Overlays also stay out of the host's face zone (`faces.json`).
- **One spacing value per stack**: lines of a list, cards in a row and icon-to-label gaps repeat the same number. Related items sit closer than unrelated ones (proximity).
- Equal margins on both sides of a centred composition; a side layout uses the host's empty side with the same outer margin as the frame edge.

## 3. Type
- Max 2 families (the kit's), max 3 sizes per scene: headline, support, label. Each step at least 1.5x the next.
- Line length 20-40 characters for animated text; break lines at phrase boundaries, never leaving one word alone on a line.
- Line height 1.1-1.25 for headlines, 1.3-1.4 for small text. Tracking default (never animate tracking).
- Numbers: tabular figures for counters so they don't jitter.

## 4. Hierarchy and contrast
- One focal point per scene: the thing he is saying right now is the biggest and brightest element. Everything else is smaller, dimmer or later.
- Text contrast at least 4.5:1 against what is behind it (7:1 for small text). No text on busy footage without a solid or blurred-card base.
- At most 1 accent colour per scene (from the kit); the accent marks the key word or number, nothing else.
- Consistent corner radius and stroke weight across a whole video (pick once per project, write it in HANDOVER).

## 5. Motion that respects the layout
- Elements animate INTO their final, aligned position; the settled frame is the one that is measured and must be perfect.
- Scale pops grow from the element's centre (anchor rule). Slides travel along the alignment axis, not diagonally across it.
- Stagger related items in reading order (left→right, top→bottom), 2-4 frames apart.
- Nothing overlaps text at any moment of the settled hold; during a move, an element may pass behind text only if it is fully covered.

## 6. Self-check before calling a comp done
1. `AX.designCheck(comp)` = **DESIGN OK** (start, layout, text rules). Fix every line; re-run.
2. Look at the settled still (`AX.qcFrames`) at 100 %: would a UI designer ship this? Centre lines, equal paddings, one alignment, one spacing value, nothing touching the frame edge.
3. Compare with the approved mockup - same composition, same positions.
