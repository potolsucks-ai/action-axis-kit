---
id: myth-vs-fact
name: Myth vs fact / wrong vs right
category: story
kind: full
use_when: the host sets a common belief against the truth, or the wrong way against the right way. "Most people think you need a high income to build wealth. Actually it's your savings rate", "Myth: an LLC saves you tax. Truth: ...", "Don't say 'clarity'. Say 'decide what you want'", "The wrong way is to chase every client; the right way ...", "Everyone thinks inflation is bad. But deflation is worse", "It's not X, it's Y".
avoid_when: the comparison is about numbers (data recipes, before-after-comparison); there are more than 2 sides (list-build); the "wrong" side would mock a real named person or company without a source; the contrast is a single word swap the host says quickly (kinetic-key-line variant B).
assets: the exact wording of both sides as spoken. If the myth is a real quote or headline, the real source (screenshot or headline) for the myth side. If the "right" side is a real result, the real proof.
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- Vox - "Why can't prices just stay the same?" - https://www.youtube.com/watch?v=NLtnm_bRzPw - 1:32-2:20 and 4:51-5:06 - the right and wrong versions of the same model. The "virtuous inflation cycle" is a loop of accent-coloured arrows (1:36-2:20). Minutes later the same loop returns with alert-coloured arrows, reversed direction and the same node pictograms ("Deflation" at 4:51, "Deflationary spiral" at 4:56-5:06). Keeping the form and changing only colour and direction makes the contrast instant.
- Ali Abdaal - "Brutally Honest Advice About Productivity in 26 Minutes" - https://www.youtube.com/watch?v=BNRfzI6E1Es - 20:50-20:59 - correcting in place. The step labels Clarity / Focus / Accountability / Consistency are rewritten in place into the better wording (Decide what you want / Focus on it / Correct course / Do it for long enough), and the arrow icons become checks. Nothing is replaced or crossed out with a big red X; the label simply becomes the right one.
- Vox - "Why cheating is allowed on game shows" - https://www.youtube.com/watch?v=Fv5SvRVds_w - 3:54 (timestamp checked only on one sampled frame) - a small typed label ("Scripted wrong answer", set in small caps) beside a real archival photo of the contestant. The label sits on a dark plate, close to the person, and the photo does the talking. Use the same kind of small, quiet labelling for a myth when the myth comes from a real person or document.
- School of Motion - "10 Tiny Typography Decisions" - https://schoolofmotion.com/blog/tiny-typography-decisions-motion-graphics - no video - "use contrast with a purpose": set up one primary-versus-secondary relationship. Here the myth is secondary (lighter, smaller, then struck) and the fact is primary.

## Look (1920x1080, 25 fps)
- Layout: a stacked "before -> after" in one column, not two equal boxes side by side.
  - Myth line block: x 200-1500, baseline y 380, maximum 2 lines.
  - A small label above each block (24 px sans) at x 200: "What most people think" / "What's actually true". Use the host's own words for the labels when he says them; no "MYTH" / "FACT" stamps.
  - Fact line block: x 200-1500, first baseline y 640, maximum 2 lines.
  - An 80 px gap between the blocks holds a 2 px hairline (x 200-560) in text-secondary.
  - Host panel optional at x 1500-1800, y 340-740; then the text column narrows to x 200-1380.
  - Empty: the bottom band y 900-1080 and the top band y 0-200.
- Elements:
  1. Stage.
  2. Myth label and myth text (one layer).
  3. Strike line: a 4 px shape line across the myth's key words, alert colour, drawn with Trim Paths.
  4. Hairline divider.
  5. Fact label and fact text (one layer).
  6. Optional real source thumbnail for the myth (a real headline or post, 420 px wide, at x 1380-1800, y 260-500).
- Type:
  - Myth: sans regular, 52 px, text-secondary. It is deliberately the quieter voice.
  - Fact: editorial serif, 72 px, text-primary, with the 1-3 decisive words in accent.
  - Labels: sans 24 px medium, sentence case, text-secondary; the fact label in accent.
  - Each side has a maximum of 12 words. No commas or full stops for clients who ban them.
