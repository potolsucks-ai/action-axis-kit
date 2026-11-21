# Delivering scene / animation ideas: static frames + AE production notes

When anyone asks for animation ideas, scene ideas, storyboards or "what should go here", deliver **static frames** with
**After Effects production notes**. Never deliver an animated preview (no GIF, no video, no playing HTML/CSS/JS
animation, no Lottie). The editor builds the motion in AE from the notes.

## Frame

- 1920x1080 SVG (or an image/HTML page that shows a still frame), built from `assets/mockup-template.svg`:
  stage gradient, brand colours only, Montserrat/Inter (fall back to a sans-serif in the SVG `font-family` list).
- Show the **settled state** (all reveals done). If the scene's meaning changes mid-way (before/after a drop, a tilt),
  give 2 frames: "A - before t" and "B - after t".
- Overlay widgets: draw Sean as a simple grey silhouette placeholder in the centre so placement is clear.
- Label the frame: `Scene NN - Name - (full-screen | overlay) - anchor word`.
- No shadows, no off-palette colours, no text overlapping elements - the mockup must already pass the rules.

## AE production notes (use exactly these headings)

```
SCENE NN - <Name>            Type: full-screen (V2) | overlay (V3)
Script line: "<what Sean says>"   Anchor word(s): "<word>" @ <timecode or [word]>

COMP: 1920x1080, 25 fps, duration <s> (starts on the A-roll cut at <tc>; lead-in <s> before the anchor)
LAYERS (top -> bottom):
  - <layer> : <shape/text/null>, <size/position>, <colour token>, <font/size>
  - CTRL_pushin (null 960,540, anchor 50,50) - parent of all content; Scale 100 -> 106 linear
  - BG_STAGE : Black solid + Gradient Ramp radial (960,430) Charcoal -> (2110,1190) Black
KEYFRAMES (frames @25 fps, f0 = comp start):
  - f0-f8   : frame/structure in (what appears first so the stage is never empty)
  - f..-f.. : main motion through the lead-in, LANDS on "<word>" at f<n>
  - f..     : secondary reveal on "<word>"
  - after   : continuous life (float 4 px / 3.4 s, ring on <element>, playhead...)
EASING: 55% out / 80% in (entrances); 65/65 (exits); linear only for push-in / loops
TEXT: <words> fade up on speech (marker per word, 8 frames, +10 px, blur 6->0)
EXPRESSIONS: <counter / float / ring ... copy from animation-language.md with the values filled in>
END: cut back to Sean at f<n> (~3 s after the last reveal)
SFX: <soft whoosh peak at f3 | soft hit at f6 | soft pop at f1>, ~-21 dB vs dialogue
PREMIERE: V2/V3, start on the cut at <tc>; clip ends at <tc>
CHECK: brand colours only - no shadows - text clear of elements - nothing static > 2.5 s
```

## Example (short)

**Scene 24 - Losing streak - full-screen - "39 losses in a row"** (frame: 40 squares 10x4 at left, Off White X in 39 of
them, last square green "WIN"; "39 losses in a row" label above; vertical Confidence meter right at 8%.)

```
SCENE 24 - Losing streak        Type: full-screen (V2)
Script line: "you can have 39 losses in a row and then your last one's going to be a winner"
Anchor words: "39 losses" @ [w1], "winner" @ [w2]
COMP: 1920x1080, 25 fps, 10 s (starts on the cut 4.6 s before "39 losses")
LAYERS: KICKER "THE 40 : 1 PROMISE" Inter Bold 30 green y170; LOSS1..39 84x84 r10 Charcoal + Off White 35% 2 px;
        X1..39 Off White 60% 3 px; WIN40 Simply Green + "WIN" Black Inter Bold 22; LOSS_count text;
        CONF_track 90x400 Charcoal + CONF_fill Simply Green (anchor bottom); CONF_pct; CTRL_pushin; BG_STAGE
KEYFRAMES: f0-8 kicker + meter at 100%; squares pop one by one from f8, spaced so #39 lands on "winner" - 1 s;
           CONF_fill Scale Y 100 -> 8 over the same span; counter 0 -> 39; WIN pops on "winner" + ring
EASING: pops 14 f, 55/80; meter 40/40
END: cut back ~3 s after "winner"
SFX: soft whoosh peak f3
```

## Worked example file

`assets/example-mockup-98pct.svg` - "98% never make it": kicker, title, 49 dim figures + 1 green with a ring, "the 2%"
label, sub line. Its notes would be: dots pop in rows (4 f stagger) from f4 so the last dim one lands on "never make it";
the green one pops 3 f later with its ring looping every 1.8 s; title words fade up on speech; cut back ~3 s later.
