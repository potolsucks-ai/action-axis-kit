# SonduckFilm (Joshua Noel): how his motion graphics are built and why they look rich

Source: full YouTube transcripts (the "Show transcript" panel on each watch page) plus 6-10 paused frames per video. Studied 2026-12-10.
Timestamps are mm:ss in the source video. Quotes are short (15 words max). Anything marked (inferred) is my reading of a frame or a conclusion, not something he says.

Paid plug-ins: **none are used in any of the 5 videos.** Everything is native AE: CC Particle World, CC Radial Fast Blur, CC Radial Blur, CC Ball Action, CC Vignette, Add Grain, Noise, Glow, Posterize, Wave Warp, Motion Tile, Fog 3D, Roughen Edges, Gradient Ramp, Puppet, the 3D Camera Tracker and lights. The only third-party items are his own Motion Duck asset packs: snow and ink-brush transitions (V1 8:26) and the fire asset in V3's free project (V3 6:57). The side panel visible in every screen recording is Motion Duck's template browser. It is not used to build the effects.

---

## Video 1: "Make Documentary Style Motion Graphic Stories in After Effects" (Br_BS5I4E9Y, 8:36)

### What the finished piece looks like (frames at 0:13, 0:17, 7:35, 8:33)
- **Subject:** illustrated history chapters ("THE GREEKS", "THE PROPHETS", "THE ROMANS", "ANTIQUITY / 800 BC - 400 AD"). Each one is a flat vector illustration (soldiers with spears and shields, figures on a donkey, crowd hands) broken into **many depth planes**.
- **Palette:** monochrome warm orange to burnt-umber to black. Every layer is a shade of one hue, with darker shades in the foreground and paler, hazier shades in the background. It reads like aerial perspective (inferred).
- **Depth:** about 4-6 planes. Silhouetted figures and hands sit in the near foreground (out of focus), the hero figures in the middle, and pale hills or mountains far back. The camera dollies through, so the planes slide at different speeds (parallax).
- **Texture and finish:** visible film grain over everything, falling snow or dust specks, a soft dark vignette at the edges and slight posterised banding. It looks printed, not vector-clean (inferred from the frames).
- **Type:** condensed bold sans in all caps, cream/white, about 12-15 % of frame height, centred in the upper third. A Gradient Ramp blends the type colour into the scene. The date subline is about a third of the title size, letter-spaced, directly under the title.
- **Open and close:** ink-brush wipe transitions (Motion Duck asset).

### Build, step by step
1. **Graphics (0:20-2:01).** Start from a vector (free EPS/AI, or from a designer).
   - In Illustrator: Layers panel > select all (circle icon); Artboard tool > set 1920x1080; scale the art to fit; Object > Ungroup; Layers menu > **Release to Layers (Sequence)**; drag the sublayers out of the parent layer; rename them; save as .ai.
   - In AE: import as **Composition** so each element is its own layer at comp size.
2. **Depth (2:08-3:04).** Make all layers 3D, using the **Classic 3D** renderer ("or you're going to have a bad time", 2:16). Hide the vector's own background.
   - Push the back layer (a hill) to **Z = 5000 px**, then **scale it back up** until it looks the original size from the camera.
   - Push each next layer back a little less than the last; closer objects get less Z.
   - "Master layers" (the hero front objects) stay at **Z = 0**.
   - Check the layout in 2 views (top view).
3. **Master comp + camera (3:42-4:38).** Put the scene comp inside a master comp; make that comp layer 3D and turn on **Continuously Rasterize** (collapse transformations) so the inner Z depth carries over.
   - Add any background in the master comp.
   - New **Camera, 50 mm preset**. Keyframe **Position + Point of Interest**, then use the **Dolly Towards Cursor** tool to dive into the scene.
4. **Chaining scenes (4:38-5:46).**
   - Put scene 2 in the same master comp, pushed forward/back in Z so the camera flies past it.
   - Hold the camera for about 1 s (duplicate keys), then dolly into the next scene.
   - **Easy Ease (F9) on all keys except the first set.** In the Graph Editor, drag the handles out a little: "silky smooth throughout the entire animation" (5:14).
   - To keep a slow move during the holds: a **3D Null parent for the camera**, with only the null's Z keyframed, "the camera will always move slowly" (5:38).
5. **Graphic extension (5:46-6:09).** If a layer edge shows: **Motion Tile**, Mirror Edges on, raise Output Width/Height. Or hide the edge with another object.
6. **Secondary life (6:11-6:40).** **Puppet Pin** tool: a few pins, move one to create keys, then Alt-click the pin stopwatch and add `loopOut("pingpong")`. Use this on several layers.
7. **Typography (6:40-7:16).** Type the text, make it 3D, place it in Z and scale it up.
   - If you use Orbit: Layer > Transform > **Auto-Orient > Orient Towards Camera**.
   - **Gradient Ramp** on the text "to help blend the colors of the text into the scene" (7:07).
