---
id: big-number-counter
name: Big number (one key figure, counted on the word)
category: data
kind: full
use_when: the host lands one figure that is the point of the sentence. "We did 4.2 million in revenue last year", "97 percent of them quit in year one", "that's 38,000 dollars gone", "it took me 1,460 days", "he charged 12 grand for it"
avoid_when: two or more numbers in the same sentence (use before-after-comparison or bar-chart-build); the number is a throwaway ("like two or three times"); the number is a year (use timeline-years); the figure has already been shown once in the last 60 s
assets: the exact figure and unit as spoken; one short caption line written from the host's own words; optional real proof object (screenshot of the dashboard, bank line, invoice, article headline) for variant B
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- Carmine Gallo - article on Apple's one-statistic-per-slide habit (Tim Cook, WWDC 2019 / iOS 13) - https://carminegallo.com/?p=14905 - timestamp not verified - look at the rule itself: one number per slide in very large type ("97 percent"), one short sentence under it in much smaller type ("Customer satisfaction for iOS 12"), the next figure (85 percent) gets its own slide, and Federighi gives 30 / 50 / 60 percent one slide each. The presenter only moves on after he has finished explaining that number.
- Entrepreneur - "The iPhone 6 Presentation Shows Apple Still Rocks With Slides" - https://www.entrepreneur.com/article/237457 - timestamp not verified - Tim Cook's first 10 slides held nine words in total. Two of them were figure slides: "#1 smartphone in the world" and "98% customer satisfaction", each shown while he said that line.
- Online Journalism Blog - "Showing charts on video? Here are two essential techniques to make them effective" (2026-06-23) - https://onlinejournalismblog.com/2026/06/23/showing-charts-on-video-here-are-two-essential-techniques-to-make-them-effective/ - no video - lists the counter as the technique for single-number stories. Strip everything that is narrated, add motion last, and use a title that tells the story.
- Bart_VFX - "The Only Movement You Need To Learn | After Effects" - https://www.youtube.com/watch?v=I3nEgsPc0mQ - whole video (13:40). This is the entrance/exit timing system used below: short moves, entrance with the speed peak hard left, a short exit with the speed peak hard right, 2-frame offsets.

