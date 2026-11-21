---
name: ae-apple-shape-morph
description: Apple-style UI shape morphing in After Effects, from "apple shape morphing in after effects (full breakdown)" (dnyxstudios / Danny, K6ok5xiwX8Q). One rounded rectangle morphs (Size + Roundness + Position keys) between UI states (pill → stats card → invite card → timer widget). Content is track-matted to that container, enters and exits with 6-frame position+opacity moves on a cubic-bezier "0.71,0,0.29,1" curve plus a bounce overshoot, and is staggered. Trim-path rings and lines, a chain of 3D camera nulls for constant zoom, a shake preset, and a confetti overlay finish it. Use it whenever the user wants Apple / iOS / Dynamic-Island / SaaS-product style UI animation, widget or card morphs, a rectangle that transforms into another UI, or "shape morphing" in After Effects.
---

> Kit note (Ryan): the morph-card idea is used in Ryan's body scenes (`U.morphCard` in `tools/pipeline/ae/ui.jsx`), but on his brand: white stage, Inter, orange accent, soft shadows, and slower timings (morphs about 1.0 s on the "camera" ease). Confetti, shake and bounce overshoot were never used for Ryan; ask before adding them. The transcript and source video are not in this kit.

# Apple shape morphing (dnyxstudios)

Source: `D:\Claude study\Smooth camera\apple shape morphing in after effects (full breakdown) [K6ok5xiwX8Q].mp4`
(11:50, 2560x1428, 29.97 fps). Danny makes Apple-style motion for SaaS companies. Frames: `assets/reference-frames/`.

## The finished sequence (white `#FFFFFF` stage, soft drop shadows)

1. **Pill**: black capsule, "6788" left, gold "🏆3" right. (`01_pill-state.jpg`)
2. **Stats card**: the pill grows into a black rounded card: "6788 / 10,000" (white 600 weight + grey regular),
   an orange/gold progress line on a grey track, three avatars with gold progress rings, and a dark-grey "All Friends" pill. (`02_card-state.jpg`)
3. **Invite card**: white rounded square: avatar + "deuce.mp4", "is going to join you for:", bold "Run: Sunset group",
   grey "Sun Jun 14", blue `#1DA1F2`-ish "Start" button. Grey frame behind it. Segmented pills "5 mins / 10 mins / 20 mins" above. (`07_invite-card.jpg`)
4. **Timer widget**: black card "Timer 16:15 / Stop" + teal `#2B5D6B` square with a cyan trim-path ring and a pause icon.
   The white invite card slides across and morphs into the timer's right tile. (`03_timer-state.jpg`)
5. **Outro**: "and you're 😅 done" + confetti, then the creator name. (`04_confetti-end.jpg`)

## The house curve

Every move uses the same graph (from the Flow-style curve panel):

- **cubic-bezier(0.71, 0.00, 0.29, 1.00)**: a symmetric, strong ease-in-out. The Speed Graph shows one tall, narrow central spike (`05_bounce-speed-graph.jpg`).
- Then the **Bounce** plugin (Bouncr, mode "Overshoot+") on Position/Scale/Size for a small settle.
- Then **lift the right handle** of the speed graph. The tail gets a little more speed into the landing, so it reads snappier.

Without plugins: influence ~71% out and ~71% in at 0 speed gives the spike. For the bounce, use an overshoot expression:

```javascript
// overshoot after last key (paste on Position/Scale/Size)
amp=.06; freq=3; decay=6; n=0;
if (numKeys>0){ n=nearestKey(time).index; if(key(n).time>time) n--; }
if (n>0 && n==numKeys){ t=time-key(n).time; v=velocityAtTime(key(n).time-thisComp.frameDuration/10);
  value + v*amp*Math.sin(freq*t*2*Math.PI)/Math.exp(decay*t); } else value;
```

## Build steps

### UI 1 → UI 2 (pill → stats card)
1. Design UI 1 and UI 2 as shape/text layers in one comp. One **black rounded rectangle** is the shared container.
2. **Outgoing elements**: Position + Opacity keys. Go **6 frames** forward, drag them **up**, opacity 0. Other outgoing bits: Scale down.
   Apply the curve, add bounce, lift the right handle.
