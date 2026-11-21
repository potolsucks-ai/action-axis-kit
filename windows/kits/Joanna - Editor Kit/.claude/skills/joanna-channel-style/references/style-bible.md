> Study notes made before the first edit (Oct 28, 2026). Where they disagree with `../SKILL.md` or `review-notes-log.md`, those win - they hold the review notes that came after.

# Joanna Wiebe: Style Bible
Source: ref "25 Years of Copywriting Advice in 25 Minutes" (26:25, 1920x1080, 23.976 fps, ~541 cuts), studied at 1 fps for the whole video plus 12 fps passes on the key animations.
Cross-checked against the brand book PDF and 3 channel videos in /Guideline (7 Tiny Habits, #1 Problem With AI Creative, Science of Teams).
Raw shot-by-shot log: `ref/notes_raw.md`. Contact sheets: `ref/sheets`, `ref/dense`, `guide/`.
Transcripts (GPU large-v3, word timings): `ref/tx_large.*`, `guide/tx/{habits,aicreative,teams}.*`. Per-frame motion data: `ref/motion.json`; title-ink data: `ref/textband.json`; SFX onsets: `audio/sfx_class.json`.

> She hates AI slop. Every graphic is **a specific, literal picture of the sentence being said**, built from a small, strict kit. Don't use generic stock motion, glows, gradients, 3D text, bouncy pops, emoji or random icons.

---

## 1. Project / sequence
- 1920x1080, **23.976 fps** (ref and all guideline videos). New footage: check before building the sequence.
- 2 cams: **A-cam** (wide, frontal, centred-left, tree + wood slats + warm backlight on right) and **B-cam** (side angle from her left, tighter, diamond 3D wall). Cut between A and B **every 1–3 sentences**. There are also **punch-in crops** of A (about 110–120 %) for emphasis. Each A-roll shot holds 3–15 s.
- Grade: warm and soft. Subtle dark **vignette / bottom darkening** on both cams. Look stays natural.
- Long A-roll stretches with **no graphics at all** are fine (up to ~20 s, e.g. 3:03–3:23). Graphics come when the line *says something visual*, never on a timer.

## 2. Palette (sampled from frames, matches brand book)
| Use | Hex |
|---|---|
| Background "tan" (≈95 % of graphic frames) | **#F6EFEA** (brand Light Tan #F7F0EA) |
| Primary accent: highlight words, strings, fills | **#2896FE** Vivid Azure (sampled #2594FD–#2796FF) |
| Negative / contrast words, "wrong" states | **#F0023E** Gumdrop Red (Crimson #A60831 rarely) |
| Text and dark pills/circles | **#2E2C2A** to #1D1C1F (warm near-black, never pure black) |
| UI cards | #FDF8F3 / white, very soft shadow |
| Light-blue secondary in charts | #A8CFDC-ish light azure |
| Muted gold #E4AE5A | only as a thin rule colour (Stages of Awareness timeline); almost never used |

Rule: **one accent per phrase.** Blue = the point / positive / the answer. Red = the problem / the enemy / "not". Everything else is dark grey on tan.

## 3. Typography
- **Montserrat ExtraBold, ALL CAPS**: every title, caption and label. Tracking 0, line spacing ≈1.0.
- **Serif accent** (Kazimir / Cormorant-like, *lowercase, sometimes italic*): small "aside" lines only, e.g. "then comes the offer", "Problem, Agitation, Solution", "it does not happen before", "The machine defaults". Used in blue, dark or red.
- Condensed bold (Proxima Nova Condensed) only inside UI cards/labels (e.g. "PROBLEM AWARE").
- Sizes at 1080p:
  - **A-roll caption**: cap height ≈ 80 px (font ≈ 110 px), off-white #F6EFEA, **no shadow / stroke / box**, centred, baseline ≈ y 970. Two-line version: line 1 smaller white, line 2 bigger in blue.
  - **Graphic title on tan**: small, cap height ≈ 18–22 px (font ≈ 26–30 px), centred at top (y ≈ 40–110). Line 2 often the accent colour. Sometimes placed top-left or beside the element instead.
  - **Big statement** (text-only frames, "AIDA", "NAME EVERYTHING", "HOOK"): font ≈ 60–110 px.
  - Tiny labels in pills/circles: font ≈ 12–16 px white caps.

## 4. How text animates (this is the signature)
- **Word by word, synced exactly to her speech.** Each word **cuts on** (or does a 2-frame fade) the moment she says it. There is no slide, scale bounce or per-letter animation.
- Ghost-to-solid variant: a word first shows at about 25 % opacity (light blue/grey) and turns solid when spoken (e.g. "ATTENTION, INTEREST, DESIRE, ACTION", "Desire, Obstacle," and the "1926" digits).
- Titles keep building across lines (up to 3 lines) and **stay** until the scene leaves.
- Inline colour switches inside a line: "THE **RIDICULOUS** BUT VERY **REAL LIVED EXPERIENCE**".
- Quotes keep the curly quote marks: “IT DOESN'T EVEN HAVE TO BE HOT OUT.

## 5. Scene types (the full kit; reuse these, don't invent new ones)
1. **Roadmap (the spine of a list video)**: 25 small shield badges (paper texture, grey/silver rim, "01–25" in Montserrat ExtraBold) in a 5x5 grid. A **blue string draws as a serpentine** looping through each row. Title at top ("25 SECRETS PRINCIPLES TO BECOME / A MASTER COPYWRITER").
   - Intro: badges **fly up from the bottom, staggered**, while the string writes on and the title builds word by word (about 2 s).
   - Each new point: the previous big badge **shrinks back into its grid slot** and the next one **flies out large to the left** (about 0.5 s). The badge has a blue torn-paper edge and dark grunge corners. The point's name **types word by word** inside the badge as she says it (with an accent colour). The slot it left stays empty in the grid.
   - Outro: zooms out to the full grid.
   - Guideline videos use the same idea as a **blue string path with numbered collage objects** (1-6). For any list video, build the roadmap first and reuse it at every point.
2. **Illustrated metaphor on tan** (the most common scene): one centred illustration plus a 1–2 line title above it. Style: **textured black silhouettes / linocut-engraving cut-outs with ONE flat blue element** (blue chair, blue sofa, blue mirror frame, blue brain, blue piano, blue ballot box). Paper/halftone grain, rough white cut-out edge, sometimes a grey stone plinth or a blue ellipse floor shadow. Every illustration is a **literal picture of the line** (trapdoor = "the trap", hook pulling a runner = "for the hook to pull them", mirror = "hold up a mirror").
   - Motion: slow push-in / drift (about 3–5 % over the shot), small secondary motion (string swings, objects float in, steam puffs). Scenes are often a **wide canvas the camera pans across** (buckets A/B, desk to head).
3. **Real proof in rounded cards**: real ads, commercials, websites and her B-roll as **rounded-corner cards (radius ≈ 20 px) on tan with a ≈ 20–30 px margin**, slow push. For montages: 1 s per clip, hard cuts or horizontal push. Vertical B-roll goes in **3 side-by-side vertical cards** sliding left.
4. **Device mockups**: dark MacBook, silver iMac, iPhones (dark or white frames) on tan showing real pages. Slow push until the page fills the frame. Phones slide up from the bottom, staggered.
5. **Highlighting the real artifact**: blue (or red) **outline rectangle** around the key copy, or a **blue highlighter box that wipes left to right word by word** across a headline. Archival ads get a **blue offset edge** (stripe on the right/bottom side).
6. **Person reference**: B&W photo cut-out, big **blue paint brush stroke** behind, name tag bottom-left in a white rectangle: "JOHN CAPLES" (ExtraBold) / "AMERICAN COPYWRITER" (tiny). A year or number types digit by digit, ghost to solid, top-right.
7. **Logo badge**: brand logo inside a **dark #2E2C2A circle**, pops on centre, then slides left so the text can appear to its right. Over A-roll: a row of logo circles bottom-left with no background.
8. **Dark pills / tiles / circles**: concepts as dark rounded pills ("LIST" "OFFER" "COPY"), squares ("GUILT" "SHAME") or circles ("SPECIFIC NUMBERS"), with tiny white caps. They appear one by one on each word, then change state (dark to **blue** = chosen, **red** = problem) and rearrange. Blue strings connect them.
9. **Flat UI recreations** (clean, Figma-like): ad cards, landing page "YOURBRAND", YouTube page, A/B test cards, search bar with chips, doc cards. Real **macOS cursor** moves and clicks. Dashed connector lines, "✓ WINNER" tags, numbers count up, wrong opinions get red strikethroughs, fill-in-the-blank inputs fill with blue/red pills.
10. **Data**: dot matrices (blue/black/red dots, "40% MONEY"), half-donut with leader-line labels, simple line graph drawing on, text bars as black redaction bars that rearrange inside an outlined box.
11. **Brand backgrounds with text** (sparingly): blue **wavy multi-line ribbon** on one side, blue **checker "stair-stepper" blocks** bottom-left, or text only on tan. Used for pull-statements.
12. **A-roll captions**: only on key lines (hook, "LINK IN THE DESCRIPTION", thesis lines). Bottom-centre, word by word, 1–2 lines with line 2 in blue. Occasionally top-left with a serif accent line. Guideline videos also put small serif + caps text beside her on the empty wall side.

## 5b. Extra kit seen in the 3 guideline videos (all sheets reviewed, every 4 s)
- **The list device changes per video, but it is always a blue string joining numbered objects**: 7 Tiny Habits = black open book with a B&W portrait page, blue torn strip, "#3" plus the habit name; AI Creative = B&W cut-out hands holding blue numbered circles 1–5 on a looping blue string; Science of Teams = collage objects (crumpled note, light bulb, chess knight, glass dome clock, calendar) above big blue numerals with a blue label box ("LOOKS UNPRODUCTIVE"). → Design the list device to fit the new video's topic; keep the string + numbers + blue label.
- **Red can be the single accent too** (red table, red floor ellipse, red brush speech bubble, red path vs blue path = wrong vs right direction).
- Blue/red **floor ellipse** under silhouettes is the most common way to ground a figure.
- **Serif italic asides over A-roll** sit on the empty wall beside her (top-left/left, small, white or blue), sometimes with no caps line at all. Bottom captions often = serif italic line 1 (blue or white) + caps line 2 (white with one blue word). "LINKS IN THE DESCRIPTION" in plain caps.
- **Source credits**: real screenshots/clips carry a tiny serif credit under or inside the card ("Source: EL PAÍS, July 27, 2025", "Netflix – Tidying Up…").
- **Research papers** on a silver laptop with the key sentence highlighted blue, then a big number ("25%", "58%") on a half-donut.
- Two-panel comic sequence in thin black frames (before → after). Dark speech bubbles with small white text over silhouettes.
- Big serif numerals ("01", "58%") in blue, sometimes inside a blue circle.
- Dot/square grids: dark squares, one turns blue/red, or a blue label box sits on the grid ("474 Broadway musicals").
- Logos in dark circles (IDEO, Post-it). Map in a rounded card.
- Checker stair-step blocks also carry numbered serif lists ("01 Don't limit yourself… 02 Take a field trip").
- One exception seen: a red→blue gradient bar (Strangers ↔ Friends scale). Use gradients only as a data scale, never decoration.
- **Density drops in the second half**: after ~10 min the guideline videos are mostly A-roll with a graphic every 30–60 s.
- Brand book p11/12/14 = wardrobe, B-roll shot list, channel banner. Nothing new for the edit, but the B-roll page shows the kinds of lifestyle shots she has (whiteboard, notebook, driving, kitchen).

## 6. Transitions and motion (MEASURED frame by frame, all 38,008 frames, phase-correlation + diff)
- **Hard cuts dominate.** Nearly every change (A-roll↔graphic, graphic↔graphic, A↔B cam) is a straight cut on a word.
- **Pushes are rare**: only ~20 in 26 min. Horizontal push = the whole canvas (title included) slides left and the next scene follows from the right, **≈ 13–16 frames, expo ease-out**: ~30 % of the distance in frame 1, then a long settle (per-frame px at 1080p ≈ 450, 210, 150, 120, 100, 80, 70, 60, 50, 40, 40, 30, 30). It is NOT a symmetric 4–6 frame whip, and there is no motion blur. Vertical push (card slides up, next element rises from the bottom) has the same curve, ≈ 10 frames.
- **Cut-in settle**: about 40 % of hard cuts into a tan scene have the new scene **rise ≈ 60–100 px into place over 3–5 frames** (ease-out). It's subtle and reads as a "landing".
- Element entrances (a person, object or card slides in from the side): the same expo-out curve, ≈ 14–20 frames.
- Line graphs and strings draw on at a near-constant speed while the title builds word by word.
- Website/page scrolls: constant-speed vertical scroll (≈ 60 px/frame at 1080p), not eased.
- Inside scenes: slow constant push-in. **No overshoot/bounce, no spin, no blur-whoosh, no glow.**
- Everything always drifts slightly. No dead-static graphic frames.
- **Text timing (measured on 164 title words vs the transcript):** words land on the spoken word's onset, median offset 0 frames (IQR ±2.5 frames, within transcript accuracy). 74 % of words **cut on in a single frame**; the rest fade or ghost over 2–3 frames. Captions over A-roll: same, median +0.6 frames.

## 7. Pacing (measured)
- About 50 % of runtime is graphics/B-roll and 50 % A-roll. The first 60 s is **≈ 80 % graphics** (hook montage: roadmap, metaphors, her real B-roll, logos, stage photo).
- A graphic scene usually lasts **2–6 s** (one sentence), and a single idea can chain 2–4 scenes.
- For each list point the pattern is: roadmap badge, then A-roll intro, a metaphor illustration, a real example (ad / site / mockup), a highlight, then back to A-roll.

## 8. Sound (brand book p13 + MEASURED on a demucs voice/music split of the ref)
- Music: cinematic, uplifting, piano / strings / acoustic guitar / acoustic drums, hopeful but serious, **no lyrics**.
- **Music bed is very low and almost continuous**: median ≈ -46 dBFS against voice ≈ -20.5 dBFS RMS, i.e. **~25 dB under the voice**. Only ~3 min of the 26 min has no music. It rises to ≈ -41 dBFS in a few spots (≈ 8:00, 12:00, 18:00, 23:00, during voice pauses).
- **Roadmap stinger**: exactly **25 loud hits, one on every roadmap badge fly-out** (0:33, 1:13, 2:21, 3:24 … 25:24). Low and punchy (centroid ≈ 500 Hz, peak ≈ -12 dBFS, the loudest SFX in the video), followed by two echo repeats ≈ 0.5 s apart (-19, -21 dBFS). This is the chapter marker sound. Reuse one consistent stinger for every list point.
  - **Our version (rev 9, approved direction):** impact stingers are not on the brand-book list and the senior editor disliked ours ("odd sound when step comes"). Use a soft swoosh-riser instead (Pixabay 390309), its peak on the badge growth. See `sound-and-music.md`.
- **Standard soft whoosh** on graphic cuts/pushes: ≈ 100 of them, 0.4 s long, peak 0.15 s after onset, mid-range (≈ 1.5 kHz centroid), peak ≈ -26 dBFS (well under the voice). ~60 % sit within 0.3 s of a cut.
- Faint bright ticks and clicks (≈ -42 dBFS) on UI/cursor and typing moments.
- In total ≈ 16 SFX events a minute, but all subtle except the stinger. **One SFX per visual change, never stacked.**
- **SFX (brand book p13, the client's rule): TO USE risers, typing sounds, swooshes, ambience, user-interface sounds, censor bleep. DO NOT USE beeps, clangs, cash register.** (An earlier version of this file listed the banned ones as allowed - wrong.)
- Stems for A/B listening: `_study/audio/sep/htdemucs/ref/no_vocals.wav` (music + SFX only).

## 9. Anti-slop checklist (run on every scene before showing her)
- [ ] Does the visual literally show *this* sentence? If it could illustrate any sentence, kill it.
- [ ] Only tan + dark + ONE accent (blue or red). No gradients, glows, drop shadows on text, 3D text or neon.
- [ ] Montserrat ExtraBold caps; serif only for small asides.
- [ ] Text appears word by word **on the spoken word** (frame-accurate to the transcript).
- [ ] Illustrations share one look: textured silhouettes plus a single flat-blue object. No glossy AI renders, no AI hands/faces, no mixed styles. Real proof (ads/sites) is always the real thing, not a recreation.
- [ ] No bounce, no overshoot, no random particles or emoji.
- [ ] Rounded cards ~20 px radius with an even tan margin.
- [ ] Every frame is moving slightly; nothing frozen.

## 10. What it takes to "make exactly like that"
- **Illustration library** is the hardest part: ~60 bespoke textured silhouette + blue scenes. Options: (a) source a consistent library (e.g. a matching silhouette/linocut pack) and recolour one element blue; (b) generate with one locked style prompt and hand-clean edges + texture so every piece matches. Never ship anything with obvious AI artifacts.
- **Roadmap badge system**: build once in AE (badge comp + string path + text), then drive it per point.
- **UI kit**: build one AE precomp library (cards, pills, cursor, dashed connectors, counters).
- Need from client/user: fonts (Montserrat, Kazimir or the serif in use, Proxima Nova Condensed), her B-roll library, logos, any real ads/sites referenced in the new script.
