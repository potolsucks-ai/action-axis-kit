# SonduckFilm (Joshua Noel): how his motion graphics get their depth and "premium" look

Sources: the full YouTube transcripts of 5 tutorials, read on the watch page, plus about 45 frames grabbed from the videos at the result shots and key settings (UI values below were read off those frames).
Everything shown is **native After Effects 2026**: the Advanced 3D renderer, extrusion, environment lights with HDR images, Substance materials and imported 3D models. **None of the 5 videos uses a paid third-party plug-in** (no Saber, Deep Glow, Element 3D or Plexus). His own MotionDuck template panel is open on screen in every video, but he never uses it in these builds. The one tool that is not a plain effect is Adobe's built-in AI Assistant (video 2), which he uses only to write an expression.
(inferred) marks my reading of a frame or a conclusion he does not state himself.

---

## Video 1: "5 Trendy Motion Graphic Styles You Should Know in After Effects" (LCcMaNMJWHU, 8:45)

### What the finished pieces look like
- **Rotating image loop / "tornado" / spinning staircase (T1, T2).** Many identical photo or graphic cards sit on a pale near-white comp background, arranged as a ring or a spiral staircase that turns in 3D. The depth comes from the cards rotating through Z: near cards are big and far cards small, and the cards foreshorten as they turn edge-on (frame 2:20: a tall S-shaped ribbon of collage images on white, with small black text in the corners).
- **Collage along a path (T3).** Cards travel on a hand-drawn curvy path and loop forever, with staggered copies following each other.
- **Bento / UI-card depth fly-through (T4).** The scene is a light lavender/white bento grid: rounded cards, a person cut-out, a $253,082 stat card, a date line "August, 23 2030" in a large light sans, purple accent blocks (frames 5:52 and 6:42). The cards sit at different Z depths, a 3D camera dollies through them, and depth of field plus motion blur finish it.
- **Extruded spinning ring (T5, end card).** A ring of about 40 extruded white rounded slabs forms a torus on a dark charcoal background. It is lit by an environment light and casts real shadows (frame 8:42). Large white bold condensed caps "POPULAR EDITING TECHNIQUES" sit centred across it, with tiny vertical side labels.

