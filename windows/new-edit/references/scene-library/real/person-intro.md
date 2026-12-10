---
id: person-intro
name: Person intro (real photo + name + role)
category: real
kind: full
use_when: host introduces someone who is not on camera - "I called Sam Altman's old co-founder", "my first mentor, a guy called Dave", "Morgan Housel says...", "the CFO of Shopify told me", "my client Sarah runs a 12-person agency", "Warren Buffett's partner Charlie Munger"
avoid_when: the person is on camera right now (use overlay-lower-third); no real photo exists and he gives no name (stay on A-roll); a private person who has not agreed to be shown (use name + role text only, no photo)
assets: a real, high-resolution photo of that exact person (press photo, their own profile photo, licensed editorial), the correct spelling of the name, their real role/company; optional their real company logo
real_media: required
---

## References (2-4, REAL and VERIFIED - open each link)
- Frame.io Insider - "How to Make Lower Third Titles That Don't Suck" - https://blog.frame.io/2017/12/04/create-lower-thirds-titles-that-dont-suck/ - n/a - simple sans-serif in white or black is often enough; contrast and hierarchy first; hold long enough to read every word twice; ask whether an animation adds anything.
- School of Motion - "Spice up your title design with these After Effects tips for video editors" - https://schoolofmotion.com/blog/title-design-tips-after-effects-tips-for-video-editors - n/a - readability first; size and weight contrast between the name and the role; keep the type block within about one third of frame width.
- Wikipedia - "Ken Burns effect" - https://en.wikipedia.org/wiki/Ken_Burns_effect - n/a - slow zoom into the face of the person being discussed.
- dnyxstudios (Danny) - "apple shape morphing in after effects (full breakdown)" - https://www.youtube.com/watch?v=K6ok5xiwX8Q - timestamp not verified - container arrives first, content is matted to the container and enters in short staggered 6-frame moves.

## Look (1920x1080, 25 fps)
- Layout: photo panel on the left: x 160-860, y 140-940 (700x800, portrait crop with the eyes on the upper third line, y ~ 400). Text block on the right, left-aligned at x 940, vertically centred on the photo (name baseline ~ y 520). Right margin >= 160 px. Empty space is kept on purpose.
- Elements: (1) stage (background), (2) photo panel: the real photo inside a rectangle mask, radius 8 px, (3) soft shadow, (4) name (live text), (5) role line (live text), (6) optional real company logo, 48 px tall, 40 px below the role, (7) optional thin 2 px accent rule 120 px long between name and role, (8) camera null.
- Type: name 96 px Semibold, tracking -20, max 2 lines (first name / last name break only if > 18 characters); role 36 px Regular, secondary colour, max 6 words, sentence case; 24 px gap between them. Never all caps with wide tracking.
- Colour roles: stage = background; panel border none; name = primary text; role = secondary text; rule = accent.
- Depth: 2D or gentle 2.5D (photo at z = 0, text at z = -60, one-node camera 50 mm so they separate slightly during the push). Shadow distance 20 px, softness 70 px, opacity 22 %.

## Motion (beat by beat, frames at 25 fps)
- Beat table (N = frame he says the name):
  - f0: photo panel visible at 100 % opacity, 40 px low, mask 92 % of final height (frame 1 shows the face).
  - f0-f14: panel settles 40 -> 0 px and the mask opens to 100 %, ease-out; inside, the photo scales 110 -> 100 % over 50 f (slow push-out, Ken Burns).
  - N (>= f12, i.e. >= 0.45 s after the container): name fades 0 -> 100 % and rises 20 px, 7 f; first and last name 3 f apart.
  - N+10: role line fades in + rises 12 px, 6 f.
  - N+14: rule draws left -> right 0 -> 120 px, 8 f; logo fades in N+18, 6 f.
  - Camera drift 100 -> 103 % across the whole shot.
  - Hold: until the name + role can be read twice (min 75 f / 3 s).
  - Exit: text out first (fade + 10 px up, 5 f), panel 3 f later (fade + 20 px down, 6 f), or hard cut.
- Easing: all entrances ease-out (start key out 15 % / end key in 85 %); mask open symmetric 60/80; exits accelerate (out 85 % / in 15 %).
- Stagger: container -> name >= 12 f; name -> role 10 f; role -> rule 4 f. Text appears on the spoken name, not before.
- Camera: never still; 3 % drift.

## Why it looks premium (and the AI-slop version to avoid)
- DO use a real, sharp, well-lit photo of the exact person, cropped on the eyes, colour-matched to the edit.
- DO make the name big and the role quiet - two clear levels, nothing else.
- DO leave a lot of empty stage; the face does the work.
- DO let the photo breathe with a slow push-out while the text lands.
- DON'T use a circular avatar inside a rounded "profile card" with icons and a glow ring.
- DON'T write "CEO | FOUNDER | INVESTOR" in tracked caps or add a kicker like "MEET".
- DON'T use an AI-generated or look-alike face, ever.
- DON'T type the name letter by letter with a blinking cursor.

## 3 variants (so two uses in one video never look the same)
- Variant A - Photo left, text right: as above.
- Variant B - Full-bleed portrait: the photo fills the frame (darkened 20 % on the text side with a soft linear gradient from background-dark 60 % to 0 % over 700 px), name and role sit bottom-left at x 120, baseline y 900; slow push 100 -> 106 %.
- Variant C - Context photo: the person in their real context (on stage, in their office) as a wide 1600x900 window, the name + role sit below the window as one line (name 56 px Semibold + role 32 px Regular, same baseline), camera pushes toward the person 100 -> 120 %.

## SFX
- Panel arrival: soft air whoosh, low, peaking at f8.
- Name: a single quiet tick or nothing.
- Never pops, no typewriter sounds.
