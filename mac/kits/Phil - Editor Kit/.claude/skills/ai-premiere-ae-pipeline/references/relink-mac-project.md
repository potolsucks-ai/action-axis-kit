# Opening the archived Phil project (made on a Mac) on Windows

The only copies of Phil Video 2 are the archive folders `F:\Archive\PR copy` (Premiere) and `F:\Archive\AE copy` (After Effects).
They hold project files and backups only: **no footage, no proxies, no sound effects, no music**. The projects point at a Mac drive:

```
/Volumes/1TB /Action Axis/Phil/Phil Video 2/...      (note the space after "1TB")
/Volumes/1TB /EDITING TOOLS/SFX/My SFX/My Pack/...   (the music file)
```

**Never open or save the archive copies in place.** Copy the project files you need into a working folder first and open the copies.

## What the delivered project expects (from `tools\inspect\prproj_inventory.py` and `aep_scan.py`)

| Folder under `Phil Video 2/` | Files | Used by |
|---|---|---|
| `Footage/` | `A-Roll.MP4`, `B-Roll a.MP4`, `B-Roll b.MP4` | Premiere V1 / V2 / A1 |
| `Proxies/` | `A-Roll_Proxy.mov`, `B-Roll a_Proxy.mov`, `B-Roll b_Proxy.mov` | Premiere proxies (optional) |
| `SFX/rebuild_v2/` | `whoosh_v2.wav`, `hit_v2.wav`, `slide_v2.wav` | Premiere A2 |
| `AE/` | `Phil_Video2_v2.aep` | Dynamic Link comps on V3 / V4 |
| `AE/Assets_v2/photos/` | 8 photos (downtown, Kerry Park, light rail, SPU), the only media in the archive | not found by path in the v2 `.aep`; probably used by the build scripts |
| `B-Roll Video (CC licensed)/` | 59 neighborhood clips (`qa_`, `ws_`, `mag_`, `lfp_`, `bot_`, `iss_`, `mp_`, `nw_`, `e_`, `concept_`) | AE Cutaway / Photo / Tiles comps |
| `B-Roll Web (free licensed)/` | 12 photos | AE comps |
| `Real example/` | 7 YouTube videos (Queen Anne drive with a Kerry Park stop, Kerry Park summer views, downtown walk, light rail, SPU drone, North Tacoma walk, a SOLD listing); 5 of them are used in the v2 `.aep` | AE comps, Premiere project |
| `Logs/` | build reports and AE preview PNGs (written by `ae_run.jsx`) | scripts only |

Music: `/Volumes/1TB /EDITING TOOLS/SFX/My SFX/My Pack/ES_My Moon and Your Sun - Hampus Naeselius_3.mp3`.

The archive holds the 8 photos of `AE/Assets_v2/photos/` only (do not copy them into new projects without knowing their licence). **Everything else must come from the senior editor** (the external drive
or the client's delivery).

## Relink, in this order

1. **Rebuild the same folder tree** on the project drive, for example `F:\Action Axis\Phil\Phil Video 2\` with `Footage`, `Proxies`, `SFX\rebuild_v2`,
   `AE`, `B-Roll Video (CC licensed)`, `B-Roll Web (free licensed)`, `Real example`. Same file names. Then one relink finds everything.
2. **After Effects first.** Open your copy of `Phil_Video2_v2.aep` in AE 2026. If fonts are missing it shows a notice: install Archivo Narrow
   and IBM Plex Mono (and see the Menlo question in `phil-channel-style`). `File > Dependencies > Find Missing Footage`, select one missing
   item, `File > Replace Footage > File...`, point at the same file in the new tree; AE offers to relink the others in that folder.
   Repeat per folder. Save As a new name in your working `AE\` folder.
3. **Premiere next.** Open your copy of `Phil_Video2_v2.prproj` in Premiere 2026 (26.5 or later). The Link Media dialog lists the offline
   files: `Locate`, point at `A-Roll.MP4` in the new tree, keep "Align timecode" and "Relink others automatically" on. Do the same for the
   SFX and the music. For the Dynamic Link comps, locate `Phil_Video2_v2.aep` at its **new** path (the saved-as copy from step 2).
   Save As a new name.
4. **Check:** `prproj_inventory.py` on the new project shows the new paths; in Premiere no clip is "Media offline"; export a frame from
   several graphics and check the fonts look right.

If the drive cannot be found at all, the timeline can still be read for reference: run `tools\inspect\prproj_inventory.py
<copy.prproj> --seq "Phil_Video2_v2_Under18"` for every clip and time.

## Things that differ between the Mac and Windows

- Font names: the v2 `.aep` uses `Menlo-Regular` for its mono text, a macOS font that Windows does not have. AE will substitute it.
- `ae_run.jsx` has Mac paths; change them (`tools\README.md`).
- File names with `'`, `&` or `,` (several `Real example` videos) can upset scripts: keep them out of generated code, or work through
  plain-named copies.