8. **Depth of field (7:16-7:39).** In Camera Options: Depth of Field **On**, raise **Aperture** and **Blur Level**, set **Iris Shape = Octagon** "to get some better bokeh" (7:32), and **keyframe Focus Distance** through the move.
9. **Finishing adjustment layer (7:39-8:26).**
   - **Add Grain**: View Mode = **Final Output**, any preset, **lower Size**, **Monochromatic** on.
   - **Posterize** "to create an overall style that helps blend all the graphics" (7:55).
   - **Brightness & Contrast** with a **wiggle** expression for a flicker (value not stated). The frame at 8:20 shows the expression field reading `wiggle(...)` on Brightness.
   - **CC Vignette** to focus attention on the typography/centre.
   - Extras: snow overlay and ink-brush transitions (Motion Duck assets).

### Premium tricks he names
- "systematically push each layer back in your scene" (2:39)
- "don't forget to scale each layer back up" (2:55)
- "front objects ... master layers ... Z position depth of zero" (2:58)
- "make the composition layers 3D and click continuously rasterize" (4:03)
- "camera should fly by and reveal the depth" (4:34)
- "parent the camera to it ... adjust the Z position of the null" (5:36)
- "motion tile effect ... with mirror edges checked" (5:59)
- "gradient ramp effect to help blend the colors of the text" (7:07)
- "stepping up the iris shape to like octagon" (7:29)
- "posterize effect ... helps blend all the graphics together" (7:58)

---

## Video 2: "Make Motion Graphics Look Ultra-Realistic in After Effects" (2aGEW7vxihU, 7:35)

This video is about compositing graphics INTO live-action footage. It applies directly to talking-head videos.

### What the finished pieces look like (frames at 0:10, 0:20, 1:58, 3:56, 4:58, 7:28)
- **0:10, cosy room shot:** a woman on a sofa with a phone, warm pink/amber practical light and dark wood. Around her float **iOS-style notification cards** (Wi-Fi "You're online now", "Successful toast", a calendar app icon with a red badge, a location pin). The cards are **semi-transparent frosted light-pink/white rounded rectangles** that take on the room's warm colour; they do not look pasted on (inferred). Card text is small, about 2-3 % of frame height. Six or more cards surround the subject and none cover her face.
- **0:20, kitchen shot:** small speech-bubble labels pinned in 3D to real objects (jar, glass, milk bottle, plates, a mug), each in its own pastel colour (mustard, lilac, pink, green). The labels sit on the table plane and shrink with perspective.
- **2:42-4:22, 3D text:** chunky extruded white words ("No Way", "Cool", "Wow", "Yay") in the font **Bagel Fat One**, floating around a girl lying on a bed. A strong backlight matches the window behind her, and the front words are defocused by camera DOF.
- **5:05-7:30, real 3D object:** a 3D camera model on a table, with a real shadow cast onto the table by a shadow catcher, matched grade and noise.

### Build, step by step
**A. 2D graphics on footage (0:25-2:09)**
1. Precompose each graphic so it is one layer, and make it 3D.
2. Run the **3D Camera Tracker** on the footage and enlarge the target size. Shift-select the points where the graphics go > right-click > **Create Text Layers and Camera**.
3. If the text is invisible, scale the layers up. Scrub to check they stick.
4. **Copy the Transform of a tracked text layer and paste it onto the graphic.** Repeat for each graphic, then rotate or reposition to fit.
5. The step "most people" skip: switch the renderer to **Advanced 3D** and add an **Environment Light** with **Source = the footage layer**. AE then hides the footage, so turn that clip back on. The graphics are now lit by the shot's own colours ("way more natural", 2:00). The frame at 1:58 shows Light Type = Environment, Source = "Footage Example.mp4".

**B. 3D text fly-through with backlight (2:42-4:29)**
1. Track again; this time **Create Camera** + one text layer.
2. Raise the text's **Extrusion Depth** a little ("I don't want any fat text", 3:05).
3. Add the same Environment Light (footage as source) but **lower its intensity**.
4. Add a **Point Light** at a very high intensity, pushed far back in Z and slightly up, so it hits the back edges of the text. This matches the shot's backlight (3:27-3:48).
5. Duplicate the text and scatter it in Z around the scene. Optionally duplicate the point light below the text to light it from underneath.
6. Camera: **Depth of Field on** (works in Advanced 3D in the 2026 beta, he says), raise Focus Distance and Aperture "as the camera flies through" (4:15).

