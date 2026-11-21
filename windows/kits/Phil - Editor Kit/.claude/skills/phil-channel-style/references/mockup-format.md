# Phil: static frames + AE production notes

Same rule as every client: scene ideas, storyboards and "what goes here" are answered with **static frames** plus
**After Effects notes**, never an animation, GIF, video or playing HTML.

## Frame

- One SVG per frame, viewBox `0 0 1920 1080` (half of Phil's 4K; say so in the notes and double every px in AE).
- Tokens: Ink `#121416`, Plat Paper `#EEEAE0`, Survey Orange `#E4572E`, Graphite `#55595D`, Puget Fog `#BFC4C6`.
- Fonts: `'Archivo Narrow', sans-serif` weight 700 for display, `'IBM Plex Mono', monospace` for labels
  (`@import url('https://fonts.googleapis.com/css2?family=Archivo+Narrow:wght@700&family=IBM+Plex+Mono&display=swap');`).
- Ink stages: draw the 40 px grid (half of 80) at 4% opacity. Section tag top-left (orange dot 15 px at 75,101; caps
  mono 30 px at x 93).
- Maps: draw land/water as simple shapes, label them in mono; pins orange ring + dot. Photos/B-roll: grey rectangle
  labelled `PHOTO: <what>` or `B-ROLL: <file, second>`.
- Settled state; add a start frame only when the scene changes meaning. No shadows, no filters except a blur on
  placeholder photos if needed.

## Notes (under every frame)

```
SCENE <NNN_Chapter_Template_Text>    Type: full-screen (V3) | overlay (V4)
VO: "<line Phil says>"   anchor word "<word>" @ <timecode or [word]>
COMP: 3840x2160, 29.97 fps, <dur> s, starts on the A-roll cut at <tc>; stage Paper | Fog | Ink(+grid)
LAYERS (top -> bottom, 4K px): <name> : <type>, <size/pos>, <token>, <font/size>
ANIMATION (frames @29.97 from comp start):
  f0-f6   structure on screen (stage, section tag, map/photo with drift)
  f<t0>   <layer> pe() rise 40 px / 30 f + blur-to-sharp, lands on "<word>"
  f<t>    highlight bar / pill / route draw-on / counter 47 f
SFX: whoosh 5 f before the comp (A2) | hit on chapter number | slide on photo strip
CHECK: brand board only | 2 fonts | no shadows/typewriter | on the cut | VO marker | rename comp if length changes
```
