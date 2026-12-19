---
name: minimalstyle
description: The owner's "minimal" animation look - soft UI treatment (gradient ground, raised soft-bevel surfaces, sunken inset wells, one accent, calm long eased motion, TextEvo text) always recoloured to the video's own palette, theme and fonts (soft white / blue / Inter only as fallback). Use it whenever an editor asks for minimal, clean, simple, soft, white, premium-minimal or "Apple-like" animations or graphics in After Effects, says /minimalstyle, or asks for "that white style". Style and aesthetics only - it says how things look and move, not which scene to build.
---

# /minimalstyle — soft white UI

The owner's chosen minimal look (from Sonduck "5 Motion Graphic Styles", hQpIL6xlVSo, soft white UI part).

**HARD RULE (owner 2026-12-10): the minimal style always follows THE VIDEO's colour palette and theme.**
What this skill fixes is the *treatment* (soft raised/sunken surfaces, light, space, calm motion), never the colours or fonts.
Before building, take the palette from, in this order: the client brand kit → the video's own graphics/hook the editor made →
the grade of the footage (pick the ground from its dominant light tone). Map it:
- ground + surfaces = the video's background / neutral tone (light or dark; a dark theme gets the same bevels with a dim highlight),
- ink + muted text = the video's text colours, accent = the video's ONE accent, fonts = the video's fonts and weights.
The values below are only the fallback when the video has no palette at all. Write the mapping into the mockup report.
When an editor asks for **minimal** animation, this is the look. Only the look: the scene idea still comes
from what is being said (kit scene library / mockups). Reference frames: `refs/01..06_*.png` — open them before building.

## Palette (fallback only — the video's palette wins)
| Role | Value |
|---|---|
| Ground | #E6E7EB solid + radial Gradient Ramp #F7F7F9 (centre, slightly above middle) → #D6D8DE (bottom edge) |
| Raised surface | #EEEFF2 / #F3F4F6 |
| Sunken well | #E9EAEE |
| Ink (main text) | #1C1E24 |
| Muted (labels, secondary) | #8B8F9C |
| Accent — ONE only | #2F5BEA (or the client's single accent). Secondary tint #B9C6F2 |
| Grain | Noise 1.5 on an adjustment layer |

No dark backgrounds, no gradients of colour, no glows on text, no second accent, no black outlines.

## Surfaces (the whole look is light, not colour)
- **Raised** — light fill + Gradient Overlay ~9 % + Bevel & Emboss (smooth, size ~6, angle 110, altitude 35,
  highlight white 100 %, *shadow also white in Screen 85 %*) + a faint, wide drop shadow #7D8293 at 12–22 %.
  Accent surfaces: same, shadow tinted #2A3E8C, bevel shadow 45 %.
- **Sunken (inset well)** — Fill Opacity 0, Bevel angle −60 (dark edge top-left, shadow #8E93A3 40 %),
  Inner Shadow 18 %, white Inner Glow 50 %. Data (bars, dots, segments, nodes) sits *inside* wells.
- Big soft round shapes: discs, pills, rounded cards (radius 36+), capsules. Generous empty space.
- Optional light streak on round things only: white tapered stroke, trim ~14 %, blur 3 + Glow, slow orbit.
- No tilts, no 3D camera, no stamps, no hard shadows, no thin hairline boxes.

## Type
- The video's fonts first. Fallback Inter Display: SemiBold for numbers/hero words, Medium for sentences, Medium 22 + tracking 160 caps for tiny labels.
- Hierarchy by size and ink/muted colour; the accent colours at most the 1–3 key words.
- Short lines, centred or left-aligned to a clear grid; no commas/full stops in animated lines.

## Motion (kit-wide hard rule: `~/.claude/skills/new-edit/references/animation.md` — it applies to every style, this is just a summary)
- Calm and long: every move >= 1.6 s (growth/entrances 1.8–2.2 s), graph 84/84 or a full-speed whip into a >= 84 % landing. Overlap elements instead of shortening moves.
- Things grow from their real base (bars from the bottom, segments from the left), surfaces settle from 94–96 % scale.
- Containers first, their text after. Text only through TextEvo (`AX.sentence`): >= 1.5 s, first key out 0.1, last key in 100, Opacity 0, words from down or right.
- Motion blur off. Gates: `AX.smoothCheck` = motion ok, `AX.textKeyCheck` = text ok.

## Building it
Helpers: `~/.claude/skills/new-edit/scripts/aa_softwhite.jsx` (loads `aa_ae.jsx`):
`SW.comp` (ground + ramp), `SW.shape`, `SW.soft(c, layer, o)` raised, `SW.inset(c, layer, o)` sunken,
`SW.say(c, text, o)` TextEvo sentence, `SW.label` static label, `SW.anchorBottom/Left`, `SW.keys` (84/84, >= 1.8 s), `SW.finish` (grain, motion blur off).
Layer styles need the comp open in the viewer and are added by menu command ids (9000 drop shadow … 9007 gradient overlay).

The video's palette and fonts always win: keep the surfaces, space and motion, swap colours and type. Recolour every SW helper value (SW.ACC, SW.INK, SW.MUTE, SW.SURF, ground ramp, bevel/shadow tints) from the video's palette before building.