- Colour roles: myth text = text-secondary; strike = alert; fact = text-primary; decisive words and fact label = accent. Never colour the myth text itself red; only the strike is alert.
- Depth: 2D, flat. No cards, no X or check badges, no red/green split backgrounds.

## Motion (beat by beat, frames at 25 fps)
Frame 0 = the cut. M = the myth words spoken; T = the turn word ("actually", "but", "truth is"); F = fact words.

| Frame | What happens |
|---|---|
| 0 | Stage and the myth label are visible; the label is already settling (Position x +20 -> 0 over 16 frames, 0/84). |
| M | Myth text reveals by words (Opacity 0 -> 100 over 5 frames, Position x +20 -> 0 over 12 frames, 70/85). |
| T | Strike: the alert line draws across the myth's key words, left to right (Trim Paths end 0 -> 100 % over 10 frames, 0/80). The myth text drops from text-secondary to 50 % opacity over 8 frames, starting 4 frames into the strike. The hairline draws (12 frames). |
| T + 6 | Fact label appears (Opacity 0 -> 100 over 6 frames, Position y +12 -> 0). |
| F | Fact text reveals by words, rising from below (Opacity 0 -> 100 over 5 frames, Position y +32 -> 0 over 14 frames, 70/85). The decisive words land in accent. |
| F end + 4 | The camera eases its focus onto the fact: CAM Position y -60 px and Scale 100 -> 103 % over 24 frames (60/84), so the fact ends nearer the optical centre and the myth drifts toward the top edge. |
| hold | At least 36 frames after the last fact word. |
| exit | Cut to A-roll. Or (variant A) the myth fades completely (8 frames) and the fact becomes the next scene's title (Position and Scale, 18 frames, 70/70). |

- Easing: label entrances use the whip-in with an 84 % landing. Strike is 0/80. Text 70/85. Camera 60/84.
- Stagger: by spoken words. The strike lands on the turn word, never before the myth is finished.
- Camera: the reframe after the fact, plus a linear drift of Scale +1 % per 50 frames during holds.
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: make the myth quieter (smaller sans, secondary colour) and the fact louder (larger serif, primary, accent words). The hierarchy tells the story before the strike.
- DO: correct in place: strike, reword or recolour the same element rather than putting two boxes side by side (Ali 20:56, Vox 4:51).
- DO: when the myth is a model or diagram, show the same shape again in the alert colour (Vox's virtuous cycle vs deflationary spiral).
- DO: source the myth when it comes from a real headline or post (a real thumbnail, not invented).
- DON'T: two cards, red on the left with a big X icon and green on the right with a big check icon, both popping in at once.
- DON'T: "MYTH" and "FACT" rubber stamps, rotated, with distress texture.
- DON'T: a glitch transition between the two sides.
- DON'T: a thumbs-down and thumbs-up emoji pair.

## 3 variants (so two uses in one video never look the same)
- Variant A, "struck and answered" (above): a stacked column, a strike on the turn word, the fact rising under it.
- Variant B, "same shape, alert colour" (Vox 4:51): when the myth or the wrong way is a model already shown (framework-diagram), rebuild that exact model in place. The structure's colour goes accent -> alert over 12 frames, the arrow direction reverses (Trim Paths runs back to 0 and redraws the other way, 16 frames), and the centre title rewrites in place on the turn word. Keep node positions identical so only the meaning changes.
- Variant C, "rewrite in place" (Ali 20:56): for wording fixes ("don't say X, say Y"). One line in 72 px serif. On the turn word, the wrong words move y 0 -> -18 and fade out over 6 frames, and the right words rise from y +18 into the same baseline over 8 frames, 2 frames later. A small check glyph draws in front of it (8 frames). No strike and no colour change. The right line simply replaces the wrong one.

## SFX
- Strike draw: a short, dry marker stroke, -26 dB.
- Fact landing: a soft low hit or a single warm note, -24 dB. Only on the first myth-vs-fact in a video; later ones stay silent.
- Variant B colour change: a soft low swell, -26 dB.
- Never pop sounds, buzzers or "wrong answer" stings.