3. **Stagger** all keyframe groups by a frame or two so things leave at different times.
4. **Container morph**: on the bottom rectangle's Rectangle Path, key **Size** and **Roundness** from pill dims to card dims.
5. **Persistent elements** ("6788", trophy, "3"): Position + Scale keys to their new layout spots. Same curve, lift the right handle.
6. **Incoming avatars**: Position + Opacity; 6–7 frames; they come from below with opacity 0 → 100. Bounce.
7. "All Friends" text: parent it to its button background. Animate the background only (from below, opacity 0).
8. Big number: any text bounce preset (a character-bounce/word-bounce animator).
9. **Lines**: Trim Paths on both progress lines; key End; Start at 0%. Copy to the other line.
10. **Avatar rings**: Trim Paths End from 0 to a different random % per ring.
11. **Track matte** every UI-1 and UI-2 element to the container rectangle (Alpha matte to a duplicate of it).
    Nothing is visible outside the shape before it "arrives". This is what sells the morph.

### UI 2 → UI 3 (invite card)
- Top elements go up and bottom elements go down: Position + Opacity, 6–7f spacing, curve + bounce + right-handle lift.
- **Don't key a layer that is parented** to another moving layer. It double-moves.
- The background rectangle scales down ~8 frames (bounce).

### UI 3 → UI 4 (timer)
- The grey back rectangle: Size + Roundness to the target frame size.
- The white rectangle: Position + Size + Roundness to match the timer's right tile. Keys 6–8f apart; it travels left → right.
- Parent the UI-3 content to the white rectangle so it rides along. Key the **fill colour** white → blue/teal and adjust the size slightly.
- Apply the curve to all; bounce **only the Size keys**.
- Timer ring: Trim Paths **Start 100 → 35**. Background ring Start 100 → 0. **Line caps Round** ("10× better").
- Timer content and right-side elements: up + fade in, staggered. Track matte the right elements to their rectangle; left elements to the black background.

### Camera: never stop moving
- Make the layers 3D. `Layer > New > Camera` + a 3D **Null**; parent the camera to the null.
- Null 1: Position keys ~1 s apart, first key **zoomed way in** (Z) → normal. Use the house curve.
- Null 2 (parent of Null 1): another zoom in. Null 3: zoom out. Null 4: zoom in. Each overlaps the last.
- Null 5: Position + **X Rotation 65–70°**, raise Y and Z. The scene tilts back into perspective for the exit.
- Motion blur on. Cut all layers at the end, then **pre-comp**.
- In the pre-comp: an adjustment layer with any **shake preset**; at the end, Opacity 100 → 0 over 5 frames, Easy Ease.

### Outro
- The final text card elements: Position + Scale + Opacity, 6–7f, down and scale-down → in; curve + bounce + right-handle lift; staggered.
- A Deep Glow preset on the text for a soft blue glow.
- Overlap it with the first pre-comp. Add a **confetti overlay** with blend mode **Difference**. Put a white solid inside the overlay comp
  so Difference doesn't flash black. Add **CC Force Motion Blur** if the overlay lacks blur.
- New camera + null; on the last key, zoom out a lot. Motion blur, pre-comp, loop, end with the creator name.

## Timing cheat sheet (29.97 fps)

| Move | Frames |
|---|---|
| Element in/out (position + opacity) | 6–7 |
| Container size/roundness morph | 6–8 |
| Background scale | ~8 |
| Camera null zoom | ~30 (1 s) |
| Stagger between elements | 1–2 |
| Fade to black at pre-comp end | 5 |

## Design tokens seen (approximate, eyeballed from frames, not stated in the video)

Black cards `#000000` with radius ~40 px at 1080p; white cards `#FFFFFF` with a soft shadow; grey `#D9DCDF` back frame;
accent gold `#E6A43A`; teal tile `#2B5D6B` with cyan `#22D3EE` ring; button blue `#1E9BF0`; SF Pro / Inter-style type.
