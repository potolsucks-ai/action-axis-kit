# Richard tools

Copies of the After Effects scripts used on Video 1, made portable: every path is found from the script's own folder, or from a
variable you set before loading (`RICHARD_SCRIPTS`, `RICHARD_FRAMES`, `RICHARD_LOG`). No drive letters. ExtendScript (ES3).

**Setup per video:** copy `tools\ae\` into `<project>\AE\scripts\`. Check frames then land in `<project>\AE\frames\` and the log in
`<project>\AE\scripts\ae_log.txt`.

| File | What it does | /new-edit phase |
|---|---|---|
| `ae/ping.jsx` | writes `ping.txt` next to itself with the AE version and open project - proves BridgeTalk reaches AE | before Phase 3 |
| `ae/smooth-lib.jsx` | Bezier easing library from the `ae-smooth-animation` skill (presets, apply, QC). Loaded first by the build scripts | 3-4 |
| `ae/richard_lib.jsx` | brand constants (colours, fonts, 1920x1080 @ 29.97), `pe()` curve, `rise`, `stateFx`, `colorFx`, `maskRise`, `drift`, shapes, boxes, text, tag, underline, 13 monoline icons, `fontCheck`, log | 3-4 |
| `ae/richard_templates.jsx` | the 12 scene templates (opener, tiles, vs, list, doc, timeline, bars, flow, lower, lowtitle, chips, cred) + `snap()` check frames. See the skill's `scene-patterns.md` | 3-4 |
| `ae/cues_spec.example.json` | Video 1's whole cue spec (hook + 6 talking points + CTAs). Copy it to `<project>\AE\scripts\cues_spec.json` and rewrite it for the new script | 3-4 |
| `ae/build_cues.jsx` | `BUILD("all")` or `BUILD(["H01_...", ...])`: builds every comp in `cues_data.jsx`, runs `fontCheck`, saves 3 check frames per comp, saves the project | 3-4 |
| `ae/build_b05b_v3.jsx` | example of a hand-timed one-off scene (`T_flow`, times in seconds from comp start). Copy, rename, retime | 4 / review rounds |

## The graphics pipeline (Phases 3-4)

1. Write `<project>\AE\scripts\cues_spec.json` from the script and the cut (`id`, `tpl`, `start` / `end` phrases, optional `first`,
   `hold`, `track` 5 for overlays, `p` = template params; `"@phrase"` = time of that word).
2. Resolve it against the cut with the /new-edit script:
   `python "%USERPROFILE%\.claude\skills\new-edit\scripts\aa_cues.py" "<project>" "<project>\AE\scripts\cues_spec.json" "<project>\AE\scripts\cues_data.jsx" _v2`
   (the last argument is the comp-name suffix; change it whenever comp lengths change). It also writes `_axis\cues.json` for placement.
3. In AE (window open, project saved, through BridgeTalk from Premiere or File > Scripts):
   `$.evalFile("<project>/AE/scripts/build_cues.jsx"); BUILD("all");` - build in batches if AE slows down.
4. Look at `AE\frames\`. Fix, rebuild only those ids.
5. Save and close AE, then place with /new-edit (full-screen V4, overlays V5) and add SFX from the kit's `sfx\`.

Scanned: no passwords, keys, tokens or personal data in these files.
