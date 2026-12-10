---
id: framework-diagram
name: Framework or model diagram (loop, pyramid, pillars, flow)
category: story
kind: full
use_when: the host explains how parts relate as a structure. "It's a cycle: prices go up, wages go up, people spend more...", "There are three pillars", "Think of it as a pyramid: needs at the bottom, wants at the top", "The money flows from the government to the bank to you", "This is the flywheel", "It becomes a spiral". The structure itself is the point.
avoid_when: the parts are just a list (list-build); a linear method (step-process); the parts are numbers to compare (data recipes); the host only names the framework without explaining the parts (kinetic-key-line with the name); the structure has more than 6 nodes (split into a zoomed sequence or simplify).
assets: the node names exactly as spoken; for nodes that are real things (a bank, a product, a government agency, a person): a real logo, photo or cut-out. Otherwise one simple drawn pictogram per node in a single consistent drawing style (one stroke weight, one colour), never mixed icon packs.
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- Vox - "Why can't prices just stay the same?" - https://www.youtube.com/watch?v=NLtnm_bRzPw - 1:32-2:20 - the model for this recipe. 1:32: four thick curved arrows form an empty loop on a light grey stage. 1:36-1:58: the camera is pushed in to about 2 x and travels around the loop clockwise, and each node lands on its word ($ tag -> $$$ -> car -> washing machine -> rising chart). The title "Virtuous inflation cycle" sits in the centre of the loop. 2:06: the camera pulls back to show all four nodes. 2:14-2:20: one node ("people") gets a thin circle and the other nodes drop to about 40 % opacity while it is discussed.
- Vox - same video - https://www.youtube.com/watch?v=NLtnm_bRzPw - 4:51-5:06 - the same loop rebuilt in the alert colour with the direction reversed ("Deflationary spiral"). The viewer recognises the shape and reads the change. This is the best way to show a bad version of a model (see myth-vs-fact).
- Johnny Harris - "How Money Actually Works" - https://www.youtube.com/watch?v=XXpqejgnaB0 - 109:52-110:00 - a flow diagram on paper. Simple ink pictograms in hand-drawn circles (a dark shaded circle labelled "Federal government", a pair of kidneys) are linked by thin lines and a "$" mark, with small typed labels under each node, on a textured off-white paper. The diagram grows to the right as the story adds actors.
- School of Motion - "10 Tiny Typography Decisions" - https://schoolofmotion.com/blog/tiny-typography-decisions-motion-graphics - no video - hierarchy needs one first-read element; on a diagram that is the current node, with everything else stepped down.

## Look (1920x1080, 25 fps)
- Layout: build the diagram in a 3840 x 2160 precomp (2 x), so the camera can push in to 200 % without softness. At 100 % camera:
  - The diagram's bounding box is about 1200 x 760, centred on the true frame centre (960, 540) or on x 760 if a host panel sits on the right (x 1440-1800).
  - Loop: 4 nodes on a circle of 300 px radius; the arrows are arcs of about 60° each with a 20° gap at each node.
  - Pyramid: 3-4 bands, base 1000 px wide, band height 150 px, 12 px gaps, labels inside the bands.
  - Pillars: 3 columns of 220 px wide, 60 px gaps, a 1000 px roof bar above, a 1000 px base bar below; labels at the column feet.
  - Flow: nodes on a horizontal line, 360 px apart, connecting lines 2-6 px.
  - The bottom band y 940-1080 stays empty.
- Elements:
  1. Stage, with paper grain for the Johnny Harris style.
  2. Structure layer (arrows, bands or columns as shapes, built from trim-path strokes or Size-keyed rectangles).
  3. Node pictograms or real images (each about 160 x 160 at 100 % camera).
  4. Node labels.
  5. Centre or top title: the framework name.
  6. Focus ring: a 2 px circle.
  7. Dimmer control (one slider driving the non-focus opacity).
- Type:
  - Framework name: editorial serif, 56 px at 100 % camera, sentence case, maximum 4 words. Not tracked caps in highlight boxes; that is Vox's brand, not ours.
  - Node labels: sans medium, 30 px, maximum 3 words, under or inside the node.
  - Any explanation sentence goes in the voice, not on the diagram.
- Colour roles: stage = surface; structure = accent (the good or neutral version) or alert (the bad version); pictograms = text-primary line art; labels = text-primary; non-focus nodes = 40 % opacity; focus ring = text-primary.
- Depth: 2D on a 2D camera (precomp scale and position on a CAM null). No 3D extrusion, no isometric blocks, no shadows.

