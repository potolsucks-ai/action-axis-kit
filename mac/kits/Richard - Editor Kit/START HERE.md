# Richard - Editor Kit: start here

This kit makes /new-edit produce Richard's videos (New York bankruptcy attorney, explainers on bankruptcy, debt and judgments) in the look
approved on Video 1, "Bankruptcy and Judgments in New York: What Happens in 2026". It assumes the general Action Axis setup is already
installed (Premiere, After Effects, the Premiere MCP, Python, /new-edit). Below is only what Richard needs on top.

## 1. One-time setup for Richard

1. **Fonts** (both free, SIL Open Font License, from Google Fonts / their GitHub repos):
   - **Oswald** - the static weights (the scripts use `Oswald-Bold`). Video 1 used the 6 static weights from `googlefonts/OswaldFont`.
   - **Inter** - `Inter-Regular`, `Inter-Medium`, `Inter-SemiBold`.
   Install them (right-click > Install for all users is safest), then **restart After Effects**. The build's `fontCheck()` lists any text
   layer that fell back to another font.
2. **SFX:** the four files are in `sfx\` in this kit (`whoosh_a`, `hit`, `metal_click`, `whoosh_b`). /new-edit reads `sfx_dir` from
   `kit.json`. Their original licence is not recorded - ask the senior editor before using them outside client work.
3. **Hook music:** not included (none was placed on Video 1). Ask the senior editor for the track.
4. **His brand boards** are in `.claude\skills\richard-channel-style\assets\brand\`. Nothing else to install.
5. **After Effects scripts:** copy `tools\ae\` into the new project's `AE\scripts\` (see `tools\README.md`). They find each other by their
   own folder - no paths to edit.

## 2. Lessons learned on Video 1

- **Cut from the audio, not from Whisper word times.** The first cut left silences AND clipped word tails. `aa_tighten.py` (envelope,
  breath runs out, manual overrides) fixed both. Check fricatives like the "f" of "file" survive.
- **The camera probe guessed front/side the wrong way.** Look at a frame of each file before assigning cam 1 / cam 2. The front cam was
  60 fps, the side cam 29.97 drop-frame HEVC - the sequence is 29.97.
- **Angles:** this editor wants Claude to switch (V2) and keep V3 as a full disabled backup. Do not use the MCP `add_to_timeline_batch`
  with `linkAudio:false` for this: it deleted the overwritten A2 clip and floored in-points by a frame. `seq.overwriteClip` + deleting the
  A3 audio worked.
- **Scenes must not sit flat.** The first build revealed items one by one with empty frames before them; rev 2 shows the whole skeleton
  at once and lights items on the words. Build new scenes that way from the start.
- **Hook pop-outs: fast.** 0.65 s apart was "so slow"; 0.25 s apart with 12-frame Bezier keys was approved.
- **Strike-through look:** a half-height highlight bar behind a word read as a strike-through at 1080p. Use a thin underline.
- **The editor changes the timeline by hand.** On Video 1 he removed two A-roll clips, which left later scenes ~0.47 s late. Dump the
  timeline before any placement and ask before re-syncing scenes he did not move.
- **No photos** were supplied; icons + recreated documents were approved by the editor. Ask before adding stock.

## 3. Troubleshooting

- **`app.project.save()` hung Premiere** (twice on Video 1). Let the editor press Ctrl+S, or use `saveAs()` to a new `_V` name in scripts.
- **QE / MCP `export_frame` failed** on this machine: overlays were checked by compositing AE frames on source frames instead.
- **`AfterFX -r` did not run the scripts:** run them through BridgeTalk from Premiere (AE window open), or File > Scripts > Run Script File.
- **CPU transcription starved Premiere** (bridge timeouts). Run QA with the Adobe apps closed (GPU) or after Premiere work.
- **Some V1/A1 clips came out 1 frame short** (60 fps source rounding) -> 1-frame gaps. Extend end + out point by 1 frame and re-check.
- **Graphic blank or wrong length after a rebuild:** a comp that got longer needs a new suffix (`_v3`) and a fresh import.
- Big .aep import freezes, GPU, AE licence crashes: see the house rules.
