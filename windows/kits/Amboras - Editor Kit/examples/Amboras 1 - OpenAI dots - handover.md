# Handover – Amboras 1, "Amboras OpenAI dots"

> Written for this kit from Amboras 1 `PROGRESS_LOG.md`, `QC_REPORT_2026-10-26.md`, the brief, the 7 Frame.io PDFs and the project file. Facts only. Some rules here were changed later (motion, highlight colour, typing): see `.claude/skills/amboras-channel-style/references/conflicts-and-decisions.md`.


Client: Amboras (host esa / Isa Azam). Agency: Action Axis. Brief by @Efti, 22 Oct 2026. Sources: `PROGRESS_LOG.md` (PL), `QC_REPORT_2026-10-26.md`, `_DYNAMIC_LINK_GUIDE.md`, `_review/ANIMATION_PLAN.md`, the brief PDF, the 7 Frame.io PDFs, `PR/Amboras.prproj` and file dates. Facts only; gaps are marked.

## What the video is
- An OpenAI "dots" build-along. dot acts as a shopper (headphone comparison, checkout), then the host builds the Chief store by hand in Amboras with Ridge as the design reference, then dot sets up an A/B test (drafts only). Ends on A-roll with no end card.
- Footage: 3 Sony S-Log3 A-roll files (C3079/80/81, 23.976), 2 screen recordings at 30 fps (OpenAIridge 25:36, RidgeCloner 56:36), and a Shure mic WAV.

## Versions delivered (Frame.io render numbers)
- v2 (23 Oct), v3 (24 Oct), v4 (25 Oct), v5 (26 Oct), v7 (26 Oct, rendered at 19:34), v10 (reviewed 28 Oct), v12 (uploaded 30 Oct, reviewed 1 Nov).
- Final render on disk: `Render/Amboras OpenAI dots.mp4`, dated 2 Nov 2026. H.264 3840x2160 23.976, about 61 Mb/s, AAC 48 kHz stereo, 16:04.71.
- No document says which version was the final client delivery.

