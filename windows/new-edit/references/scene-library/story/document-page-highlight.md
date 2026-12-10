---
id: document-page-highlight
name: Document or book page with highlighted lines
category: story
kind: full
use_when: the host quotes or points to a specific line inside a real document: a book, a study, a report, a contract, a letter, a tax form, a law, a shareholder letter. "In the study, Sirois and Pychyl found ...", "Page 43 of Rich Dad Poor Dad says ...", "The IRS instructions literally say ...", "In the letter he wrote: I urge you to conduct an investigation", "The Federal Reserve's own report shows the share of families in debt increased to 77 percent", "Section 509 of the code".
avoid_when: it is a news headline (headline-article-highlight); a single short quote from a person where the person matters more than the document (quote-testimonial); no real document exists (never fake a page, a study or a form); the document is confidential client material without permission.
assets: a real, high-resolution scan, PDF page or photo of the real document page (render PDFs at 300 dpi, about 2500 x 3300 px per page); the exact page number and source; for books, a real photo or scan of the real page, or the publisher's preview page. Record the source in the project's sources file.
real_media: required
---

## References (2-4, REAL and VERIFIED - open each link)
- Vox - "Why cheating is allowed on game shows" - https://www.youtube.com/watch?v=Fv5SvRVds_w - 8:04-8:12 - a typed letter read line by line. The page is shown very large (lines run off both edges and the body text is roughly 40-60 px tall on a 1080 frame, judged from sampled frames), with a soft vignette. A yellow highlight sits on just the spoken phrase ("hemidemisemiquaver" at 8:04, then "I urge you" at 8:07, then "to conduct an investigation" at 8:10). Between phrases it cuts to a new crop of the same letter rather than scrolling.
- Ali Abdaal - "Brutally Honest Advice About Productivity in 26 Minutes" - https://www.youtube.com/watch?v=BNRfzI6E1Es - 0:48-0:52 - a real academic paper title page ("Procrastination and the priority of short-term mood regulation: Consequences for future self") as a sheet with a soft shadow on the light stage, host panel on the right. The sheet moves up into place between 0:48 and 0:50. The authors' names (Fuschia M. Sirois, Timothy A. Pychyl) get accent-tint highlight boxes at 0:50.
- Johnny Harris - "How Money Actually Works" - https://www.youtube.com/watch?v=XXpqejgnaB0 - 61:36-61:40 - a report page with a table: wide first (whole section plus "Source: Federal Reserve"), then pushed in to about 1.5 x on the highlighted sentence, then a continuing slow drift.
- Colin and Samir - "11 Marketing Rules Every YouTuber Needs to Know" - https://www.youtube.com/watch?v=Ak-YNIBqEjI - 34:44-34:46 - a real journal article title page (Preventive Medicine Reports, "Protective effects of dog ownership against the onset of disabling dementia...") shown full frame on white. Only the journal name has a yellow highlight, as the "this is a real study" signal.

## Look (1920x1080, 25 fps)
- Layout: the page as a real object; the camera reads it.
  - Establishing framing: the page fills about 70 % of the frame height (page height about 760 px, centred, x 600-1180 for a portrait page). Or, with a host panel (x 1440-1800, y 300-760), the page sits at x 200-1260 as a sheet.
  - Reading framing: the camera is pushed in so the body text is 40-56 px tall on screen. The current line sits at y 460-600, and the line runs off the frame edges if needed (Vox 8:04). The left margin of the text block is at x 120-200.
  - Page number and source: a small screen-space line bottom-left (x 80, baseline y 1030).
- Elements:
  1. Stage: desk, paper, or the light kit surface.
  2. Page layer: the real scan, at 2-3 x the size needed for the closest framing so it stays sharp.
  3. Page shadow: soft, 10 % opacity, softness 40, distance 8; only on a light stage.
  4. Highlight bands: one per line.
  5. Optional vignette: an elliptical mask, 25 % black, 600 px feather.
  6. Optional margin note: a 2 px accent bracket in the margin beside a multi-line passage, instead of highlighting 5 lines.
  7. Source line.
- Type: the page's own type is the type. Never retype a document; retyping makes it look fake. Source line: sans 22 px, text-secondary (for example "Sirois & Pychyl, 2013" plus the page number).
- Colour roles: page = real colours (adjust levels so paper is near white and ink is near black, no colour cast); highlight = accent at 40-45 % in Multiply (marker) or warm yellow per kit; vignette = black 25 %; bracket = accent.
- Depth: 2.5D allowed. The page at z 0 on a desk plane, the camera at 50 mm, at most a 3-4° tilt on X so the page feels like it lies on a table. Shallow depth of field is not needed; never blur the text you want read.

