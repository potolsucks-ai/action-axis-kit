# Changes

## 2026-11-22
- Mac build (`mac/`): installs with `install.sh`, starts Premiere/AE the Mac way, Mac fonts, Mac dialog helper.
- Intake: optional 4th question "extra client instructions" - saved as hard rules for that video and checked every phase.
- Near-miss cuts: a graphic (or adjustment layer / B-roll) that starts or ends within 15 frames of a cut is snapped EXACTLY onto the cut (AA.gfxCheck "NEAR-MISS CUT"). Graphics far from cuts are free.
- No repeated styles: the built comps are compared (AX.fingerprints + aa_variety.py --built), not just the plan.
- Design gate: every comp must pass AX.designCheck = DESIGN OK (true centring, text centred in its box, anchors centred, aligned edges, safe area, no overlaps). New references/design-rules.md.
- Fixed: After Effects popup "Unable to execute script at line N. Object of type Error found where a Number, Array, or Property is needed" - script errors now come back as text, never a popup.
- Newer cut / autofix / AE-runner fixes from real projects.