**C. Make any flat graphic 3D (4:29-5:05)**
- Inside the graphic's comp, make the source layers 3D, raise **Extrusion** on the background plate and set **Bevel Style = Convex**.
- In the main comp, make the layer 3D + Continuously Rasterize. Result: "that nice little light wrap" (4:35).

**D. Real 3D objects with shadows (5:05-7:31)**
1. Use your own extruded/bevelled mesh with a 2D logo on top, or a real 3D model.
2. In the tracker, select a **plane** of points > right-click > **Set Ground Plane and Origin**, then **Create Shadow Catcher, Camera and Light**. This makes a floor solid that only receives shadows, at origin 0.
3. Change the created point light to an **Environment Light**. Study the real shadows in the shot (the light here comes from behind, so the shadow falls forward onto the table).
4. Scale the shadow catcher up, then rotate the environment light until the shadow direction matches. Dial in **Intensity** and **Shadow Darkness**.
   - "the default source is sometimes better" for shadows (6:44).
   - Shadow options: adjust the **casting box size** / **Fit to Scene**.
5. Adjust the mesh's **Roughness** and **Metallic** values.
6. Grade the object only: an adjustment layer **matted to the 3D object** with **Curves** + **Color Balance**.
7. Finish with the **Noise** effect to match the footage grain, "your 3D model will be perfectly clean without it" (7:25).

### Premium tricks he names
- "most people would just call it a day" (1:41), then the Environment Light step
- "select a light source and set it to your footage" (1:52)
- "a point light with a ridiculously high intensity" (3:32)
- "push the light back ... to hit the back end of the text" (3:41)
- "setting the bevel style to convex" (4:47)
- "it's all about the shadows, baby" (5:10)
- "replicate that here in After Effects" (6:16), meaning copy the real shadow direction
- "my absolute go-to effect is the noise effect" (7:22)

---

## Video 3: "Make Cinematic Motion Graphic Stories in After Effects" (f3O1aWNTKNQ, 9:41)

### What the finished piece looks like (frames at 0:04, 0:14, 9:05, 9:32)
- **Scene:** a night forest. A girl in a bright **orange cloak**, hair and cloak blowing, holds a small fire. Around her are dark teal/navy tree trunks in several depth layers, foreground bushes and ferns, and falling leaves or particles.
- **Colour:** an almost monochrome deep blue-teal world with **one warm complementary accent** (the orange cloak and the yellow fire). Background trees are lighter and hazier, and foreground plants are near-black and blurred. The colour shifts with distance.
- **Light:** the floor is a radial Gradient Ramp, brightest in the middle, so the character stands in a pool of light. A CC Vignette darkens the edges and a low Noise sits on top.
- **Camera:** the camera spins 360° around the character (Y rotation on a parent null), with motion blur, DOF (blurred foreground ferns) and focus keyed on the character.
- **No text** in this piece.

### Build, step by step
1. **Stage (0:38-1:13).**
   - Floor: a very large 3D rectangle shape. Add **Gradient Ramp** with two darkish tones, **Ramp Shape = Radial Ramp** "so that the middle is the brightest point" (0:52). Set **X Rotation 90°**, lower it, scale it up.
   - Background: a solid in the same palette as the floor.
2. **Assets (1:13-2:14).**
   - Free vector EPS/AI > Illustrator: copy one element > new **1080x1080** document > paste, fit, centre > save as .ai.
   - Import as footage and turn on **Continuously Rasterize** (scales up losslessly).
   - Recolour with the **Fill** or **Gradient Ramp** effect to match the palette.
3. **Depth (2:14-3:18).**
   - **Pan Behind tool: anchor point at the bottom** of each object, so they sit on the floor and resize from the ground.
   - Make everything 3D and lower Y until each sits on the floor. Duplicate and push copies back in Z.
   - Populate background **and foreground**.
   - "changing the color of your objects ... can further enhance the depth" (3:01).
   - Master object (the character) stays at **Z = 0**.
4. **Camera setup (3:49-4:13).** Add a camera; use **Dolly Towards Cursor** to find the end framing. The bottom anchors let you animate **Rotation** for wind sway.
5. **Particles: blowing leaves (4:13-5:29).** Precompose the leaf. On a solid, add **CC Particle World**:
   - Particle > **Particle Type = Textured QuadPolygon**, **Texture Layer** = the leaf comp
   - **Size Variation 100 %**, **Max Opacity 100 %**
   - Producer **Radius X/Y/Z** increased
   - Physics > **Animation = Jet Sideways**, **Gravity** a small negative (leaves fly up), a touch of **Velocity** and **Resistance**
   - **Longevity** up, then set **Birth Rate**