## Motion (beat by beat, frames at 25 fps)
Frame 0 = the cut. Q1..Qn = the spoken phrases that match text on the page; Q_end = the end of each phrase.

| Frame | What happens |
|---|---|
| 0 | The page is visible at the establishing framing and already moving. Either the sheet slides up into place (Position y +120 -> 0 over 22 frames, 0/84, Ali 0:48), or the camera is mid-drift (Scale 100 -> 104 %, linear). The title or heading of the document is readable in this framing, so the viewer knows what it is. |
| 0-35 | Hold the establishing framing at least 25 frames. If the host names the authors or the title, highlight those (bands grow in 10 frames each, Ali 0:50). |
| Q1 - 14 | Camera to the reading framing: CAM Scale to 200-300 % and Position so line 1 of the phrase lands at y 480-560, over 22 frames (70/84). |
| Q1 | Highlight band 1 grows left to right under the line as it is spoken: Scale X 0 -> 100 % with its anchor on the left edge, over a duration matched to the phrase (10-20 frames), influence 0/80. Multiply mode, sitting under the ink. |
| next line of the same phrase | The camera tracks down one line (Position y -line pitch, 12 frames, 60/60) while band 2 starts as band 1 ends. |
| Qn (a new passage) | Either cut to a new crop of the page (hard cut, Vox 8:04 -> 8:07 -> 8:10), or travel the camera there (20 frames, 70/84) if it is within one screen-height. Do not scroll the page like a web page. |
| after each Q_end | The highlight stays. The rest of the page may dim slightly (focus solid 20 %, 10 frames). |
| hold | At least 30 frames after the last highlight. |
| exit | Pull back to the establishing framing to show all the highlights at once (24 frames, 60/84), hold 20 frames, then cut. Or cut directly to the host. |

- Easing: travel 70/84, line-to-line 60/60, highlight 0/80, entrance whip-in with an 84 % landing.
- Stagger: the highlights follow the voice exactly; a band never runs ahead of the words. If the host paraphrases rather than reads, highlight the closest real words only and keep the band short.
- Camera: the CAM null does all reading moves. Between moves, keep a linear drift of +1 % per 50 frames.
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: use the real page at real proportions, at a size where the body text can actually be read (Vox shows letters huge, cropped off the edges).
- DO: establish what the document is (title, authors, journal) before going close (Ali 0:48, Colin and Samir 34:44).
- DO: highlight only what is spoken, growing with the voice, and let earlier highlights stay as a trail.
- DO: hard-cut between passages of a long document; it feels like an editor pointing, not a scroll bar.
- DO: put the page number and source on screen.
- DON'T: a generic open-book 3D model with blurry lorem text, or a page that flips with a page-curl effect.
- DON'T: retyped "document" text in a clean font on a fake paper texture.
- DON'T: a magnifying-glass icon sweeping over the page.
- DON'T: a whole paragraph highlighted at once, or a highlight that appears before the words are said.

## 3 variants (so two uses in one video never look the same)
- Variant A, "sheet on the stage with host panel" (Ali 0:48): light stage, page as a shadowed sheet left of the host panel, title and authors highlighted, then a push to the key line.
- Variant B, "crop reading" (Vox 8:04-8:12): no establishing sheet; huge crops of the page with a vignette, a hard cut per phrase, yellow marker highlights in Multiply, and a slow 100 -> 106 % drift in each crop. Use it for letters, contracts and old documents.
- Variant C, "desk document" (JH 61:36-style paper backing): the page lies on a paper or desk texture with a 3° X tilt and a 50 mm camera. A wide establishing shot with the source line, a dolly in to the line (z move, 24 frames, 70/84), and a highlight. For multi-line passages, use a 2 px accent bracket in the margin (drawn with Trim Paths over 12 frames) instead of 5 highlight bands.

## SFX
- Sheet entrance: a soft paper slide, -24 dB.
- Highlight: a dry marker stroke, -28 dB, on the first band of each passage only.
- Hard cuts between crops (variant B): no sound, or a very soft page rustle, -32 dB.
- Never pop sounds.
