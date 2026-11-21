# After Effects Recipes

Step-by-step techniques from the Apple-style animation lesson. Software: Adobe After Effects.

Contents: text slide-up, word-by-word reveal (manual), word-by-word reveal (Text Animator), bevel and emboss, glassmorphism, drop shadow.

## Text slide-up

1. Add **Position** keyframes to the text layer.
2. On the start keyframe, offset the text toward the side it should come from (down, up, left, or right). The lesson example slides up from below.
3. Apply **easing**: select the keyframes, Easy Ease, then refine the curve in the Graph Editor.
4. Add a **rectangular mask** so the text is hidden until it moves into view, instead of being visible before the animation starts.

## Word-by-word reveal, manual method

1. Add the text and split each word onto its own layer.
2. Keyframe **Position** on each word as in the slide-up recipe.
3. Optional: add **Opacity** keyframes and **stagger** the start time of each word.

## Word-by-word reveal, Text Animator method (about 30 seconds)

1. Add a text layer.
2. On the text layer click **Animate**, then add **Opacity** and **Position**.
3. Set **Position** Y to 100 and **Opacity** to 0.
4. Open the **Range Selector**, then **Advanced**.
5. Set **Based On** to **Words**.
6. Set **Shape** to **Ramp Up**.
7. Set **Ease High** to -50 and **Ease Low** to 100.
8. Keyframe the **Offset** across its full range so the words animate in one by one.

Verify: the transcript's spoken offset values were "100 to 100", which is almost certainly **-100 to 100**. Check this in After Effects, since the words should travel from fully hidden to fully shown.

## Bevel and Emboss

1. Right-click the layer, choose **Layer Styles**, then **Bevel and Emboss**.
2. Works on text, logos, and most layers. Experiment with the settings and keep the result subtle.

## Glassmorphism (frosted glass panel)

1. Create a **shape layer** for the panel (rounded corners).
2. Turn on **Adjustment Layer mode** for that shape layer and add **Fast Box Blur**. Raise **Blur Radius** to taste.
3. **Duplicate** the layer.
4. On the duplicate:
   - disable the **Fill**
   - add a **white Stroke**
   - turn **off** Adjustment Layer mode
   - **remove** the Fast Box Blur
5. Set the duplicate's **blend mode to Overlay** and lower **Opacity to about 30%**. This makes the glass border.
6. **Parent** the stroke layer to the main shape so they move together.

Important: the blur only affects what is behind the panel. Over a solid background it will look transparent, so place it over a colorful or detailed background.

## Drop shadow

Add a drop shadow to make elements stand out. Keep it very subtle so it stays Apple-like.

## Related notes

- Use **null objects** to parent and control groups of UI elements together.
- Shape layers can **morph** between shapes by keyframing the **Path** property.
- Sound effects: search subscription sound libraries for UI click, whoosh, pop, and soft swipe, and match their smoothness to the animation.
