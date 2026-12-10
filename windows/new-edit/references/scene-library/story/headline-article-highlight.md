---
id: headline-article-highlight
name: Headline / news clipping / article highlight (real article)
category: story
kind: full
use_when: the host cites the news or an article as proof. "Reuters reported that credit card debt topped a trillion dollars", "PayPal bought Braintree for 800 million in cash", "Every outlet was saying the Fed signals more hikes", "This was in the Wall Street Journal last week", "Time magazine called him the antidote to Presley", "Salesforce just laid off 4,000 people".
avoid_when: there is no real article (never invent or mock up a headline); the source is a social post (social-post-real); the source is a long report or book and the point is a line deep in the body (document-page-highlight); the outlet is irrelevant and only the number matters (big-number-counter, with the source line).
assets: a real, full-resolution capture of the real article: headline, outlet masthead or logo, byline and date, the lead image if any. Capture the page at 2x (3840 px wide) with ads and cookie bars removed. For old print: a real scan of the clipping. Record the URL and date in the project's sources file.
real_media: required
---

## References (2-4, REAL and VERIFIED - open each link)
- Johnny Harris - "How Money Actually Works" - https://www.youtube.com/watch?v=XXpqejgnaB0 - 61:36-61:42 and 110:24 - real pages, highlighted. 61:36: a Federal Reserve report page is shown wide on an off-white paper backing, with "Source: Federal Reserve" bottom-left. 61:38: it is pushed in to about 1.5 x on the sentence with yellow highlights ("share of families holding any type of debt increased", "to 77.4 percent"), and keeps drifting in at 61:40. 61:42: a real Reuters headline, "US credit card debt tops $1 trillion, overall consumer debt little changed", with the headline itself in yellow highlight and the real lead photo below. 110:24: an article headline on white with only "$450 Million" highlighted.
- Vox - "Why can't prices just stay the same?" - https://www.youtube.com/watch?v=NLtnm_bRzPw - 4:36-4:38 - "everyone is saying it". Two real headlines from different outlets are restyled. The first is "US stocks end mixed after Fed signals more rate hikes to come" (its outlet logo was not readable in my sampled frame). The second is PBS NewsHour, "Interest rate boosted again by quarter-point as Fed signals more hikes to combat inflation". Both sit on the same coloured stage. Each has the outlet logo top-left, a bold headline, a small byline and date, and the same phrase ("Fed signals") in a highlight box. They cut one to the next about every 2 seconds.
- Colin and Samir - "11 Marketing Rules Every YouTuber Needs to Know" - https://www.youtube.com/watch?v=Ak-YNIBqEjI - 0:14.5-0:16 - a headline, then a punch to its key phrase. The TechCrunch headline "eBay's PayPal Acquires Payments Gateway Braintree For $800M In Cash" is shown in full on the outlet's own green. About 1.5 s later the frame has pushed in to roughly 2 x on "...for $800M in cash".
- Vox - "Why cheating is allowed on game shows" - https://www.youtube.com/watch?v=Fv5SvRVds_w - 2:48-2:52 - a period magazine page (body text and photo) pushed in slowly over about 4 s. At 2:52 the key phrase, "antidote to Presley", is highlighted with an inverted box (light box, dark text), not yellow.

## Look (1920x1080, 25 fps)
- Layout: the real page as an object on a stage.
  - Page or clipping: in a 3840 px-wide precomp. At the first frame, the visible page area is about 1500 x 860, centred (x 210-1710, y 110-970). A 2-4 % paper or desk texture fills the stage around it.
  - Source line: bottom-left, x 80, baseline y 1030, 22 px. It stays visible the whole time, outside the camera move (in screen space).
  - When restyled instead of captured (variant B): outlet logo at 48 px high at x 200, y 300; headline x 200-1500, from y 420; byline 26 px, 40 px under the headline.
  - Everything else on the page (ads, navigation, comments) is removed or masked to white. Keep only masthead, headline, byline, date and lead image.
- Elements:
  1. Stage (paper or desk texture).
  2. Real page capture (or a cut-out clipping with a real torn or cut edge for print).
  3. Highlight bands: one shape per highlighted line, under the page in Multiply mode, or above it with an alpha-matte copy (see Motion).
  4. Optional focus dimmer (a white or black solid with a feathered rectangle mask cut around the key line, 30 % opacity).
  5. Source line (screen space).
