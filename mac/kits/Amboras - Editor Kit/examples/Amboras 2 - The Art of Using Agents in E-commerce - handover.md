# Amboras 2 handover: "The Art of Using Agents in E-commerce"

> Written for this kit from Amboras 2 `PROGRESS_LOG.md`, `Phase2_Creative_Animation_Plan.md`, `_Backups/CHANGELOG.md`, the script + editor note and the 3 Frame.io PDFs. Facts only. "No fake typing" was the rule on this video; the senior editor changed it on 4 Nov 2026 (custom typing animation when none was recorded).


Client: Amboras (Esa/Isa Azam). Reviewer: Action Axis (Frame.io). Root: `/Volumes/1TB /Action Axis/Amboras/Amboras 2`.
Status as of 2026-11-04 06:20: Revision 02 done except note #13 (left as asked). Last backups: `_Backups/Amboras 2_20261104_Phase17_rev02_done.prproj` and `…_Phase17_rev02_done_clean.aep` (use the `_clean` one; the other has duplicate thumbnail covers).

## Versions and tools
- Premiere Pro 26.5 (build 26.5.2x5), After Effects 2026, macOS 15.8.2.
- Premiere driven via the premiere-pro MCP (ExtendScript in `PR/Scripts/`, loaded with `chain.jsx`); AE scripts run via osascript DoScriptFile (`AE/Scripts/`).
- Transcription: mlx-whisper, whisper-large-v3-turbo, word timestamps. ffmpeg 8.0, Python 3.9 (numpy, OpenCV, PIL), PyMuPDF in a scratch venv, Apple Vision for head pose and OCR.
- Motion: smooth-motion house curve (speed 0, out 25 % / in 90 %), checked with SM.audit. The Amboras-style 16/93 curve was not used.

