---
id: map-route-region
name: Map with route or highlighted region
category: data
kind: full
use_when: the host names a place, a move, a trade route or a market. "I moved from London to Dubai", "we ship from Shenzhen to Rotterdam", "this works in Texas, Florida and Arizona", "Panama is right between the two oceans", "our customers are mostly in the EU"
avoid_when: the place is only a passing mention with no spatial point; the host is talking about the city's vibe (use real footage or photos of the place instead); more than about 5 locations in one beat
assets: a REAL map base (Mapbox/GEOlayers style or Natural Earth vector outlines; never a hand-drawn blob or an AI-generated map); exact place names and coordinates; real photos of the places for optional photo pins; country/state boundary data for highlights
real_media: required
---

## References (2-4, REAL and VERIFIED - open each link)
- Johnny Harris - "How I Make My Maps" (Dec 2020, 29:29) - https://www.youtube.com/watch?v=GsojLuJpe_0 (title verified), craft summary at https://rosetta.to/u/johnnyharris/how-i-make-my-maps - chapter timestamps not verified - After Effects + GEOlayers on a Mapbox base with the clutter stripped out (place labels, admin and disputed boundaries removed). A master null/anchor carries everything placed on the map. Country highlights are the real outline shape scaled 0 -> 100 %, fading out during camera moves. Labels are anchored to the map so they scale with it. The bearing key is delayed so the camera seems to orbit. The camera holds on a location for about 4 s between moves.
- No Film School - "How to create Vox-style map animations in After Effects" - https://nofilmschool.com/how-create-vox-style-map-animations-after-effects - no timestamp - references the Vox Atlas playlist. Start close on the target and slowly pull out. One null + text layer per tracked point, so labels ride the map. Reveal with animated masks. Grade: desaturate, add a Lumetri vignette and contrast, and a 16 mm grain overlay at 35 % Overlay.
- Storybench - interview with Sam Ellis (Vox Borders) - https://www.storybench.org/?p=14818 - no video - open with the bird's-eye view to set up the concept. Alternate map and ground-level footage. Place names sit on solid label backgrounds, and the area of interest is filled solid (Greater Cairo in red).
- Datawrapper - "Callout lines" and "Vignettes, buffers and water lines" for locator maps - https://www.datawrapper.de/blog/locatormap-calloutlines/ and https://www.datawrapper.de/blog/locator-map-vignettes-buffer-water-lines - no video - put the key label outside the clutter (bigger font, highlight colour, whitespace) with a callout line at 45 or 90 degrees. An inside vignette (buffer fill along the border) highlights a region while keeping the features inside readable. Once water is not blue, blue is freed up as a highlight colour.

## Look (1920x1080, 25 fps)
- Layout: the map fills the frame (full bleed). The active location or route sits inside the central 1440 x 760 box (x 240-1680, y 160-920). Labels go into open water or empty land, never over the route. Keep the bottom 140 px free of labels (caption-safe), and the 120 px outer margin free of text.
- Elements (bottom to top):
  - Map base: GEOlayers/Mapbox tiles in a muted custom style with labels OFF. Land = surface role, water = background role, borders 1 px at 25 %.
  - Optional paper texture: a real scanned paper, Multiply at 15-25 %.
  - Region highlight: the real boundary shape from Natural Earth via GEOlayers "draw feature", in accent at 70 % fill, plus a 2 px stroke at 100 %. Or an inside vignette: an inner stroke 24 px wide at 40 %, feathered 12 px.
  - Route line: a shape path with 5 px stroke, round caps, solid, accent. For flights, use a great-circle arc. For sea and road, use a path snapped to the real route.
  - Origin and destination markers: 16 px solid dot + 36 px ring at 30 %.
  - Moving marker: an optional real plane or ship top-down PNG at 48 px, oriented along the path.
  - Labels: place name 36 px semibold, sitting on a solid surface-colour rectangle with 10 px / 16 px padding and a 0-4 px radius (Vox-banner style, not a pill). An optional distance or time readout is 28 px regular.
  - Optional photo pin: a real photo of the place, 360 x 240 px, with a 1 px border and soft shadow, joined by a callout line.
- Type: place names 36 px semibold, sentence case or proper-noun case, never tracked caps. Readouts are 28 px with tabular figures. Maximum 3 words per label.
- Colour roles: land = surface; water = background (or the same as land, with water lines); borders = text-secondary at 25 %; route, origin dot and highlighted region = accent; a second compared region = text-primary at 40 %; a danger zone = alert.
- Depth: 2.5D. The map is a GEOlayers 3D camera (pitch 0-35 degrees, bearing changes of at most 20 degrees per move), or a flat comp with a 2D CAM null for simple shots. Labels face the camera. Shadows only on photo pins.

