# Richard: scene kit (Video 1)

All templates live in `tools/ae/richard_templates.jsx` (needs `richard_lib.jsx` + `smooth-lib.jsx`). Parameters are written in a cue
spec (`tools/ae/cues_spec.example.json`); any time written as `"@phrase"` or `"@phrase+0.3"` becomes seconds from comp start at that
word (resolved by the /new-edit script `aa_cues.py`). Frames: `../assets/reference-frames/`.

| Template (`tpl`) | Looks like | Use it when he says... | Video 1 examples |
|---|---|---|---|
| `opener` (T_opener) | Ink + grid, red "01", "/ 06 TALKING POINTS", Oswald 110 title + sub, 6 progress dashes | the start of each talking point | B01, B08, B12, B16, B20, B23 |
| `tiles` (T_tiles) | 2-4 navy cards with an icon + label (+ sub), the spoken one lights up, optional red-underlined foot line | a short list of who/what ("credit card company, landlord, bank") | H01, B02, B06, B21, B26 |
| `doc` (T_doc) | a Paper document card with a header and key/value rows; values can be a red pill or red text | a court order, account, title report, judgment roll, discharge | H02, B01b, B10, B14, B17 |
| `bars` (T_bars) | horizontal bars on a track, split parts in Navy / Amber / Red, optional reference line + foot line | money split or maths (paycheck taken, $800K vs $900K) | H03, B24, B25 |
| `timeline` (T_timeline) | a track with ticks and red fills, optional big red counter | durations and order of events (10 + 10 = 20 years, file before judgment) | H04, B07, B19 |
| `list` (T_list) | rows with icon or number, the active row lights up, optional red right-hand value | reasons, steps, elements ("what they prove", "the trigger") | H06, B04, B05, B09, B15, B18, B22, B27 |
| `vs` (T_vs) | two cards side by side, one "hot" | two options / scenarios | B03, B13 |
| `flow` (T_flow) | two cards -> dashed connectors with red runner dots -> merge node -> result card -> paper strip -> red bar | a cause -> result chain ("whether you show up or not ... a judgment ... lets the creditor collect") | B05b v3 (`tools/ae/build_b05b_v3.jsx`) |
| `chips` (T_chips) | 3-5 dark pills with a red icon circle, bottom centre, fast smooth pop-outs | the hook's list of consequences | H00 (V5) |
| `cred` (T_cred) | top-left dark card, red edge, "Bankruptcy attorney / 15 YEARS · NEW YORK" | his credential line | H05 (V5) |
| `lower` (T_lower) | bottom-left dark pill, red circle + down arrow, 2 lines | the lead-magnet and end CTA ("book a call ... first link in the description") | B11, B28 (V5) |
| `lowtitle` (T_lowtitle) | bottom-left pill title | superseded by `chips` on Video 1 (editor: "I just want some things pop out") | - |

## Video shape (Video 1, 9:03)

Hook chips 0:00 -> tiles / doc / bars / timeline bursts (0:03-0:20) -> credential card -> "6 things" list -> disclaimer (plain A-roll) ->
6 talking points, each **opener -> 2-5 practical scenes** -> lead-magnet CTA after talking point 2 -> recap list -> end CTA (to a related
video). Full-screen ~65 % of runtime; 18 scenes in the first 3 min.

## Copy rules

- Titles: Oswald, sentence case, short ("Who usually sues", "The math", "File before the judgment").
- Tags: the talking point in caps ("THE JUDGMENT", "HOW YOU FIND OUT", "NO HOME" / "SCENARIO 1 · NO HOME", "WHEN TO FILE",
  "YOU OWN A HOME", "LIEN STRIPPING").
- Money as he says it, short: `$800K`, `$700K`, `$200K`, `$900K`.
- One line per element; no sentence cards; don't repeat the overlay's words in the scene behind it.
