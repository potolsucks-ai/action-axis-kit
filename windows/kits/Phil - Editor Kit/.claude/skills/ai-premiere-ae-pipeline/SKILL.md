---
name: ai-premiere-ae-pipeline
description: How to drive Adobe Premiere Pro 2026 and After Effects 2026 from Claude Code on a Phil video - the Premiere MCP bridge, running Phil's After Effects template scripts, the build pipeline (inventory, transcript, cut, cue sheet, AE build from a plan, Dynamic Link placing, sound, checks), relinking the Mac-made project, applying review rounds safely, and the traps that cost hours. Use before any step that touches Premiere or After Effects, and whenever something in them behaves unexpectedly.
---

# Driving Premiere and After Effects for Phil

Phil Video 2 was edited on a **Mac** in Premiere Pro 26.5 (2026) and After Effects 2026, with the media on an external drive at
`/Volumes/1TB /Action Axis/Phil/...`. This kit is set up for Windows. Read `references/relink-mac-project.md` before opening the old project.

## The connections

- **Premiere:** the Premiere MCP (`premiere-pro`) and its CEP panel (`Window > Extensions > MCP Bridge (CEP)`, started). Check once per
  session with `verify_premiere_connection` and `launchIfNeeded: false` (with true it may start a different Premiere install).
  Most tools are reached through `search_tools` then `invoke_tool`. Long jobs can outlive the MCP's patience but still finish: check the
  result (clip count, log file) before re-sending, or you do it twice.
- **After Effects:** three ways, in this order of preference:
  1. the After Effects MCP (`run-script`), if it is installed on this machine (ask the senior editor how it was set up);
  2. BridgeTalk from Premiere (target `aftereffects`, body `$.evalFile("<path>")`); the AE **window** must be open, a windowless
     `AfterFX.exe -m` is only the Dynamic Link server;
  3. by hand: `File > Scripts > Run Script File...`.
  Scripts that may run long write a log file that ends in `DONE`; poll it. The AE MCP refuses scripts containing `eval`; `$.evalFile` of a
  file path works.
- Paths inside generated `.jsx`: forward slashes. Several Premiere projects can be open: take the project from `app.projects` by name,
  never trust `app.project`.

## The pipeline (one video)

1. **Inventory.** Open the newest version (never overwrite it: Save As a new name). List sequences, tracks and clip counts
   (`tools\inspect\prproj_inventory.py` works on the file without Premiere). Note what the editor changed since last time.
2. **Transcribe + align.** faster-whisper for words, wav2vec2 forced alignment for exact times. Whisper drops false starts and invents
   doubled words: confirm doubtful spots by re-transcribing the window alone. GPU rule in `phil-channel-style/references/house-rules.md`.
3. **Cut the A-roll.** Drop list (retakes, fillers, pauses), cut points in measured pauses (`references/cut-points.md`), 2-frame centred
   crossfades on the dialogue joins. Re-transcribe the cut to prove no word is clipped. **The editor approves the cut before graphics.**
4. **Cue sheet.** One row per graphic: start snapped back to the containing A-roll cut, end, anchor word, template, on-screen copy.
   Keep it as data (JSON), in the plan format of `tools\ae\ae_run.jsx` (`name, template, track, start, end, dur, trigger_word,
   trigger_text, params, note`; times inside `params` are seconds from comp start).
5. **Build in After Effects** from the plan with `tools\ae\phil_lib.jsx` + `phil_templates.jsx`, **with the v2 rules applied**
   (`tools\README.md` lists every v1 effect to replace). Build about 5 comps per script run and save after each run: one long run gets
   slower and slower. Check frames (`saveFrameToPng`) and `fontCheck()` after each batch.
6. **Place in Premiere** with Dynamic Link: full-screen comps on V3, lower thirds on V4, on an empty track the first time; afterwards place
   only the comps you mean to place.
7. **Sound** (`sound-design`): whoosh / hit / slide cues on A2; the editor's music on A4 under the hook.
8. **Check** on frames exported from the Premiere timeline, not on AE snapshots (`/qc-before-export`). Then the handover note.

## A review round (the safe order)

1. Back up the `.prproj` and `.aep` (dated copy, never overwrite). Read every note first; map its timecode from the export the client
   watched onto the current timeline (earlier cuts move later times).
2. Dump the timeline and compare it with your last dump: differences are the editor's work. Keep them.
3. **Cuts first** (from the last cut to the first, so earlier times do not move under you), then graphics, then sound.
4. **Graphics:** rebuild only changed comps. A comp that gets **longer** needs a new name (suffix) and a fresh import: Dynamic Link keeps
   the old length per comp. Re-placing a comp can overwrite the clip after it: check neighbours.
5. Move or remove sound cues that sat inside cut stretches.
6. Export frames at every changed spot, save under a new name, update the handover note, report note by note.

## References

- `references/relink-mac-project.md` - opening the archived Mac project on Windows: what to relink, where, in which order.
- `references/adobe-gotchas.md` - Premiere / After Effects scripting traps met so far, with the fix.
- `references/cut-points.md` - setting cut points that never clip a word.