6. **Wind on the character (5:29-7:04).**
   - Precompose and make it 3D; inside, set the comp size to match the image.
   - Pen-mask the hair or cloak **with an absolutely straight edge**.
   - Duplicate: the lower copy has the mask set to **Subtract**; the upper copy has the mask set to **None**.
   - **Wave Warp** with **Pinning = Right Edge**; tune Wave Height/Width.
   - Fix the seam: a **Transform** effect at the **top** of the stack moves the layer to the comp's right side, and the layer's own Position puts it back.
   - Repeat for each mask.
7. **Scene expansion for the camera (7:04-9:07).**
   - Precompose the groups (background trees, rocks + bushes) with Continuously Rasterize and duplicate them to fill empty areas.
   - **Orbit:** a 3D Null, camera parented to it, camera keys removed (unless pushing in), **Null Y Rotation keyed one full turn**.
   - Use **2 views (Top)** to fill behind and beside the camera.
   - "here's the biggest secret" (8:42): select every asset except floor and background > **Auto-Orient > Orient Towards Camera**, and do the same inside their precomps. Billboarding keeps the flat cut-outs facing the lens all the way round.
   - **Motion blur on.**
8. **Finishing (9:07-9:31).** Camera **Depth of Field** on, **Aperture** and **Blur Level** up, keyframe **Focus Distance** to hold the character. On an adjustment layer: **CC Vignette** "for lighting control" (9:27) + a low **Noise** effect.

### Premium tricks he names
- "we need to start with depth in mind" (0:36)
- "set this to a radial ramp so that the middle is the brightest" (0:52)
- "populate the background and even the foreground with objects" (2:55)
- "changing the color of your objects ... can further enhance the depth" (3:01)
- "keep your master object ... at a Z position of exactly zero" (3:09)
- "make sure there's an absolute straight edge with your mask" (6:02)
- "here's the biggest secret ... orient towards camera" (8:42)
- "And of course, turn on motion blur" (8:57)
- "CC vignette effect ... and throw in a low noise effect" (9:27)

---

## Video 4: "10 After Effects Motion Graphic Design Trends for 2026" (sxVMb-4VFyE, 9:52)

### What the pieces look like (frames at 0:12, 1:58, 3:45, 4:45, 5:32, 6:08, 6:50, 8:02, 8:40, 9:22)
- **Look 1 (flicker collage):** white/light-grey background; thick black bars at random angles carrying white condensed caps labels ("POWER OF FOCUS", "CREATE STYLE", "MOTION"), plus thumbs-up icons and a black 4-point sparkle. High-contrast black/white editorial collage.
- **Look 2:** the same labels scattered in 3D Z depth with DOF, with a slow wiggle drift around the centred hero label.
- **Look 3 (callout array):** on black, a fan of 1 px white lines radiating from one point, each ending in a small text label. Thin, technical, data-like.
- **Look 4 (product shadow):** a light-grey studio card: big black bold sans "Take A Break & Listen" on the left, a white headphone product photo on the right casting a **soft real 3D shadow onto an invisible floor**, and a small orange pill button.
- **Looks 5-7:** cream background, black geometric type "Design", a thin stroke oval with a 4-point star in the gap; a shape fan (rotational array); a fake-3D box with a pattern behind it.
- **Look 8:** an outline 3D wireframe box that grows (data point/bar).
- **Look 9:** large bold white "IDEA / CREATE NOW" with a seamless vertical scroll-text swap.
- **Look 10:** a cinematic **glowing gradient**: a sun-like yellow/orange disc blooming on black with radial blur streaks, noise and flicker.

### Build, step by step
1. **Flicker title (0:16-1:12).** A shape with fill + stroke the same colour, title on top. **Fill Opacity** keys: key, a few frames on, key, **+1 frame = 0 %**, a few frames on, key; then **`loopOut()`**. Match a **Fill** effect on the text to the same keys. Duplicate and resize into a collage.
2. **Static 3D (1:12-2:22).**
   - Shapes + titles, all 3D. **Camera parented to a 3D Null.**
   - Scatter the objects in Z; keep the main graphics centred.
   - On the null's Rotation: **`wiggle(0.5,5)`** "will move around the center of the scene" (1:55).
   - Camera **DOF** on, raise **Aperture**, keyframe **Focus Distance**, change the **Iris Shape**.
