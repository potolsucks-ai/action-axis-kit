# Richard - editor kit rules

**Use /new-edit for the workflow. This file holds Richard's rules.**

Client: **Richard**, a New York bankruptcy attorney ("a bankruptcy attorney with 15 years of experience here in New York"; "We are a debt
relief agency") making YouTube explainers on bankruptcy, debt, lawsuits and judgments. Built from one video: "Bankruptcy and Judgments
in New York: What Happens in 2026" (4 Nov 2026). The full look, scene kit and every note: skill `richard-channel-style`.
No notes from Richard himself yet - all rules below are the senior editor's notes on Video 1 (quoted in the skill's review-notes log).

**Precedence:** the editor's words today > the rules below > the house rules (`%USERPROFILE%\.claude\skills\new-edit\references\house-rules.md`)
> generic skill defaults. When you follow a Richard rule over a house rule, say which one.

## Rules that always hold

1. **Format 1920 x 1080, 29.97 fps, 16:9.** (The borrowed style kit was 4K; the editor chose 1080p.)
2. **Brand: only Blazer Navy #1B2A44, Summons Red #C62828 (the one accent), Lamp Amber #E0A043, Paper White #F4F1EA, Ink Black #111418;
   only Oswald (display) + Inter (body).** His brand beats the reference video's colours and fonts.
3. **Follow the reference style, not its brand:** "build ALL animation, we must follow reference" - dark stages, tag + title top-left, one
   practical element, chapter openers "01 / 06 TALKING POINTS", CTA dark pill. Density: most effort in the first 2 minutes (Video 1: 18
   scenes in 3 min, full-screen ~65 % of runtime). *Fills in house rules 2-3.*
4. **No flat scenes:** "most animations stay flat and do nothing the first few seconds ... fix all". The whole visual is there in ~0.5 s,
   each item lights up on his word, something keeps moving. *Stricter than house rule 7.*
5. **Fast but smooth entrances:** "they appear so slow, make them fast, use /ae-smooth-animation" - 12-frame Bezier pop-outs, no
   overshoot. *Overrides the reference style's 30-frame rise for overlays; for body scenes see the open question in the skill.*
6. **Tight cut:** "a lot of silence gaps, we want tight spacing", "words don't finish", "lot of parts where he is breathing ... we don't
   need it". Cut from the audio envelope; no gaps, no breaths, every word tail intact. *Same as house rule, enforced.*
7. **Angles - overrides house rule "editor switches":** "You do switch, and V3 stays full disabled with no switching done by you for backup".
   Side-cam switches on V2 by whole sentences (~30 %); V3 = full disabled cam 2.
8. **Hook pop-outs come from the script:** "I just want some things pop out - what will happen when they sue, based on the script".
9. **Legal words exactly as he says them;** the disclaimer stays in, clean. Never invent a figure, rule or deadline. Who approves legal
   wording on screen: ask the senior editor.
10. **Captions: none** (overrides nothing; house rule 11 only applies if captions are asked for). **Music: one track under the hook only,
    supplied by the editor.** **SFX: whoosh -8 dB / hit 0 dB on openers / metal click -12 to -14 dB on overlays; no pops.**
11. **Overlays off his face:** top-left or bottom-left / bottom centre only.
12. **The editor edits the timeline between turns** (Video 1: removed clips, moved scenes, removed SFX). Dump and diff before placing; keep
    every hand edit; re-sync word-timed scenes he did not move only when he says so.
13. **No real photos / stock without asking** (none supplied on Video 1, licences unknown) - icons and recreated documents instead.

## At the hook stop, check

- The first 3-4 s: script-based pop-outs at the bottom, fast and smooth, off his face, a metal click each.
- Hook scenes swap with the host every ~2-4 s; each scene's skeleton is visible on frame 1 and lights up on his words.
- Credential card top-left ("Bankruptcy attorney / 15 years · New York") on his credential line.
- No words repeated between an overlay and the scene after it; numbers match the script (double what you owe, up to 20 years).
- Brand colours / fonts only; no shadows, pops, typewriters, bounce.
- On Video 1 the editor skipped the hook stop ("after that build ALL animation"). Keep the stop unless he says so again.

## Skills and tools in this kit

| Item | What |
|---|---|
| `.claude/skills/richard-channel-style/` | his look, scene kit, motion, sound, every note, pre-flight, brand boards, approved frames |
| `.claude/commands/apply-review-notes.md` | `/apply-review-notes` - applying a batch of notes safely |
| `tools/ae/richard_lib.jsx`, `richard_templates.jsx` | his AE graphics library + 12 scene templates |
| `tools/ae/build_cues.jsx` | builds comps from a resolved cue file (`cues_data.jsx`, made by /new-edit's `aa_cues.py`) |
| `tools/ae/cues_spec.example.json` | Video 1's full cue spec - the format to copy |
| `tools/ae/build_b05b_v3.jsx` | example of a hand-timed one-off scene (flow template) |
| `tools/ae/smooth-lib.jsx` | Bezier easing library (from `ae-smooth-animation`) |
| `tools/ae/ping.jsx` | checks that BridgeTalk reaches AE |
| `sfx/` | the four SFX files used on Video 1 |
| `tools/README.md` | where each tool fits in the /new-edit phases |


<!-- frameio-review-2026-11-08 -->
## Never repeat these (from Frame.io reviews, 2026-11-08)
Check every one before showing a cut, a mockup or a graphic. These beat older rules in this kit where they differ.
- Check alignment on every scene, for the whole video.
- Centre what should be centred; put lower items in the bottom middle.
- Keep consistent margins, away from the frame edge.
- End a scene when it is done; no extended empty tail.
- Do not pack a scene with text or leave it disorganised.
- Earlier text stays until the scene ends; it must not vanish mid-scene.
- Colour carries meaning: green tick for good, cross for the rest; orange or a separate highlight as briefed. Keep a highlight once set.
- B-roll must match what he is saying; check the meaning before using it.
- Do not reveal later points early.
- Cut the moments he looks down when nothing is being shown.
