---
name: apple-style-motion-graphics
description: How to design and animate clean, minimal, premium "Apple-style" motion graphics and UI animation, with step-by-step Adobe After Effects techniques. Use this skill whenever the user wants Apple-style, Apple-like, keynote-style, product-launch, SaaS-style, or clean minimal UI animation, kinetic or animated text reveals, glassmorphism or frosted-glass panels, rounded UI panels, or smooth subtle motion for ads and videos, even if they never say "Apple". Also use it when planning, reviewing, or critiquing motion graphics for a video, writing animation direction for an editor, or asking how to do a specific After Effects effect (text slide-up, word-by-word reveal, glass blur, bevel, drop shadow).
---

> Kit note (Ryan): for Ryan the font is **Inter** (not SF Pro), the background white, the accent orange, and soft drop shadows ARE wanted on panels (his request). Glassmorphism and bevel were never used on his videos; leave them out unless asked. `ryan-channel-style` wins over this skill.

# Apple-Style Motion Graphics

The Apple look comes from five things working together: a restrained color palette, one font family, generous spacing in a centered layout, subtle quick animation, and small finishing touches (shadow, glass blur, bevel, sound). The style is in high demand for ads and content because it reads as premium and trustworthy.

Two working rules shape everything below:

- **Build the static layout first, then add motion.** Animating a layout that is not yet clean just makes the mess move.
- **Start simple and add complexity later.** Restraint is the whole look.

Source: a cleaned-up YouTube tutorial on After Effects. It does **not** cover 3D animation with camera motion, so do not claim that technique comes from this skill.

## The five ingredients

### 1. Color
- Background is **white, black, or very light gray**.
- Avoid loud or complementary color schemes. Apple rarely uses them.
- Keep one clean palette for the whole project. Use color only for emphasis.
- In After Effects, make the background a Solid layer in one of those colors.

### 2. Typography
- Apple's family is **SF Pro Display**.
- **Bold** for titles and headings, **Regular or Medium** for subheadings and small text.
- A white background plus this font already reads as Apple.
- Stick to one font family throughout. If SF Pro is not available to the user, suggest a clean neutral sans as a stand-in (this fallback is an addition to the source lesson, not part of it).

### 3. Shapes and UI panels
- Build panels with **shape layers** and **always round the corners**.
- One shape layer can morph into another by keyframing its path.
- Add icons, numbers, and text on top, and use **null objects** (parenting) to move groups of elements together.

### 4. Spacing and layout
- Leave breathing room. Nothing should feel cramped or accidental.
- Strip every design to its simplest form.
- Keep the main layout **centered**. An off-balance layout leaves the viewer unsure where to look, and attention drops.
- Finish the layout before animating.

### 5. Motion
Motion is **subtle, smooth, and quick**. Nothing flashy or dramatic. Every keyframe gets easing (Easy Ease, then refine in the Graph Editor). The main patterns:

- **Text slide-up:** offset the text in the direction it enters from, ease the keyframes, and hide it with a rectangular mask so it reveals cleanly.
- **Word-by-word reveal:** either split words onto layers and stagger them, or use a text animator with Position and Opacity.

Exact steps for both are in `references/after-effects-recipes.md`.

## Finishing touches

- **Drop shadow:** helps elements stand out. Keep it very subtle.
- **Bevel and Emboss:** works on text, logos, and most layers. Experiment with settings.
- **Glassmorphism:** frosted-glass panel made from a blurred adjustment-layer shape plus a faint white stroke overlay. It only blurs what is behind it, so put it over a colorful or detailed background. On a solid background it just looks transparent.
- **Sound design:** smooth visuals need smooth sounds. Search libraries for UI click, whoosh, pop, and soft swipe. Match each sound to its animation.

Recipes for bevel and glass are in `references/after-effects-recipes.md`.

## Checklist before calling it done

- Background is white, black, or very light gray
- One font family, bold titles, regular or medium body
- Rounded corners on every shape
- Centered layout with generous spacing
- Layout was finished before animating
- Motion is subtle, smooth, quick, and eased
- Text reveals use a mask or per-word staggering
- Optional polish (bevel, glass, shadow) is restrained
- Sound effects match the smoothness of the animation

## How to use this skill

- **If the user is working in After Effects**, give them the exact steps from the recipes file, in order, using the effect and property names as they appear in the app.
- **If the user is directing or reviewing motion in any tool**, apply the principles (palette, spacing, easing, subtlety) and say which of the five ingredients a problem violates.
- **If the user wants this look in code or another tool**, translate the principles rather than the After Effects UI steps: same palette, rounded shapes, centered layout, short eased movements, staggered text.
- Be upfront that you cannot operate After Effects yourself. Provide precise instructions and values for the editor to apply.