3. **Callout array (2:46-3:58).**
   - Pen line (Shift for straight), **stroke only, width 1**; **Trim Paths** End keyed to draw on.
   - Pan Behind: **anchor at the line's left end**. Centre text at the line end, parent the text to the line.
   - Duplicate and rotate around the shared anchor. Keyframe rotation + trim + text opacity, then **offset** the titles.
   - Optionally parent all lines to a null whose anchor sits where the lines meet, and animate the null's rotation.
4. **Real 3D shadow for a 2D image (3:58-4:45).**
   - Image layer 3D. A large rectangle shape, 3D, **X Rotation 90°**, set just under the image.
   - **Point Light** with **Casts Shadows On**, **Falloff = Smooth**, larger **Falloff Distance** and **Shadow Diffusion**.
   - Image: **Casts Shadows On**, **Accepts Lights Off**. Floor: **Accepts Shadows = Only**.
   - "that's how you integrate a product image into your scene" (4:42)
5. **Connected graphic (4:49-5:33).**
   - A stroke oval with Trim Paths, leaving a gap. In the gap, a **Star** shape with **Points 4**, tuned radii + roundness (a sparkle); key its Scale in.
   - Continual life: Rotation keys (hold, then +90°) with **`loopOut("offset")`** so it ticks every few moments.
6. **Shape array (5:33-6:13).** Anchor moved to one side (Ctrl/Cmd snaps it). Layer 3D, duplicate, **+45° each** to complete a circle. Parent to a 3D null and animate the null.
7. **Fake 3D box (6:13-6:53).**
   - A stroked box with Trim Paths behind a title. Duplicate it offset down-right, and pen two connecting lines (also trim-pathed).
   - A pattern from a **Shape Layer Repeater**, **matted to the back box**, "to add some further depth" (6:50).
8. **Outline 3D data box (6:53-8:08).**
   - Rectangle, **stroke 2**, anchor at the side, 3D. Duplicate and rotate **90°**; assemble the sides in **Top view**.
   - Top face: a duplicate with **Y size = X size**.
   - Parent all to a 3D null to change the perspective. Animate the **rectangle Y Size** (grow) and the Position of the top face.
9. **Seamless scroll text (8:08-8:49).**
   - Text animator with **Position** (Y down); **Range Selector Start 0 > 100 %**, keys Easy Ease (F9).
   - A duplicate title offset so the two slide up. A rectangle over the title area; **both texts track-matted** to it.
   - Duplicate the animator on the second title for extra lines.
10. **Cinematic glow gradient (8:49-9:49).**
    - A shape with a **Linear Gradient** fill and a bright stroke.
    - **CC Radial Fast Blur** with the centre at a top corner outside the shape, then **CC Radial Blur** with **Type = Fading Zoom** and a **wiggle** on Amount.
    - Adjustment layer: **Noise ~24 %**; **Glow** with **Threshold maxed** (100 %), **Radius ~300**; duplicate the Glow with a bigger radius and a high-value **wiggle** for flicker.

### Premium tricks he names
- "move forward by exactly one frame and set the opacity to 0%" (0:37)
- "wiggle 0.5, 5 expression to each of the null objects rotation" (1:55)
- "Of course, we'll use a stroke width of one" (3:00)
- "image has cast shadows set to on and accept lights set to off" (4:34)
- "set that rectangle floor ... to accept shadows only" (4:37)
- "loop out offset expression ... animate perfectly every few moments" (5:26)
- "mat the pattern to the back of the box" (6:45)
- "noise effect at around 24%" (9:29)
- "max out the threshold and set the radius to around 300" (9:35)

---

## Video 5: "Top 25 After Effects Motion Graphic Tricks You Should Know!" (YBeMmC43Q1U, 8:27)

### What the pieces look like (frames at 0:06, 1:16, 3:36, 3:53, 5:05, 5:52, 6:58, 7:20, 8:20)
- **0:06, opener:** an **all-white neumorphic set**. White extruded slabs and cubes float on a white gridded surface, each with **long soft grey shadows** falling down-left. Text: "Best" in a blue-grey serif italic over "skills" in a bold grey sans, white letters with a subtle bevel. The palette is light grey-blue on white. All the depth comes from shadows and bevel light, with no colour at all.
- **3:36, "NEOMORPHIC":** overlapping white circles with soft shadows on white, thin letter-spaced caps.
- **5:05, "Hyper REALISTIC":** a white UI-icon grid board with long shadows and black display type.
- **5:52:** the V3 forest scene with **Fog 3D** blending the depth.
- **6:58:** a glowing white ring loader with "LOADING" on black, softly bloomed.
- **7:20:** "TEXTURE" grunge type: grey stone texture inside rough-edged letters on dark grey.
- **8:20:** a "Thank You" slide with a video matted into custom shapes (orange blocks over a building photo).

