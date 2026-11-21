# Static scene frames + After Effects production notes

Use this format when nobody is building yet (planning, a quick idea, claude.ai without the apps). When building for real in Premiere / After
Effects, follow the `ai-premiere-ae-pipeline` skill instead. Note: the "ANIMATION" block below shows entrance fades; on a new video check
first whether the 8 Levels "no entrance animations" rule still holds (see `animation-language.md`).

When asked for **animation ideas, scene ideas, a storyboard, a mockup or "what should we show here"**, always answer with static frames. **Never** deliver an animated file, a GIF, a CSS/JS animation or a video. The editor builds the motion in AE from the notes.

## How to draw a frame

- One frame = one **SVG** (viewBox `0 0 1920 1080`) or a static HTML artifact at 16:9. No `<animate>`, no CSS transitions, no JavaScript.
- Use the exact tokens: stage `#F5F2EA`, card `#FBFAF6` with `#DDD5C6` 2 px border (radius 22), ink `#0E2425`, emerald `#2D6A5B`, amber `#E0A458`, red pen `#B3261E`, walnut `#5A3E2B`.
- Font: `font-family: 'IBM Plex Mono', monospace` (add `@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600;700&display=swap');` in a `<style>` block).
- Respect the layout grid in `scene-patterns.md` (kicker 150/150, title 146/236, content from y 330, PiP box at right if the scene is longer than 7 s; draw the PiP as a rounded rectangle labelled "FACECAM").
- No shadows, no filters except `feGaussianBlur` for the blurred roadmap names.
- Show the **end state** (everything revealed). Add a **start state** frame when the scene changes a lot (e.g. problem > fix), and label frames `Frame A (start)`, `Frame B (end)`.
- For an overlay over the host, draw a dark grey placeholder rectangle labelled "HOST" behind the card.

Examples: `../assets/example-roadmap-frame.svg`, `../assets/example-flow-frame.svg`. Real built frames: `../assets/reference-frames/`.

## Production notes (write these under every frame)

```
SCENE  <id> - <name>          Timecode <in> - <out> (<seconds> s)   Type: full-screen | overlay | caption
Spoken cue words: "<word where each element appears>"
Comp: 1920x1080, 25 fps, <duration> s, bg #F5F2EA (BG_STAGE solid + Gradient Ramp radial #FAF8F2 > #EAE4D7, locked)

LAYERS (top to bottom)
- <layer name> - <shape/text/precomp>, <size/font/weight/size px>, <color HEX>, position x,y, parent <null>

ANIMATION (times from comp start, 25 fps)
- 0.00 s  Kicker: dot + label fade 0.35 s, label rises 14 px          ease 50/78
- 0.12 s  Title: Apple in (opacity 0.45 s, rise 14 px 0.55 s, blur 8>0)
- <t> s   on "<word>": <element> <move> <duration>                     ease 50/78 | in-out 66/66
- <t> s   Red-pen circle (Trim Paths End 0>100, 0.4 s, stroke 7 px #B3261E, 92% opacity)
- hold until the sentence ends; back to host at <t> s (~3 s after the last reveal)

SFX: page turn on the cut (peak on frame 1), cap click per reveal, marker stroke per red-pen mark
CHECK: no shadows | Plex Mono only | no text over shapes | starts on the A-roll cut | nothing static > 4 s
```

Keep notes concrete (numbers, HEX, frame times), short, and in build order.