## Timeline
- `Main`: 3840×2160, 23.976 fps. The user locked the cut at 11:30.0 (310 clips). Later trims (Rev 01 −190 f, user cuts, Rev 02 #17 −46 f) bring it to about 11:18 (inferred).
- Hook: frames 0–1321 (0:00–0:55:01), built in AE (`HK00_Hook_Master`) and Dynamic-Linked.
- Tracks: V1 A-roll · V2 recordings · V3–V13 highlights · V14–V17 covers · V18–V20 boxes · V21–V22 pixelate · V23 flashes · V24 PiP · V25 cutaways · V26 HK19/FS scenes · V27 AE overlays. A1 dialogue · A2 BGM · A3–A7 hook SFX.
- `A-Roll` nest: V2 LUT layer, V3 user Lumetri (off), V4 "GRADE main/tail" (Rev 02).
- Not exported by the agent. A render sits in `Render/`, but its export settings are not documented.

## What was built
1. **A-roll cut** (10-27): whisper-based cut with QA1–QA8. The user then re-cut and locked it.
2. **Plan** (10-28): `Phase2_Creative_Animation_Plan.md`, approved with the C2–C12 defaults.
3. **Hook** (AE): first built in the c600 "$600M" language (cream grid, orange diagonal wipes). After the user objected to the black backgrounds it was redone (v2), then rebuilt in the strict Amboras 1 grammar (v3–v6): cream #F3EEEB, word-built black Inter title, orange sub-label, real screenshots in orange-framed cards, 2.5 % drift, HK19 dip to black. Rev 02 added the LATER IN THE VIDEO tease (HK13b) with a bottom-left PiP.
4. **Body screen work**: Premiere-native on Main, with no nests. It uses real recordings and exact stills, jump-cut typing, sends on the spoken word, baked fixed-point zooms on the house curve, and a webcam PiP (Rounded Crop, 800×880 bottom-right). Callouts: #DA0000 red boxes (10 px, 6 f draw-on, 7 f fade); #F0DD1B yellow highlights and A1 dim spotlights (45 % dim); #EBE720 yellow boxes in two spots. Privacy uses Mosaic 96/80/20. Full-frame A-roll cutaways are used where he looks at the camera.
5. **AE overlays**: A-roll pills (Inter-SemiBold on orange), the Amboras logo pill, `FS_MuseTeam` and `FS_AdoptEarly` full-screen scenes, the Dots computer board (slow push 255→270 %), FX09-style screenshot snaps (final #7 comp `FX_SnapA1Smooth_03966`), outro recap `OT_Outro`, and `CTA_LinkedComp03` (an exact Amboras 1 copy). The CTA is used twice, at 12275 and 16300.
6. **A/B section**: rebuilt from the client's `drsquatchdotsabtest.mp4`, which arrived on 11-03. Its private 3:42–6:24 block is never used.
7. **Audio**: the low spans are clip-gained (dialogue ≈ −23 LUFS). The hook has SFX on A3–A7 and BGM "Fifty Fifty" (Ballpoint) at −30 dB on A2, fading out by frame 1321. The body has no SFX or music.
8. **Grade** (Rev 02): matched to the Amboras 1 render, including skin hue (ProcAmp Hue −7.5 on main, −9.5 on tail).

## Client rounds and what changed
- **Internal rounds, Phases 4–10 (10-28 to 11-03)**:
  - R1 moved from AE to Premiere-native, and the R2 nest was unnested.
  - Blur changed to Gaussian Blur (Legacy), then to Mosaic.
  - Red box stroke went from 19 to 10 px.
  - Hook rebuilt three times.
  - Screenshot snaps are real captures.
  - Stills were cleaned of live UI.
  - Pill text set to one weight.
  - AE pruned from 527 to 144 comps (on request).
  - Zoom bakes rebuilt.
  - Hook audio added.
- **Revision 01** (11-03, 36 notes, then "updated" with #37–#39):
  - Hook: better screens (Dots window, then the public Amboras admin), "E-commerce" capitalisation, spacing and borders, the 0:29 punch-in removed.
  - Body: prompt highlights removed, the preview builds top-down, pages stacked with a hover-lift, yellow boxes, repeated scent lines cut (−190 f), the Mac bar handled, a bigger Dots board, and the recap card shows the store.
  - Not done: #1 grade (deferred) and #18 fumble (nothing found).
- **After Rev 01, user notes (Phases 12–16)**:
  - Sends now show the typed box, then the posted prompt, then that prompt's result.
  - Mac menu-bar sweep with pixelation.
  - The real tab switch used at 6:37.
  - 3:26 "Also," levelled.
- **Revision 02** (11-03 evening, 17 notes; #10–#15 written by "Claude QC"):
  - Grade done.
  - Highlights tightened.
  - "manage" wording fixed.
  - LATER IN THE VIDEO tease added.
  - Pills mirrored.
  - Bigger cards and Muse logo, with no box.
  - Empty input box at 1:30.
  - 2:43 and 6:39–6:50 cropped to the web page.
  - Dots card shows its three variants.
  - Dots board holds, then hard-cuts.
  - Typing removed at 8:53 (−46 f).
  - #7 snaps: exactly 5, continuous page scroll, flying into the thumbnails.
  - #13 left as asked.

## Choices made
- Only real footage: no fake typing, no invented UI, prompt typos kept.
- The A/B tests show only what the recording shows, with no winner claimed.
- Two CTAs were kept, against the script's "single mid mention".
- No captions.
- Replaced items are kept disabled as "ARCHIVE …".
- Backups go in `_Backups/` with `CHANGELOG.md`, and the user's autosave is backed up before every round.
- The house curve is used everywhere except the measured wipe bands and the A1 CTA.

## Left open
- Rev 02 #13 repeated Squatch page.
- The "small fumble" and "something" at 3:26–3:29.
- Optional re-dial of zooms to about 140 % max (would touch user-trimmed clips).
- Yellow #EBE720 vs #F0DD1B.
- Minor stills with marquee or caret artefacts.
- Menu bar not checked inside the AE comps.
- About 0.5 s of a later chat during the 6:37 tab switch.
- Unverified spoken claims need client sign-off.
- Export settings and master loudness are left to the user.
- Leftovers: the "PREVIEW rev02 #7 (not final)" sequence and FX_SnapCalm_03966.
