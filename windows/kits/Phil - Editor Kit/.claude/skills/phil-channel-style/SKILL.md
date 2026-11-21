---
name: phil-channel-style
description: Phil's channel look and the rules learned on his videos - Phil is a Seattle real-estate agent (Action Axis client) who makes neighborhood-guide / relocation YouTube videos ("8 Seattle neighborhoods I'd buy in"). Ink / Plat Paper / Survey Orange brand, Archivo Narrow Bold + IBM Plex Mono, 3840x2160 at 29.97 fps, maps, pins, price ranges, real photos, chapter Openers "01 of 8". Use for ANY task on a Phil video - cutting, hook, graphics plan, scene ideas, mockups, After Effects builds, B-roll, sound, music, review notes, QC, export - even if the user only says "Phil", "the Seattle video", "the neighborhoods video", "Queen Anne", "real-estate video", or pastes review notes for him. Also the pre-flight list before a draft goes out.
---

# Phil: house style and client rules

Learned on Phil Video 2 (October 2026, "8 Seattle neighborhoods I'd buy in", delivered as `Phil_Video2_v2_Under18`, 16:15.57) from the
delivered projects, the v1 build scripts and the v1 -> v2 rebuild. These rules beat skill defaults. Where a value is not in the sources
the text says "ask the senior editor". The house rules every client shares are in `references/house-rules.md`; this file wins over them.

## The look

- **Format:** 3840 x 2160, **29.97 fps** (`30000/1001`), square pixels, sequence and every comp. Motion blur on (180 deg shutter).
- **Colours (only these five):** Ink `#121416`, Plat Paper `#EEEAE0`, **Survey Orange `#E4572E`** (the one accent), Graphite `#55595D`,
  Puget Fog `#BFC4C6`. One orange thing per idea; never an orange full-screen fill. No other colours; photos and B-roll keep their own.
- **Stages** rotate Paper, Fog, Ink so neighbouring scenes differ. Ink stages carry a faint 80 px grid (Paper strokes, about 4 %). Maps and
  VS splits are usually Ink.
- **Fonts (only these two):** Archivo Narrow Bold (`ArchivoNarrow-Bold`, titles, numbers, tile labels, tracking -15, sentence case) and
  IBM Plex Mono Regular (`IBMPlexMono-Regular`, section tags in CAPS with tracking 150, pin and map labels, sub lines, CTA lines).
  Open question: the delivered v2 `.aep` uses **Menlo-Regular** for its mono text, not Plex Mono. Ask the senior editor which is approved;
  build in IBM Plex Mono until told. Details: `references/brand-and-type.md`.
- **Brand marks:** section tag (orange dot + mono caps, top-left), orange highlight bar under the lower half of a key word, orange pill
  behind a punchline word, chapter counter ("01" in an orange rounded square + "of 8" + eight dots), pins (orange ring + dot + mono label),
  dotted orange routes. Sizes and positions: `references/brand-and-type.md`. Board: `assets/brand-board.svg`.
- **Motion:** every entrance is the `pe()` rise: 40 px over 30 frames on `cubic-bezier(0.25, 0, 0.10, 1)`, with opacity and a Gaussian
  Blur that clears in the first half (blur-to-sharp), starting on the spoken word; siblings 3-6 frames apart. Counters 47 frames.
  Highlight bars and pills grow from the left in 6 frames. Something always drifts slowly (`drift` layer). Exits are hard cuts.
  Expressions and numbers: `references/animation-language.md`.
- **Never:** drop shadows, glows, vignettes, typewriters, letter-tracking or per-letter animation, bounce / overshoot, shake, whip-outs,
  zoom-throughs, brand wipes. (v1 had all of these; the client-approved v2 removed them.)

## Layouts that worked

- **Full-screen comps on V3**, starting on an A-roll cut, butted to each other or to B-roll; Phil comes back in between.
- **Chapter rhythm per neighborhood:** Opener (2-9 s, hit on the number) -> Map (5-20 s) -> 2-5 detail scenes (Tiles, Zones, Stats, Range,
  Tiers, Vs, Hill, Photo, Bignum, Cutaway) -> Checklist "the verdict" (5-15 s). B-roll fills the gaps.
- **Hook (first ~21 s):** PreviewGrid -> Phil -> AreaMap -> B-roll -> FitTiles -> Range -> Pick, the last three butted. Music only here.
- **CTA lower thirds on V4:** Ink bar, orange circle with a down arrow, two mono lines ("Weighing two neighborhoods?" /
  "Link in the description"), once mid-video (about 7:00) and once at the end.
- **Templates and when to use them:** `references/scene-patterns.md`.

## Content rules

