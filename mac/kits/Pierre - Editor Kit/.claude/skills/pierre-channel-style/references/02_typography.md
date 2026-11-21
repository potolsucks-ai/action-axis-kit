# 02 Typography (Pierre only)

**Family: Inter only** (Regular, Medium, SemiBold, Bold). Hierarchy comes from weight and size, never from extra fonts.
Mono labels: IBM Plex Mono is the intended face but is not installed on the studio machines, so **Consolas** is the stand-in.
Hook editorial accents: **Georgia / Georgia Italic** as the stand-in for Instrument Serif (only if the font is not installed).
The V2 hook mockups were drawn in Instrument Serif, Geist and Geist Mono; they were built with Georgia, Inter and Consolas because
those fonts were not installed (installing them needs the senior editor's OK; then change SERIF/MONO in `scenes_hook.jsx`).

| Role | Font | Size @1080p | Colour | Tracking / case |
|---|---|---|---|---|
| Scene title | Inter SemiBold | 104 px (scenes), 64-96 px (cards) | Burgundy `#550411` or Ink | -30 to -45, sentence case, no punctuation |
| Kicker | Inter Regular | 34 px | `#262626` | -10, UPPERCASE, with a burgundy hairline 26 px below (5 px, feathered to both ends, ~34 % of the line width) |
| Sub-line | Inter Medium | 28-34 px | `#555555` | 0, sentence case |
| Pill text | Inter SemiBold | 44-50 px (24-30 in UIs) | White on `#2D2D2D`; white on burgundy when active | 0 |
| Big numerals | Inter Bold | 150-230 px | Burgundy or Ink | -40 |
| STEP card | "STEP 0N" Consolas 20 px tracking +220 `#6B6560`; "#N" Inter Bold 230 px ink; title Inter SemiBold 92 px burgundy + rule | | | |
| Mono label | Consolas | 14-22 px | Muted | +100 to +300, UPPERCASE |
| Subtitles | Inter Medium | 42 px | White + soft shadow | sentence case (see `08`) |
| Key-line caption (on footage) | Inter SemiBold | ~64-70 px | White | sentence case, one line |
| Hook editorial line | Georgia Italic | 26-66 px | Ink / white | 0 |

## Pills (the signature item)
Height 1.85 x text size, side padding 0.62 x text size, radius = height / 2, fill `#2D2D2D`, text white SemiBold.
The **active** pill turns burgundy `#550411`. Lists of options = a row/column of pills where one is active.

## Rules
- Max 2 text sizes per frame (title + one supporting size), plus tiny labels.
- Sentence case for titles; UPPERCASE only for kickers and mono labels.
- No commas, no full stops, no sentences on screen (SOP). Pointers: "Clear ownership", "3-4 bullets max", "Who to talk to".
- Text never overlaps another element (cards, stamps, photos, the host).
- Live text layers only (never outlines) so text stays editable.
- Thousands separators allowed ("$1,000,000+", "350M+").
