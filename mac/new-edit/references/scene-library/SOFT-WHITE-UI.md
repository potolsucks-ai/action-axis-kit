# Soft white UI — the house animation look (owner, 2026-12-10)

The owner picked this look ("i like the white one / it looks clean / basically you follow this style").
Source: Sonduck "5 Motion Graphic Styles" (hQpIL6xlVSo), soft white UI part. Use it for every
full-screen scene and card. **It always takes the video's colour palette, theme and fonts** (brand kit → editor's own graphics → footage grade); the colours below are only the fallback. It is not a 3D pass: depth comes only from bevel light, never tilts.

It is a finish, not an idea: the scene's object comes from `../scene-ideas.md` first.

## Look
- BG #E6E7EB + radial Gradient Ramp #F7F7F9 (centre, upper middle) → #D6D8DE (bottom). Grain 1.5.
- Ink #1C1E24, mute #8B8F9C, ONE accent (#2F5BEA or the client accent). Inter Display Medium/SemiBold.
- **Raised surface** (`SW.soft`): light fill + Gradient Overlay 9 % + Bevel (smooth, size 6, white highlight,
  white Screen shadow 85 %) + faint drop shadow #7D8293 12-22 %. Accent surfaces: shadow #2A3E8C.
- **Inset well** (`SW.inset`): Fill Opacity 0, Bevel angle -60 (dark top-left edge), Inner Shadow 18 %,
  white Inner Glow. Bars, segments, dots, nodes sit INSIDE wells and rise/grow out of them.
- Optional light streak: white tapered stroke, trim 14 %, blur 3 + Glow, `time*48` rotation, round shapes only.

## Motion
- Entrances 12/88 easing (snappy start, long settle); growth from the real base (bottom / left anchor).
- Containers first, their text after (>= 0.15 s). Static UI labels (axis years) may be there from frame 0.
- ALL animated text = `SW.say` → `AX.sentence` (TextEvo by words, opacity 0, from down or right, varied).
  Rows of labels = one layer per label pair ("60% Ads") — never several single-word layers on one line.
- Motion blur off on comp and every layer (`SW.finish`). `AX.textKeyCheck(comp)` must say "text ok".

## Built templates (scripts/aa_softwhite.jsx, test aep _work/sonduck/ae/Sonduck_Styles_V1.aep)
| Comp | Use for |
|---|---|
| L_412k_SoftWhiteUI | one hero number: disc + progress ring + counter |
| B_BarChart_Soft | growth over years: inset wells, bars rise, accent last bar + callout pill |
| R_DotGrid_Inset | "x out of 100": 10×10 inset holes, accent dots pop on the number |
| S_SplitBar_Soft | budget / share split: inset pill, raised segments grow on their words |
| C_MythFact_Cards | myth vs truth: two cards, strike on "But", right card lifts |
| F_Flywheel_Soft | loops / cycles: ring of soft nodes, accent arc runs node to node |

Each is a pattern, not a stamp: change layout, counts and timing to the words (rule 16 still applies).