### Build: the 25 tricks (with settings)
1. **Dots from a line (0:24).** Stroke > **+ Dashes** twice, **Line Cap = Round**, **Dash 0**, raise **Gap**.
2. **Dots on line ends (0:39).** Add a solid stroke inside the shape layer; Trim Paths shortens it; tune the Gap until only two end dots remain.
3. **Taper (0:58).** On open strokes, **Taper > Start/End Length** fades both ends.
4. **Carousel (1:12, tricks 4 and 5).** Anchor at the rotation centre, duplicate, then **Ctrl+Alt (Cmd+Alt) drag** to offset the copies proportionally. The same shortcut staggers layers in time.
5. **3D orbit (1:36).** Anchor moved up, layer 3D, **Y Rotation 90°**, duplicate with **Z Orientation** offsets; use the other orientation values to tilt.
6. **Face the camera (1:52).** **Auto-Orient > Orient Towards Camera.**
7. **Live puppet (2:07).** Select a puppet pin, hold **Ctrl/Cmd** and drag to **record the motion live**.
8. **Endless background (2:22).** **Motion Tile**, Mirror Edges on, animate **Tile Center** for a seamless loop.
9. **Graphic to particles (2:33).** **CC Particle World** on a solid, **Textured QuadPolygon**, **Texture Layer** = the graphic.
10. **White graphic that looks pro on a light background (3:20).** Layer Styles:
    - **Gradient Overlay** with two light to medium grey-bluish colours
    - **Bevel and Emboss** with **Shadow Mode = Screen**, **Shadow Color = White**, highlight and shadow **opacity both 100 %**
    - "that's like literally how to make any white graphic look pro" (3:36)
