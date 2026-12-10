---
id: phone-message-thread
name: Phone mockup with a message thread / DMs
category: real
kind: full
use_when: host quotes a real conversation - "she texted me at 2 a.m.", "a client DM'd me asking...", "my co-founder sent this", "the reply was one word", "I got this message on WhatsApp", "people kept asking in my DMs"
avoid_when: there is no real message (never invent a thread and present it as genuine); one-line quote with no back-and-forth (use a quote overlay); a public post (use social-post-real)
assets: the real screenshot(s) of the thread from the person's phone (or the exact message text supplied by the client to rebuild 1:1 in the app's real UI); names/numbers of third parties blurred unless permission; the real device type and app (iMessage, WhatsApp, Instagram DM)
real_media: required
---

## References (2-4, REAL and VERIFIED - open each link)
- Apple - "Marketing Resources and Identity Guidelines" (App Store) - https://developer.apple.com/app-store/marketing/guidelines/ - n/a - straight-on device shots preferred, no extreme angles, device shown as is, never a blank screen, full status bar (full signal, Wi-Fi, battery), promotional copy beside the device not on top of it, fictional data instead of a real person's data.
- PremiumBeat - "How to Create Realistic On-Screen Text Messages" - https://www.premiumbeat.com/blog/how-to-create-realistic-on-screen-text-messages - n/a - on-screen texts let the audience read the message and watch the reaction at once; keep it on long enough to read; don't use a phone that looks years old.
- Bart_VFX - "The Only Movement You Need To Learn | After Effects" - https://www.youtube.com/watch?v=I3nEgsPc0mQ - timestamp not verified - a real comment card enters with a short 23-frame (29.97 fps) move whose speed peaks early, then a fast 7-frame exit; small moves only.
- Sharp Motion (transcript) - Apple-style UI masterclass - https://sozai.app/transcript/create-viral-apple-style-ui-animations-after-effects-masterclass/index.md - n/a - typing revealed one letter every 2 frames; staggered pairs offset 3 frames.

## Look (1920x1080, 25 fps)
- Layout: full-screen scene. Phone straight-on, screen height 860 px (device ~ 430x900 px incl. frame), centred at x 960 or placed on the left third (x 300-730) with the reading space on the right. Top/bottom margin 90 px. The device never crops at the frame edge.
- Elements: (1) stage solid or a heavily defocused shot from the host's world, (2) the device frame (real current device render, front, correct colour), (3) screen precomp: the app's real header (contact name blurred if needed), the bubbles, the real status bar, (4) soft contact shadow, (5) camera null.
- Type: inside the phone = the app's own font and sizes, scaled with the device (bubble text renders ~22-26 px on screen at 860 px screen height - large enough). If needed, a quote of the key line outside the phone: 44 px Medium, max 8 words/line, 2 lines, beside the phone (never over it).
- Colour roles: stage = background; device = real; bubbles = the app's real colours (sent/received); optional outside quote = text on background, key word in accent.
- Depth: 2D or gentle 2.5D (Y rotation max 6 deg). Shadow: soft, distance 30 px, softness 80 px, opacity 20 %. No screen glare streaks, no reflections, nothing flying out of the screen.

## Motion (beat by beat, frames at 25 fps)
- Beat table (M1, M2... = frame the host starts reading/describing each message):
  - f0: phone already visible at 100 % with the header and any earlier messages (frame 1 is not empty); phone has risen into place during a 10 f pre-roll that ended at f0, or is mid-rise 20 px below final.
  - f0-f12: phone settles 20 px -> 0 px, ease-out.
  - M1-8 -> M1: (optional) the typing indicator (three dots) shows for 8 f.
  - M1: bubble 1 appears: scale 92 -> 100 % from its tail corner + opacity 0 -> 100 %, 6 f; the older messages push up by one bubble height + 8 px gap over the same 6 f.
  - M2, M3...: same on each spoken message. Received vs sent bubbles come from their own side.
  - Key line: at the word that matters, a camera push of 100 -> 130 % centred on that bubble, 15 f; the rest of the thread dims to 60 % over 6 f.
  - Hold >= 2 s after the last bubble (enough to read it twice).
  - Exit: phone drops 30 px + fades over 6 f, or hard cut to the host's reaction.
- Easing: bubble scale/opacity = ease-out (start key out 15 % / end key in 85 %), 6 f. Thread push-up = symmetric (out 50 % / in 75 %). Camera push = symmetric 70/70. Exit = accelerate (out 85 % / in 15 %).
- Stagger: bubbles follow speech, never a fixed rhythm. The minimum gap between two bubbles is 10 f, even if he reads fast.
- Camera: continuous 100 -> 103 % drift; one push on the key line only.

## Why it looks premium (and the AI-slop version to avoid)
- DO use the real thread in the real app UI on a current device, straight-on.
- DO keep the device whole, the status bar full and realistic, and personal data blurred.
- DO reveal messages exactly as he speaks them, then push in on the one that matters.
- DO keep any extra text beside the phone, not on top of it.
- DON'T invent chat messages and present them as real, or use a generic "chat bubble" icon set.
- DON'T tilt the phone at a dramatic angle, float it in 3D space, or add glare/glow.
- DON'T make every bubble bounce with overshoot; one clean 6 f arrival is enough.
- DON'T show a blank phone screen, an old-model phone or a phone cut off by the frame.

## 3 variants (so two uses in one video never look the same)
- Variant A - Centred phone: device centred, thread builds, camera push on the key bubble.
- Variant B - Phone left + read-out right: device on the left third; the key line repeats as live text on the right (44 px), arriving >= 12 f after its bubble.
- Variant C - Screenshot only (no device): the real screenshot card (radius 24 px, soft shadow) crops to just the 2-4 relevant messages, scrolls up through the thread; use when the device would be too small or when the screenshot is from a desktop app.

## SFX
- Each incoming bubble: a soft, low, real messaging-style tick (not the app's trademark sound, not a pop), 1 f before the bubble.
- Typing indicator: none or a very faint keyboard texture.
- Key-line push: soft air whoosh, low level. Never pops.