## Look (1920x1080, 25 fps)
- Layout: 12-column grid with 120 px outer margins and 24 px gutters. The number block is optically centred at x 960. Its baseline sits at y 600, so the visual centre falls slightly above the frame centre. The caption sits 48 px under the number's baseline, and its width is capped at 960 px (columns 3-10). Leave the top 300 px and the bottom 300 px empty. The emptiness is the design.
- Elements (top to bottom in the timeline): stage (a flat solid in the background role, or a 3 % lighter radial falloff from the centre); optional proof object (variant B); number text layer (Source Text driven by a slider); unit/prefix as its own text layer (for example "$", "%", "M"); caption text layer; source line text layer (only if the figure comes from outside the host's own data).
- Type:
  - Number: 260 px (220-320 by width; the number must stay inside 1200 px), bold or heavy, tracking -20 to -30, **tabular figures ON** (the OpenType tnum feature, or a mono-width numeral font) so the digits do not jitter while counting.
  - Unit: 50-60 % of the number size, the same weight, and set at the same baseline. A "$" can sit at cap-height top alignment.
  - Caption: 40 px regular, text-secondary role, sentence case, maximum 7 words on one line, never two lines.
  - Source line: 20 px regular at 60 % opacity, bottom-left at x 120 / y 1000.
  - No tracked all-caps label above the number, and no "kicker".
- Colour roles: background = stage; number = text-primary; one digit group or the unit only may take the accent (for example the "%" or the "M"). The caption uses text-secondary. The alert role is used only when the number is a loss and the host frames it as bad.
- Depth: 2D. No shadows on type. No glow, no gradient fill on the number, no outline stroke.

## Motion (beat by beat, frames at 25 fps)
Frame 0 is the cut from A-roll. W = the frame where the host starts saying the figure (snap it to the audio onset, not to the Whisper word start).

| Frame | What happens |
|---|---|
| 0 | Stage is visible. The number is already on screen at its **start value** at 100 % opacity, and the caption is not there yet. The start value is never 0: use a meaningful start (last year's figure, or about 60-80 % of the final value) so the count is short and readable. If the cut falls exactly on W, the count starts at frame 19, after the settle. |
| 0 -> 19 | Number group settle: Position y +40 px -> 0, speed peak hard left. Opacity is 100 from frame 0, with no fade from 0, so frame 1 is never empty. |
| W -> W+30 | Count: slider start value -> final value over 30 frames (24-36). Curve: key 1 outgoing influence 10 %, key 2 incoming influence 90 %. Fast start; the last 8-10 frames crawl, so the final digits are readable while they land. The count starts only after the entrance has fully finished. |
| W+30 | Landing accent: a Tint or Fill colour change on the unit or the key digits, text-primary -> accent over 4 frames. No scale bounce, no shake, no flash. |
| caption word | The caption fades in on the word that it paraphrases: Opacity 0 -> 100 over 6 frames and y +16 px -> 0 over 15 frames, speed peak left. |
| +50 minimum | Hold at least 50 frames (2 s) on the finished state before the exit, longer if the host keeps talking about the number. |
| exit, 6 frames | Opacity 100 -> 0 and Scale 100 -> 97 % on the controller null, speed peak hard right (key 1 out 90 %, key 2 in 10 %). Or hard-cut back to A-roll on a sentence boundary, which Vox-style editors prefer. |

- Easing: entrances use speed 0 / key 1 outgoing influence 12 % / key 2 incoming influence 88 %. Exits use key 1 outgoing 88 % / key 2 incoming 12 %. The counter slider uses 10 / 90. These are Bart_VFX's 23 f in / 7 f out at 29.97 fps converted to 25 fps (19 f / 6 f).
- Stagger: unit +2 frames after the number. Caption on its own word, never on a fixed delay.
- Camera: a "CAM" null parents everything. Scale 100 -> 103 % over the whole scene, with linear interpolation or 30/30 influence. It is never dead still, and never a push big enough to notice.
- Counter expression (Source Text). It uses no regex, because the agency's AA.ae inline strings drop backslashes. Write it from a .jsx file.
  ```
  var v = Math.round(effect("Count")("Slider")); var s = String(v), o = "";
  for (var i = 0; i < s.length; i++) { if (i > 0 && (s.length - i) % 3 == 0) o += ","; o += s.charAt(i); } o;
  ```
  For decimals ("4.2M"), drive the slider in tenths and add the "." in the expression. Keep the format identical at both ends of the count (no "4,199,873" turning into "4.2M").
- Motion blur OFF on the comp and on every layer. Counters with motion blur smear the digits.

## Why it looks premium (and the AI-slop version to avoid)
- DO: put one number and one short sentence on screen and nothing else (Apple's 97 percent slide). The negative space reads as confidence.
- DO: use tabular figures inside a fixed-width box, so the digits change in place and the block never re-centres while counting.
- DO: run a short, decelerating count that starts from a meaningful value, so the last digits are legible. The count is information, not decoration.
- DO: let the caption say what the number means in the host's own words (OJB: the title tells the story).
- DO: give the accent to one part only (the unit or the key digits), and only at the landing.
- DON'T: put the number on a rounded card with a drop shadow in the middle of the frame. That is the generic AI template.
- DON'T: count from 0 to 4,200,000 over 3 seconds with a linear curve, so that you get an unreadable blur of digits and a dead stop.
- DON'T: use proportional figures that make the number wobble left and right while it counts.
- DON'T: add confetti, coins, sparkles, glow, gradient text or a bounce-overshoot on the number.
- DON'T: put a tracked caps label ("TOTAL REVENUE") over the number. Use a sentence-case caption under it.

## 3 variants (so two uses in one video never look the same)
- Variant A, "Keynote": the layout above. The number is centred on an empty stage with a caption under it.
- Variant B, "Proof behind": the real source (a dashboard screenshot, bank line or article) fills the frame, pushed in to 115 % and blurred with Gaussian Blur 18 and the stage colour at 40 % over it. Over the top, the number is left-aligned at x 120 / baseline y 640, 220 px. At W+30, the blur racks from 18 -> 0 over 20 frames on the area where the real figure is, and a 4 px accent underline draws under the real figure (trim path 0 -> 100 %, 12 frames). The overlay number then fades to 0 over 8 frames, so the viewer ends on the real thing.
- Variant C, "Beside the host" (overlay kind): the number goes in the empty side of the A-roll frame. The box is x 1060-1800 when the host is on the left (mirror it if not). Measure the head top per shot and keep 40 px clear. Number 180 px, caption 34 px, no stage. Add a scrim on the empty side only: the background role at 0 -> 55 % opacity, a horizontal gradient over 600 px.

## SFX
- W (count start): a soft, quick, rising tick roll or a mechanical counter texture, ducked to at least 15 dB under the voice and faded out over the last 8 frames of the count.
- W+30 (landing): one low, soft hit or a clean metallic click, 15-18 dB under the voice. Pick one, not both.
- Entrance at frame 0: nothing, or a very soft air whoosh only if the cut needs it. Never a pop, never a cash-register "ka-ching", and never Deep_Mini_Whoosh_2.
