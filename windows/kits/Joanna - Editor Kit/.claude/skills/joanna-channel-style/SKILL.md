---
name: joanna-channel-style
description: The look and the review rules for client Joanna Wiebe - the original conversion copywriter (Copyhackers) - YouTube long-form videos on writing, selling, thinking, communicating and personal branding ("How to Make an Offer So Good Clients Feel Stupid Saying No", 47 min, 15 steps). Use it for ANY task on a Joanna / Joanna Wiebe / copywriting / offer video - A-roll cut, camera choice, hook, scene ideas, illustrations, After Effects builds, Premiere placement, captions, SFX, music, review notes, QC, export - and as the pre-flight list before anything goes to the senior editor or the client. Brand words that also trigger it - light tan, vivid azure, gumdrop red, Montserrat ExtraBold, Kazimir, roadmap badges, charcoal illustrations, "hates AI slop".
---

# Joanna Wiebe: house style and review rules

Learned on one video (October 28-30, 2026): **How to Make an Offer So Good Clients Feel Stupid Saying No** (47 min, two cameras,
a whiteboard, 15 numbered steps; Premiere `Joanna_V2.prproj`, sequence `Main`, graphics revisions rev 2-9). The look comes from her brand
book (`assets/brand-book/`, 15 pages) and her own reference video ("25 Years of Copywriting Advice in 25 Minutes", measured frame by frame in
`references/style-bible.md`). Most rules below came from the senior editor's review notes; the dated history is in
`references/review-notes-log.md`. **The most recent note wins. These rules beat every generic skill in this kit.**

**The one thing to remember: she hates AI slop.** Every graphic is a specific, literal picture of the sentence being said, built from a small
strict kit. If a visual could illustrate any sentence, it is wrong.

## The look

- **Stage:** light tan `#F6EFEA` (brand book Light Tan `#F7F0EA`), cards `#FDF8F3` with radius 40 at 4K (~20 px at 1080). Never pure white.
- **Ink** dark grey `#2E2C2A`. **One accent per scene:** Vivid Azure `#2896FE` (default) or Gumdrop Red `#F0023E` (negatives, warnings).
  Secondary only when paired with a primary: Muted Gold `#E4AE5A`, Pastel Blue `#A8CFDC`, Crimson `#A60831`. Gradients only as a data scale.
- **Type** (brand book p5): headings **Montserrat ExtraBold** caps (line spacing 1, tracking 0); small asides **Kazimir** serif / italic
  (blue). The brand book also names Proxima Nova Condensed Bold (sub-headings) and Avenir Medium (body); this video used only Montserrat
  ExtraBold + Kazimir. Text is plain: **no shadows, glows, strokes, 3D or neon.** (One exception: a soft dark halo on A-roll captions.)
- **Illustrations** (her signature): black-and-grey **rubbed-charcoal figures** with grain, cream only on highlights, + **one flat/shaded
  blue object** (crayon / crumpled-paper texture, torn cream rim, charcoal floor smudge). Built from real Pexels photos, never AI renders,
  never AI hands or faces. Recipe: `references/scene-patterns.md` + `tools/offer/illus/`.
- **Real things are real:** when she names an app or a site, show the real UI in a rounded card (YouTube, Instagram, Slack, Google Drive,
  Zoom, Calendly...). Real ads / sites are screenshots, not recreations.
- **A-roll look:** warm, soft grade; constant slow **push-in ~0.55 %/s** on every A-roll shot (the reference does this; it is what makes cuts
  feel smooth); punch-ins 110-120 % on A for emphasis (ref; overrides the house no-zoom rule for this client); a constant soft bottom
  gradient under captions (`aroll_bottom_shade3.png`, ~55 % at 0.81 H, measured against her bright whiteboard).

## Motion (all from review notes - the reference is smooth, ours was "rough, fast, rigged")

- **Smooth S-curves**, speed 0 at both ends, long soft settle (AE ease out 50 / in 80 or 60/75). No bounce, no overshoot, no snap-scale.
- **Text is plain: words cut on in place, on the spoken word.** No slide, no fade, no re-centring slide, no typewriter, no tracking.
  (Rev 4: "check how she does her text - no animation, just simple".)
- **2026-12-18 (owner approved the J3 samples, "great improvements, follow this animation principle"; wins over the lines below where
  they differ):** cards, tiles, logos and photos **appear in place** on the word that names them (5-frame fade, no rise, no slide);
  words cut on with her voice (Expressible Selector on the aligned word times); numbers count up on their word; lines / routes draw
  left -> right when said; dashboards are there from frame 1 as a skeleton and fill on the words; one focus camera move only where
  the eye must go somewhere else (roadmaps); everything then holds still. No drift, no per-scene camera push, no shadows (captions
  keep the halo). Gate: `AX.motionCheck(comp, {kind, noShadow: true})` + 8 fps strips (new-edit hard rule 26).
