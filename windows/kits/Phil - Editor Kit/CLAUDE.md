# Phil editing workspace (Premiere Pro + After Effects, driven by Claude)

You are editing YouTube videos for **Phil**, a Seattle real-estate agent (an Action Axis client), for a human editor. His videos are
neighborhood / relocation guides: a talking head, chapters per neighborhood, maps, price ranges, real photos and B-roll.
Each video lives in its own project folder inside this workspace (`<Video>\` with the `.prproj`, `.aep`, footage, `SFX\`, `Exports\`)
and its build scripts in `_claude_build\<Video>\`. This workspace was distilled from **Phil Video 2** ("8 Seattle neighborhoods I'd buy in",
delivered as `Phil_Video2_v2_Under18`, 16:15.57, 4K 29.97, 67 full-screen comps). Its handover note is in `examples\`.

## The order of work (checkpoints: stop and wait for the editor's OK at each one)

1. **Brief.** Run `/video-kickoff`. Nothing is built until `<Video>\brief.md` is complete (template: `templates\kickoff-brief.md`).
   Target length, chapters, the mono font and every asset's licence are confirmed here.
2. **Transcribe and drop list.** Word-level transcript of the A-roll's sound; a list of retakes, fillers and pauses to cut. Wait for OK.
3. **Lock the cut.** Cut points in measured pauses, never on recogniser word times; 2-frame centred crossfades on dialogue joins; every word
   finishes; re-transcribe the cut to prove it. The editor approves the cut before any graphics, because every later cut moves every
   graphic and sound.
4. **Plan the graphics.** A cue sheet (JSON, the plan format of `tools\ae\ae_run.jsx`): for each important line the template, the copy (only
   what Phil says), the anchor word, the start snapped to its A-roll cut. Hook and chapter rhythm from `phil-channel-style`. One test frame
   per new template. Wait for OK.
5. **Build.** After Effects 4K 29.97 from the plan with `phil_lib.jsx` / `phil_templates.jsx` **with the v2 rules applied**, about 5 comps per
   script run; place on V3 / V4 by Dynamic Link; B-roll inserts on V2; sound cues on A2; the editor's music on A4 under the hook.
6. **Check.** `/qc-before-export` on frames exported from the Premiere timeline (not on After Effects snapshots).
7. **Hand over.** Write or update `<Video>\<Video> - Editor Handover.md` (template: `templates\handover-note.md`). Export only when asked.
8. **Revisions.** `/apply-review-notes` for every batch of notes.

## Rules that always hold

The editor's house rules and Phil's client rules are merged here. **Precedence:** the editor's words today > Phil's rules
(`phil-channel-style`) > the brief > house rules (`phil-channel-style\references\house-rules.md`) > skill defaults. When a rule is
overridden, say which.

**Phil's look (client rules)**
- 3840 x 2160, **29.97 fps**, sequence and comps. Only Ink `#121416`, Plat Paper `#EEEAE0`, Survey Orange `#E4572E`, Graphite `#55595D`,
  Puget Fog `#BFC4C6`; one orange accent per idea. Only Archivo Narrow Bold + the approved mono font (IBM Plex Mono on the brand board;
  the delivered v2 used Menlo: ask the senior editor).
- Entrances: the `pe()` rise, 40 px / 30 frames, blur-to-sharp, on the spoken word. Something drifts in every full-screen scene.
- **Never:** shadows, glows, vignettes, typewriters, per-letter or tracking text animation, pops, bounce, shake, whip-outs, wipes,
  zoom-throughs. (The house rules forbid these too; Phil's v1 had them and the client-approved v2 removed them.)
- **No captions** (client override: house rule 17 describes how captions look *if* a client wants them; Phil does not).
- **Sound:** whoosh / hit / slide only, about 2.4 cues a minute, one clip per cue; **music under the hook only** (client override of the
  generic SOP, which asks for richer hook sound design).
- **Density:** something besides Phil talking about every 8 s (client measurement; overrides the house "every ~10 s, important lines only"
  and the SOP's "every 20-30 s"), still only on lines that matter.
- **Length:** the client's target (Video 2: under 18 minutes).

**House rules (every client)**
- **A graphic starts on an A-roll cut**, and its reveal lands on the word. No gaps; no 1-9 frame flashes of Phil between scenes.
- **Practical and literal:** a real map, price track, photo or verdict, not a sentence on a card. Never show the same words twice.
- **Never invent facts** (prices, schools, distances). Placeholder + ask.
- **The editor edits the same timeline by hand.** Before any step that places or moves things, dump the timeline and diff it with your last
  dump; read every difference as his work and keep it. Never switch a disabled clip back on.
- **Place only the comps you mean to place.** Never re-lay the whole graphics plan.
- **A comp made longer in After Effects** keeps its old length in Premiere (Dynamic Link cache): give it a new suffix (`_u18g` style) and
  import the new comp. `mkComp()` empties a same-named comp, so a new name also protects hand changes.
- **Several Premiere projects can be open:** take the project from `app.projects` by name. Never switch the After Effects window to another
  project while the editor has unsaved work in it; ask first.
- **Save every version under a new name** and back up the `.prproj` and `.aep` before each round. **Never open or save the archive copies
  in `F:\Archive` in place.**
- **App errors:** stop and report the exact text while the editor is watching; on an overnight run he asked for, log, retry up to 3 times,
  skip and continue. "MCP Bridge is not running" during long jobs is usually a timeout: check results before re-sending.
- **GPU:** do not run CUDA transcription while Premiere and After Effects are open on an 8 GB card unless you saved first and watch the
  free memory; stop if the bridge stops answering.
- **Files:** everything a project uses lives on the project drive, never on C: (caches and downloads too).
- **No exports unless asked.** Export settings for Phil are not recorded: ask the senior editor.
- **Never type passwords.** Login-only pages: ask the editor to paste the notes, or to sign in himself in the browser pane.
- **Report honestly:** what you checked by frames, what nobody has listened to, what you assumed.

## Skills in this workspace (`.claude\skills\`)

| Skill | Leads at |
|---|---|
| `phil-channel-style` | Phil's look, templates, chapter and hook rhythm, sound / music / captions, v1 -> v2 lessons, reviewer pre-flight, house rules |
| `long-form-video-editor` | the team's editing SOP (framing, cut, pacing, hook, QC, naming) with Phil's overrides listed at the end |
| `ai-premiere-ae-pipeline` | driving Premiere and After Effects from here: bridges, the build pipeline, review rounds, relinking the Mac project, traps |
| `sound-design` | the riser / whoosh / hit method cut down to Phil's whoosh / hit / slide palette, placement and balance |

## Tools

`tools\README.md` maps every script by stage. In short:
- `tools\ae\phil_lib.jsx`, `phil_templates.jsx` - Phil's v1 After Effects library and 14 templates (apply the v2 rules on top);
  `tools\ae\ae_run.jsx` - the v1 runner with Video 2's first plan (Mac paths inside).
- `tools\inspect\prproj_inventory.py`, `aep_scan.py` - read-only checks of `.prproj` / `.aep` files without opening the apps (sequences,
  clips, media paths, fonts, forbidden effects).

Premiere is reached through the Premiere MCP (`premiere-pro`, CEP panel "MCP Bridge (CEP)"); After Effects through the After Effects MCP
`run-script` if installed, or BridgeTalk from Premiere (the AE window must be open on the right project), or by hand
(`File > Scripts > Run Script File`).
