# 12 Mockup format (standing behaviour)

Whenever someone asks for animation ideas, scene ideas, a hook concept or a storyboard: **deliver static scene frames,
never an animation.** One 1920x1080 frame per scene (2-3 frames only if the scene has clearly different states), drawn in the
exact Pierre palette/typography, followed by After Effects production notes.

## How to draw the frame
- Build it as an HTML/SVG artboard (start from `assets/mockup_frame_template.html`), or as an image if the tool supports it.
- 1920x1080 canvas, real sizes from `02_typography.md`, real colours from `01_palette.md`, host card/PiP/circle from `05`.
- Mark the host as a placeholder card/circle with "HOST" (or use a real A-roll still if provided).
- Show the frame at its **fullest state** (all elements visible). Use small burgundy numbered markers (1, 2, 3...) to show
  reveal order if helpful.
- Real text only (his words, pointers). No lorem ipsum. Unknown numbers = `[PLACEHOLDER]`.

## Notes under each frame (always this structure)
```
SCENE  S07_Roadmap            TC  01:03:05 - 01:36:23 (25 fps)
SPOKEN  "the exact system ... diagnose ... clear ownership ... weekly meetings ..."
IDEA    The 5 steps of the system, the last one is the destination
LAYOUT  App window left (1100 x 760), host portrait card right (480 x 700), stage #ECE9E4 + dot grid

AFTER EFFECTS NOTES
Comp     S07_Roadmap, 1920x1080, 25 fps, duration = shot length; CTRL_ null (Accent #5B0B18, Ink, Card)
Layers   CARD_Window (paper, r 18, soft shadow) > TXT_Nav0-4 + TXT_NavSub0-4 > FX_NavHighlight > CARD_NavDest (burgundy)
         > HOST_Card (top layer) + FX_CardBorder
Keys     t = "diagnose" (word time): TXT_Nav0 fade-up (+20 px, 0.4 s), FX_NavHighlight moves to row 0 (0.45 s)
         t = "clear ownership": row 1 ... (one row per spoken item)
         t = "dashboard": CARD_NavDest pops 92 -> 100 % (0.4 s), text turns white
Ease     temporal ease 0 speed, influence 70 (position 80, opacity 60); motion blur on
Exit     hold; straight cut to the next scene on the A-roll cut
SFX      whoosh peak on the cut in, soft click per row, riser into the destination + hit on "dashboard"
Check    nothing over the face; index numbers inside their highlight; one active item at a time
```
Add a one-line "why it communicates" for each scene and, for a set of scenes, a diversity table
(scene | concept type | composition | transition | closest scene and why it differs).