## Motion (beat by beat, frames at 25 fps)
Frame 0 = the cut. N = the framework name spoken; P1..Pn = each part's spoken word; F = a focus cue ("and this is the key part").

| Frame | What happens |
|---|---|
| 0 | The empty structure is visible (arrows, bands or columns without labels), at 100 % camera. It is already drawing on: the arrows' Trim Paths end goes 60 -> 100 % over 16 frames (0/84), so frame 1 is never empty (Vox 1:32). |
| N | The framework name reveals by words in the centre or at the top (Opacity 0 -> 100 over 5 frames, Position y +20 -> 0 over 12 frames, 70/85). |
| P1 - 10 | The camera pushes in to 180-200 % on node 1's position (CAM Scale and Position over 22 frames, 70/70). It arrives as the word is spoken. |
| P1 | Node 1 lands: pictogram Opacity 0 -> 100 over 6 frames, Scale 90 -> 100 % over 16 frames (0/84). Its label reveals by words 4 frames later. In a loop, the arrow leaving node 1 draws (Trim Paths 0 -> 100 % over 14 frames, 50/50) toward the next node. |
| P2..Pn | The camera travels to each next node on its word (Position only, 20 frames, 70/70; no zoom change mid-loop), and each node lands as above. Strictly in spoken order, following the structure's direction (clockwise for loops, bottom-up for pyramids unless the host goes top-down). |
| after Pn | The camera pulls back to 100 % (28 frames, 60/84) to reveal the whole model (Vox 2:06). Hold at least 40 frames. |
| F | Focus: the other nodes and their labels go to 40 % opacity over 10 frames (linear). The focus ring draws around the chosen node (Trim Paths 0 -> 100 % over 14 frames). Optionally the camera pushes to 140 % on that node over 20 frames (Vox 2:14-2:20). |
| exit | Cut to A-roll. Or keep the diagram for the next beat (a key word can land over it at 30 % opacity; see kinetic-key-line variant B). Or the structure morphs into the bad version in place (see myth-vs-fact variant B). |

- Easing: camera moves are 70/70 (smooth travel); the final pull-back lands at 84 %. Node landings are 0/84. Arrow draws are 50/50.
- Stagger: by spoken words only. A node never appears before it is named.
- Camera: the moves above are the motion of this scene, with constant small drift (Scale +1 % over 50 frames) during holds. No rotation, no whip pans.
- No motion blur, even on fast camera travel.

## Why it looks premium (and the AI-slop version to avoid)
- DO: show the empty shape first so the viewer knows the model's form, then fill it part by part on the voice (Vox 1:32).
- DO: let the camera walk the structure in the story's order, then pull back for the whole. It turns a static chart into a guided tour.
- DO: dim the rest to point at one part (40 %), instead of adding arrows and labels on top.
- DO: one drawing language: either real images, or one hand-drawn pictogram style on paper (Johnny Harris 109:52), never mixed.
- DO: reuse the same shape in the alert colour for the bad version of the model (Vox 4:51).
- DON'T: three glossy 3D pillars with gradient caps, or a rainbow pyramid with an icon pack per layer.
- DON'T: a circle of 6 rounded cards with arrows that all fade in at the same time.
- DON'T: put full sentences inside the diagram. Labels are 1-3 words; the voice explains.
- DON'T: a slowly rotating ring or an infinite spin on the loop.

## 3 variants (so two uses in one video never look the same)
- Variant A, "camera-walked loop" (Vox 1:32-2:20): as above, a light stage with an accent structure.
- Variant B, "paper flow" (Johnny Harris 109:52): an off-white paper texture with ink line pictograms in hand-drawn circles, linked by thin lines, with small typed labels. The diagram grows to the right: each new actor slides in from the right (Position x +60 -> 0 over 18 frames, 0/84), and the camera drifts right with it (Position, 30 frames, 60/60). No push-ins; a wide, documentary feel. Optionally run the paper layers at a stepped 12 fps (Posterize Time 12) for a hand-made feel.
- Variant C, "stacked model" (pyramid or pillars): built bottom-up, each band or column grows from its base on its word (Scale Y 0 -> 100 % with the anchor at the base, 14 frames, 0/84), with its label rising in 4 frames later. The camera starts at 130 % on the base and moves up one band per word (Position, 18 frames, 70/70), ending in a 100 % pull-back.

## SFX
- Frame 0: soft paper slide (variant B) or a soft air whoosh, -26 dB.
- Camera travel between nodes: a very soft, short whoosh following each move, -28 dB, and only for the first 3 moves (then drop it).
- Node landing: nothing, or a muted wood or felt tap, -30 dB.
- Pull-back to the full model: a gentle low swell, -24 dB.
- Never pop sounds.