## Motion (beat by beat, frames at 25 fps)
P1 = the onset of the origin place name, P2 = the destination, H = the onset of the highlighted region's name.

| Frame | What happens |
|---|---|
| 0 | The map is on screen already framed on P1 (a close regional view), with the camera mid-move (a slow push or pull, never static on frame 0). |
| P1 | Origin dot: Scale 0 -> 100 % over 8 frames, 12/88, with the ring expanding 0 -> 100 % and fading to 30 % over 15 frames (one time, no repeating radar pings). Label 1: Opacity 0 -> 100 over 6 frames and y +12 -> 0, 4 frames after the dot. |
| P1 -> P2 | Camera: pull out and reframe so both P1 and P2 sit inside the central box. Zoom + lat/long keys over 30-50 frames, 70/70. Delay the bearing key by 6 frames for a subtle orbit (Harris). The route draws during the second half of the camera move. |
| route | Trim Paths End 0 -> 100 % over 25-40 frames, **linear in the middle with a 10-frame ease at each end** (influence 33/33), so the line keeps a constant pace. The plane or ship rides the path end with an Auto-Orient Along Path. An optional dashed "remaining" path (8 px dash / 10 px gap at 40 %) is shown ahead of the solid line. |
| P2 | The destination dot and label appear as P1's did, when the line arrives and the host says it (if the host says it earlier, the line must already be arriving). |
| H | Region highlight: the fill fades 0 -> 70 % over 10 frames while the boundary stroke draws (Trim End 0 -> 100 % over 15 frames, linear). Or Harris-style: the shape scales 0 -> 100 % from its centroid over 12 frames, 12/88. Non-highlighted neighbours may dim (an adjustment layer with a mask, -20 % exposure) over 10 frames. |
| hold | Hold about 100 frames (Harris holds about 4 s) on the final framing, with the camera still drifting (zoom +3 % over the hold). |
| exit | Match-cut to ground footage of the destination (Sam Ellis alternates map and ground), or push the camera into P2 (zoom +2 levels over 20 frames, 70/70) and cut on the peak speed. |

- Easing: camera moves use 70/70 (slow from rest, slow into rest); route draws are near-linear (33/33); dots and labels use 12/88. Highlights fade linear.
- Stagger: dot -> label +4 frames; route starts in the second half of the camera move; each place appears only on its spoken name.
- Camera: always moving. Minimum drift: zoom 3 % over any hold. Never whip-pan across the globe. For long distances, pull out to a view that holds both ends, then draw.
- No motion blur (GEOlayers tiles plus motion blur are also very heavy).
- Grade on an adjustment layer: Lumetri saturation 70-80, vignette -0.6, and 16 mm grain at 20-35 % Overlay (No Film School recipe, lighter for business content). Do not use Posterize Time on business content.

## Why it looks premium (and the AI-slop version to avoid)
- DO: use a real, cleaned-up base map with clutter labels removed, and your own few labels on top (Harris).
- DO: keep the camera moving with long 70/70 moves, a delayed bearing for orbit, and a hold of about 4 s on the destination.
- DO: use real boundary shapes from Natural Earth or GEOlayers. A highlighted region must be the true outline.
- DO: draw the route at a constant pace, along the real path (a great circle for flights).
- DO: put labels in open space with a solid backing or a callout line, so they never sit on top of the route (Datawrapper).
- DON'T: use a stock "glowing world map of dots" with neon arcs flying between random cities.
- DON'T: use a flat clip-art map with a giant red map-pin emoji bouncing in.
- DON'T: add repeating pulsing radar rings on every dot.
- DON'T: use tracked uppercase labels in pill shapes, or glowing country borders.
- DON'T: use a highlight shape that is a rough blob, or the wrong outline.

## 3 variants (so two uses in one video never look the same)
- Variant A, "Route": the origin -> pull-out -> route draw -> destination sequence, as above.
- Variant B, "Region highlight": one or more regions (states, countries). Start wide, highlight each on its name (accent fill + boundary draw). The camera pushes toward the last named region. If there are several regions, the earlier ones drop to 40 % when the next one lights up.
- Variant C, "Satellite to street": a real Google Earth Studio or GEOlayers satellite flight from orbit down to the real building or street (60-90 frames, 70/70), with a single location label and a photo pin of the real place at the end. Use it for "this is where it happened".

## SFX
- Camera pull-out: a soft, long air whoosh (20-30 frames), at least 18 dB under the voice.
- Route draw: an optional distant plane pass or a soft sweep across the draw, at least 20 dB under the voice. Never cartoon plane noises.
- Destination or highlight landing: a soft low hit or a clean metallic click. No pops on pins.