## What was built
- **Edit:** 62 min of A-roll cut to about 17:29 of dialogue at 214 wpm (later trimmed to about 16:05). Last clean takes kept, false starts and double takes removed, and V1/A1 frame-exact.
- **Screen:** recordings synced to speech by OCR and alignment (no faked typing). Missing moments are covered by freeze holds.
- **Webcam PiP:** bottom-right, 400x440 @1080, Rounded Crop at 12.
- **Privacy:** tracked blur plus frosted "Private" panels (V3–V12), all under the PiP.
- **Grade:** Color Space Override set to S-Log3/S-Gamut3.
- **Punch-ins:** 118% on the A-roll, hard cuts.
- **Graphics:** about 30 AE comps via Dynamic Link, all in Inter on a 3840x2160 / 23.976 canvas:
  - hook scenes S01–S09, restyled in Rev 7 to the "I Cloned a $600M Brand" look: cream grid board, orange band wipe, real screenshots in orange browser frames
  - callouts FX01–FX11 (red boxes #DA0000, highlighter #F0DD1B, brief zoom, screenshot snaps)
  - typing reveals TYPE_*
  - teases (S07 A/B, TEASE_LaterClone_0045 fast-forward build with mosaic)
  - outro S11–S13 (orange #EA7A0A trim-path highlights)
  - TXT_EA_Commerce_1618
  - a placeholder card, CARD_MissingMetaAds
  - CTA_LinkDescription, which the user replaced with their own "Amboras Linked Comp 01"
- **Motion:** house curve 25/90, 1 s slide-up + fade, 2.5% drift and motion blur on every comp. `SM.audit` came back clean.
- **Audio:**
  - SFX on every graphic. The live timeline now uses Epidemic "Sci Fi Games UI Menu", Cinematic Boom Soft, counting, Cash Register and Riser cues.
  - Music bed: Epidemic "My Moon and Your Sun" (Hampus Naeselius), 0 to 1:14 with a 2 s fade.
  - Dialogue comes from the Shure mic.

## Rounds and what changed
| Round | Who / when | Main changes |
|---|---|---|
| Rev 2–7b | user notes, 23 Oct | Word-synced animations. Hook reworked, then restyled to the $600M reference (Rev 7). PiP rounded corners. Retakes, throat clears and 10 fillers removed. Blur rebuilt three times (OCR boxes → motion-tracked → new frame-exact tracker). Inter Black for emphasis, tracking −50. Orange boxes became trim-path strokes. Frost panels moved under the PiP. |
| Rev 8/8b | Action Axis on v2, 24 Oct | Real dots screens in S02. "Agentic Commerce" capitalised, "Customer side" / "Brand owner side". Typing and answer zooms on V13. Black/private tab removed. Real carousel shot kept (user decision). Outro graphics reduced. Red boxes FX04/FX05 replaced by matte boxes. |
| Rev 9 | Action Axis on v3, 24–25 Oct | S02 as 4 full-screen real captures. Zooms retimed. A-roll full screen where he isn't using the laptop. Real drag-and-drop prompt at 9:46. Fumble cut. Punch-ins only at sentence ends (≥ 8 s). Link-in-description lower third. |
| Rev 10 | Action Axis on v4, 25 Oct | S03 real screenshots. Full XM5 reply with later messages painted out ("dont let the viewers know its pre recorded"). FX02 red box disabled. Unneeded zooms removed. Real "my brand name is chief" typing. Hero-copy prompt shown. Quick Look/flash cuts fixed. "Your job" lines +5 dB. S13 real store, "not launched yet" caption removed. E-commerce/A-commerce pills. |
| Rev 11 | notes on v5, 26 Oct | Fast-forward pixelated "LATER IN THE VIDEO" tease replaces S06 (0:45–0:52). All zooms re-timed to 14 f house-curve moves. A-roll zooms baked on fastSettle. S03 cards re-cropped. |
| Rev 12 | internal QC, 26 Oct | Stray "and", "So/so", "the brand owner" fixed. Music fade added. 1 s tail at the end. 0.93× clip set back to 100%. PiP re-synced. Dock/menu bar and smears left as they were at the user's request. |
| Rev 13 | Action Axis on v7, 26 Oct | "E-commerce" capitalised in S01. S03 shows one full-size real card per spoken word. S05 cards made the same size. |
| Rev 14 | Action Axis on v7 (49 notes), 27 Oct | 15 ripple cut fixes. Freeze-then-send at 1:28. Full-screen A-roll at 1:42. Audio-doubling check (none found). FX07 highlight, FX06 extended, FX08 brief zoom with highlights, FX09 screenshot snaps. S09 decluttered. Quiet clips raised. |
| Rev 15 | "round 2 notes", 27 Oct | Zoom clip merged. Typed-prompt holds before real sends (3:07, 3:46). FX10_Return25. FX08 slow push and Unsharp Mask. FX09 rebuilt with 5 snaps. Green swatch click synced. Wide holds at 14:21. Freeze at 15:01. |
| Rev 06 (client) | esa on v10, 28 Oct | Asked for: warmer skin, Ridge logo at 0:51, prompt at 2:17, pixelate rather than show "Private" panels, dashboard context, less jarring zoom, webcam headroom, cut the "noticed the button" line, highlight inset/bottom text, show pages longer, always pixelate his doc. **What changed is not logged.** Only evidence: AE `REV16_00_before_rev06`, `Ridge logo.jpeg` (29 Oct). |
| Rev 07 (client) | esa on v12, 1 Nov | Over-zoomed recordings at 1:23, 2:05, 2:31, framing at 3:13, doc pixelation inconsistent, wrong "hero" at 8:25, speech ahead of the screen at 8:54. **What changed is not logged.** Only evidence: `PR/Backups` preR07…preR07j (1–2 Nov), R07 preview PNGs, render 2 Nov. |

## Choices made (PL "Judgment calls")
- Worked in a duplicate, `Main_EDIT_v01`. `Main` is untouched.
- Kept 23.976 fps instead of the spec's 29.97.
- Interpreted the camera files as S-Log3.
- Used smooth-motion 25/90 instead of the amboras 15/23 f pops. Rev 2 briefly used the amboras presets.
- Kept takes as follows:
  - the last clean take by default
  - "supercharged A-B testing": the cleanest of 4
  - "give to OpenAI dots": the last take
- Cut "connect your e-commerce platform…" because he says "don't put it in there".
- Removed sign-in chatter.
- Showed the A/B test only as drafts. No invented results.
- Never placed unused private ranges in the edit.

## Left open
- Hook is 88 s, and several amboras hook beats are missing.
- No footage for:
  - Meta-ad research (placeholder card used)
  - the customer callback
  - script sections 1–2
- Claim numbers still need sign-off.
- The SFX Pack licence is unconfirmed.
- Rev 14 items still open:
  - #29 real revenue number
  - #17 colour (the user's grade)
- 16:14 colour pass belongs to the user.
- Low-res upscaled hook images (QC #17–18).
- Playbook conflicts from the QC report:
  - added zooms on his recordings
  - fast-forward tease
  - red boxes vs a dimmed border
  - graphics hook vs real stores
- What was done for client rounds 06 and 07, and which file was delivered, is undocumented.