11. **Long soft shadow (3:45).** Duplicate the layer; the lower copy has no styles, is black (**Fill** effect) and gets **CC Radial Fast Blur** with **Amount ~100**. Its **centre point sets the shadow direction**; add a **Gaussian Blur** to soften it.
12. **Background dot texture (4:16).** **CC Ball Action** on a black solid, **Grid Spacing 3**, **Ball Size 7**.
13. **3D shadows (4:31).**
    - A 3D solid floor, **X Rotation 90°**, under the objects and scaled large.
    - A **Point Light** placed behind the graphics. Floor **Accepts Shadows = Only**.
    - Light: lower **Shadow Diffusion**/**Shadow Darkness**, **Falloff = Smooth** and tune it.
    - Graphics: **Accepts Lights = Off** so they keep their own colour.
14. **Effect clipped by the layer bounds (5:10).** Put **Grow Bounds** at the top of the stack.
15. **Auto focus (5:25).** Select the camera + the target layer > right-click > Camera > **Link Focus Distance to Layer**.
16. **Fog 3D (5:42).** On top of the precomposed 3D scene, to "help tie everything together" (5:50).
17. **Cleanest text reveal (5:58).**
    - Text Animator with **Position** (Y lowered) + **Opacity 0 %**.
    - Range Selector > Advanced: **Shape = Ramp Up**, **Ease High −50 %**, **Ease Low 100 %**.
    - Keyframe **Offset −100 % > 100 %**.
18. **Text on a path (6:22).** A mask > Path Options > **Path = the mask**; Reverse Path if needed; animate **First Margin**.
19. **Subtle cinematic glow (6:40).** On an adjustment layer, **Glow** with a slightly raised radius; then **duplicate the Glow with Radius just above 200**: "clean, subtle, cinematic glow" (6:57).
20. **Proper texture (7:01).**
    - Duplicate the texture layer and **track-matte it to black type/graphic**; add **Curves** on the texture to bring the title back.
    - On the matted layer, **Roughen Edges** with a **lowered Scale** for the grunge edge.
21. **Shy layers (7:23).**
22. **Motion-blur amount (7:38).** Composition Settings > Advanced > **Shutter Angle**.
23. **Pixelated precomp (7:54).** **Continuously Rasterize.**
24. **Custom media placeholder (8:08).** Pen/shape tool shape, then **matte the video/photo to it**.

### Premium tricks he names
- "set the line cap to a round cap" (0:28)
- "try using the taper length settings to help fade both edges" (1:01)
- "gradient overlay ... two light to like medium gray bluish colors" (3:23)
- "set the shadow mode to screen, the color to white" (3:32)
- "CC radial fast blur and set the amount to nearly 100" (3:58)
- "shadows ... are so important for motion graphics" (4:31)
- "set your graphics to not accept light so they remain unaffected" (5:05)
- "fog 3D effect ... help tie everything together" (5:42)
- "set the shape to ramp up, the ease high to like negative 50%" (6:06)
- "increase the glow radius to just above, you know, 200" (6:52)
- "lower the scale value to help blend your texture and graphic" (7:20)

---

## Why it looks rich and premium (common to all 5 videos)
Read across the videos (inferred synthesis; the source of each item is cited):
- **Nothing sits on one plane.** Every scene is 3D layers spread in Z, seen through a real AE camera that moves (V1, V3, V4 #2). Parallax is the main source of depth.
- **Light is placed, not implied.** Radial gradient floors, point lights behind objects for rim light, environment lights from the footage, and real cast shadows on shadow-catcher floors (V2, V3, V4 #4, V5 #11/#13).
- **One palette per scene, with value shifting by depth.** Monochrome worlds (orange in V1, teal with one orange accent in V3, white/grey-blue in V5). The colour changes with distance instead of adding new hues.
- **Finishing passes unify everything.** Grain or noise, a vignette, glow, posterize or fog, and flicker on brightness or glow. Clean vector art ends up looking like a filmed image.
- **Real material cues.** Extrusion and Convex bevel, Bevel and Emboss with a white screen shadow, Roughness/Metallic, texture matted into type, and frosted cards that take the footage's colour.
- **Constant gentle motion.** Null-parented camera drift, `wiggle(0.5,5)` on rotation, puppet pins with `loopOut("pingpong")`, `loopOut("offset")` ticks, particles, and wind with Wave Warp. The frame never freezes.

---

## STYLE SYSTEM: 18 rules that turn a flat scene into his look

1. **Build in Z, never on one plane.** Every element is a 3D layer. Push background layers far back (e.g. **Z 5000**), then each nearer layer a bit less, and **scale each one back up** to its framed size. (V1 2:30-2:58; V3 2:37-2:45)
2. **Hero at Z = 0.** The main subject (the "master layer") sits at exactly Z 0, centred, so the camera moves around it. (V1 2:58; V3 3:09; V4 1:43)
3. **Fill the foreground too.** Put near-camera elements (silhouettes, plants, blurred shapes) in front of the hero, not only a backdrop behind. Foreground plus DOF gives the strongest depth. (V3 2:52)
4. **Colour by depth.** Keep one hue family; change the value/colour of the same asset as it goes back (paler and hazier far, darker near). Add **Fog 3D** over the precomposed scene to tie the depths together. (V3 3:01; V5 5:42)
5. **A real camera that always moves.** Use a **50 mm** camera; animate Position + Point of Interest with **Dolly Towards Cursor**. Parent the camera to a **3D Null** and keep a slow Z (or Y-rotation) move on the null so it never fully stops. (V1 4:06, 5:31; V3 8:02)
6. **Smooth camera keys.** Easy Ease (F9) on every key except the first; pull the Graph Editor handles out a little. (V1 5:06)
7. **Depth of field on, with focus keyframed.** Raise Aperture and Blur Level, set **Iris Shape = Octagon**, and keyframe Focus Distance or use **Link Focus Distance to Layer**. (V1 7:16-7:32; V3 9:07; V5 5:25)
8. **Gentle ambient drift.** Add `wiggle(0.5,5)` on the camera-null rotation so the static 3D layout breathes. (V4 1:55)
9. **Light the floor, not just the objects.** A large 3D floor (X Rotation 90°) with **Gradient Ramp > Radial Ramp**, brightest in the centre under the subject, over a matching background solid. (V3 0:38-1:05)
10. **Real cast shadows.** Floor **Accepts Shadows = Only**; a **Point Light** with **Casts Shadows**, **Falloff Smooth**, a longer falloff distance and **soft Shadow Diffusion**. Graphics: **Casts Shadows On**, **Accepts Lights Off**. (V4 3:58-4:42; V5 4:31-5:05)
11. **Rim and backlight.** A very bright point light pushed far behind and slightly above extruded text or objects, matching the shot's back light. (V2 3:27-3:48)
12. **Graphics on footage take the footage's light.** Use the Advanced 3D renderer with an **Environment Light** whose **Source = the footage**, then re-enable the footage; match the shadow direction to the real shot. (V2 1:43-2:00, 6:02-6:37)
13. **Material on every shape.** Give it volume: Extrusion + **Bevel Style Convex** (V2 4:40), or **Gradient Overlay (two light grey-blues) + Bevel and Emboss (Shadow Mode Screen, white, 100 %/100 %)** for white objects on light backgrounds (V5 3:20-3:36). A long soft shadow comes from a black duplicate with **CC Radial Fast Blur ~100** + Gaussian Blur (V5 3:45-4:09).
14. **Texture inside the type and graphics.** Matte a real texture into the type, use Curves to bring the title back, and **Roughen Edges with a low Scale** (V5 7:01-7:20). Add a **Gradient Ramp** on titles to blend them into the scene colours (V1 7:07).
15. **Real imagery over drawn icons.** Use real footage, a product photo or a 3D model, composited with track + shadow + grade + noise (V2; V4 #4). Collect real/vector assets and recolour them with **Fill/Gradient Ramp** to the palette (V3 2:06).
16. **Secondary motion everywhere.**
    - Puppet pins with `loopOut("pingpong")` (V1 6:17-6:33)
    - **Wave Warp** wind on masked hair/cloth with a straight-edged mask (V3 5:36-6:42)
    - **CC Particle World** with a textured quad of a real asset (leaves, dust) (V3 4:32-5:21)
    - Snow/dust overlays (V1 8:26)
    - Rotation ticks with `loopOut("offset")` (V4 5:14-5:29)
17. **Finishing stack on one adjustment layer** (V1 7:46-8:19; V3 9:27; V4 9:24-9:46; V5 6:40-6:57):
    - **Add Grain**: Final Output, smaller Size, **Monochromatic**; or **Noise** low (~24 % for the glow look)
    - **Posterize** for a cohesive printed feel
    - **Brightness & Contrast** with a wiggle (flicker)
    - **Double Glow**: a small radius, then a duplicate at **Radius just above 200 to 300**, with Threshold high
    - **CC Vignette** to pull the eye to the centre and the type
18. **Motion polish.** **Motion blur** on, with the amount set via Composition Settings > Advanced > **Shutter Angle**. **Continuously Rasterize** every vector/precomp so scaling stays sharp. The cleanest text reveal: Position Y + Opacity 0 animator, **Ramp Up, Ease High −50 %, Ease Low 100 %, Offset −100 > 100 %**. (V3 8:57; V5 5:58-6:14, 7:38-8:01)

### Native-AE-only versions (no paid plug-ins)
In these 5 videos he uses **no paid third-party plug-ins**; everything above is native. The native stand-ins for things people usually buy:
- **Glow / bloom (instead of Deep Glow):** two stacked **Glow** effects on an adjustment layer: a small radius, then a duplicate at Radius 200-300, Threshold high. A `wiggle` on the second one's intensity/radius gives a flicker. (V4 9:32; V5 6:40)
- **Light rays and streaks (instead of Optical Flares/Saber):** **CC Radial Fast Blur** (centre outside the shape) + **CC Radial Blur, Type Fading Zoom** with a wiggled Amount, on a gradient-filled shape. (V4 9:08-9:24)
- **3D text and objects (instead of Element 3D):** native **Extrusion Depth + Bevel (Convex)** in the **Advanced 3D** renderer, with Environment and Point Lights, Roughness/Metallic, and imported 3D models. (V2 2:59, 4:40, 7:03)
- **Particles (instead of Trapcode Particular/Plexus):** **CC Particle World**, Textured QuadPolygon with a precomped asset. (V3 4:32; V5 2:33)
- **Fog and atmosphere:** **Fog 3D** on the precomposed scene. (V5 5:42)
- **Shadows:** **3D Camera Tracker > Set Ground Plane and Origin > Create Shadow Catcher, Camera and Light**, or a manual floor with Accepts Shadows Only. (V2 5:29-5:54; V4 4:07)
- **Grain:** **Add Grain** (Final Output, Monochromatic) or **Noise**. (V1 7:46; V2 7:22)
- **Background pattern:** **CC Ball Action** (Grid Spacing 3, Ball Size 7) or a **Shape Layer Repeater** matted behind an element. (V5 4:18; V4 6:45)
- **Edge extension and loops:** **Motion Tile** with Mirror Edges and an animated Tile Center. (V1 5:59; V5 2:22)

### How this maps to our talking-head business/finance/tech videos (inferred guidance)
- When graphics sit over the host's footage, use the V2 method: tracked 3D placement, an Environment Light sourced from the A-roll, matched shadow direction, Noise to match the camera grain, and frosted cards that take the room colour. That is the opposite of flat pasted boxes.
- For full-screen explainers, build a lit stage: a radial-gradient floor + background, the hero object (a real product photo, phone UI, chart as an extruded slab) at Z 0 casting a soft shadow, blurred foreground shapes, a slow drifting camera with DOF, then the grain, vignette and double-glow pass.
- For data, use the V4 outline 3D box (growing Y size) and the callout arrays (1 px lines, trim paths, offset labels) inside the same lit 3D space.
