# 05 Layouts and the host (Pierre only)

Frame 1920x1080. Safe margins 96 px left/right; keep content inside ~1728 x 900. The host stays the storyteller.

## The five layouts
| Layout | Spec | When |
|---|---|---|
| **Full-frame A-roll + side graphics** | Host centred (as shot). Graphics only in the free side zones (his dark shelves): roughly x 60-560 and x 1360-1860. Nothing over the face, hands or torso centre | Short points, hook overlays, proofs, lower thirds, subtitles |
| **Portrait card** | Rounded host card, radius 30-36 px, burgundy border 8-12 px + soft shadow. Sizes used: 440 x 550 (left, x 96 / y 265) and 480 x 700 (hook, right). Content column on the other side | Explanations with a visual beside him |
| **Facecam PiP** | 360 x 440 rounded card, bottom-right (centre ~x 1690 / y 790), burgundy border | Big UIs / dashboards / tables; the window must end at least 60 px before the PiP |
| **Circle** | 300 px circle with a white ring (6-8 px), bottom-left or top-left | Stage diagrams; boards; maps |
| **Full-frame stage, no host** | `#E8E8E8` stage | STEP roadmap cards and very big visualisations only |

## Host rules
- **Always centred:** his face sits in the middle of the card/circle/PiP for every A-roll clip (re-centre per clip; his
  position changes between takes).
- **Never squeezed:** keep the card proportion; don't non-uniformly scale the A-roll.
- **No blank start:** a host scene shows its complete frame (stage + card + host) from the first frame; text and items arrive on speech.
- **Straight cut in/out**, no shrink morph, no fades.
- **Top layer:** the host card/PiP (and its border) sits above every graphic, so moving elements slide underneath him.
- **Bigger when he explains longer:** if he talks a long stretch inside a small circle, make the circle bigger or cut to
  full-frame camera (client notes).
- When he is only talking with nothing to show, go back to full-frame camera; don't keep an empty stage.
- Never cover his face or gestures with callouts, captions or subtitles.

## Density
- One focal point per frame, 3-6 elements per scene, one card/animation at a time. If two ideas compete, the old one slides
  out before the new one comes in.
- Text never overlaps cards, stamps, photos or the host.
- Align elements to clear lines: pills centred on the path they travel, highlight boxes sized to their column, labels below
  highlights (never under them).
