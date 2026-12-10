---
id: website-scroll-tour
name: Website scroll / page tour
category: real
kind: full
use_when: host talks about a real website or landing page - "go to their homepage", "look how they sell it", "the pricing page says...", "scroll down and you'll see the testimonials", "four brands do this really well", "this is the site I built"
avoid_when: he names one single element on the page (use app-ui-zoom-callout); the site is not public or not the real one; a static claim with no page behind it
assets: a real full-page capture of the live site (stitched full-height screenshot at 1440 or 1920 px width, retina if possible) or a real smooth scroll recording; the exact section(s) he names; the site's real URL for the address bar
real_media: required
---

## References (2-4, REAL and VERIFIED - open each link)
- PremiumBeat - "Create an Animated Website Presentation in After Effects" - https://www.premiumbeat.com/blog/create-animated-website-presentation/ - n/a (article) - capture each part of the page as screenshots and stitch them in AE; the animated scroll is smoother than a recorded live scroll; the page is moved in 3D with rotation; callout titles move with the page.
- Remotion prompt gallery - "News article headline highlight" - https://www.remotion.dev/prompts/news-article-headline-highlight - n/a - a page screenshot gets a slow, subtle zoom plus a slight 3D rotation (about 15 deg overall) across the whole 5 s shot, highlight drawn behind the text so it stays readable.
- YouTube (Amboras client reference) - "Build $10,000 Websites using Claude Code (Ultimate Guide)" - https://www.youtube.com/watch?v=VMvZuhcDdnw - ~0:07 (from the client's note, timestamp not re-verified by me) - four real stores, one per screen quarter, each scrolling.
- Screen Studio - product page - https://screen.studio - n/a - recording inset with padding on a background with an adjustable soft shadow.

## Look (1920x1080, 25 fps)
- Layout: browser window 1500x940 centred (x 210-1710, y 70-1010), radius 14 px. Top 44 px = minimal browser chrome (three neutral dots + address bar with the real domain in 18 px Regular), the page viewport below it = 1500x896. The page image is width-fit to 1500 px, so a 1440 px capture scales 104 %.
- Elements: (1) stage solid, (2) shadow layer, (3) window precomp: chrome bar + viewport mask, (4) the tall stitched page inside the viewport (Position Y animated = the scroll), (5) optional section highlight: a surface-coloured 3 px accent border around one section, (6) camera null.
- Type: only the real page text and the real domain in the address bar. If a callout is needed, one live label 36 px Medium beside the window, outside it, max 5 words.
- Colour roles: stage = background; chrome = surface; page = real, untouched; highlight = accent; dim = background-dark 50 %.
- Depth: 2.5D allowed. Window is a 3D layer: Y rotation -12 deg -> -4 deg over the shot, X rotation 4 deg; one-node camera 50 mm, no depth of field. Shadow: distance 24 px, softness 70 px, opacity 22 %. No reflections, no glossy floor.

## Motion (beat by beat, frames at 25 fps)
- Beat table:
  - f0: window already on screen at 100 % (top of the page visible, so frame 1 shows the real site), Y rotation -12 deg.
  - f0-f20: rotation eases -12 -> -4 deg; camera push 100 -> 103 % runs the whole shot (linear or 33/33).
  - Scroll: page Position Y moves in "reading stops": each stop is one section he names. Move between stops = 14-20 f per 900 px of page (never faster than ~1.5 screens per second), then hold on the section while he talks about it (min 40 f).
  - On the named section word W: optional highlight border fades in at W+2 (5 f), the rest dims to 50 % at W+2 (6 f). Remove both 4 f before the next scroll starts.
  - Exit: hard cut on the next A-roll line, or the camera continues the push and the next scene matches the rotation direction.
- Easing: each scroll move = symmetric ease (start key out 60 % / end key in 75 %), so it feels like a trackpad flick that settles, not a conveyor belt. Rotation = ease-out (out 15 % / in 85 %). Highlight = ease-out, exit = accelerate (out 85 % / in 15 %).
- Stagger: scroll starts 8-10 f before he names the next section so it lands on the word.
- Camera: constant slow push, never still; never spin, flip or fly the page.
- Never speed up a real scroll recording; if it is slower than speech, freeze on the section.

## Why it looks premium (and the AI-slop version to avoid)
- DO use the live site, captured sharp at full resolution (retake if blurry).
- DO scroll in stops that match his sentences, with ease on every stop.
- DO keep the browser chrome minimal and neutral so the site is the hero; keep the real domain visible as proof.
- DO add only a gentle 3D angle (<= 12 deg) and a slow push for life.
- DO show several real sites as a grid (one per quarter, each scrolling) when he lists brands.
- DON'T make a fake "website wireframe" with grey bars, or a generic stock laptop photo.
- DON'T scroll at a constant linear speed from top to bottom.
- DON'T use extreme perspective, floating isometric stacks, or mirror floors.
- DON'T cover the page with your own big text or stat cards; labels live outside the window.
- DON'T use blurry, low-res or awkwardly cropped captures.

## 3 variants (so two uses in one video never look the same)
- Variant A - Angled window: as above, single window, -12 -> -4 deg, scroll in stops.
- Variant B - Flat full-bleed: page fills the frame (no chrome), straight-on, slow scroll + 100 -> 104 % push; only use when the site's own design is strong enough to carry the frame.
- Variant C - Grid of brands: 2x2 windows 900x480 each (gutters 40 px, margins 60/40 px), each scrolling its own real site, entering one per named brand (window fades + rises 24 px over 8 f, ease-out, page already scrolling at f0 of its entrance).

## SFX
- Scroll: a very soft trackpad swipe/air texture under each scroll move, low level.
- Highlight on: quiet UI tick.
- Grid variant: one soft tick per window entrance. No whoosh per scroll stop, never pops.