- **Practical and literal:** a real map, a price range on a track, a real photo, a checklist verdict. Not a card that only prints a sentence
  (v2 replaced most of v1's Statement cards).
- **Real places, exactly as Phil says them** (Queen Anne, West Seattle, Magnolia, Lake Forest Park, Bothell, Issaquah, Madison Park,
  Blue Ridge ...). Prices as `$600-700K`, `$1.5M`, `$2M-$4M`, `~$900K`.
- **Never invent** prices, schools, distances or facts Phil does not say. Leave a placeholder and ask.
- Titles short, sentence case, at most about 5 words. Tags in caps with the place (`SOUTH SLOPE - QUEEN ANNE`).
- **Licences:** the Video 2 B-roll came from client footage, CC-licensed clips and free-licensed web photos; some comps used whole YouTube
  videos from a `Real example` folder whose licence is not recorded. Ask before reusing anything you did not get from the client.

## Captions, sound, music, export

- **Captions:** none. On-screen words come only from the graphics.
- **Voice:** the A-roll's own sound, no processing found in the project. 2-frame centred crossfades on the dialogue joins.
- **Sound effects (sparse, about 2.4 a minute), on A2, one clip per cue:** whoosh (0.43 s) about 0.17 s before most full-screen entrances;
  hit (0.57 s) on each Opener number; slide (0.40 s) on photo-strip moves. No pops on every element, no risers. Method: `sound-design`.
- **Music:** one Epidemic Sound track under the hook only (0:00-0:21), on A4. Nothing under the body.
- **Length:** the client sets it (Video 2: under 18 minutes). Ask at kickoff.
- **Export:** not recorded. Match the sequence (4K 29.97), H.264 for YouTube 4K, AAC 48 kHz; ask the senior editor for bitrate and naming.
  Details: `references/timeline-sound-export.md`.

## Build hygiene

- One comp per scene, named `NNN_Chapter_Template_Short_text` (`061_LakeForestPark_Map_Just_past_the_city_line`). Hook `H0n_Hook_...`
  (the first hook comp was `001_Hook_PreviewGrid_...`), B-roll cards `BRnn_Cutaway_<source>_<second>`, CTAs `90n_..._LowerThird_CTA_A`.
- **New suffix whenever a comp's length changes** (`_u18f`, `_u18g` ...): Dynamic Link keeps the old length of a same-named comp.
- Project folders `_assets`, `_precomps`; helper precomps end in `_strip`.
- A layer marker `VO: <spoken line>` on every comp. Layer names say what they are (`section tag`, `pin ring`, `map roads`, `drift` ...).

## Review notes that became rules (v1 -> v2)

Shadows, typewriters, vignettes, whip-outs, wipes and fast pops all went; text cards became literal scenes; the pre-mixed SFX beds became one
clip per cue; the cut went from about 30 minutes to under 18. The written client notes are not in the archive.
Full comparison: `references/v1-to-v2-history.md`.

## Reviewer pre-flight (run on Premiere timeline frames before the first export)

1. Only the five brand colours; one orange accent per idea; no orange full-screen fill.
2. Only Archivo Narrow Bold + the approved mono font; `fontCheck()` / `tools\inspect\aep_scan.py` shows no other font.
3. Sequence and every comp 3840 x 2160, 29.97 fps.
4. Every comp starts on an A-roll cut; comps and B-roll butt; no 1-9 frame flashes of Phil between scenes.
5. Every entrance is the `pe()` rise keyed to its word; nothing pops, types or bounces; no shadows, glows, vignettes, wipes.
6. Something moves in every full-screen scene (drift, counter, route); no dead frames.
7. Section tag on chapter scenes; an Opener with "of 8" for every neighborhood (or the senior editor said otherwise).
8. Every place name, price and fact matches what Phil says; no invented numbers; spelling checked.
9. Sound: whoosh / hit / slide only, well under the voice; music only under the hook; no captions.
10. No Dynamic Link clip runs past its comp's end (blank tail); no "Media offline"; comp renamed when its length changed.
11. Runtime within the client's target.

## References

| File | Read when |
|---|---|
| `references/brand-and-type.md` | colours, fonts, sizes, brand marks |
| `references/animation-language.md` | building or checking motion; the `pe()` and counter expressions |
| `references/scene-patterns.md` | choosing a template for a line; chapter and hook rhythm; copy rules |
| `references/timeline-sound-export.md` | tracks, footage, B-roll, sound, music, captions, export |
| `references/mockup-format.md` | scene ideas or storyboards as static frames + AE notes |
| `references/v1-to-v2-history.md` | why the rules are what they are |
| `references/house-rules.md` | the rules every client shares, with Phil's overrides marked |
| `assets/mockup-template.svg`, `assets/brand-board.svg` | starting frame for mockups (1920 x 1080 = half of 4K), the brand board |
