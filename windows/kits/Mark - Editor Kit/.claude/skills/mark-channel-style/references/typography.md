# Typography: Mark Edler, CPA

## One family only: IBM Plex Mono

The brief lists IBM Plex Mono (display) + IBM Plex Sans (body). **The senior editor overruled that on 2026-10-17: IBM Plex Mono for every
piece of text** - titles, body, labels, numbers, captions. Hierarchy by weight and size, never a second font. Inter, Plex Sans or any other
font is a mistake.

Only exception in the archive: Cashflow's `HOOK_01_THESIS` is still Inter, because the senior editor said "don't touch it". Leave it alone;
it is not a precedent.

### Installing it

- Install **every weight** of IBM Plex Mono before opening any Mark AE project (a missing weight silently falls back to another font,
  in AE and through Dynamic Link).
- 8 Levels used the official IBM release `@ibm/plex-mono@2.5.0` (16 OTF files) from github.com/IBM/plex. Its PostScript names differ from
  older / Google Fonts builds: `IBMPlexMono-Bold`, `IBMPlexMono-SmBld`, `IBMPlexMono-Medm`, `IBMPlexMono` (Regular), `IBMPlexMono-Light`.
  The newest `lib.jsx` resolves either set (`A.ps([...])`); older builders (Cashflow, 9 Ways) expect `IBMPlexMono-SemiBold` /
  `IBMPlexMono-Medium` / `IBMPlexMono-Regular`.
- Check in AE before a build: `tools\eight_levels\ae\fontcheck.jsx`.

## Hierarchy (1920 x 1080 frame)

| Level | Weight | Size | Tracking | Colour | Notes |
|---|---|---|---|---|---|
| Kicker (section label) | Medium | 38 px, UPPERCASE | -15 (builds use up to 160 on the small caps kicker) | Red Pen | Small red dot (~11 px) before it. x 150, y 150. |
| Title | SemiBold | 60-66 px, sentence case | -30 | Deep Teal | x 146, y 236. Shrink to fit; never wrap under the facecam. |
| Big numbers / hero word | Bold | 54-96 px | -20 | Deep Teal or Emerald | values on bars, counters |
| Card head / node name | SemiBold | 34-40 px | -10 | Deep Teal | |
| Body / list rows | Regular | 30-38 px | -10 | Deep Teal | one idea per line |
| Labels, axis text | Light / Regular | 22-30 px | 0 | Walnut | |
| Pill / tag text | Medium | 26-30 px | 0 | Deep Teal on Amber | pill height 54-64 px, fully round |
| Caption over the host | Medium | 56-58 px | 0 | White | bottom centre (y ~975-990), soft dark gradient under it if the shirt is light |

## Rules

- Sentence case for titles; UPPERCASE only for kickers and small stamps.
- Hierarchy reads kicker > title > one sub line > the visual.
- Text never overlaps shapes, lines, stamps, cards or the facecam. A label that would sit on a line goes beside or above it.
- No strokes, shadows or outlines on text; no per-letter effects.
- AE reads .jsx files without a BOM as Latin-1: write non-ASCII characters (check marks, arrows, dashes) as `\uXXXX` escapes, or draw them
  as shapes.
