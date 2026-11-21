# Phil Video 2: what changed from v1 to v2, and the rules that came out of it

No written client notes survive in the archive. What is known comes from comparing the two projects and from the backup names
the editor left. Where a reason is not recorded, this file says so.

## The two versions

| | v1 (19-20 Oct 2026) | v2 (20-21 Oct 2026, delivered) |
|---|---|---|
| Premiere project | `Phil Video 2.prproj` | `Phil_Video2_v2.prproj` |
| After Effects project | `Phil Video 2_AE.aep` | `Phil_Video2_v2.aep` |
| Main sequence | `Main_v3` (29:47.85) | `Phil_Video2_v2_Under18` (16:15.57) |
| Graphics track | V4 (+ V5 / V6 overlays), comps like `01_Hook_Map_Eight_v3`, `07_Statement_Seattle_Older_v3` | V3 full screen + V4 lower thirds, comps like `014_QueenAnne_Opener_Queen_Anne_u18g` |
| Build scripts | `phil_lib.jsx`, `phil_templates.jsx`, `ae_run.jsx` (in `tools\ae\`) | not in the archive |
| Sound effects | three long pre-mixed WAVs on A4-A6 (`SFX_Hook`, `SFX_Transitions`, `SFX_Pops`) | one clip per cue on A2 (`whoosh_v2`, `hit_v2`, `slide_v2`) |
| Text animation | typewriters, 3-frame word reveals, 3-6 frame pops | `pe()` rise 40 px / 30 frames + blur-to-sharp |
| Effects | Drop Shadow (542 refs), Gradient Ramp vignette (883), Text Animator (270) | none of these; Gaussian Blur (196), Brightness & Contrast (81) |
| Exits | whip-outs, slide-ins, a diagonal orange brand wipe | hard cut back to Phil or butt into the next comp |
| Host | A-roll shrinks into a PiP hole inside many hook comps | full-screen comps on V3; Phil returns between them |
| Content | many Statement / Chips / Corner-card text scenes | literal scenes: maps, zones, hills, price ranges and tiers, real photos, Cutaways of B-roll |
| Length | about 30 minutes | under 18 minutes (client target) |

## Rules that came out of it (now part of `phil-channel-style`)

1. **No shadows, glows or vignettes.** All removed in v2.
2. **No typewriters or per-letter text; no fast pops.** One smooth `pe()` rise per line, keyed to the word.
3. **No whip-outs, slides or brand wipes.** Hard cuts.
4. **Literal over text.** v2 swapped most sentence cards for maps, price tracks and photos.
5. **One clip per sound cue,** never a pre-mixed SFX bed: the cut changes and the sounds must move with it.
6. **Length is the client's number.** The cut went from about 30 minutes to 16:15 to get under 18. Ask for the target at kickoff.
7. **New comp suffix when a comp's length changes.** v2 comps carry `_u18f` ... `_u18l` and older `_v7`: one letter per rebuild pass,
   because Dynamic Link keeps the old length of a comp with the same name.

## Backup names (hints only)

The editor backed up before each risky pass. The names say what the pass was about; what exactly was changed is not recorded.

- v1 (`Phil Video 2_BACKUP_2026-10-19_...` / `2026-10-20_...`): `PRE-CUTALIGN`, `PRE-NOINOUT`, `PRE-CORNERSPLIT`, `PRE-ANIMEXTEND`,
  `PRE-DEADBOARDS`, `PRE-HOOK`, `PRE-NOWIGGLE`.
- v2 (`Phil_Video2_v2_BACKUP_2026-10-20_...` / `2026-10-21_...`): `before-angle2-track`, `before-under18`, `before-u18f`, `before-card-cut`,
  `before-footage-pass`, `before-hero-footage`, `before-audit-fixes`, `before-4card-fix`, `before-rev-u18j`; AE: `before-cleanup`.

Read as hints: graphics were aligned to cuts ("CUTALIGN"), static boards were given motion ("DEADBOARDS"), a wiggle was removed
("NOWIGGLE"), a second-angle track was added ("angle2"), real footage replaced some cards ("footage-pass", "hero-footage"). **Ask the
senior editor** for the actual client notes behind them if you need the exact wording.
