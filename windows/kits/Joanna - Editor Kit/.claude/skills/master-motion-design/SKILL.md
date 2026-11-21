---
name: master-motion-design
description: Ben Marriott's "Master Motion Design" course knowledge for 2D motion design and character animation in Adobe After Effects. Use whenever the user is animating, planning, or troubleshooting motion work - easing and the graph editor, anticipation / follow-through / overlapping action, arcs, the 12 principles, project setup and file naming, expressions (wiggle, loopOut, index, pickwhip), match cuts, shape-path morphs, smears and hand-drawn fire, mattes, Colorama / CC Toner / effect-driven animation, a 3D cube, Duik rigging, IK vs FK, walk cycles, blocking, acting, blinks, compositing and pre-rendering - or asks "how did Ben do X" / "what does the course say about Y". Also use to review an animation against the course's workflow.
---

> **For Joanna Wiebe videos, `joanna-channel-style` overrides this course where they differ:** no anticipation, overshoot, bounce,
> squash / stretch or smears; text never animates (words cut on in place); objects move on long, soft S-curves (ease 50/80 or 60/75), never
> fast. Use the course for craft that fits that: clean graph-editor curves, parenting to nulls and camera groups over a wide canvas
> (overlapping moves so nothing dead-stops), Trim Paths for strings, mattes, expressions (counters, wiggle for an idle needle, values riding
> a growing bar), project organisation.

# Master Motion Design (Ben Marriott)

> Kit copy: only this playbook is included. The reference files and lesson transcripts it mentions below are course material and are not in this kit; work from the playbook, or from the original skill on the team lead's account.


An 8-week advanced After Effects course. Each week is one project; the teaching is "why" and "workflow" as much as "how". This skill holds a distilled playbook plus the full lesson transcripts so you can look up the exact detail.

Course assumes you already know comps, keyframes and basic graph editor use. It was recorded in After Effects 2021 (works in AE 16+). Only plugins: **Ease Copy** (free/name-your-price, aescripts.com) and **Duik Bassel 2** (free, rainboxlab.org, week 7 only).

## How to use this skill

1. Read the **core philosophy** and **default workflow** below - they answer most questions.
2. Open the one reference file that matches the task (index below). Do not load them all.
3. For exact numbers, shortcuts or wording, grep `references/transcripts/` (one file per lesson, `[hh:mm:ss]` timestamped). Quote the lesson number (e.g. "lesson 4.4") when you cite Ben.
4. Transcripts are machine-generated (Whisper). Expect mishearings: "do it / duik / dudoof" = **Duik**, "easy ease" = Easy Ease, "bezier/busier" = Bezier, "rove" = Rove Across Time, "Mike Overbeck" = Ease Copy's author. Treat odd words as errors, not facts.

## Core philosophy (the ideas Ben keeps returning to)

- **Vegetables first, dessert last.** Do setup, organisation and the big motion before any detail. Details are easy once the foundation works, and a finished scene with good fundamentals beats a polished fragment.
- **Animate the biggest motion first, and in the order that makes the next thing easier.** One element usually drives the scene (the wand, the swing, the head, the object). Everything else is secondary and reacts to it.
- **Simplify to the minimum, then layer.** Hide/shy/solo everything that distracts. Block with hold keyframes, then ease, then add detail. Complex animation = simple pieces stacked.
- **Anticipation is the highest-leverage principle**, then follow-through and overlapping action. A little motion in the opposite direction before the main move; offset connected parts by 1-4 frames.
- **Easing is where animation happens.** Spend time in the graph editor; replay constantly; trust how it looks over how the curve looks. Use as few keyframes as possible.
- **Hide transitions in the fastest frames.** Swap shapes/colours/comps at peak speed, with anticipation before and ease-out (carried by other elements) after.
- **Cause and effect.** Even abstract shapes should react to each other ("but / therefore", not "and then").
- **Control the eye** (eye tracing): the most interesting/fastest/highest-contrast thing on screen is what people look at. Keep other motion quiet at key moments.
- **Be deliberate, not precious.** Brute-forcing 12 frames by hand beats a clever 2-hour effect stack; cut corners strategically, and polish the corners people can see.
- **Don't let plugins make the creative decisions.** Ben asks students to avoid easing plugins (Motion, Flow, Ease and Wizz) for the course; use them only to speed up things you already know how to do. Ease Copy is the exception because it copies *your* easing.
- **Keep it organised for future-you and others**: label every layer, consistent colours, consistent naming, delete nulls/unused when approved.

## Default workflow for any animation task

