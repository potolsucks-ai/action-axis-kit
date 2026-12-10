---
id: social-post-real
name: Real social post (X / LinkedIn / Instagram) shown for real
category: real
kind: full
use_when: host cites a post - "Naval tweeted...", "this LinkedIn post got 2 million views", "a founder posted this last week", "the top comment said...", "Elon replied with one word", "my post that went viral"
avoid_when: he paraphrases an idea with no specific post behind it (use a quote card); the post is not findable (never fake a post); the post contains private people's data that cannot be blurred
assets: a real full-resolution screenshot (2x) of the live post including avatar, display name, @handle, timestamp and full text; for LinkedIn, other members' names/photos blurred unless they are public figures or permission exists
real_media: required
---

## References (2-4, REAL and VERIFIED - open each link)
- X - "Display requirements" (Broadcast section) - https://docs.x.com/developer-terms/display-requirements - n/a - in broadcast show the full post text, display name, @username and profile picture; keep the X logo near the post while it is on screen; don't exclude the timestamp; don't delete, obscure or alter the post content or the user's identification.
- LinkedIn - "Business, books and media usage" brand guidelines - https://brand.linkedin.com/business-books-and-media-usage - n/a - screenshots are allowed for illustrative purposes; don't change the appearance of captured pages or superimpose graphics, photos or ad copy on them; blur other members' images and personal data unless you have permission.
- Remotion prompt gallery - "News article headline highlight" - https://www.remotion.dev/prompts/news-article-headline-highlight - n/a - screenshot blurs in to sharp over 1 s, a marker highlight sweeps left -> right BEHIND the words so the text stays readable, slow zoom with slight 3D rotation through the shot.
- Bart_VFX - "The Only Movement You Need To Learn | After Effects" - https://www.youtube.com/watch?v=I3nEgsPc0mQ - timestamp not verified - real IG comment card match-cut into the spot where the previous words sat; short move in, fast move out.

## Look (1920x1080, 25 fps)
- Layout: post card width 1000-1100 px (the real screenshot scaled so its body text renders at 30-36 px), centred, or placed on the left 60 % with 120 px margin. Long posts: crop vertically to the part he reads, but keep the header (avatar, name, handle, timestamp) visible.
- Elements: (1) stage (background role, or a blurred still of the platform's own feed colour), (2) the real screenshot as the card itself (its own white/black background is the container - do not rebuild it), radius 16 px mask, (3) soft shadow, (4) highlight: accent-tinted marker rectangle behind the exact spoken words (a duplicate of the text area with the highlight layer between screenshot background and text using a luma/darken blend, or a multiply-mode tint), (5) small X/LinkedIn mark if required by the platform (real logo, ~40 px, near the card), (6) camera null.
- Type: none added on top of the post. Optional live caption outside the card: 40 px Medium, max 6 words.
- Colour roles: stage = background; card = the platform's real UI; highlight = accent at 35-45 % opacity (multiply) so black text stays black; dim = background-dark 50 %.
- Depth: 2D, or 2.5D with max 8 deg Y rotation easing to 0. Shadow distance 18 px, softness 60 px, opacity 22 %.

## Motion (beat by beat, frames at 25 fps)
- Beat table:
  - f0: card visible at 100 % opacity, 40 px below final and 97 % scale (frame 1 shows the post); Gaussian blur 8 -> 0 px over f0-f10 (focus pull, not motion blur).
  - f0-f14: card rises 40 -> 0 px and scales 97 -> 100 %, ease-out.
  - f14 onward: camera drift 100 -> 104 % for the rest of the shot.
  - Spoken phrase P: highlight wipes left -> right across the words starting 2 f before the first word, speed = his speech (about 3-4 f per word), each line of the phrase one after the other.
  - Numbers (likes/views) he quotes: camera pushes 100 -> 140 % to the engagement row over 15 f, the rest dims to 50 %.
  - Hold >= 2 s after the highlight completes.
  - Exit: card scales 100 -> 96 % + fades over 6 f, or match-cut into the next scene at the same position.
- Easing: rise = ease-out (start key out 15 % / end key in 85 %), 14 f. Highlight wipe = linear inside each word line (it follows speech) with 2 f ease at ends. Camera push = symmetric 70/70. Exit = accelerate (out 85 % / in 15 %), 6 f.
- Stagger: highlight never starts before the card has landed (>= 12 f after f0). Multiple posts: each enters on its own cue, 12 f apart minimum.
- Camera: never still; one push per emphasised number.

## Why it looks premium (and the AI-slop version to avoid)
- DO show the genuine post, complete with avatar, name, handle and timestamp - that is what makes it proof.
- DO keep the platform UI untouched and let it be the container.
- DO highlight exactly the words he reads, behind the text, timed to his voice.
- DO push in on the number when he says it.
- DON'T retype a tweet into a generic rounded card with a fake avatar and fake like counts.
- DON'T stamp graphics, arrows or stickers on top of a LinkedIn screenshot (against LinkedIn's guidelines and looks cheap).
- DON'T use a yellow highlighter on top of the text at 100 % so the words go muddy.
- DON'T scatter five tilted posts on a corkboard with drop shadows as decoration.
- DON'T crop off the handle/timestamp to make it "cleaner".

## 3 variants (so two uses in one video never look the same)
- Variant A - Hero post: one post centred, rise + focus pull, highlight on the phrase.
- Variant B - Feed scroll: a real feed capture (several posts) scrolls up and stops on the post he means; the others dim to 50 %.
- Variant C - Post + reply chain: the original post sits top-left (scale 80 %), the reply he quotes enters below-right 120 f later, connected by the platform's own thread line; camera pans 0 -> 120 px down between them over 20 f (symmetric 60/75).

## SFX
- Card arrival: soft paper/air whoosh, low, peaking at f8.
- Highlight: very faint marker stroke texture or nothing.
- Number push: soft low whoosh. Never pops, no notification chimes.