### Build steps
**T1: rotating loop (0:33-1:46)**
1. Pre-compose all graphic layers into one layer. A single photo or video can go in as it is.
2. Make it 3D and set **Anchor Point Z ≈ 2000** (he says the exact value doesn't matter: "just increases the anchor point").
3. Duplicate it about 7 times. Select all, open **X Rotation**, and **Ctrl+Alt-drag** (Cmd+Opt on Mac) to spread the rotation proportionally across the layers so they close into a loop (1:00).
4. Pre-compose again. Make the pre-comp 3D and turn on **Continuously Rasterize** (the collapse switch), so the 3D carries through.
5. Spin it with keyframes or an **Alt-click stopwatch `time*N`** expression.
6. Add a **3D null**, parent the comp to it, and use the null's rotation to angle the view (1:38).

**T2: tornado and staircase (2:17-4:37)**
- Tornado: before duplicating, set **Anchor Z = 5000** and **Y Rotation = 90**. Duplicate, then stagger (Ctrl+Alt-drag) both **Anchor Y** and **Y Rotation**. Spin it with a null.
- Staircase: put each image in its own comp so all are **the same size** ("quality control step"). Select them all in the Project panel and drag them in to create multiple comps at once. In each comp make the layer 3D and set **Y Rotation 90** (copy and paste the transform values). Drop every rotated comp into the main comp, make them 3D with Continuously Rasterize on, set **Anchor Z ≈ 2500**, and duplicate to about **100 layers**. Stagger **Y Anchor** and **Y Rotation**. Parent everything to a 3D null and give the null a `time` expression.

**T3: path collage (4:39-5:47)**
- Draw a mask with the Pen tool (3 curvy points) and copy-paste the **Mask Path into Position**. Add `loopOut()` on Position (he describes it as "back and forth forever", which suggests loopOut("pingpong") (inferred)).
- Duplicate the layer, then stagger the layers **in time** (Animation > Keyframe Assistant > Sequence Layers, or the same Ctrl+Alt stagger).
- To swap a card's content, select the layer and **Alt-drag** the new item from the Project panel onto it to replace it.

**T4: depth fly-through (5:48-6:44)**
- Make every graphic 3D and spread them in **Z Position**. Reuse duplicates to fill the depth.
- Add a **Camera** and keyframe **Position + Point of Interest**. Use the **Dolly Towards Cursor** tool to push into the main graphic (or pull out of it).
- Turn on **Depth of Field** in the camera, raise **Aperture**, and enable **Motion Blur**.

**T5: extruded ring with real shadows (6:45-8:40)**
1. A shape layer with a pre-composed title on top. All layers 3D. The renderer must be **Advanced 3D**.
2. Shape: **Geometry Options > Extrusion Depth ≈ 10**.
3. Front title **Z = -1** so it sits on the face. Duplicate the title, set **Z = 11** (= extrusion + 1), and **Layer > Transform > Flip Horizontal** so the back side reads correctly. Parent both titles to the shape.
4. Shape **Anchor X ≈ 1500** (this sets the ring radius). Duplicate the shape many times and stagger **Y Rotation**. Parent all copies to the top shape and animate that shape's Y Rotation (not a null).
5. Parent the top shape to a 3D null, then scale and tilt the ring with the null.
6. Add an **Environment Light** for cast shadows, and rotate the light until the shadows look right (8:29).

### "Premium" phrases he says (max 15 words)
- "hold controlaltt ... to proportionally offset this all into a loop" (1:08)
- "make sure that layer is 3D and click this continuously rasterize" (1:21)
- "This is how we create depth." (6:01)
- "turn on motion blur for that real beautiful 3D movement" (6:37)
- "set the Z position to exactly negative one so that it sits right there" (7:18)
- "create an environment light to cast some shadows" (8:29)

---

## Video 2: "Make Hyper-Real SaaS Motion Graphics in After Effects" (WTzsFUHdDa0, 7:07)

### What the finished piece looks like
- **Hero frame (0:09).** A cluster of dark weather UI widgets: thick black rounded slabs with a soft sheen, white UI type, one lime-yellow accent widget and a lime "76.8" button. They stand like a physical sculpture on a dark-green ground. Around them is a low-poly diorama (dozens of cone pine trees, a grey wooden shed, a tent, a windmill, a fence, a car), lit low like morning or late afternoon with long soft shadows. The foreground trees are heavily defocused (shallow depth of field) and the camera is a slightly high three-quarter view. The UI reads as **a real object in a real place**, not a flat card.
- **Middle stage (1:30-2:50).** The same widgets on a flat pale-green floor (the floor is just a solid), each one extruded into a thick rounded slab with a soft contact shadow. Studio style: an orbit camera turns around the object.
- Type: a clean geometric sans (the AE Character panel shows a "Plus Jakarta Sans"-like family (inferred)). Sizes are UI-scale relative to the widgets.

### Build steps
**T1: floor + shadows + studio orbit (0:36-1:32)**
1. Duplicate the background solid. Make everything 3D **except the bottom background**. Rotate the duplicate solid **X 90°**, lower it under the graphics and scale it up: this is the floor.
2. Add an **Environment Light** with **Casts Shadows on**. Frame read at 1:00: Light Type Environment, **Intensity 100%**, **Shadow Darkness 100%**.
3. Graphic layers: **Accepts Lights = Off** (keeps the UI colours exact). Floor: **Accepts Shadows = Only** (the floor disappears and only the shadow is left).
4. Add a camera and angle it with the **Orbit** tool. Parent the camera to a **3D null** and animate the null's **Y Rotation** for a studio turntable (1:23).

**T2: make every widget a physical slab (1:33-2:53)**
1. Pre-compose each widget (organisation), then hide the old backgrounds.
2. Put a **rectangle shape** behind each widget and make it 3D. Set **Extrusion Depth** low ("just by a touch") with **Bevel Style = Convex** for rounded edges. Copy and paste the extrusion settings to all the plates.
3. Widget graphics: **Z = -1** so they sit on the plate face. Parent each graphic to its plate, then offset the plates in Z to build depth.
4. If the shadows look odd, set **Casts Shadows = Off** on the top graphic layers.
5. To make the plates catch light, raise **Material Options > Specular Shininess**. Frame read at 2:50 (Shape Layer 5): Casts Shadows On, Accepts Shadows On, Accepts Lights On, **Ambient 100%, Diffuse 50%, Specular Intensity 50%, Specular Shininess 79%, Metal 100%**.

**T3: environment / set dressing (3:27-6:13)**
1. Import **OBJ / glTF / GLB / FBX** models (free ones from Adobe Stock). Set each model's **Y Position** to the floor's Y so it stands on the floor.
2. For repeated items (a fence), **Ctrl+Alt-drag** proportional offsets. Then pre-compose, turn on Continuously Rasterize and make the layer 3D.
3. To recolour a model, make a solid of the colour you want and assign it as the model's material in the **Properties panel**. This also gives access to the material settings.
4. **About 800 trees via expression.** He asked Adobe's built-in **AI Assistant** for an expression that places each duplicate at a random X/Z position, keeps it out of a **2000 px radius around the centre** (so trees stay clear of the hero UI), and varies scale and rotation. A null object controls it. Then he holds **Ctrl+D** to duplicate. The tree comp is nested, Continuously Rasterized, made 3D and scaled into place. (A native expression equivalent: seedRandom(index,true), then reject points inside the radius. This is an inferred sketch; he did not show the code.)

**T4/T5: lighting and finishing (6:13-7:07)**
- Rotate the light to aim the shadows. Assign a **free HDR** to the environment light's **Source**. He picked one with a **low sun** for an early-morning or late-afternoon look, then raised the intensity.
- Camera **Depth of Field on**. Frame read at 6:53: **Zoom 2666.7 px (39.6° H)**, **Focus Distance 1663.6 px**, **Aperture 25.3 px**, Focus Area Width 0, Near/Far Blur 100%.
- In the renderer options, adjust **Casting Box Size** so shadows spread evenly over the whole scene (6:53).

### "Premium" phrases
- "slapping it with visual detail" (0:00)
- "making everything a 3D layer except for that bottom background solid" (0:45)
- "set your floor layer to accept shadows [music] only" (1:06)
- "make them really, really 3D" (1:32)
- "increase the specular shininess on your background plates to make the lighting reflective" (2:44)
- "lighting is really everything in terms of the final look" (6:15)

---

## Video 3: "5 Trendy SaaS Motion Graphics You Should Know in After Effects" (qe8_xGizSF0, 7:45)

### What the finished pieces look like
- **Neumorphic SaaS cards (0:10).** Three rounded-square widgets on a **light grey, not pure white** background: a battery "75%" card with pale-blue and black bars, a clock face, and a "TARGET DATE" bar chart in black with one pale-blue bar. Each card has a crisp **1 px light bevel edge**, a soft long directional shadow, and a faint white rim glow on the lit side. Small black caps labels sit at the top ("STYLIZE", "VISUALIZATION"), a tiny centred two-line headline, small captions under each card, and a footer line. The type is small and sparse, with a lot of empty space.
- **Kinetic SaaS title (1:35, 4:35).** Huge bold geometric "SaaS" (around 40% of the frame width) in multicolour letters (blue, yellow, green, red). Thin grey "blueprint" lines draw across the frame. Small floating extruded-looking blocks have long blurred shadows, and hashtags sit in bold condensed black caps (#MOTION #COLORFULDESIGN #TYPOGRAPHICS #TITLES).
- **Frosted glass on white (6:50).** A white rounded glass card over a bar chart: a soft drop shadow, white edge highlights, the inside defocused, and a faint scratched / frosted texture visible on the glass (frame 6:50, zoomed).
- **PNG with a real cast shadow (7:42).** A cut-out vase of white flowers on white, with a soft realistic shadow falling to one side. Next to it a large black serif / didone headline "SELFNESS" over an italic script "Behavior", in an editorial layout.

### Build steps
**T1: neumorphic shadow + bevel (0:17-2:07)**
1. A shape the **same colour as the background** (invisible on its own).
2. Duplicate it, fill the duplicate **black** and put it underneath. Apply **CC Radial Fast Blur** with **Amount 90-95** (frame 0:46: Center 960,540, **Amount 92**, Zoom Standard). Move the **anchor point / effect Center** to aim the streak: that is the shadow direction.
3. Top layer: **Layer Styles > Bevel and Emboss**. Frame 1:08: Style Inner Bevel, Technique Smooth, **Depth 1%**, Direction Up, **Size 1**, Soften 0, Use Global Light Off, Angle 120°, Altitude 30°, Highlight Screen white, Shadow Multiply black. Point the angle so the white streak is on the side opposite the shadow, and **push Highlight Opacity to max**.
4. Side glow: add a **Drop Shadow** layer style with **Color white**, **Blend Mode Normal**, aimed at the lit side. Frame 2:00 (TopShape-2): Drop Shadow white Normal, **Angle 359°, Distance 8, Size 9**, together with Bevel **Depth 1%, Size 1, Angle 164°, Highlight Opacity 100%, Shadow Opacity 51%**.
5. Copy and paste the layer styles to every element.

**T2: blueprint lines (2:07-3:05)**
- Pen tool, **stroke-only medium-grey** line across the comp. **Trim Paths** Start or End 0→100 to draw it on.
- Add a **Repeater** for copies and set the repeater Position to space them. When you paste Trim Paths, set **Trim Multiple Shapes = Individually** so each copy draws separately.
- Parent everything to a null and animate the null's **Scale + Rotation** to roll into the scene.

**T3: colourful stroke text (3:30-4:43)**
- Colour each letter separately. Pen-trace one letter (stroke only) with the width bigger than the letter, then **track-matte the stroke to the text** so the stroke only shows inside the letter. Trim Paths to animate it fully or halfway.
- "Leading block": duplicate the outline and trim it short so it becomes a small block. Give it the layer styles, and a black duplicate with Radial Fast Blur as its shadow.

**T4: glass on a white background (4:43-6:56)**
1. Use a light grey background, not pure white.
2. The shadow is a black duplicate with **CC Radial Fast Blur** and its **opacity lowered** for a softer shadow.
3. Glass layer: **Bevel and Emboss** first, then **Advanced Blending > Fill Opacity 0%** so only the layer styles render. Use a small size and depth and mix the opacities until the edges read as black/white glass edges. He stresses there are "no definite settings".
4. Add an **Outer Glow** (white, larger size) for a glow around the white edges, and an **Inner Glow** (white, larger size) for an inner white falloff.
5. Duplicate the original shape and remove its styles. Use it as a **track matte for an Adjustment Layer** that carries **Gaussian Blur** (defocus what sits under the glass) and **Curves** (brighten slightly).
6. Frosted glass: import a **texture image** and add **Compound Blur** on the adjustment layer with **Blur Layer = the texture**. Tune the Maximum Blur.

**T5: PNG cast shadows (6:56-7:45)**
- Duplicate the background solid and make it and the PNG 3D. Lower the solid under the image (rotated into a floor (inferred)) and scale it up.
- Add a **Point Light** with **Casts Shadows on** and **Falloff Smooth**. Its position sets the shadow direction.
- Floor **Accepts Shadows = Only**. Then raise the **falloff settings and Shadow Diffusion** for soft, realistic shadows.

### "Premium" phrases
- "the secret to great motion graphics is sometimes truly all in the small details" (0:00)
- "clean, premium look in moments" (0:17)
- "greatness lives in the darkness" (0:51)
- "we just need to dial things down ... set the size to one" (1:03)
- "using a drop shadow to create a glow" (1:54)
- "this background is not pure white. It's just like a light gray" (4:52)
- "set the fill opacity to 0% ... only the layer styles will appear" (5:16)
- "shadow diffusion to add realistic shadows" (7:37)

---

## Video 4: "How Apple Makes Motion Graphics Look So Good (After Effects)" (DJAR4m4l_PY, 7:54)

### What the finished pieces look like
- **Hero (0:12).** An endless spiral / helix of thin white discs (a slinky / spring form). Each disc is a **white terrazzo** material (grey speckles) with a **light-grey rim stroke**. It sits on a **light grey (not white)** background that the edges softly bloom into. Lighting is soft, flat and wrapping, with gentle self-shadowing between the discs. Type is small and Apple-like: top-left "Premium Motion" (regular) over "**Graphics.**" (bold, with a full stop) at about 3% of frame height, and a tiny two-line credit bottom-left. The object fills about 70% of the frame and bleeds off the bottom edge.
- Variants (5:58-7:40): a dense random field of the same discs, a ring of discs with a **bounce**, extruded square slabs, an **extruded Apple logo** in red on a terrazzo disc, and a large white perforated fan / shell form (7:35).

### Build steps
**Loopable object (0:18-1:50)**
1. **Cylinder mesh** layer: **X Rotation 90°**, **Radius and Height ≈ 10**, which makes a thin disc.
2. Pre-compose. Make the pre-comp 3D and click the **cog icon** so the 3D info carries over (Continuously Rasterize).
3. Raise the **Anchor Point** to the top of the comp (this sets the loop radius). Make about **19 duplicates**. Select them bottom to top, then **Ctrl+Alt-drag Z Orientation** to close the circle.
4. **Y Rotation 45°** for the "Infinity War loop style".
5. Parent everything to a **3D null**, scale it, and add **Z Rotation expression `time*20`** so it spins forever.

**Apple lighting (2:22-2:50)**
- Start with an **Environment Light**. Assign **a bright, flat HDR or image** to **Light Source** (frame 2:40: an `.exr` file "Winter…" as the source). Rotate it to judge the shadows and raise the intensity slightly.

**Texturing (2:50-4:21)**
- Select the 3D object and open the **Properties panel > Material**. Search Adobe's free materials and pick a **terrazzo Substance (.sbsar)**. Frame 3:25: terrazzosubstance001.sbsar, Resolution 1024, Scale 2, Roundness 1, **Roughness 0.25**, Normal intensity 0.25, Material Assignment Projection **Proportional**, Scale 22%.
- **Displacement 0%**. Texture **background colour light grey** ("Don't make it pure white") and **accent colour dark grey**. Scale the texture down for finer detail.
- **3D rim stroke:** a circle shape with stroke only, sized to match the disc. Make it 3D, add **Extrusion Depth** (large enough to overlap the disc), **Bevel Style Convex**, Stroke Width **10-15**, stroke colour **light grey, not pure white**. Use the Orbit tool to line it up on the side and match it in Z.

**Secret lighting tricks (4:21-5:14)**
- A **Spot Light** pushed back in Z so it edges out from the middle. Raise the intensity until light is subtly seen only around the edges.
- A **duplicate Spot Light** placed to the side and back in Z, so it hits the sides but not the middle. Frame 4:59 (Spot Light 2): Position **2840, 540, 1593.3**, **Intensity 536%**, Cone Angle 90°, Cone Feather 50%, **Falloff Smooth, Radius 1270**, Falloff Distance 500, **Casts Shadows Off**.
- In his words, this "helps wrap light from the back". The light-grey background motivates it.

**Effects / finishing (5:14-5:50)**
- An **Adjustment Layer > Glow**. Default glow blows out a light background, so **max out Glow Threshold (100%)** and then raise **Glow Radius** until the edges subtly blend into the background (frame 5:29: threshold 100%, radius 10 while he is still adjusting, intensity 1.0, Composite Behind, Add).
- Then **Noise ≈ 2%** ("my personal touch"). This is the only grain/texture finishing in all 5 videos.

**Make anything loopable / 3D (5:50-7:54)**
- Move the object to a corner with the **Anchor Point** (not Position), duplicate it 100+ times, and use **Ctrl+Alt stagger** on Y Rotation, Anchor and Position for a random layout. Parent to a 3D null.
- Renderer options: **Fit to Scene** (casting box) for the shadows. Re-tune the glow and spotlights for each scene.
- Square variant: position-offset the duplicates. The **bounce** is an Anchor Point animation while Position slides.
- Real logos: SVG/AI file > **Create Shapes from Vector Layer** > make it 3D > Extrusion Depth.
- **Metallic look:** raise **Specular Shininess** on an extruded stroke.

### "Premium" phrases
- "we need like a bright flat HDR or image for our light map" (2:28)
- "Don't make it pure white." (3:18)
- "one great material is all it takes to change the design" (3:25)
- "make the light be subtly seen just around the edges" (4:35)
- "helps wrap light from the back" (5:06)
- "max out the glow threshold to fix the overexposure" (5:23)
- "I would use a light noise effect of say 2%" (5:31)

---

## Video 5: "The Secrets to High-End Motion Design in After Effects" (C6eHFmtKS7U, 10:09)

### What the finished piece looks like
- **Hero (0:21, 7:25).** An isometric-style miniature **blue-and-white city**: a white rounded-block ground, blue roads with white road markings, a white **three-layer rounded city-block base** (plate + wider plate + thick stroke ring), blue water tower, blue/white buildings, trolleys, cars, blue rounded trees, benches and traffic lights. The palette is two colours plus grey, with matte (roughness 100%) materials. **Strong, contrasty environment-light shadows** come from an urban HDR, and **shallow depth of field** blurs the foreground and background. The camera is high and angled, orbiting or pushing in. There is no on-screen type. The detail density makes it read as "high-end".

### Build steps (his 9 numbered steps)
1. **Lay it out (0:13).** Floor: use the **Plane** tool to draw a huge rectangle, **X Rotation 90°**, **Y Position = comp height (1080)**, scale way up. Material **Roughness 100%, Metallic 0%** "to really get that true exact color". Bases: use the **Rounded Rectangle** tool, not mesh tools ("easily adjust the roundness"). Make it 3D, rotate it 90°, add a little **Extrusion Depth**, and lower its Y so it clips into the floor.
2. **Angle it (1:35).** Add a camera parented to a **3D null**. Dolly out and rotate with the camera tools, and fine-tune the angle with the null's rotation. Fixing the angle early sets the scale of the scene.
3. **Build your bases (2:06).** Main base **1200 px**. Duplicate it with a **larger base size**, lowered to sit on the floor (a second step of depth). Then duplicate again as **stroke only**, **Stroke Width 100**, larger again. Together these make "multiple layers of depth on what would be considered a single object." Work in **two views (one Top)** with **Draft 3D + Extended Viewer** to lay out the city blocks.
4. **Central 3D objects (3:57).** Import free **OBJ/GLB/glTF/FBX** models (Adobe Stock). Start with one **central master model**. Set **Y = 1080** on every model so it stands on the floor, and scale as needed. Place a few small models around it.
5. **Light early (5:01).** Use an **Environment Light with shadows**. Adjust its Y rotation to angle the shadows toward the camera. Attach a **high-contrast free HDR** to **Source**: "the shadows become more contrasted". Frame 5:34: Source **Urban.exr**, **Intensity 137%**, Casts Shadows On, **Shadow Darkness 100%**. Every object, including shape layers, has shadows enabled, and the **floor has Casts Shadows Off**.
6. **Add all the 3D (6:00).** Work in Draft 3D. Duplicate and reuse objects "like video game development", but **scale and rotate them for variety**, and add objects **just outside the camera view** so camera moves reveal more. "the more detail ... the more valuable your overall composition becomes" (6:43).
7. **2D graphics in 3D (6:53).** Road markings: a rectangle with a **Repeater** plus Transform: Repeater for spacing, made 3D, rotated 90°, with **Y = 1079** (1 px above the floor). **Casts Shadows Off** on 2D graphics. If shadows don't show when they should, restart AE.
8. **Colours and materials (7:56).** Click the material icon > Adobe community assets > a **metallic-roughness PBR** material, then recolour it. You can apply materials per part of a model. **Unlink** duplicates a shared material so you can edit it independently. You can also recolour models in **Adobe Dimension** and re-save as glTF/OBJ, and they update in AE.
9. **Animate + finish (8:58).** Keyframe the position of the cars. For a stop, set the last key to **Easy Ease (F9)** and smooth it further in the **Graph Editor**. Keyframe the camera null's rotation to **orbit the scene centre**, or keyframe the camera Position and Point of Interest. Camera **Depth of Field**: frame 9:35 shows **Zoom 2666.7 px (39.6° H), Focus Distance 2500 px, Aperture 62 px**, Near/Far Blur 100%. "focus distance is your friend". **Renderer Options**: high Quality is not needed (frame 9:56: Quality 10, Environment Light Shadows Resolution **Double (128 MB)**, **Smoothness 11**). The key setting is **Casting Box Size ≈ the size of the whole scene** (there is also a Fit to Scene button).

### "Premium" phrases
- "set the roughness to 100% and the metallic to zero" (0:52)
- "create multiple layers of depth on what would be considered a single object" (2:27)
- "the subtle design tricks is everything when it comes to motion graphics" (2:43)
- "lighting is like the most important thing" (4:53)
- "the shadows become more contrasted and the overall composition changes by a lot" (5:25)
- "the more detail that you get, the more valuable your overall composition becomes" (6:36)
- "focus distance is your friend to perfectionize the scene" (9:34)
- "Casting box size ... should be set to the size of the overall scene" (9:56)

---

## STYLE SYSTEM: the rules that turn a flat scene into the Sonduck look

Applied together, these replace "flat shapes on a plain background" with **objects that have thickness, sit on a surface, receive real light and cast real shadows, are seen through a lens, and live in a detailed world.**

**Depth and geometry**
1. **Everything is a 3D layer on the Advanced 3D renderer. Nothing important stays 2D.** (V1 6:01 "This is how we create depth."; V2 0:45, 1:32)
2. **Give every card or shape physical thickness.** Use Extrusion Depth (around 10) with **Bevel Style Convex** for rounded edges. Put UI or text on the face at **Z = -1** (and on the back at Z = extrusion + 1, flipped horizontally). (V1 7:10-7:33; V2 2:03-2:20; V4 3:50)
3. **Stack one object from 2-3 layers.** Use a plate, a wider plate under it, and a thick stroke ring (Stroke Width 100) so a single element has built-in depth steps. (V5 2:12-2:51)
4. **Spread layers in Z and use proportional stagger** (Ctrl/Cmd+Alt-drag on Rotation, Anchor and Position) for rings, spirals, staircases and fields of 20-100+ copies. **Pivot from a far Anchor** (Z 2000-5000), not by moving Position. (V1 0:49-4:14; V4 0:51-1:21, 6:05)
5. **Put the object on a floor.** Use a solid or plane rotated X 90° at Y = comp height. Objects sit at the same Y, 2D decals at floor Y - 1. Use **Accepts Shadows = Only** when you want a shadow without a visible floor. (V2 0:52-1:06; V3 7:04-7:29; V5 0:30, 4:36, 7:21)

**Light and shadow (his #1 point)**
6. **Always light with an Environment Light that casts shadows**, and add a lighting **HDR/EXR image as its Source**. Use a bright, flat HDR for clean Apple product looks, a high-contrast one for punchy shadows, or a low-sun one for warm, long-shadow scenes. Intensity is about 100-137%, Shadow Darkness 100%. (V4 2:28; V5 5:02-5:34; V2 6:23-6:38)
7. **Light the scene before you finish the layout.** "lighting is like the most important thing" (V5 4:53; V2 6:15)
8. **Add rim/edge light with Spot Lights placed behind and to the side** (Smooth falloff, Radius about 1270, Casts Shadows Off, high intensity about 536%). Light should just wrap the edges and leave the middle alone. (V4 4:27-5:06)
9. **Control which layers take light.** UI/graphic layers get **Accepts Lights Off** (exact brand colours) and Casts Shadows Off when shadows get messy. Floors get Casts Shadows Off. All 3D objects get shadows on. (V2 1:06, 2:36; V5 5:40, 7:37)
10. **Shadow quality:** in Renderer Options set the **Casting Box Size to the whole scene** (or Fit to Scene), with Shadows Resolution Double and Smoothness about 11. Raise Shadow Diffusion for soft, realistic shadows. (V5 9:41-9:56; V2 6:53; V4 6:35; V3 7:37)

**Materials and texture**
11. **Use a real material, not a flat fill.** Apply Substance/PBR materials from the Properties panel (terrazzo: Roughness 0.25, Displacement 0, light-grey base, dark-grey accent, texture scaled down). For pure flat colour use Roughness 100% / Metallic 0. Add reflectiveness with **Specular Shininess** (about 79%, Metal 100% on plates). (V4 2:58-3:25, 7:32; V5 0:52, 8:07; V2 2:44)
12. **Never use pure white**, not for backgrounds, strokes or texture bases. Use light grey so glow and highlights have headroom. (V3 4:52; V4 3:18, 4:11, 5:15)
13. **2D-only "depth kit" (no 3D needed):** shadow = black duplicate + **CC Radial Fast Blur 90-95**, aimed by its centre/anchor. Edge = **Bevel and Emboss, Size 1, Depth 1%, Highlight Opacity up to 100%**. Rim glow = **white Drop Shadow, Normal blend, distance 8, size 9**. (V3 0:33-1:54)
14. **Glass = layer styles with Fill Opacity 0%** (Bevel + white Outer Glow + white Inner Glow), plus a matted Adjustment Layer with **Gaussian Blur + Curves**. Frost it with **Compound Blur driven by a texture layer**. (V3 5:16-6:52)

**Camera and motion**
15. **Shoot through a real camera.** Use a camera parented to a 3D null and orbit or push in by animating the null's rotation (turntable) or Position + Point of Interest (Dolly Towards Cursor). Set the angle early. (V2 1:14-1:23; V5 1:39-2:03, 9:12-9:20; V1 6:16-6:24)
16. **Depth of field always on**, set to a shallow focus: Zoom 2666.7 px (39.6° H), Focus Distance on the hero, Aperture 25-62 px. Turn **Motion Blur** on for 3D moves. (V2 6:47 and frame; V5 9:27-9:41 and frame; V1 6:30-6:37)
17. **Ease every stop:** F9 Easy Ease on the last key, then smooth it in the Graph Editor. Loop secondary motion forever with **`time*N` rotation** or **loopOut** so the frame never goes static. (V5 9:06-9:12; V4 1:45; V1 1:29, 5:04)

**Detail density and finishing**
18. **Fill the world.** Add real 3D models (OBJ/glTF/GLB/FBX, free from Adobe Stock), reuse them with varied scale and rotation, and extend them past the frame edge so camera moves keep revealing detail. Use expressions for mass scatter that keeps a clear radius around the hero. (V2 3:35-6:06; V5 4:06-6:43)
19. **Finish with an adjustment layer:** **Glow with Threshold 100%**, radius raised until the edges melt into the light-grey background, then **Noise ≈ 2%**. (V4 5:15-5:41)
20. **Small, sparse, editorial type next to a big rich object.** Small top-left title with a regular/bold pair and a full stop, tiny corner labels, lots of air (frames V4 0:12, V3 0:10). Hero words are only big when they *are* the object (extruded or stroke-animated). (inferred from frames, not narrated)

### Native-AE-only versions (no paid plug-ins assumed)
Everything in rules 1-20 is already native AE 2026. Specifically:
- **Extrusion, bevels, real shadows, environment light + HDR:** Advanced 3D renderer (replaces Element 3D for this look).
- **3D models and materials:** native OBJ/glTF/GLB/FBX import + Properties-panel Substance/PBR materials and Adobe community assets (replaces Element 3D / C4D).
- **Glow:** native **Glow** with Threshold 100% and a wide radius. For a softer, Deep Glow-like bloom, stack 2 Glow effects with different radii (inferred, not in these 5 videos).
- **Grain:** native **Noise 2%** (V4). **Add Grain** is also native (inferred, not used here).
- **Shadows without 3D:** **CC Radial Fast Blur** (built-in CC effect).
- **Glass / frost:** Layer Styles + **Gaussian Blur**, **Curves**, **Compound Blur** (all native).
- **Line draws:** Shape layers + **Trim Paths** + **Repeater** (replaces Saber-style strokes for this look).
- **Scatter:** expressions (`seedRandom`/`random`) instead of Plexus / particle plug-ins.
- **Chromatic aberration:** **not used in any of these 5 videos.** If wanted, native options are a Channel-shift via **Shift Channels** + Transform per channel, or AE's newer built-in chromatic-aberration-style effects (inferred, not from Sonduck).

### What these 5 videos do NOT show (so do not attribute to him)
No colour grading pass (no Lumetri/Curves grade on the final, except Curves inside the glass), no vignette, no chromatic aberration, no light leaks, and no paid plug-ins. His richness comes from **3D thickness + HDR lighting + real cast shadows + materials + depth of field + detail density**, not from post effects.
