> **NOT A RULE (owner 2026-12-10): "you added too much 3d for no reason, and it still dont looks premium".** Reference notes only - never apply as a default pass. Depth only where the story needs it.

# Depth style: the pass every scene gets (owner: "all looks very flat, like AI slop")

Source: 10 SonduckFilm tutorials broken down frame by frame (`sources/sonduck-A-*.md`, `sources/sonduck-B-*.md`, timestamps there).
His scenes look rich because of **thickness, a lit floor, real cast shadows, materials, a real camera with depth of field and a filled world** -
not because of effects. A recipe (layout + timing) says WHAT the scene shows; this file says how it must LOOK. Every full-screen scene gets
all of Part 1. Overlays on the host get Part 3. All native AE (Advanced 3D renderer), no paid plug-ins.

## Part 1 - full-screen scenes: the stage (non-negotiable)
1. **Advanced 3D renderer, every layer 3D.** Nothing important stays on one flat plane. (A V1 6:01, A V2 0:45)
2. **Build in Z.** Hero at Z 0. Background layers far back (Z 2000-5000) and scaled back up to frame; mid layers between; at least one
   **foreground** element nearer the camera than the hero (blurred by DOF). (B V1 2:30-2:58, B V3 2:52-3:09)
3. **A lit floor, not a flat background.** A large plane rotated X 90° at Y = comp height, Gradient Ramp > Radial, brightest under the hero,
   over a background solid in the same hue family. Floor: Accepts Shadows = Only (or visible), Casts Shadows Off. (B V3 0:38-1:05, A V2 0:52)
4. **Thickness on every card, bar, panel and key word.** Extrusion Depth ~10 (bars / slabs: as deep as they are wide), Bevel Style Convex.
   UI / text on the face at Z = -1 so it keeps exact colours. (A V1 7:10-7:33, A V2 2:03-2:20)
5. **Light it before finishing the layout.** Environment Light (casts shadows, an HDR/EXR as Source, Intensity 100-137 %, Shadow Darkness
   100 %) + one Spot or Point rim light behind/above the hero (Smooth falloff, ~536 %, Casts Shadows Off) so edges catch light.
   UI / brand-colour layers: Accepts Lights Off. Renderer: Casting Box = whole scene, Shadow Resolution Double, Shadow Diffusion up (soft).
   (A V4 2:28-5:06, A V5 4:53-9:56, B V4 3:58-4:42)
6. **Materials, never a flat fill.** Roughness / Metallic / Specular Shininess (~79 %) per object; PBR (Substance) material for surfaces
   (terrazzo, paper, brushed metal); glass = layer styles with Fill 0 % + matted adjustment layer with Gaussian Blur + Curves.
   **Never pure white** - light grey, so highlights have headroom. (A V4 2:58-3:25, A V3 4:52-6:52, A V5 0:52)
7. **Real camera.** 50 mm (or Zoom ~2666 px), parented to a 3D null; the null always moves (slow push or orbit across the whole scene,
   plus `wiggle(0.5,5)` on its rotation). Depth of field ON: focus on the hero (Link Focus Distance to Layer), Aperture 25-60 px,
   Iris Octagon. Easy Ease every camera stop, handles pulled out in the Graph Editor. (B V1 4:06-7:32, A V5 9:06-9:41, B V4 1:55)
8. **Fill the world.** Reuse a real asset (3D model, product photo cut-out, real UI, paper, plants) at varied scale and rotation,
   some extending past the frame edge so camera moves keep revealing detail. Real imagery over drawn icons. (A V2 3:35-6:06, A V5 4:06-6:43)
9. **Colour by depth.** One hue family; far = paler and hazier (Fog 3D on the precomp), near = darker. (B V3 3:01, B V5 5:42)
10. **Finish on one adjustment layer:** Glow Threshold 100 % with a wide radius and LOW intensity (a soft bloom of the light, not glowing
    text), Noise ~2 % or Add Grain (Final Output, Monochromatic, small), optional subtle CC Vignette. (A V4 5:15-5:41, B V1 7:46-8:19)

## Part 2 - where we deliberately differ from the videos (house rules win)
- **Motion blur stays OFF** (editor: "it makes heavy"). DOF + the moving camera give the softness instead.
- **No glow on text, no glow lines, no neon.** Bloom only from the light pass at Threshold 100 %.
- **No posterize, no flicker** on business videos unless the client kit asks (they read as music-video style).
- **Heavy by nature:** Advanced 3D + shadows + DOF are slow - that is why the twin pre-rendered tracks exist (rule 24.8). Keep each scene its
  own small comp, reuse one HDR, Shadow Resolution Double (not higher).
- Recipes' timing, sync to the spoken word, colour roles from the client kit, real-thing rules: unchanged.

## Part 3 - overlays on the host (graphics over A-roll)
- Take the room's light: Environment Light with the **A-roll clip as Source** (Advanced 3D), then re-enable the footage; match the real
  shadow direction; add Noise to match the camera grain. (B V2 1:43-2:00, 6:02-7:25)
- Frosted glass panels that pick up the room colour instead of flat opaque boxes; a soft contact shadow; thickness 4-6.
- No camera shake on top of a talking head; a very small push (100 -> 101.5 %) at most. Heads always clear (measure per shot).

## Part 4 - 2D depth kit (when a scene must stay 2D)
- Shadow = black duplicate + CC Radial Fast Blur 90-100 aimed from the light + Gaussian Blur. Edge = Bevel and Emboss Size 1, Depth 1 %,
  Highlight 100 %. Rim = white Drop Shadow, Normal, distance 8, size 9. (A V3 0:33-1:54, B V5 3:20-4:09)

## Check before calling a scene done (aa_checklist "depth" lines)
[ ] floor + light + cast shadow visible   [ ] hero has thickness   [ ] >= 3 Z depths incl. a foreground element
[ ] camera null moving the whole scene + DOF on the hero   [ ] a real material / real asset, no flat fill, no pure white
[ ] finishing layer (bloom + grain)   [ ] motion blur off, no glowing text
