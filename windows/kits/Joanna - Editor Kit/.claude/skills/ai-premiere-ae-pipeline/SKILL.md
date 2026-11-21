---
name: ai-premiere-ae-pipeline
description: How Joanna Wiebe's videos are built by Claude in Adobe Premiere Pro 2026 and After Effects 2026 - the Premiere MCP bridge, After Effects through BridgeTalk, the data pipeline (transcript, keep list, tightened two-camera cut, forced-aligned word clock, Python scene specs, AE builds in small per-group projects, Dynamic Link placement, push-ins, SFX), the time bases when the senior editor edits the timeline by hand, applying review rounds safely, and the traps that cost hours. Use before any step that touches Premiere or After Effects on a Joanna video, and whenever something in them behaves unexpectedly.
---

# Driving Premiere and After Effects (Joanna's pipeline)

The engine is the code in `tools\offer\` (map: `tools\README.md`), the scripts of "How to Make an Offer So Good Clients Feel Stupid Saying
No". `python tools\new_video.py <project folder>` copies it into `<project>\_work\` and rewrites the hard-coded project root. The scripts
still describe that video (keep list, scene list); treat them as the working template, not as finished tools.

## The connection

- **Premiere:** the `premiere-pro` MCP server and its CEP panel `Window > Extensions > MCP Bridge (CEP)`, started.
  - Once per session: `verify_premiere_connection` with `launchIfNeeded: false`.
  - Work: `invoke_tool` -> `execute_extendscript`. Load a script with `$.evalFile(new File("F:/.../x.jsx"))` after setting its globals
    (`P_N='...'; P_T0=...; $.evalFile(...)`). `$.evalFile` returns "undefined" through the bridge: scripts write a log file; read it.
  - The bridge times out after ~45 s ("MCP Bridge is not running") while the script keeps running. Do NOT re-send: wait, then check the
    log / the timeline, then `verify_premiere_connection`.
  - The MCP rejects any script containing the word `eval` in odd places; build BridgeTalk bodies as `'$.ev'+'alFile(...)'`.
- **After Effects:** from Premiere by BridgeTalk, target `aftereffects-26.0`:
  `var bt=new BridgeTalk(); bt.target='aftereffects-26.0'; bt.body='$.ev'+'alFile(new File("F:/.../ae/run_groups.jsx"));'; bt.send();`
  The AE runner writes `DONE | ...` into `_work/gfx/out/<name>.txt`; poll that file. The AE window must be open (a windowless `-m` process
  is only the Dynamic Link server). An open AE dialog blocks every script until someone closes it.
- **Never stack scripts.** One Premiere step at a time; one AE batch at a time.
- Paths in .jsx strings: forward slashes. Write .jsx with the Write / Edit tools (shell heredocs eat backslashes).
- Two Premiere projects may both have a sequence `Main`: check `app.project.path` and `activeSequence.name` before writing.
  `seq.clone()` makes the clone ACTIVE - switch back with `app.project.openSequence(main.sequenceID)`.

## The pipeline (one video)

1. **Transcribe** the A cam (good mic) with faster-whisper large-v3 (GPU only with the Adobe apps closed; `cut/cpu_tx.py` = CPU small.en
   for QC). Sync B to A by audio (Offer: B = A + 7.652 s).
2. **Keep list** (`cut/keeps.py`: phrase ranges, last clean take of every prompted retake) -> `cut/build_cuts.py` (word-accurate,
   frame-snapped cuts.json) -> `cut/tighten.py` (Silero VAD: dead air > 0.3 s down to ~0.2 s, word edges protected) -> `cut/plan_cams2.py`
   (A / A-punch 115 % / B per shot; B whenever she writes on the board; switch angle at removed pauses to hide jumps) ->
   `cut/make_batches2.py` -> `cut/place.jsx` (V1 A + A1, V2 B, V3 B backup disabled). Prove it: `cut/compare_render.py`,
   `cut/tx_compare.py` (no lost words). `cut/spk.py` flags the producer's voice (he reads each hook line first). **Checkpoint.**
3. **A-roll push-in** on every V1/V2 clip: `cut/push_in.jsx` (0.55 %/s). Bottom gradient PNG on V4 for the whole sequence.
4. **Word clock:** export the timeline (snippet in `tools\README.md`) -> `tl_user.json`; render the timeline audio to 16 kHz; `gfx/align_fa.py`
   (torchaudio MMS_FA forced alignment, CPU) -> word onsets; `gfx/map_clock.py` -> `words_new.json`, `steps_new.json`, `aroll_cuts.json`.
5. **Spec:** `gfx/gen_spec3.py` execs `body.py`, `illus_scenes.py`, `ui_scenes.py`, `redesign.py`, `captions.py`, `post3.py`
   -> `spec3.json` + `cues3.json` (names `*_s3`). post3 snaps scenes to A-roll cuts, closes gaps with pushes, holds captions, enforces
   first-visible-frame and minimum lengths. Diff the new `cues3.json` with the previous one before building: only the scenes you meant to
   change may differ.
6. **AE build:** list the comp names in `_work/gfx/out/only_groups.json`, BridgeTalk `ae/run_groups.jsx` (opens each small
   `ae/V3/Joanna_V3_<group>.aep`, rebuilds in place via `ae/build_spec.jsx`, saves). New scenes: add the name to the right group in
   `out/v3_groups.json`. QC stills: `out/frames.json` -> `ae/frames.jsx` -> `stills/qc/`.
7. **Place:** `gfx/ppro/place3.jsx` (all cues) or `gfx/ppro/place_one.jsx` (one comp: globals `P_N`, `P_AEP`, `P_TI`, `P_T0`, `P_T1`;
   refuses a busy slot). Import into bin `_AE_GFX3` **only from the small group .aep**. Tracks: V5 full, V6 captions / overlays, V7 pushes.
8. **Check** on frames exported from the Premiere timeline (QE `exportFramePNG(timecode, path)`; the folder must exist), then save.
9. **Sound** (on request, after a backup sequence): build `sfx_events.json` from the timeline snapshot + spec, `cut/place_sfx2.jsx`.

## Time bases (read this before placing anything)

- **Cue clock** = the timeline the spec was built on (`tl_user.json`); `cues3.json` times are on it.
- **The senior editor edits the timeline between turns** (ripples, deletions, trims; three times in one day on Offer). Before EVERY
  placement: snapshot the timeline again (`tl_userN.json`), map cue times to it **through source time** (A1 clip in-points: old timeline
  -> source -> new timeline), check the delta is uniform across the scene, and place on the current clock. Graphics already on the timeline
  moved with the ripple; never move them back.
- A scene whose comp time is offset inside the clip (trimmed head): timeline = clip.start + (comp time - clip.inPoint).
- `shift_times` in gen_spec3 moves element times when post3 snaps a scene start; element types with their own key lists (`bar` keys) must be
  listed there too, or they play early.

## A review round (the safe order)

1. Save; read all notes; note which render / version the timecodes are on.
2. Snapshot the timeline and diff it with the last snapshot: the senior editor's trims, deletions (e.g. a scene deleted = do not re-add it)
   and moves are decisions. Write them into the data; never revert them.
3. Cuts first (on all tracks), then graphics (rebuild only the named comps, same names, same lengths where possible), then sound.
4. Check on Premiere frames; report note by note; say nobody has listened. **No render unless asked.**

## References

- `references\adobe-gotchas.md` - Premiere / After Effects traps (general + the Joanna section at the end).
- `references\cut-points.md` - how a tight cut is made and proved.
