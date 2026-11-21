# Scene kit - Joanna

All scenes are data: a Python spec (`tools/offer/gfx/gen_spec3.py` + `body.py`, `illus_scenes.py`, `ui_scenes.py`, `redesign.py`,
`captions.py`, `post3.py`) produces `spec3.json` + `cues3.json`; `ae/build_spec.jsx` turns each scene into an AE comp using the element
types below (`ae/lib_j.jsx` primitives + `ae/kit2.jsx` composite elements). Coordinates are 4K (3840 x 2160) comps; times are seconds from
the comp start and should come from forced-aligned word times (`seqw([...], after)` / `at("phrase")`).

## Element types

| type | What | Typical use |
|---|---|---|
| `line` | words cut on at their times, line centred | titles, captions, labels in her words |
| `text` | one text layer (Montserrat or `serifIt` Kazimir) | asides in blue serif italic ("the math is just good") |
| `pill` | dark/blue rounded label | "TURBO MODE", "LINK IN THE DESCRIPTION", map nodes |
| `rect` / `ellipse` | cards, rules, discs (`fade`, `slide`) | card backgrounds (`fill: card`, r 40) |
| `count` | number counting up (S-curve) | 70,000, prices |
| `image` | PNG (illustration, logo) with `slide` / `dim` / `move` | charcoal figures, blue objects |
| `card` | real UI screenshot in a rounded card, rises in | YouTube, Slack, Zoom, Drive, Calendly |
| `browser` | browser window with URL bar | websites she names |
| `string` / `strike` | blue line drawn on / red strike | connections, crossing out |
| `roadmap2` | 15 torn-blue badges + looping string; step badge grows out with her words inside | every step opener (RM_01..RM_15), intro |
| `dots` / `people` | dot matrix / person-icon grid, wave reveal, one highlighted | "top 1 %", "70,000 people" |
| `gauge` | speed dial: track + blue fill bound to the needle, GO/TURBO labels, idle tremble | "dialed-up version", levels, intensity |
| `bar` | bar growing from a base on her word, value riding the top (1x -> 2x) | comparisons ("2x the results for 1.5x the price") |
| `group` | null: `dx/dy` drive-in, or `keys [[t,x,y,scale]]` camera over a wide canvas | multi-card scenes where text follows its card |
| `shade` | soft bottom darkening | only when the global gradient is missing |

## Scene patterns used on this video

- **Hook** (0:00-0:51): A-roll + caption first (H00), title caption, then bursts: same-offer graphic (H02), dot matrix "top 1 %" (H03),
  logos of names she says (H04), "70,000" count + clean person grid (H05), roadmap intro (H06: badges fly in, string draws), three offer
  cards on one wide canvas with a camera group (H07). Captions between bursts. Music under the hook only.
- **Roadmap step** (RM_xx): `roadmap2` with `active: n`, `words` = her step name (typed inside the badge), `prevWords` = previous step's
  label (shrinks home). The step scene is the chapter marker - it gets the step riser SFX.
- **Literal metaphors on her word:** truck with a billboard driving in (B01), browser window (B05), chain of pills (B08), niche row (I04),
  money map from her board (M01/M02), sheet of paper rising on "sheet" (I08c), speed dial for "turbo mode" (T01), growing bars for
  "2x the results for 1.5x the price" (B13), price comparison GO vs TURBO (B12).
- **Illustrations** (I01-I13): charcoal figure + one blue object, from a real Pexels photo: `illus/charcoal.py` (figure),
  `illus/blue3d.py` (constructed blue objects), `illus/illus2.py` (blue-ify a photo object), `illus/blue_parts.py`. Credits go in
  `assets/illus/src/credits.txt` of the project.
- **Real UI** (U01-U08): headless browser captures in rounded cards; ~2.6 s; UI click SFX when the card lands.
- **Captions** (C01-C17): A-roll captions for key lines (text-only statements were converted to captions - never a full-screen text card).
- **CTA** (overlay on A-roll, V6): card rises from below, "THE 8 BACK-END OFFERS WORKSHEET", blue pill "LINK IN THE DESCRIPTION" on
  "description".

## Tracks in `Main`

V1 A cam, V2 B cam, V3 B backup (disabled), V4 bottom gradient PNG (whole sequence), V5 full scenes, V6 captions / overlays, V7 scenes pushed
in over V5. A1 dialogue, A2 hook music, A3 swooshes, A4 step risers, A5 UI clicks.
