# Animation principles - learned frame by frame (2026-12-18)

Sources (in this folder, strips in strips/): Membrain launch (2yL0LhyxOGk), B2B live-action explainer (B1iVW8emoUk),
Madison AI explainer (mtPqxJBMXCQ), Think School Marvel (NNl2SzmeKpQ), Dan Martell business + sales (71sy24VxYDA, nsFKkeQg-V0),
plus the Joanna reference (Joanna 3/_axis/ref).

## 1. Every move means something
Motion shows cause and effect, never decoration.
- A message dot travels phone -> person; when it lands, the network bursts out (Dan Martell, word of mouth).
- The cursor clicks, then the UI changes (Madison). A ring draws while its number counts (Membrain). A bar grows while its price counts (Think School).
- Test: say what the move explains. If you can't, it doesn't move.

## 2. Appear in place; movement is reserved
- Items arrive where they live: a short fade with a slight blur or scale-up (4-8 frames). They do not slide in from off-screen.
- Things only travel when travel IS the idea: connect, send, transform, make room.
- Between beats everything is still.

## 3. Continuity: one thing carries the scene
- The container stays and its content swaps (card scrolls the ring out, the photo in).
- An element moves aside to make room for the next one (ring slides left, text types in beside it).
- Shapes morph (pill -> card -> ring). Screens hand over through the cursor or a match cut. There are no full resets between beats.

## 4. Timing: snap, settle, hold
- Strong ease-out (expo): most of the change happens in the first 2-4 frames, then a slow settle of 0.4-1 s (ring 0 -> 48 % in 2 frames, 76 -> 81 % over 0.5 s).
- Element moves are 0.3-0.8 s. Only camera moves are long (1.5-3 s).
- Hold 1.5-3 s after each reveal so it can be read.
- Measured: motion events last a median of 16-25 frames, and the next one starts after a 3-9 frame gap inside the same scene.

## 5. Text is spoken text
- Words appear one by one on the voice: each word fades or blur-rises a few px over 3-5 frames (Dan Martell, Joanna ref, Membrain "See. Coach. Grow").
- Or a character decode/scramble for a tech look. Then it is dead still.
- Accent colour goes on the key words only. A highlighter sweeps left -> right over the spoken phrase (Think School articles).
- Captions never move as a block.

## 6. Focus follows the voice
- What is being said is sharp and bright. Earlier items dim or defocus (Membrain photo cards blur when the next arrives).
- Placeholders 01/02/03 sit dim and turn blue when reached (Dan Martell). A modal darkens the rest of the UI (Madison).

## 7. Show the skeleton, fill on the word
- Dim slots (01 02 03, empty steps, a whole route) show how many items there are. Each one fills when it is spoken.
- Curiosity without clutter (Joanna ref mosaic, Dan Martell steps).

## 8. Quantities are visual
- Counter + icon grid filling (70,000 marketers). Bar height tied to the number. A bracket draws, then the % counts.
- The number always rides on a visual that changes with it.

## 9. Camera = attention
- One deliberate move to change focus: pan card -> card, push into the region being discussed, pull out for the overview.
- A 3D tilt is for a hero product shot. An ambient drift during holds must be barely visible.

## 10. Transitions are motivated
- Grow from a point: an orange dot by the host's hand expands into the next scene (B2B).
- Whip/slide in the story's direction. A colour/blur wash between sections. A match cut on a shared element.

## 11. Real things
Real UI driven by a cursor, real article screenshots with highlights, typed messages in a real phone frame, real photos.

## 12. Restraint
- One idea per scene, 3-6 s; the speaker carries most of the video.
- The Joanna ref is 10 % full-screen, Dan Martell a short dark scene every ~30-60 s.


## Recipes (AE, 24-30 fps) - what the approved Joanna 3 samples use
| Thing | Recipe |
|---|---|
| Card / tile / photo / logo appears | in place on the word that names it: opacity 0 -> 100 over 5 frames (snap: out influence 8, in 100). Optional settle <= 4 % scale over 0.5 s. No position keys. |
| Words | appear with the voice, one by one (Expression Selector based on words, times from the aligned words), then still. Brand decides the per-word look: cut on (Joanna), or 0.2 s fade + 12 px rise + blur. |
| Number | Slider "Count" 0 -> value over 0.9 s from its word (snap ease), Source Text expression formats it. It sits in its card, which is there before. |
| Line / route / chart | draws left -> right (Trim Paths or Linear Wipe) over 0.3-0.7 s when it is said ("from X to Y"). |
| Skeleton | dim slots / placeholders / labels there from frame 1; each fills on its word. |
| Focus | ONE element moves to what she is on (focus frame, highlight), 0.5 s snap; or the camera pans to the next card (tag the null comment `focus`). |
| Travel | only when travel is the idea (send, connect, make room, swap): tag the layer comment `travel: <why>`. 0.4-0.8 s snap, or 1.0-1.3 s S-curve 65/75 for a camera. |
| Hold | everything still 1.5-3 s after a reveal; >= 0.8 s still at the end of a scene. |
| Exit | none inside a scene; the scene cut / push transition carries it. |

## Animation QC (hard rule 26)
1. `AX.motionCheck(comp, {kind: "full"|"overlay", noShadow: <brand has no shadows>})` = **MOTION OK** for every comp. It fails: text that moves
   (or rides a moving parent), captions that move, position drift > 24 px without a `travel:` reason, the same drift on 3+ layers (pattern),
   a camera push on everything (only `focus` may move the camera), scale-ins > 12 %, motion blur, shadows a brand forbids.
2. `AX.motionFrames(comp, "PROJ/_axis/qc/motion")` then `python aa_motion_strip.py PROJ` and LOOK at every strip: each element appears when
   it is said, in place, then holds; nothing empty, nothing drifting, nothing sliding diagonally, numbers count on their visual.
3. Before the first build of a project: strip 3-5 animated moments of the REFERENCE at 8 fps (`_learn/anim/strips.py` or ffmpeg) and write
   its motion grammar in `_axis/ref/motion_spec.md`. Build 2-3 sample comps, show their strips next to the reference, and only build the
   rest after the editor says yes ("build all" never skips the samples).
