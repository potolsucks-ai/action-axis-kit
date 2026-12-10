---
id: email-notification
name: Email / inbox / notification
category: real
kind: full
use_when: host talks about a real message arriving or an inbox state - "I got an email from Stripe saying...", "my inbox was 4,000 unread", "the rejection email said...", "then the notification popped up: you've been paid", "every morning I get this report", "the subject line was just three words"
avoid_when: there is no real email/notification to show (never invent one and present it as real); the content is someone else's private correspondence without permission; a social DM (use phone-message-thread)
assets: a real screenshot of the email (client, subject, sender, body) or of the notification (lock screen / desktop banner) at full resolution; private addresses and third-party names blurred; the real mail client the host uses
real_media: required
---

## References (2-4, REAL and VERIFIED - open each link)
- Apple - "Marketing Resources and Identity Guidelines" (App Store) - https://developer.apple.com/app-store/marketing/guidelines/ - n/a - push notifications are shown as a single notification on the lock screen; full status bar; straight-on device; never a blank screen; fictional data instead of a real person's data.
- Screen Studio - product page - https://screen.studio - n/a - recording/screenshot inset with padding on a background with a soft adjustable shadow; zoom on the moment that matters.
- Remotion prompt gallery - "News article headline highlight" - https://www.remotion.dev/prompts/news-article-headline-highlight - n/a - screenshot blur-in over 1 s, highlight sweeping behind the key phrase, slow zoom across the shot.
- Material Design (M1) - "Duration & easing" - https://m1.material.io/motion/duration-easing.html - n/a - entering elements decelerate (ease-out) ~225 ms; exiting ~195 ms accelerate away.

## Look (1920x1080, 25 fps)
- Layout, inbox/email: real mail-client window 1500x900 centred (x 210-1710, y 90-990), radius 14 px; the subject line and sender are the first readable thing (top 25 % of the window).
- Layout, notification: (a) desktop banner = the real OS banner crop, scaled so its text is 30-34 px, sliding into the top-right of the stage at x 1180-1840, y 60-200, over a blurred/dimmed real desktop or inbox; (b) phone lock screen = straight-on device, screen height 860 px, one notification.
- Elements: (1) stage, (2) real mail window or device, (3) the notification/email as a real screenshot layer, (4) soft shadow, (5) accent highlight behind the key phrase (subject or the one sentence he reads), (6) unread-count zoom target (if he quotes a number), (7) camera null.
- Type: no added text inside the email. Optional outside label 36 px Medium, max 5 words.
- Colour roles: stage = background; mail client = real UI; highlight = accent at 35-45 % multiply; dim = background-dark 50 %.
- Depth: 2D; shadow distance 20 px, softness 60 px, opacity 25 %. Banner shadow slightly stronger (opacity 30 %) because it floats over another UI.

## Motion (beat by beat, frames at 25 fps)
- Beat table, email:
  - f0: mail window on screen at 100 %, inbox list visible (frame 1 shows real content), camera drift 100 -> 102 %.
  - On "email" / sender name (W): the row he means gets a 3 px accent border (fade 5 f) and the rest dims to 55 % (6 f).
  - W+14: the email opens: the opened email screenshot scales 96 -> 100 % and fades 0 -> 100 % over 8 f from the row position (container first).
  - Key sentence: camera pushes to the body 100 -> 150 % over 15 f; highlight sweeps behind the sentence at speech speed starting >= 12 f after the email has landed.
  - Hold >= 2 s; exit = hard cut or 6 f fade.
- Beat table, notification:
  - f0: real background UI (blurred 0 px, dimmed 0 %) visible.
  - W-4: banner slides in from 60 px right/above + opacity 0 -> 100 over 7 f; background dims to 70 % at the same time (6 f).
  - W+14: camera push 100 -> 135 % toward the banner over 15 f.
  - Hold >= 2 s; banner exits up/right 40 px + fade, 5 f.
- Easing: entrances ease-out (start key out 15 % / end key in 85 %); camera symmetric 70/70; exits accelerate (out 85 % / in 15 %).
- Stagger: several notifications stack top-down, each on its spoken cue, min 10 f apart; older banners push down by height + 12 px over 6 f.
- Camera: slow drift always; one push per key line.

## Why it looks premium (and the AI-slop version to avoid)
- DO show the real email in the real client (Gmail, Outlook, Apple Mail) or the real OS notification - the platform UI is the credibility.
- DO let the subject line / sender read first, then push to the sentence he quotes.
- DO stack multiple notifications exactly like the OS does, at the real speed.
- DO blur private addresses cleanly (Gaussian 12 px on a mask), not with black bars.
- DON'T design a generic envelope icon or a fake "You've got mail" card.
- DON'T invent money-received notifications with made-up amounts.
- DON'T shake, bounce or flash the notification.
- DON'T fill the inbox with lorem-ipsum rows.

## 3 variants (so two uses in one video never look the same)
- Variant A - Inbox to email: row highlight -> email opens -> push to the sentence.
- Variant B - Desktop banner: real banner slides into the top-right over his real desktop/inbox, push in.
- Variant C - Lock-screen phone: straight-on device, one notification lands on the lock screen; for a count ("47 notifications overnight") the stack builds quickly, 4 f apart, then a single push.

## SFX
- Email open / banner arrival: a soft, low UI tick (not the brand's real notification sound, not a pop), 1 f before arrival.
- Push-in: soft air whoosh, low.
- Stack build: ticks get quieter after the third one. Never pops.