- Type: nothing is retyped in variant A; the real page's type is the type. In variant B, restyled: headline in a strong serif or the outlet's own style, 64 px, maximum 14 words; byline sans 26 px text-secondary. Never change the headline's words.
- Colour roles: page = the real page's own colours; highlight = accent at 45 % in Multiply (marker look) or solid accent with inverted text (Vox 2:52 look); dimmer = stage colour at 30 %; source line = text-secondary.
- Depth: 2D with a camera, or 2.5D: the page at z 0 with a very soft contact shadow (8 % opacity, softness 30, distance 4) if it sits on a desk texture. Never tilt the page in 3D more than 4°.

## Motion (beat by beat, frames at 25 fps)
Frame 0 = the cut. O = the outlet or article mentioned; K = the first word of the key phrase; K_end = its last word.

| Frame | What happens |
|---|---|
| 0 | The page is on screen at the wide framing and already moving: CAM Scale 100 -> 106 %, Position toward the headline, over 50 frames (linear). If it is a print clipping, it also slides in from the right on frames 0-20 (Position x +200 -> 0, 0/84) and lands on the stage. |
| O (or 0-30) | The viewer reads the masthead and headline. No highlight yet. |
| K - 12 | Punch toward the key line: CAM Scale 106 -> 150-200 % and Position so the key line sits at y 480-560, over 20 frames (70/84), landing 4 frames before K. The highlight therefore grows in close-up, where it is readable (JH 61:38, Colin and Samir 0:16). |
| K | The highlight grows left to right, word-synced. Build: a rectangle shape with its anchor on the left edge (Pan Behind), Scale X 0 -> 100 % over 10-12 frames (key 1 influence 0, key 2 in 80 %). For a marker look it sits under the page in Multiply. For the inverted look, a duplicate of the page above the shape uses the shape as an Alpha Matte and gets Invert. This is the track-matte method in https://techfreeguru.blogspot.com/2020/10/after-effects-using-track-mattes-to.html (10-12 frame growth, easy ease). Multi-line phrases: one band per line, each starting when the previous ends. |
| K_end + 4 | Optional focus dimmer fades in over 10 frames, so the rest of the page falls back. |
| hold | Keep the slow push alive (Scale +2 % over the hold). Hold at least 30 frames after K_end. |
| exit | Cut to the host, or a second headline that says the same thing (variant B), or straight to a document page if the host goes deeper. |

- Easing: the punch uses 70/84 (smooth travel, soft landing). Highlights use 0/80. The establishing drift is linear. No whip pans and no bounce.
- Stagger: the highlight follows the spoken key phrase, not a timer. One key phrase per headline (two at most if the host reads both).
- Camera: the CAM null drives all movement on the page. The page itself never wobbles, rotates or "floats".
- Optional hand-made feel (Vox): run only the highlight layers on a stepped 12 fps (Posterize Time 12). Leave the camera smooth.
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: show the real article, real outlet and real date. The credibility is the point (all four references).
- DO: wide first (outlet plus headline) and then punch to the phrase that matters (Colin and Samir 0:14.5 -> 0:16; JH 61:36 -> 61:38).
- DO: highlight only the words he says (3-7 words), growing as he says them.
- DO: when the press agrees, stack 2-3 real headlines with the same phrase highlighted (Vox 4:36). Repetition is proof.
- DO: keep a small source line on screen.
- DON'T: a generic "BREAKING NEWS" template, a fake newspaper with lorem-style body text, or an invented headline.
- DON'T: the page floating in 3D with a heavy drop shadow, spinning in, or with a glossy reflection.
- DON'T: a full-page yellow wash or highlighting the whole headline when only 4 words matter.
- DON'T: a red circle and arrow "look here" sticker on top of the article.

## 3 variants (so two uses in one video never look the same)
- Variant A, "real page, punch and mark" (JH 61:36-61:42): the real capture on paper, a wide establishing shot, a punch to the line, and a marker highlight in Multiply.
- Variant B, "headline chorus" (Vox 4:36): 2-3 real headlines restyled on one stage (outlet logo, headline, byline, date), each held 40-50 frames, hard cut between them. The same key phrase is highlighted in each, at the same screen position where possible, so the eye stays still while the outlets change.
- Variant C, "print clipping on a desk" (Vox 2:48, track-matte clipping): a real scanned print clipping with a cut edge, sliding onto a dark desk or paper texture. Slow 4-second push (100 -> 115 %). The highlight is the inverted box (light box, dark text) on the key phrase. Optionally a second clipping lands overlapping the first, offset 60 px and rotated 2°.

## SFX
- Clipping landing (variant C): a soft paper slide, -24 dB.
- Punch-in: a very soft short whoosh following the camera move, -28 dB.
- Highlight: a dry marker stroke, -28 dB, on the first highlight in a scene only.
- Headline chorus cuts: a quiet page-turn or camera-shutter-soft tick per cut, -30 dB, or nothing.
- Never pop sounds and no "breaking news" stingers.
