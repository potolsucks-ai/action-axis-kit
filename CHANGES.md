# Changes

## 2026-11-30
- Multicam: type A (one person, several angles: angle changes on cuts, >= 3.5 s holds) and type B (one camera per person: camera follows the speaker), auto-detected; a synced sequence of all cameras + mics first; QC camera-on-speaker, shot lengths, flashes.
- Keep ALL audio: nothing is ever deleted - unused camera / mic audio is kept muted.
- Sequence named after the video title (from the script, else the transcript), never "Main".
- Premiere opens empty first and waits for the bridge; STUCK rule: tell the editor within 60 s; dialogs read by OCR - Crash Repair -> Continue, save / modified -> Cancel, unknown -> reported; graceful close (never force-kill).
- After Effects playback: performance check with zero quality change (preview resolution, image right-sizing, pixel-identical expression baking).
- Proxies (tick box, default on): quarter resolution, made in the background after the GPU phases, attached in Premiere (Toggle Proxies).
- Viewz projects: official Viewz rules + every client's style guide section (disclaimer at the end of the hook, mosaic-blurred roadmap with a proper title, music per section, client SFX), Viewz export preset.
- New tools: footage pre-flight, camera colour report, media relinker, revision "what changed" sheet, client scene library, SFX + music picked by ear, silent Slack status watcher, QC Review panel (improved: security + timecode fixes) with a notes reader for Claude.

## 2026-11-22
- Mac build (`mac/`): installs with `install.sh`, starts Premiere/AE the Mac way, Mac fonts, Mac dialog helper.
- Intake: optional 4th question "extra client instructions" - saved as hard rules for that video and checked every phase.
- Near-miss cuts: a graphic (or adjustment layer / B-roll) that starts or ends within 15 frames of a cut is snapped EXACTLY onto the cut (AA.gfxCheck "NEAR-MISS CUT"). Graphics far from cuts are free.
- No repeated styles: the built comps are compared (AX.fingerprints + aa_variety.py --built), not just the plan.
- Design gate: every comp must pass AX.designCheck = DESIGN OK (true centring, text centred in its box, anchors centred, aligned edges, safe area, no overlaps). New references/design-rules.md.
- Fixed: After Effects popup "Unable to execute script at line N. Object of type Error found where a Number, Array, or Property is needed" - script errors now come back as text, never a popup.
- Newer cut / autofix / AE-runner fixes from real projects.
