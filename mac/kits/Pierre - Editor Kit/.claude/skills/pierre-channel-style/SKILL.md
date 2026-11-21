---
name: pierre-channel-style
description: >-
  The look, layouts and review rules for client PIERRE (Pierre Francois, fractional head of media, ex YouTube manager at
  Acquisition.com; project folder "allegory1") and his long-form YouTube series - Video 1 "How to Add $100k/Month With YouTube
  (Full Training)", Video 2 "The $500K/Month Content Team System" and every next video. Use it for ANY task on a Pierre video:
  A-roll cut, hook, scene ideas or mockups, After Effects scenes, STEP roadmap cards, host card / circle / PiP layouts, real UI
  scenes (Slack, dashboards, YouTube), subtitles, SFX, music, client review notes, QC and export - even when the task only says
  "Pierre", "allegory1", "the content team video", "the $100k video" or pastes his notes. It sets the light #E8E8E8 stage +
  burgundy #550411 palette, Inter typography, smooth motion, straight cuts, the client's revision rules and the reviewer
  pre-flight list. Not for any other client.
---

# Pierre: house style and client rules

Learned on two videos (October 2026): Video 1 (`allegory1\`, 32:45 cut -> the user's final cut ~29:38, 146 After Effects comps,
two client note lists, #1-#35) and Video 2 (`allegory1\V 2\`, 20:28.80, 7 hook comps + 29 body scenes + 6 STEP cards, 528 SFX,
the user's fix lists). These rules beat skill defaults. Where a rule came from a person, the reference says so.

"The client" = Pierre. "The editor" / "the user" = the senior editor who owns this workspace and curates every build.

## Who the videos are for

Pierre runs content teams for founders. Talking-head A-roll on a dark home set (shelves left and right, a lamp, he sits centre).
Viewers are business owners. English is not his first language ("I don't articulate very well, and I don't want to lose people"),
so every graphic must make his exact point instantly clear. His praise for what works: "LOVE those animations, SUPER clear,
EXACTLY what I'm saying".

## Standing behaviour

1. **Ideas = static mockups first.** Scene ideas, hook concepts, storyboards: one static 1920x1080 frame per scene in the real
   palette + After Effects notes (`references/12_mockup_format.md`, `assets/mockup_frame_template.html`). Video 2's hook was built
   only after the editor approved 7 mockup frames.
2. **The recording is the truth.** Time everything to the words he actually says on the CURRENT timeline. Never invent dialogue,
   numbers, names or proofs. Claim-type numbers go on a sign-off list (`references/13_client_pierre.md`).
3. **On-screen text = pointers.** No commas, no full stops, no sentences, one idea at a time. "$" on every money figure.
4. **The editor edits the same timeline and the same AE project.** Re-read the timeline before timing anything; never delete or
   rebuild their items (disable, do not delete); copy their Premiere scale/position for new cards; fix their comps in place.
5. **The hook is the editor's** unless they hand it over (V1: 0-30 s; V2: 0-1:37:10). Ask before touching it.
6. **Save as a new version** every time (`..._V12`, `_V13`); never overwrite a project file.
7. **Verify on stills from Premiere** before saying done.

## The look (details in `references/01`-`03`)

- Stage `#E8E8E8` with a soft `#F6F6F6` centre glow; ONE accent, burgundy `#550411` ("one burgundy thing per beat");
  `#8A0A22` for thin strokes only; ink `#141414`; dark pills `#2D2D2D` (active pill turns burgundy); greys `#262626 #555555 #9B9B9B #C4C4C4`.
- **Light theme is final** (the editor chose it over the dark charcoal look on 2026-10-12). No lime/green/blue accents, no gradients.
- **Inter only** (Regular, Medium, SemiBold, Bold). Mono labels: IBM Plex Mono intended, Consolas used (not installed).
  V2 hook mockups used Instrument Serif / Geist / Geist Mono; built with Georgia / Consolas / Inter stand-ins.
- Soft drop shadows on light cards and the host card (Pierre-specific; see `references/16_house_rules_vs_client.md`).
- Motion: smooth ease in AND out (influence 70, position 80, opacity 60; V2 entrance Bezier out 40 % / in 88 %), motion blur on,
  word-timed reveals, straight cuts between scenes.

## Layouts (details in `references/05_layouts_host.md`)

Full-frame A-roll + side graphics (his shelves) · portrait card (rounded, burgundy border) + content column · facecam PiP
bottom-right for big UIs · white-ringed circle over boards / stage diagrams · full-frame stage without him (STEP cards only).
He is **centred** in every card/circle/PiP (V2: a face-track null per clip), **on the top layer** (graphics slide under him),
and **never covered**.

## Client rules that came from review notes (full log: `references/15_review_rounds.md`)

- No fades on scenes with his portrait ("remove all fade from the white bg animation where the portrait face is there").
- No A-roll-to-card shrink morph, no grow-back: straight cuts in and out of host scenes (V2, "very glitchy").
- A host scene never opens on a blank stage: the full frame (stage + card + him) is there on frame 1.
- Cut straight into the animation: no half second of his face between a wipe and the scene; no 1-2 frame camera flashes.
- Every "step N" gets its own full-frame STEP roadmap card, future steps blurred, current step un-blurs as the line arrives.
- One card / one animation at a time ("three cards ... looks terrible and overwhelmed"); old item slides out before the next.
- Real UI when he names a tool (exact Slack, real dashboard, phone), real photos when he names people, his real Acquisition.com photos.
- Small definition card for jargon ("YouTube strategist"); people icons instead of vague labels; arrow instead of rectangle highlights.
- When he explains for long: camera full screen or a bigger circle; remove low-quality rectangles/highlights.
- Lower third with a PDF icon on "download ... in the description"; "Link in the description" lower third when he says it.
- "$" on money; "Random people" not "Random TAM"; "Webinar / book call" for the CTA; "The biggest trap / Changing strategy too soon".
- Banned motion: beat zooms, float, camera shake/wiggle (added from a skill on V2's hook, removed the same hour), bouncy motion.

## Captions, sound, music, export

- **Subtitles:** small, Inter Medium 42 px white with a soft shadow, bottom centre, no box, no animation, lines <= 36-42 chars,
  **no gaps**, ONLY while he is alone on full camera (never on card/PiP/circle scenes or STEP cards). V2: SRT -> native Premiere
  caption track; the editor upgrades it to graphics with their style. Details `references/08_captions_subtitles.md`.
- **SFX:** Botanica V4, 18-24 dB under his voice (V2 measured median -23 dB hook / -26 dB body); hook packed, body on main beats.
  Method: `motion-sound-design` skill + `references/07_sound_design.md`.
- **Music:** none on either video so far (V1: none after the hook, the editor's decision; V2: A2 MUSIC left empty). Ask the senior editor.
- **Dialogue:** about -14 LUFS integrated, true peak below -1 dBTP (V1 brief; V2 export measured -14.1 LUFS / -2.2 dBTP).
  Note V1's final used the editor's own enhanced-speech track at -24.3 LUFS, flagged and not changed.
- **Frame:** 1920x1080, 25 fps everywhere (the V2 camera was 50p and the sequence was set to 25). Final export preset: not defined
  for this client - ask the senior editor (`references/09_platform_specs.md`).

## Reviewer pre-flight (run on Premiere timeline frames before any export)

1. Every scene starts on an A-roll cut; no 1-2 frame flashes of the camera between a scene and the next shot.
2. No fades in or out on host scenes; no shrink/grow morphs; no blank-stage first frames.
3. He is centred in every card/circle/PiP, on top of every graphic, face and hands never covered.
4. One idea / one card at a time; nothing overlaps a label; pills centred on their line; highlights sized to their column.
5. Palette, Inter, pointers only, "$" on money, no claim numbers without sign-off, names spelled: Alex Hormozi, Leila Hormozi,
   Sharran Srivatsaa, Acquisition.com, Jeremy Haynes, Paddy Galloway.
6. Every "step N" has its STEP card; every named tool has a real UI; named people have real photos.
7. Subtitles only on full-frame host stretches, no gaps, no missing words; never with a key-line caption at the same time.
8. SFX under the voice, no file twice in a row; loudness about -14 LUFS / TP < -1 dBTP; no offline media, no stale Dynamic Link clips.

## References

| Task | Read |
|---|---|
| Colours | `references/01_palette.md` |
| Text sizes, pills, STEP card type | `references/02_typography.md` |
| Easing, timing, transitions, banned motion | `references/03_animation_language.md` |
| Hook / problem / steps / proof / UI / CTA scene patterns | `references/04_scene_patterns.md` |
| Host card, PiP, circle sizes and rules | `references/05_layouts_host.md` |
| A-roll cut, pacing, density | `references/06_pacing_editing.md` |
| SFX and music | `references/07_sound_design.md` |
| Subtitles and key-line captions | `references/08_captions_subtitles.md` |
| Frame, fps, export, naming | `references/09_platform_specs.md` |
| Quick do / don't check | `references/10_dos_donts.md` |
| AE comp structure, controls, expressions | `references/11_ae_production.md` |
| Mockup + AE notes format | `references/12_mockup_format.md` |
| Client facts, sign-off list, assets | `references/13_client_pierre.md` |
| Starter prompts for juniors | `references/14_starter_prompts.md` |
| Every client / editor note so far and what was done | `references/15_review_rounds.md` |
| Where Pierre overrides the studio house rules | `references/16_house_rules_vs_client.md` |

Reference frames from the real videos are in `assets/reference-frames/` (V1 final, V2 hook sheet, body sheets, STEP card, Slack
and dashboard scenes, board with face circle). The V2 body sheets show some older states (e.g. cards with A-roll inside them
before the straight-cut rule) - trust the rules over a frame when they disagree.


## Review notes log
Read `references/review-notes-log.md` before every edit: newer client notes there override this file.
