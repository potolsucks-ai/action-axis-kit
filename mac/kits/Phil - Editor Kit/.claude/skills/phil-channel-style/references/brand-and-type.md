# Phil: brand, colour and type

Source: Phil's brand board as coded in `tools/ae/phil_lib.jsx`, confirmed against the delivered project
`Phil_Video2_v2.aep` / `Phil_Video2_v2.prproj` (Phil Video 2, "8 Seattle neighborhoods I'd buy in").

## Palette (only these five)

| Token | Hex | Use |
|---|---|---|
| Ink | `#121416` | dark stage, text on light stages, CTA bar |
| Plat Paper | `#EEEAE0` | light stage, text on Ink, cards |
| Survey Orange | `#E4572E` | the ONE accent: highlight bars, pills, pins, routes, "hot" tile, winner outline, section-tag dot, progress dot |
| Graphite | `#55595D` | secondary text on Paper, land masses on maps, inactive dots, chips on Ink |
| Puget Fog | `#BFC4C6` | third stage colour, secondary text on Ink, tiles on Paper |

Rules:
- Stages rotate between **Paper, Fog and Ink** so consecutive scenes don't look identical. Maps and VS splits are usually Ink.
- Ink stages carry a faint **80 px square grid** (Paper strokes, ~4% opacity). Paper/Fog stages are plain.
- Orange is never a full-screen fill except the old v1 brand wipe. One orange thing per idea.
- Foreground: Paper on Ink, Ink on Paper/Fog. Secondary text: Fog on Ink, Graphite on Paper/Fog.
- No other colours. Photos and B-roll keep their own colour (light Brightness & Contrast only).

## Type (only these two)

| Role | Font (PostScript) | Notes |
|---|---|---|
| Display: titles, headline words, numbers, tile labels | **Archivo Narrow Bold** (`ArchivoNarrow-Bold`) | tracking -15, sentence case |
| Labels: section tags, pin names, map labels, sub-lines, CTA lines, "of 8" | **IBM Plex Mono Regular** (`IBMPlexMono-Regular`) | section tags in CAPS, tracking 150 |

Sizes at 4K (halve them for a 1080 mockup):
- Headline stack 200-260 px; statement key line 260 px; lead line 120 px; sub line 100-130 px.
- Tile label = 13% of the tile width; chip text 110 px; corner-card rows 84 px.
- Section tag 60 px mono caps at top-left (orange 30 px dot at x 150, text at x 186, y ~223).
- Map labels 72-80 px mono; big faint city word 300 px display at 35% opacity.
- Left text margin 260 px (4K). Safe area: keep text 150 px in from every edge.

## Recurring brand marks

- **Section tag**: orange dot + mono caps label, top-left ("QUEEN ANNE", "SEATTLE VS EASTSIDE"). On every chapter scene.
- **Highlight bar**: rounded orange bar under the lower half of a key word, drawn left to right after the word lands.
  Thicker under small text so it never reads as a strikethrough.
- **Orange pill** behind the punchline word ("back of my hand", "the one I'd pick").
- **Chapter counter**: "01".."08" in an orange rounded square + "of 8" + eight progress dots (active dot orange).
- **Pins**: orange ring + filled dot with a mono label. **Routes**: dotted orange line drawn on.
- **Monoline icons**: house, building, gate, mountain, waves, bridge, cap, dollar, coffee, sun, tree, person, people,
  bike, car, tennis, check (drawn with Trim Paths, stroke = 2.2% of icon size). In v2 most tiles use real photos instead.

Fonts must be installed before building; `fontCheck()` in the lib counts text layers not in the two brand fonts.

## Open question: the mono font in the delivered v2 project

A byte scan of the delivered `Phil_Video2_v2.aep` (`tools\inspectep_scan.py`) finds `ArchivoNarrow-Bold` (211 references) and
**`Menlo-Regular` (255 references), but no `IBMPlexMono-Regular`**. The v1 project (`Phil Video 2_AE.aep`) used `IBMPlexMono-Regular`
(331 references). Menlo is a macOS system monospace font, so the v2 labels were most likely set (or substituted) in Menlo on the Mac.
Menlo does not exist on Windows.

**Ask the senior editor** which mono font is approved before building: the brand board says IBM Plex Mono; the delivered file says Menlo.
Until you hear back, build in IBM Plex Mono (the brand board) and mention it in the handover note.
