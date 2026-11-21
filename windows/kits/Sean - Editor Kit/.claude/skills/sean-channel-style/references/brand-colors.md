# Sean - brand colours

Source: Sean's brand sheet (5 colours). These are the ONLY colours allowed in Sean's graphics. No extra tints, no red,
no blue, no gradients other than the stage light below.

| Name | HEX | RGB | AE 0-1 | Role |
|---|---|---|---|---|
| Black | `#0A0B0A` | 10, 11, 10 | 0.039, 0.043, 0.039 | Stage base, text on green (e.g. "WIN" label), play-button triangle |
| Charcoal | `#1C201C` | 28, 32, 28 | 0.110, 0.125, 0.110 | Stage centre light, cards, tiles, chips, tracks (empty state) |
| Forest | `#173D18` | 23, 61, 24 | 0.090, 0.239, 0.094 | Filled panels for the "good" side, chips, lit tiles, done tracker nodes |
| Simply Green | `#52E700` | 82, 231, 0 | 0.322, 0.906, 0.000 | THE accent: key numbers, active node, "right" option, growth lines, checks, kickers |
| Off White | `#F3F4EF` | 243, 244, 239 | 0.953, 0.957, 0.937 | All body type, captions, neutral lines, losses / the "wrong" side |

## Usage rules

- **Stage (full-screen scenes):** Black solid + Gradient Ramp, radial, start (960, 430) Charcoal -> end (2110, 1190) Black.
  This gives a soft centre light. Every full-screen scene uses it.
- **One accent per idea.** Simply Green marks what Sean wants you to remember: the number, the winning option, the
  active step, the line that goes up. If two things are green, nothing is. Typical share of the frame: under 10%.
- **Losses / wrong / negative = Off White** (often at 40-60% opacity) - never red. A falling account line is Off White;
  the "wrong goal" card is Charcoal with a dim Off White border; a cross mark is Off White.
- **Good / right / positive = Simply Green**, often on a Forest panel with a green border.
- **Neutral structure** (axes, ticks, grid, tracks, placeholder rows): Off White at 12-45% opacity or Charcoal fills.
- **Borders instead of shadows:** 2-3 px strokes; Forest or Off White @ 20-35% for neutral, Simply Green 3-5 px for
  emphasis. No drop shadows, no glows, no soft-shadow solids.
- **Text colours:** Off White on dark, Black on Simply Green. Never green text on Forest at small sizes
  (under 24 px) - it gets muddy; use Off White there.
- **Captions** are Off White (`#F3F4EF`) - this is Sean's white.

## Approved pairings

| Foreground | Background | OK for |
|---|---|---|
| Off White | Black / Charcoal | everything |
| Simply Green | Black / Charcoal | numbers, kickers, labels >= 24 px, lines |
| Simply Green | Forest | chips, labels >= 24 px, check marks |
| Black | Simply Green | short labels on green fills ("WIN", "$", 80%) |
| Off White @ 40-60% | Charcoal | secondary labels, "wrong" option, months/days |

## Never

- Red / amber / blue / purple, any off-palette tint.
- Lime `#D9FB67` from the Matt Gray reference - that is not Sean's green.
- Light/white stage backgrounds (Sean is dark).
- Shadows or glows to create depth.
