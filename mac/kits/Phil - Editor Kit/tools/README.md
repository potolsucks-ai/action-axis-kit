# Tools

Everything here is code only (no media, renders, `.prproj` or `.aep`). Two kinds of files:

- `ae\` holds **Phil's real scripts** from Phil Video 2, copied unchanged from the archive (`F:\Archive\AE copy`).
- `inspect\` holds two small **read-only helpers** written for this kit. They read a Premiere or After Effects project
  file without opening the apps.

**Important:** the delivered v2 graphics (`Phil_Video2_v2.aep`) were rebuilt by a script that is **not in the archive**.
Only the v1 build scripts survived. Use them for layouts, sizes and template logic. Take timing and effects from the v2 rules in
`.claude\skills\phil-channel-style\references\animation-language.md`. If you need the v2 builder, ask the senior editor whether a copy exists.

## By stage

| Stage | File | What it does |
|---|---|---|
| Before you start | `inspect\prproj_inventory.py <file.prproj> [--seq "<name>"]` | Lists the Premiere build, every sequence with its length and clips per track, and every media path (to see what must be relinked). With `--seq` it prints every clip with timeline times. Read-only. |
| Before you start / QC | `inspect\aep_scan.py <file.aep>` | Lists the After Effects version, the fonts the text layers use, counts of forbidden effects (Drop Shadow, Ramp, text animators) and of the v2 effects (Gaussian Blur, Brightness & Contrast, `pe()` expressions), comp names by template, and footage paths. Read-only. |
| Graphics build (AE) | `ae\phil_lib.jsx` | The v1 graphics library: brand palette `C`, fonts `FONT_D` / `FONT_M`, 3840x2160 @ 29.97 (`30000/1001`), keyframe helpers (`K`, `holdAt`, `reveal`, `popIn`, `fadeOut`), shape builders, text (`txt`, `wordLine`, `phrase`), `hiBar` (highlight bar), `pillBehind`, `sectionTag`, monoline `icon()` set, `pipHole`, `gridOverlay`, `solidBG`, `fontCheck()`. |
| Graphics build (AE) | `ae\phil_templates.jsx` | 14 v1 templates and the `BUILD` map: `map_hook`, `headline`, `carousel`, `tiles`, `statement`, `vs`, `checklist`, `chips`, `map_ch`, `corner`, `pill`, `cta`, `endscreen`, `wipe`. Each takes one plan entry `{name, template, dur, params}` (times in seconds from comp start). |
| Graphics build (AE) | `ae\ae_run.jsx` | The v1 runner with Phil Video 2's **first** graphics plan (44 entries with the real on-screen copy and trigger words). Loads the two files above, builds every comp, writes a report and a preview PNG per comp. A worked example of the plan format. |

There are no Premiere scripts for Phil in the archive: placing, cutting and sound were done on the timeline. Use the Premiere MCP tools
(see `ai-premiere-ae-pipeline`) and write new scripts into `_claude_build\<Video>\`.

## How to run the AE scripts

In After Effects: `File > Scripts > Run Script File...` and pick your copy of the runner. Or from Claude through the After Effects MCP
`run-script` tool, or BridgeTalk from Premiere. The AE MCP refuses scripts that contain `eval`; `$.evalFile("<path>")` of a file works.

Load order: `$.evalFile(".../phil_lib.jsx"); $.evalFile(".../phil_templates.jsx");` then `BUILD[g.template](g)` for each plan entry.

## Before you reuse the v1 scripts (they still contain what the client-approved v2 removed)

| In the v1 code | Where | Replace with (v2 rule) |
|---|---|---|
| `ADBE Drop Shadow` | `pipHole` (lib), `T_tiles`, `T_corner`, `T_endscreen` | no shadow at all; a hairline border if a card needs an edge |
| `typewriter()` labels | `pin`, `T_map_ch` routes, `T_pill` | the `pe()` rise 40 px / 30 frames + blur-to-sharp |
| `solidBG` radial `ADBE Ramp` vignette | lib line ~106 | a flat stage colour (Paper, Fog or Ink) |
| 3-6 frame `K(..., "out")` pops, `reveal()` 3-frame fades, `popIn()` | lib + every template | 30-frame `pe()` entrances keyed to the spoken word |
| `whipOut`, `slideIn`, `T_wipe` (diagonal orange brand wipe) | lib + `T_statement`, `T_vs`, `T_checklist`, `T_chips`, `T_map_ch`, `T_endscreen` | hard cut back to Phil, or butt into the next comp |
| PiP hole (A-roll shrinks into a corner) | `pipHole`, hook templates | v2 used full-screen comps on V3 instead; ask before using a PiP |

## Hard-coded paths and other things to change

- `ae\ae_run.jsx`: Mac paths
  `"/Volumes/1TB /Action Axis/Phil/Phil Video 2/AE/phil_lib.jsx"`, `".../AE/phil_templates.jsx"`,
  `".../Logs/ae_report.txt"` and `".../Logs/AE_previews/"`. Note the space after `1TB`. Point them at your own copies
  (forward slashes work on Windows too, for example `F:/Phil/Phil Video 3/AE/phil_lib.jsx`).
- `ae\ae_run.jsx` holds Video 2's plan. For a new video write a new plan; never re-run this one on a new project.
- `ae\phil_lib.jsx` `mkComp()` **empties an existing comp with the same name** (removes all its layers) before rebuilding it. Give a
  rebuilt comp a new suffix (`_v2`, `_u18g` ...) unless you really mean to wipe the old one. A new suffix is needed anyway when the
  length changes (Dynamic Link caches comp length).
- `ae\phil_lib.jsx` puts every comp in a project folder named `Phil Graphics` and turns motion blur on (180 deg shutter, 64 samples).
- `phil_lib.jsx` and `phil_templates.jsx` contain no file paths.
- The inspect helpers take the file path as an argument; they have no hard-coded paths.

## What the tools need

- After Effects 2026 (the project was saved by After Effects 2026 on macOS) with Archivo Narrow Bold and IBM Plex Mono installed.
- Python 3.11 for `inspect\` (standard library only).
