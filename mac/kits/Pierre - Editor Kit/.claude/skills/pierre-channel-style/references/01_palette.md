# 01 Palette (Pierre only)

Measured from the shipped Video 1 After Effects project (289 comps) and Video 2. The light theme is final (the client chose
it over an earlier dark charcoal version on 2026-10-12; do NOT use the dark theme).

## Body palette (every scene after the hook)
| Token | HEX | Use |
|---|---|---|
| Stage | `#E8E8E8` | Background of every full-frame scene and card scene |
| Ambient glow | `#F6F6F6` | Soft radial lift in the stage centre (the only allowed "gradient") |
| Burgundy | `#550411` | THE accent: titles, the active pill/state, the current step node, highlight boxes, progress lines, CTA, wipe |
| Bright burgundy | `#8A0A22` | Thin strokes only: arrows, hairlines, markers, rings. Never large fills |
| Ink | `#141414` | Dark titles and body text on light, big black numerals ("#2") |
| Pill dark | `#2D2D2D` | Pills, chips, person tokens, dark tiles, dots |
| Kicker grey | `#262626` | Kicker labels |
| Secondary | `#555555` | Sub-lines, secondary labels |
| Muted | `#9B9B9B` | Inactive labels, index numbers, disabled items |
| Neutral rule | `#C4C4C4` | Dotted guide lines, neutral dividers, inactive tracks |
| Card | `#FFFFFF` | Light cards and windows on the stage (with a soft shadow) |
| White | `#FFFFFF` | Text on footage, text on pills/burgundy |
| Wipe black | `#0B0B0B` | Only in the two-colour section wipe (black, then burgundy) |

### Usage rules
- **One burgundy element per beat.** Everything else is greys/ink; burgundy marks what he is talking about right now
  (the active pill, the current step, the chosen option). When the beat moves on, the burgundy moves to the next item.
- Colour is for emphasis only. Never decorate with colour; never introduce a second accent hue.
- Text contrast: ink or burgundy on light; white on burgundy, on #2D2D2D and on footage.
- Positives and negatives are shown by shape/motion (ticks, strike-throughs, arrows, rising/falling lines), not by
  green/red. (Exception: inside a real app UI use the app's own colours, see below.)

## Hook premium layer (the hook only)
The hook (first ~30-90 s) gets a richer editorial variant of the same identity, approved from static mockups:
| Token | HEX | Use |
|---|---|---|
| Hook stage | `#ECE9E4` | Warm off-white stage + a faint dot grid (dots ~2 px, 28 px spacing, ~12 % ink) |
| Paper | `#F6F4F1` | Cards and windows in hook scenes |
| Hook burgundy | `#5B0B18` | Accent in hook scenes (slightly warmer than #550411) |
| Ink | `#141414` | Titles |
| Warm mute | `#6B6560` / `#9A938B` | Kickers, mono labels, secondary text |
| Rose | `#E7A3AE` | Thin spark/trend lines on dark glass cards only |
| Glass (over A-roll) | white 10-12 % fill + white 24-26 % stroke | Pills/cards floating over the dark A-roll; dark scrim max 26 % or feathered side shades |

## Real app UIs (Slack, dashboards, phones, YouTube)
When a scene shows a real product UI, use that product's real light-theme colours **inside the app chrome** so it reads as
real (e.g. Slack aubergine sidebar `#3F0E40`, Slack green button `#007A5A`, Slack link blue `#1264A3`, YouTube red
`#FF0033`, macOS traffic lights `#FF5F57 #FEBC2E #28C840`, dashboard nav `#111114`). Keep the Pierre burgundy for the
brand elements around/inside custom dashboards (active nav item, logo square, progress, status chips).

## Shadows and depth (kept for Pierre)
Soft drop shadows on light cards, windows, phones and the portrait card: black, distance 6-16 px, softness 30-80 px,
opacity 18-35 %. One shadow per element, never hard or dark. (This is Pierre-specific; some other clients ban shadows.)
