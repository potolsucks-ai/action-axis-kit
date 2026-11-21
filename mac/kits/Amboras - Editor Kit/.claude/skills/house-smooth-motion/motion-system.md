# Smooth motion system: how elements move (approved 2026-10-21)

The easing in `SKILL.md` says **how a single move eases**. This file says **how a whole card or scene moves**, so nothing feels rigid, pops or sits frozen.

It is the system the senior editor approved after saying the earlier animations felt "rigid" and "not smooth". Use it for every new animation in any project, unless a style skill or the user asks for something else. The ExtendScript kit is `smooth_kit.jsx`, next to this file.

All numbers are for 29.97/30 fps. For other frame rates, keep the **seconds** (30 f = 1.0 s, 15 f = 0.5 s, 12 f = 0.4 s). Distances are for a 2160-px-high (4K UHD) comp. Scale them with the comp height (40 px @ 2160 = 20 px @ 1080).

## 1. Entrances

| Element | Move | Values |
|---|---|---|
| Text, tiles, photos, boxes, cards, stats | **Slide-up + fade** | Rise 40 px (1.85 % of comp height) over **30 f** on the house curve; opacity 0 → 100 over **12 f**; both start on the same frame. |
| Round markers (pins, dots, rings, zones, check circles) | **Settle-in** | Scale **88 → 100 %** + opacity 0 → 100 over **15 f**, house curve. |
| Lines, bars, axes, dividers, map shapes, backgrounds | **Fade or draw** only | No rise. Bars and lines draw on with a 30 f house-curve scale or trim. |
| Count-ups | Number expression on the house curve | 39–47 f long, **land 2 f before** the spoken number. |

Never:
- **Scale from 0 %.** A "pop" from zero reads as choppy and mechanical.
- **Use overshoot, bounce, elastic or wiggle.**
- **Use linear keys, hold keys or the default Easy Ease.**

Do the rise as a **position expression** (`value + [0, px*(1-ease(t))]`), not keys. A later layout change can then move the layer freely without breaking the animation.

## 2. Life after the entrance: soft drift

Every card or scene drifts so nothing sits frozen:
- Parent all top-level layers to one null at the comp centre (anchor 50/50).
- Scale that null **100 → 102.5 %** across the card's whole life, house curve, one segment.
- Skip it for full-screen photo or footage shots that already have their own push-in (a still gets 107 → 100 % across the shot instead of a linear Ken Burns).

## 3. Timing and sync (talking-head and VO work)

- An element starts **on the onset of the word it shows**, from aligned word timings. It never comes before the word and never 0.3 s late. A card's first element can come 4–6 f after the cut.
- Stagger comes from the words themselves. When several triggers collapse onto one moment, space them **6 f apart in reading order**.
- Map pins appear **as each place is named**, not in a forced list order.
- Restraint: animate only what adds meaning. On the approved edit, graphics cover about half the runtime. A calm hold beats extra elements.

## 4. Motion blur and frame rate

- **Layer** motion-blur switch ON for every layer that moves (position or scale), and comp motion blur ON with a 180° shutter. The comp switch alone does nothing.
- All footage plays at the comp frame rate (conform 30 → 29.97 if needed). Avoid sources below 24 fps.

## 5. Footage inside cards (never judders, never jumps)

- B-roll plays forward in real time from `t0` at the moment it appears.
- If the clip is shorter than its time on screen:
  1. Start it earlier in the clip.
  2. If it is still short, slow it down gently (**≤ 1.6×**) with **Frame Mix** blending.
- **Never** ping-pong (playing backwards), loop with a visible seam, or speed-ramp.
- Pick a `t0` past any burned-in titles, black frames, captions or watermarks, and check the frames you will actually show.

## 6. Layering and readability

- Text always renders above pictures and shapes (move every text layer to the top, keeping their order).
- Place callouts and pictures clear of labels, pins and titles. Shrink them (1 → 0.85 → 0.72 → 0.6) before you let them cover text.
- Hidden or blurred names: text blur ≥ 1.6 × font size at 80 % opacity; footage blur ≥ 150 px plus slight darkening. Blur every line that could identify the name (titles **and** sub-lines).

## 7. Check before calling it done

Run `SM.audit(comp)` from `smooth_kit.jsx` (or check by hand). It must report:
- every keyframe pair at out 25 % / in 90 %, speed 0
- 0 linear keys, 0 hold keys
- motion blur on every moving layer
- 0 scale-from-zero keys
- 0 footage stretched over 1.6× or played backwards
- frame rates matching the comp

Then check a few frames (not a render, unless asked): mid-rise, settled, and the end of the card with the drift.
