# Scenes as code (After Effects)

Both videos built every graphic from ExtendScript, so a scene can be rebuilt in seconds after a cut or a note.

## Engines
- **V1** `video1_100k_youtube\ae\build_scenes.jsx` (light theme): templates LIST, MAP3, FLOW, SPLIT, GRID, TIMELINE, FILTER, CHART,
  COUNTER, STEP + overlays CAP, METRIC, LOWER3, TYPE; the live host portrait from one timeline-aligned precomp `PORTRAIT_MASTER`;
  the two-colour wipe. Data-driven from `data\scenes_final.json` (example in `tools\data_examples\`), made by `py\scenes_spec.py`;
  later waves `scenes_extra*.py`, revisions `scenes_rev*.py` (ids continue: 099+, 111+, 147+). `nofade_lib.jsx` = the no-fade patch.
- **V2** `video2_content_team\ae\v2_lib.jsx` (palette, house ease, `CTRL_` null, token precomps, `L.CUT` straight cuts, `L.NOSTEP`)
  + `kit2.jsx` helpers + `ui_kit.jsx` (Slack desktop/phone, Block Kit, reactions, iPhone status bar, browser chrome, icons, photo
  avatars) + hand-written batches `scenes_b1..b11.jsx`, `scenes_hook.jsx`, `scenes_steps.jsx`, parts in `ae\parts\`.
  Times come from word anchors (`L.mid(a, b)` between word indices of `ae\out\word_times.jsx`), never hard-coded seconds, so a re-cut
  only needs `py\retime_v2.py` and a rebuild.
- **AROLL_MASTER** (V2) / **PORTRAIT_MASTER** (V1): a replica of the A-roll track (same clips, same in points, same framing) generated
  from the timeline dump (`py\make_aroll_master.py`). The host card shows exactly the frame Premiere shows. Regenerate after any re-cut.

## Conventions
- Comp names: `H01_...` hook, `S08_...` body, `STEP0N_Roadmap`, V1 `SC_###_...`, overlays `BH_##` board highlights.
- Layers: `CARD_`, `TXT_` (live text, editable), `FX_`, `IMG_`, `HOST_`, `CTRL_` (Color Controls: Accent, Ink, Card, Pill, Stage).
- Comp time 0 = the clip's start in Premiere; 1920x1080, 25 fps; motion blur on (shutter 180).
- Write `_DYNAMIC_LINK_GUIDE.md`: sequence TC | comp | what he says | what to edit | controls. List illustrative values (fake
  times, slider values) so nobody mistakes them for his claims.

## Build loop
1. Dry-run each batch in Node against the mock AE DOM: `node test\mock_ae2.js ae\scenes_bN.jsx` (catches runtime errors offline).
   Syntax-check generated .jsx with Node before sending.
2. Send ONE batch by BridgeTalk (`aeAsync`), wait for DONE, the script saves the .aep.
3. Stills: `ae\snap.jsx` (AE) and `ppro\export_frames.jsx` (Premiere, the real composite) -> contact sheet `py\sheet.py`.
4. Rebuilds happen in place (same comp, same Dynamic Link). If the editor edited a comp in AE, patch it in place instead (`fix16.jsx`).
5. Place / re-place from a placement list (`data\placement.json`, `ppro\place_all.jsx`), clip ends set explicitly.