- Objects (cards, figures, badges) rise ~60 px + fade over ~24 frames; slides ×1.6 slower than a "snappy" default; pushes 16 frames.
- **Never an empty or static frame**, including the first frames after a push ("literally a static empty frame, the transition hasn't
  happened"): the scene's main element is visible from frame 1; something always moves (needle tremble, slow camera drift, counters).
- Multi-step scenes move like a camera over one wide canvas (group null with S-curve keys) so text **follows its card** (rev 7 H07 note).
- Timings and AE structure: `references/animation-language.md`.

## Layouts and scenes

- **Video shape:** hook (A-roll + caption first, then graphic bursts) > roadmap intro > 15 steps, each opened by a **roadmap step scene**
  (grid of 15 torn-blue badges + looping blue string; the previous big badge shrinks home while the next grows out left; the step label is
  typed inside the badge in her words) > body > CTA ("link in the description") > end.
- **The video never starts with animation.** Open on A-roll with a caption, like the reference. The hook is high effort and clean.
- **Every visual literally matches her words, on her exact timing** (forced-aligned word times, not raw Whisper - it was 0.18 s early).
  "It doesn't match her words" / "it doesn't even mean what she is saying" are the most common notes. When she says "grab a sheet of paper"
  show only that, not the "pause the video" around it.
- **Take info from her board:** when she writes on the whiteboard, the graphic shows what she wrote (money map, "50 % → 100 %").
- Full-screen scenes on tan (V5), captions / overlay cards over A-roll (V6), pushes between two graphics (V7, 16-frame push).
- Kit and examples: `references/scene-patterns.md`; built frames: `assets/reference-frames/`; reference-video contact sheets:
  `assets/ref-video-frames/`.

## Timing and density

- **Graphics start and end on A-roll cuts** - no slivers; gaps under 1 s between graphics are closed with a push.
- Full scenes at least 3 s; UI cards ~2.6 s; captions held to the end of her sentence.
- Density: the reference is dense early (hook and first 10 min) and drops to a graphic every 30-60 s later; long A-roll stretches (up to
  ~20 s) are fine. The senior editor asks for specific extra scenes by timecode ("we need animation here of turbo mode") - add them on
  request, matching her words.
- **Apply every note to the whole video, not only the timestamps given.**

## Cutting, captions, sound, music

- A-roll: retakes and dead air out (she reads prompted retakes - keep the last clean take), never cut a word. Two cams: B (whiteboard
  angle) a lot, and **always while she writes on the board**. The senior editor ripples pauses and deletes things by hand between turns -
  **keep every hand edit**; re-snapshot the timeline before every placement.
- **Silences: cut them, don't duck them** ("I told you to remove silences, you made them even more silent").
- **Captions** (bottom centre, over the gradient): one line 190 px at y 1900, or two lines 108 @ 1764 + 158 @ 1900 (4K); light tan text
  with blue key words, Montserrat ExtraBold caps; soft dark halo (Drop Shadow, distance 0, softness 46, opacity ~70 %) so they read on the whiteboard. Line spacing like the
  reference (baselines ~6 % of frame height apart).
- **SFX - the client's rule (brand book p13):** use **swooshes, risers, typing, ambience, UI sounds, censor bleep**; **never beeps, clangs,
  cash register**; heavy impact stingers are not on the list (ours was rejected). Calm: swooshes ~15 dB under her voice, step risers ~12 dB
  under ("SFX are too loud" at -9 dB). One sound per visual change, never stacked. Details + files: `references/sound-and-music.md`.
- **Music (brand book p13):** no lyrics; cinematic or world; uplifting / epic / hopeful / serious; piano, orchestra, strings, acoustic drums
  or guitar. On this video: **one track under the hook only** (Pixabay "Uplifting Cinematic Music", ~27 dB under the voice), faded out as
  step 1 lands.
- **Delivery:** 1920 x 1080 (4K comps), **23.976 fps**. Render through **Media Encoder with Dynamic Link live** (no pre-render). Never
  render unless asked.

## Reviewer pre-flight (on frames exported from the Premiere timeline, not AE stills)

1. Opens on A-roll + caption; hook clean and high effort; no empty / static frame anywhere (check the first frames after every push).
2. Every visual literally shows the sentence, on her word (compare cue times with forced-aligned word times); text from her board when she
   writes.
3. Palette: tan + dark + ONE accent; no gradients except data scales; no shadows / glows / 3D text; Montserrat ExtraBold + Kazimir only.
4. Text plain (cut on in place); objects move on smooth S-curves; nothing fast or snappy; no bounce.
5. Illustrations: charcoal figure + one blue object, one look across the video; no AI renders; real UI when she names an app.
6. Every graphic starts and ends on an A-roll cut; no slivers; captions readable with the halo, reference line spacing, held to sentence end.
7. Step scenes: correct step number and her words in the badge; badge fly-out smooth.
8. A-roll: no clipped words, no leftover retake, B-cam while she writes; push-in on every shot; the senior editor's hand edits intact.
9. Sound: only brand-book SFX types; calm levels; music only where asked, no lyrics; say clearly that nobody has listened.
10. Names / numbers on screen are the ones she says; Dynamic Link items online; no substituted fonts in AE.

## References

| File | What |
|---|---|
| `references/review-notes-log.md` | every note from this video, dated, and the rule it became |
| `references/scene-patterns.md` | the scene kit (roadmap2, dots, people, count, card, browser, gauge, bar, illustrations, CTA) and when to use each |
| `references/animation-language.md` | easing numbers, push/reveal timings, camera groups, AE comp structure |
| `references/sound-and-music.md` | brand-book sound rules, files, levels, placement method |
| `references/style-bible.md` | the full study of the reference video + brand book (measured numbers) |
| `assets/brand-book/` | all 15 brand-book pages (p4 colour, p5 type, p8 illustrations, p10 text styling, p13 sound) |
| `assets/reference-frames/` | frames of built, approved scenes from this video |
| `assets/ref-video-frames/` | contact sheets of her reference video |