1. **Understand the brief / story** (what changes, what should the viewer look at, for how long?). Sketch thumbnails or write ideas first if it's open-ended (see `08-creativity-open-mode.md`).
2. **Prep the design** in Illustrator/Photoshop: separate only what you'll animate, name layers, vertical assets centred, palette PNG, style frames. (`02-workflow-and-project-setup.md`)
3. **Set up AE**: template project, folders, import as *Composition - Retain Layer Sizes*, precomp naming `S01_...`, export comps per aspect ratio (name = final filename + dimensions), extend main comp height if vertical needs it, layer label colours.
4. **Block** the big motion/poses on hold keyframes at a slow beat (e.g. one pose per second). Check the story reads.
5. **Animate the main motion** (position/rotation on a **null** when helpful); ease it; then secondary elements in dependency order (what makes the next one easier first).
6. **Add anticipation, follow-through, overlap** (offset keyframes by 2 frames, parent chains, expressions to reuse motion).
7. **Hide transitions / swap states** at the fastest frames. (`04-transitions-and-morphs.md`)
8. **Backgrounds, loops, shake, effects, colour.** (`03`, `05`)
9. **Finishing touches**: glow stacks, noise ~5%, posterized time 12 fps if desired, strokes consistent, fix single-frame errors a client could pause on.
10. **Export checks**: all aspect ratios, trim comps to work area, rename.

## Fast reference

Keyboard / UI (Windows; Mac uses Cmd/Option):
- `F9` easy ease; `Ctrl+Alt+click` keyframe → hold/linear toggle; `Ctrl+Alt+Shift+Y` new null; `Ctrl+Y` solid; `Ctrl+Alt+Y` adjustment layer; `Ctrl+Shift+C` precomp; `Ctrl+K` comp settings; `Ctrl+Alt+Shift+G` fit layer to comp (Ben calls it "fit to height" in 2.3 and "fit to width" in 6.3 - in stock AE, `Ctrl+Alt+Shift+G` = fit height, `Ctrl+Alt+Shift+H` = fit width).
- `B` / `N` set work area start/end; `Alt+[` / `Alt+]` trim layer in/out at playhead; `U` show keyframes, `UU` show modified; `E` effects, `EE` expressions; `P`, `R`, `F`(feather), `T`(opacity).
- `Tab` (hover) mini flowchart; `~` maximise panel under cursor; `Ctrl+;` hide guides, `Ctrl+R` rulers; `Ctrl+Y` in Illustrator toggles outline view.
- `Alt+click stopwatch` add expression; `Shift` while dragging a value = ×10; type `360/24` into a value for maths.
- Right-click property → **Copy Expression Only**; Edit → **Copy with Property Links / Relative Property Links**; **Separate Dimensions** on Position for single-axis graph editing.
- Convert Vertex tool (under Pen): drag points to make arcs; hold **Alt** on a handle tip to move one side only.

Graph editor rules of thumb:
- **Value graph** for single-axis motion (separate dimensions). **Speed graph** for diagonal motion and shape paths (no value graph for paths). Y-position values are inverted visually (lower on screen = higher number).
- Smooth = handles of a keyframe in one straight line, all on the same side of the curve between keyframes.
- Strong ease: drag handles far out. Hang time: spread handles; keep it moving by tilting handles slightly.
- Ease only the *first* keyframe for things approaching from far away (starts slow, accelerates).
- Falling objects: ease out of the hold, accelerate to the hit.

## Reference index (open only what you need)

| File | Open when the task involves |
|---|---|
| `references/01-animation-principles-and-easing.md` | 12 principles, anticipation, follow-through, overlap, arcs, graph editor technique, smears, rhythm, squash & stretch |
| `references/02-workflow-and-project-setup.md` | Folders, naming, Illustrator prep, AE project/comp setup, export comps, labels, style frames, finishing/polish, client habits |
| `references/03-expressions-and-automation.md` | wiggle, shake with slider, index-based duplication, loop expressions, pickwhip links, inverting values, property links |
| `references/04-transitions-and-morphs.md` | Match cuts, swing/null technique, peel matte, frame-by-frame, fire/flames, shape-path morphs, mattes without keyframes, stars/repeaters |
| `references/05-effects-color-compositing.md` | 3D cube, Colorama, gradients, Extract/Set Matte, reflections, noise, time displacement melt, colour bleed, CC Toner, pre-rendering, depth blur |
| `references/06-character-rigging-and-walk-cycles.md` | Duik, IK/FK, rig setup, walk cycle poses, feet/arms/head, sharing rigs, tracking the background |
| `references/07-character-animation-and-acting.md` | Blocking → smoothing → acting, mouth/eyes/brows/blinks, hair, notification FX, final scene compositing |
| `references/08-creativity-open-mode.md` | Generating ideas, open vs closed mode, Cleese's five techniques, 50-ideas method |
| `references/lesson-index.md` | Which lesson covers what, with file names for grep |

## Scope note

This skill covers the 44 instructional lessons (welcome, plugins, weeks 1-8). Weekly assignment videos are intentionally not included.
